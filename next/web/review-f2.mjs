// Summarize only synthetic browser fixtures. Keep contact data and screenshots out of logs.
import {readFileSync,writeFileSync} from "node:fs"
import {chromium} from "@playwright/test"

const read = file => JSON.parse(readFileSync("evidence/f2/"+file+".json","utf8"))
const metrics=read("comparison/metrics")
const sizes=read("density-1440")
const keys=read("keyboard-720")
const {denied}=read("task-role")
if(metrics.length!==67 || keys.length!==67 || new Set(denied).size!==60)throw Error("Incomplete F2 coverage")
const screens=metrics.map(({width,height,changed,large},index)=>{
  for (const viewport of [390,1440]){
    const png=readFileSync("evidence/f2/"+viewport+"-"+(index+1)+".png")
    if(png.toString("ascii",1,4)!=="PNG"||png.readUInt32BE(16)!==viewport)throw Error("Viewport "+viewport+" screen "+(index+1))
  }
  if(![width,height,changed,large].every(Number.isInteger)||large>changed||changed>width*height)throw Error("Invalid screen metrics")
  return [index+1,width,height,changed,large]
})

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const surfaces=[]
const returns=[]
const narrow=[]
try{
  const page=await browser.newPage()
  for(let n=1;n<=59;n++){
    const path="evidence/scenarios/"+String(n).padStart(2,"0")
    const surface=JSON.parse(readFileSync(path+"-surface.json","utf8"))
    if(Number(surface.nr)!==n||!Array.isArray(surface.changed)||
      surface.changed.some(k=>!["text","fields","actions","panels"].includes(k)))throw Error("Surface "+n)
    surfaces.push([n,surface.changed])
    const mobile=JSON.parse(readFileSync(path+"-360.json","utf8"))
    if(Number(mobile.nr)!==n||mobile.width>360)throw Error("Mobile return "+n)
    narrow.push([n,Number(mobile.screen),mobile.width])
    const route=new URL(readFileSync(path+".txt","utf8").trim())
    if(!route.pathname.startsWith("/f2/")||!route.hash.startsWith("#/"))throw Error("Scenario route "+n)
    const images=[".png","-reload.png"].map(ext=>"data:image/png;base64,"+readFileSync(path+ext,"base64"))
    const result=await page.evaluate(async urls=>{
      const [a,b]=await Promise.all(urls.map(async url=>{
        const img=new Image()
        img.src=url
        await img.decode()
        return img
      }))
      const width=Math.max(a.width,b.width),height=Math.max(a.height,b.height)
      const pixels=img=>{
        const canvas=new OffscreenCanvas(width,height)
        const ctx=canvas.getContext("2d")
        ctx.drawImage(img,0,0)
        return ctx.getImageData(0,0,width,height).data
      }
      const left=pixels(a),right=pixels(b)
      let count=0
      for(let i=0;i<left.length;i+=4){
        if(left[i]!==right[i]||left[i+1]!==right[i+1]||left[i+2]!==right[i+2]||left[i+3]!==right[i+3])count++
      }
      return [count,width,height,a.height,b.height]
    },images)
    returns.push([n,...result])
  }
}finally{await browser.close()}

const rows=sizes.map(s=>[s.route,s.bounds.length,s.bounds[0].top,s.bounds.at(-1).bottom])
const extremes=read("viewport-extremes")
if(extremes.length!==134||extremes.some(([id,w,actual,bottom],i)=>
 id!==i%67+1||w!==(i<67?360:1920)||actual>w||actual<=0||
 (w===1920&&[3,5,6].includes(id)&&!(bottom>0&&bottom<=1080))))throw Error("Viewport matrix")
const controls=[...read("controls-standard"),...read("controls-extremes")]
if(new Set(controls.map(c=>c.screen+"-"+c.width)).size!==268||controls.some(c=>!c.visible))throw Error("Missing control audit")
const controlFlags=controls.filter(c=>c.flags.length).map(c=>[c.screen,c.width,c.flags.length])
for(const c of controls.filter(c=>c.flags.length)){
 console.log("F2 control issue",c.screen,c.width,JSON.stringify(c.flags).slice(0,600))
}
const report={controlFlags,screens,returns,surfaces,narrow,extremes,rows,keyboard:keys.length,denied:denied.length}
writeFileSync("evidence/f2/summary.json",JSON.stringify(report,null,2))
for(const [key,value] of Object.entries(report))console.log("F2-REPORT",key,JSON.stringify(value))

await import("./check-png.mjs")
await import("./journey-report.mjs")
await import("./inspect-f2.mjs")
if(controlFlags.length)throw Error("Review clipped, split or covered controls: "+JSON.stringify(controlFlags))

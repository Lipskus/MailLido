import { test, expect } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

// Compare the same CSS viewport as the approved PNG. Never substitute a resized
// capture or use the mockup as the rendered background.
test('F2: raport zgodności z PNG w rozmiarze źródłowym',async({page})=>{
 const refs=Array.from(readFileSync('../../docs/product-pl/f2.md','utf8').matchAll(/\(f1\/([\w.-]+\.png)\)/g),m=>m[1])
 const dir='evidence/f2/comparison'
 mkdirSync(dir,{recursive:true})
 await page.goto('/f2/')
 await page.locator('[data-action=menu]').click()
 const routes=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')!))
 await page.keyboard.press('Escape')
 expect(routes).toHaveLength(67)
 expect(refs).toHaveLength(routes.length)
 const report=[]
 for(const [index,name] of refs.entries()){
  const reference=readFileSync('../../docs/product-pl/f1/'+name)
  const width=reference.readUInt32BE(16),height=reference.readUInt32BE(20)
  await page.setViewportSize({width,height})
  await page.goto('/f2/'+routes[index])
  await expect(page.locator('main')).toHaveAttribute('data-screen',String(index+1))
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  const actual=await page.screenshot({path:dir+'/'+name,animations:'disabled'})
  const result=await page.evaluate(async({images,width,height})=>{
   const canvas=document.createElement('canvas')
   canvas.width=width;canvas.height=height
   const ctx=canvas.getContext('2d',{willReadFrequently:true})!
   const pixels=[]
   for(const base64 of images){
    const img=new Image()
    img.src='data:image/png;base64,'+base64
    await img.decode()
    if(img.width!==width||img.height!==height)throw Error('Nieprawidłowy wymiar')
    ctx.clearRect(0,0,width,height)
    ctx.drawImage(img,0,0)
    pixels.push(ctx.getImageData(0,0,width,height).data)
   }
   let changed=0,large=0
   const mask=ctx.createImageData(width,height)
   for(let i=0;i<mask.data.length;i+=4){
    let delta=0
    for(let c=0;c<4;c++)delta=Math.max(delta,Math.abs(pixels[0][i+c]-pixels[1][i+c]))
    if(delta)changed++
    if(delta>32)large++
    mask.data[i]=205;mask.data[i+1]=25;mask.data[i+2]=60;mask.data[i+3]=delta
   }
   ctx.putImageData(mask,0,0)
   return {changed,large,mask:canvas.toDataURL().split(',')[1]}
  },{images:[reference,actual].map(x=>x.toString('base64')),width,height})
  const {mask,changed,large}=result
  writeFileSync(dir+'/diff-'+name,Buffer.from(mask,'base64'))
  report.push({name,route:routes[index],width,height,changed,large,exact:changed===0})
 }
 const exact=report.filter(r=>r.exact).length
 console.log('F1/F2 exact PNG matches: '+exact+'/'+report.length)
 writeFileSync(dir+'/metrics.json',JSON.stringify(report,null,2))
 writeFileSync(dir+'/index.html','<!doctype html><meta charset=utf-8><title>F1 / F2</title><style>body{font:15px system-ui}section{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}img{width:100%}</style><h1>Identyczne: '+exact+' / '+report.length+'</h1><p>Wzorzec, Chromium i różnice. Wynik testu oznacza wykonanie pomiaru, nie odbiór.</p>'+report.map(r=>'<h2>'+r.name+' · '+r.width+' × '+r.height+' · '+r.changed+' różnych pikseli</h2><section>'+['../f1-'+r.name,r.name,'diff-'+r.name].map(src=>'<a href="'+src+'"><img loading="lazy" src="'+src+'"></a>').join('')+'</section>').join(''))
})

// Second measurement from the stored PNG files, independent of Chromium canvas and CSS.
import { readFileSync, writeFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

const root='evidence/f2/'
const json=p=>JSON.parse(readFileSync(root+p,'utf8'))
const pad=n=>String(n).padStart(2,'0')
function paeth(a,b,c){
 const x=Math.abs(b-c),y=Math.abs(a-c),z=Math.abs(a+b-2*c)
 return x<=y&&x<=z?a:y<=z?b:c
}
function decode(path){
 const png=readFileSync(path)
 if(png.toString('hex',0,8)!=='89504e470d0a1a0a'||png.toString('ascii',12,16)!=='IHDR')throw Error('PNG signature: '+path)
 const w=png.readUInt32BE(16),h=png.readUInt32BE(20)
 const channels=({2:3,6:4})[png[25]]
 if(!channels||png[24]!==8||png[28]||!w||!h||w*h>16000000)throw Error('Expected non-interlaced RGB(A)8: '+path)
 const parts=[]
 for(let i=8;i<png.length;){
  const n=png.readUInt32BE(i),name=png.toString('ascii',i+4,i+8)
  if(i+n+12>png.length||name==='tRNS')throw Error('Invalid or unsupported PNG chunk: '+path)
  if(name==='IDAT')parts.push(png.subarray(i+8,i+8+n))
  i+=n+12
  if(name==='IEND')break
 }
 const stride=w*channels+1
 const buf=inflateSync(Buffer.concat(parts),{maxOutputLength:stride*h})
 if(buf.length!==stride*h)throw Error('PNG size: '+path)
 const rgba=new Uint8Array(4*w*h)
 let offset=0
 for(let row=0;row<h;row++){
  const start=row*stride+1,filter=buf[start-1]
  if(filter>4)throw Error('Invalid scanline: '+path)
  for(let i=start;i<start+stride-1;i++){
   const left=i>=start+channels?buf[i-channels]:0
   const up=row?buf[i-stride]:0
   const corner=row&&i>=start+channels?buf[i-stride-channels]:0
   const predictor=filter===0?0:filter===1?left:filter===2?up:filter===3?(left+up)>>1:paeth(left,up,corner)
   buf[i]+=predictor
   rgba[offset++]=buf[i]
   if(channels===3&&offset%4===3)rgba[offset++]=255
  }
 }
 return {w,h,rgba}
}
function compare(a,b){
 if(a.w!==b.w)throw Error('Width mismatch')
 const common=Math.min(a.h,b.h)*a.w*4
 let changed=Math.abs(a.h-b.h)*a.w,large=changed,max=changed?255:0
 const zones=Array(9).fill(0)
 for(let i=0;i<common;i+=4){
  const diff=Math.max(Math.abs(a.rgba[i]-b.rgba[i]),Math.abs(a.rgba[i+1]-b.rgba[i+1]),
   Math.abs(a.rgba[i+2]-b.rgba[i+2]),Math.abs(a.rgba[i+3]-b.rgba[i+3]))
  if(diff)changed++
  if(diff>max)max=diff
  if(diff>32){
   large++
   const pixel=i/4
   zones[Math.floor(Math.floor(pixel/a.w)*3/a.h)*3+Math.floor((pixel%a.w)*3/a.w)]++
  }
 }
 return {changed,large,max,zones}
}
// Detect straight separators in the actual PNG, including internal table rows.
// Positions are descriptive only. Content changes can legitimately move a line.
function dividers({w,h,rgba}){
 const vertical=new Uint16Array(w),longest=new Uint16Array(w)
 const rows=[],cols=[]
 const edge=(a,b)=>Math.abs(rgba[a]-rgba[b])+Math.abs(rgba[a+1]-rgba[b+1])+Math.abs(rgba[a+2]-rgba[b+2])>=32
 for(let y=1;y<h;y++){
  let run=0,best=0
  for(let x=1;x<w;x++){
   const k=(y*w+x)*4
   run=edge(k,k-4*w)?run+1:0
   if(run>best)best=run
   vertical[x]=edge(k,k-4)?vertical[x]+1:0
   if(vertical[x]>longest[x])longest[x]=vertical[x]
  }
  if(best>=w*.20)rows.push([y,best])
 }
 for(let x=1;x<w;x++)if(longest[x]>=h*.24)cols.push([x,longest[x]])
 function positions(lines){
  const found=[]
  for(const entry of lines){
   const last=found.at(-1)
   if(!last||entry[0]-last[0]>3)found.push(entry)
   else if(entry[1]>last[1])found[found.length-1]=entry
  }
  return found.map(([n])=>n)
 }
 return [positions(cols),positions(rows)]
}
const dividersByScreen=[]
const metrics=json('comparison/metrics.json')
const states=['02-delegated','06-domain','16-trash','34-clash','60-short','61-filled','62-error','63-request','64-mismatch']
const regions=[],variants=[],settled=[]
for(const [i,m] of metrics.entries()){
 const ref=decode(root+'f1-'+m.name),screen=decode(root+'comparison/'+m.name)
 const d=compare(ref,screen)
 if(ref.w!==m.width||ref.h!==m.height||screen.h!==ref.h||d.changed!==m.changed||d.large!==m.large)throw Error('Independent PNG measurement differs: '+m.name+' '+JSON.stringify(d))
 dividersByScreen.push([i+1,...dividers(ref),...dividers(screen)])
 regions.push([i+1,...d.zones])
 for(const name of states.filter(x=>x.startsWith(pad(i+1)+'-'))){
  const state=decode(root+'states/'+name+'.png')
  if(state.h!==ref.h)throw Error('State size: '+name)
  variants.push([i+1,name+'.png',compare(ref,state).large])
 }
}
for(let n=1;n<=59;n++){
 const prefix='../scenarios/'+pad(n)+'-settled'
 const before=decode(root+prefix+'-before.png'),after=decode(root+prefix+'-after.png')
 const m=json(prefix+'.json'),d=compare(before,after)
 if(m.pixels!==d.changed||m.width!==before.w||m.heights[0]!==before.h||m.heights[1]!==after.h)throw Error('Settled return mismatch: '+n)
 settled.push([n,d.changed,d.max])
}
if(regions.length!==67||variants.length!==9||settled.length!==59)throw Error('PNG evidence incomplete')
writeFileSync(root+'independent.json',JSON.stringify({regions,variants,settled,dividersByScreen},null,2))
for(const [name,values] of Object.entries({regions,variants,settled,dividersByScreen}))console.log('F2-REPORT',name,JSON.stringify(values))

// Evaluate in the page. Only report indexes and ratios, never contact data.
export function inspectContrast(nodes:Element[]){
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})!
 const cache=new Map<string,number[]>()
 const rgba=(value:string)=>{
  const prior=cache.get(value)
  if(prior)return prior
  ctx.clearRect(0,0,1,1)
  ctx.fillStyle=value
  ctx.fillRect(0,0,1,1)
  const channels=Array.from(ctx.getImageData(0,0,1,1).data)
  cache.set(value,channels)
  return channels
 }
 const light=(c:number[])=>c.slice(0,3).reduce((sum,n,i)=>{
  const x=n/255
  return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 },0)
 const results:{index:number,ratio:number}[]=[]
 nodes.forEach((node,index)=>{
  if(![...node.childNodes].some(n=>n.nodeType===3&&n.textContent?.trim()))return
  const box=node.getBoundingClientRect()
  const style=getComputedStyle(node)
  if(!box.width||!box.height||style.visibility!=='visible'||style.opacity==='0')return
  const y=box.top+box.height/2
  // Only measure solid backgrounds. A chart label can sit outside its parent bar.
  for(let layer:Element|null=node;layer;layer=layer.parentElement){
   const bounds=layer.getBoundingClientRect()
   if(y<bounds.top||y>bounds.bottom)continue
   const css=getComputedStyle(layer)
   if(css.backgroundImage!=='none'||css.opacity==='0')return
   const bg=rgba(css.backgroundColor)
   if(!bg[3])continue
   if(bg[3]!==255)return
   const fg=rgba(style.color)
   const opacity=Number(style.opacity)*fg[3]/255
   const text=fg.map((v,i)=>v*opacity+bg[i]*(1-opacity))
   const [a,b]=[light(bg),light(text)].sort((x,y)=>x-y)
   results.push({index,ratio:(b+.05)/(a+.05)})
   return
  }
 })
 return results
}

// Run in the browser. Evidence contains geometry and control positions only.
export function inspectControls(main:HTMLElement|SVGElement){
 const flags:number[][]=[]
 const scrollClipped:number[]=[]
 let visible=0
 const selector='button,a[href],label,summary,h1,h2,h3'
 const nodes=main.querySelectorAll<HTMLElement>(selector)
 nodes.forEach((node,index)=>{
  const box=node.getBoundingClientRect()
  if(!box.width||!box.height||node.classList.contains('skipNavigation'))return
  const css=getComputedStyle(node)
  if(css.visibility!=='visible'||css.display==='none')return
  visible++
  let clipped=0,split=0,covered=0
  if(node.clientWidth>0&&node.scrollWidth>node.clientWidth+2&&css.overflowX!=='auto'&&css.overflowX!=='scroll')clipped=node.scrollWidth-node.clientWidth
  if(box.height>parseFloat(css.fontSize)*1.8){
   for(const child of node.childNodes){
    if(child.nodeType!==Node.TEXT_NODE)continue
    for(const word of (child.textContent||'').matchAll(/\p{L}{4,}/gu)){
     const range=document.createRange()
     const start=word.index!
     range.setStart(child,start)
     range.setEnd(child,start+word[0].length)
     const lines=new Set([...range.getClientRects()].filter(r=>r.width>1).map(r=>Math.round(r.top)))
     if(lines.size>1)split++
    }
   }
  }
  if(node.matches('button:enabled,a[href],summary')&&box.top>=0&&box.left>=0&&box.right<=innerWidth&&box.bottom<=innerHeight){
   const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)
   if(hit&&!node.contains(hit)&&!hit.contains(node)&&hit.closest('button,a[href],summary,input,select,textarea')){
    const x=box.x+box.width/2,y=box.y+box.height/2
    let scrolled=false
    for(let parent=node.parentElement;parent;parent=parent.parentElement){
     const style=getComputedStyle(parent)
     const clip=parent.getBoundingClientRect()
     if((['auto','scroll'].includes(style.overflowY)&&(y<clip.top||y>clip.bottom))||
      (['auto','scroll'].includes(style.overflowX)&&(x<clip.left||x>clip.right))){
      scrolled=true
      break
     }
    }
    if(scrolled)scrollClipped.push(index)
    else covered=1
   }
  }
  if(clipped||split||covered)flags.push([index,clipped,split,covered])
 })
 const positions=flags.map(([index])=>{
  const node=nodes[index]
  const {x,y,width,height}=node.getBoundingClientRect()
  return [node.tagName,Math.round(x),Math.round(y),Math.round(width),Math.round(height)]
 })
 return {visible,flags,positions,scrollClipped}
}

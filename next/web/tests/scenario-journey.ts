import { test as base, expect } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'

// Observe only numeric F2 screen markers. No fields, addresses, tokens or DOM snapshots.
export const test = base.extend<{ recordJourney: void }>({
 recordJourney: [async ({context}, use, info) => {
  const number=info.title.match(/^Próba (\d{2}) /)?.[1]
  if(!number)throw Error('Missing scenario number')
  const visited=new Set<number>()
  await context.exposeBinding('__recordMailLidoScreen',({frame,page},value:unknown)=>{
   if(frame===page.mainFrame()&&typeof value==='number'&&Number.isInteger(value)&&value>=1&&value<=67)visited.add(value)
  })
  await context.addInitScript(()=>{
   if(window!==window.top||!location.pathname.startsWith('/f2/'))return
   let last=0
   const inspect=()=>{
    const current=Number(document.querySelector('main')?.dataset.screen)
    if(!current||current===last)return
    last=current
    const record=Reflect.get(window,'__recordMailLidoScreen') as ((n:number)=>Promise<void>)|undefined
    if(typeof record==='function')void record(current).catch(()=>{})
   }
   const observer=new MutationObserver(inspect)
   observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-screen']})
   inspect()
  })
  await use()
  mkdirSync('evidence/scenarios',{recursive:true})
  const result={number,screenIds:[...visited],status:info.status,line:info.line}
  writeFileSync('evidence/scenarios/'+number+'-journey.json',JSON.stringify(result))
 },{auto:true}]
})
export { expect }

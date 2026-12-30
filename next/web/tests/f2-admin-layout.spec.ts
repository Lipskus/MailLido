import {test,expect} from '@playwright/test'

test('24/25 · desktop diagnostics, TLS editor and domain table occupy their intended columns',async({page})=>{
 const views:[string,string,number[]][]=[
  ['certyfikaty-tls','.tlsDesk > *',[0,.156,.439,.811]],
  ['siec-i-uslugi-publiczne','.networkDesk > section,.networkDesk > .grid > *',[0,.285,.65]],
  ['domeny','.domainDesk > *',[0,.675]]
 ]
 for(const width of [1440,1586,1920]){
  await page.setViewportSize({width,height:width===1440?900:1080})
  for(const [route,query,edges] of views){
   await page.goto('/f2/#/'+route)
   const columns=page.locator(query)
   await expect(columns).toHaveCount(edges.length)
   await page.evaluate(async()=>{
    const entering=document.getAnimations().filter(a=>a instanceof CSSAnimation&&a.animationName==="appear")
    await Promise.all(entering.map(a=>a.finished))
    await document.fonts.ready
   })
   const boxes=await columns.evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().toJSON()))
   for(const [i,x] of edges.entries()){
    const column=boxes[i]
    expect.soft(Math.abs(column.x/width-x),route+' left '+i+' at '+width).toBeLessThan(.015)
    expect.soft(Math.abs(column.y-boxes[0].y),route+' top '+i).toBeLessThan(3)
    expect.soft(column.right,route+' right '+i).toBeLessThanOrEqual(width+1)
   }
   if(route==='certyfikaty-tls'){
    await expect(page.locator('[name=mode]')).toBeInViewport()
    await expect(page.locator('[data-action=test]')).toBeInViewport()
   }
  }
 }
})

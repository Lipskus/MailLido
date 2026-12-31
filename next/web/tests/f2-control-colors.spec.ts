import {test,expect} from '@playwright/test'

test('27 · etykiety na jednolitym tle na 67 ekranach',async({page})=>{
 test.setTimeout(150000)
 await page.goto('/f2/')
 await page.locator('header [data-action=menu]').click()
 const routes=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')!))
 expect(routes).toHaveLength(67)
 await page.keyboard.press('Escape')
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900})
  for(const [index,route] of routes.entries()){
   await page.goto('/f2/'+route)
   await expect(page.locator('main')).toHaveAttribute('data-screen',String(index+1))
   await page.mouse.move(0,0)
   const result=await page.evaluate(()=>{
    const luminance=(value:string)=>{
     const [r,g,b]=value.match(/[\d.]+/g)!.map(Number).map(n=>n/255)
      .map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
     return .2126*r+.7152*g+.0722*b
    }
    const flags:string[]=[]
    let checked=0
    for(const element of document.querySelectorAll<HTMLElement>('button:not(:disabled),a,summary,select')){
     if(!element.getClientRects().length||!element.innerText.trim())continue
     const color=getComputedStyle(element).color
     let parent=element,background=getComputedStyle(parent).backgroundColor
     while(background==='rgba(0, 0, 0, 0)'&&parent.parentElement){
      parent=parent.parentElement
      background=getComputedStyle(parent).backgroundColor
     }
     if(!background.startsWith('rgb(')||!color.startsWith('rgb('))continue
     const [low,high]=[luminance(color),luminance(background)].sort((a,b)=>a-b)
     const ratio=(high+.05)/(low+.05)
     checked++
     if(ratio<4.5)flags.push([element.dataset.action||element.tagName,color,background,ratio.toFixed(2)].join(' '))
    }
    return {checked,flags}
   })
   expect.soft(result.flags,'widok '+(index+1)+' przy '+width).toEqual([])
   if(index===26)expect(result.checked).toBeGreaterThan(0)
  }
 }
})

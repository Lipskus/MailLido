import {inspectControls} from './f2-controls'
import {test,expect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'

test('27 · 67 direct routes at 360 and 1920 including desktop row density',async({page})=>{
 const audit:{screen:number,width:number,visible:number,flags:number[][]}[]=[]
 const errors:string[]=[]
 page.on('pageerror',error=>errors.push(error.message))
 mkdirSync('evidence/f2',{recursive:true})
 await page.goto('/f2/')
 await page.locator('[data-action="menu"]').click()
 const routes=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')!))
 expect(new Set(routes).size).toBe(67)
 await page.keyboard.press('Escape')
 const metrics:number[][]=[]
 for(const width of [360,1920]){
  const height=width===360?800:1080
  await page.setViewportSize({width,height})
  for(const [index,route] of routes.entries()){
   const screen=index+1
   await page.goto('/f2/'+route)
   const main=page.locator('main')
   await expect(main).toHaveAttribute('data-screen',String(screen))
   await page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
   })
   audit.push({screen:screen,width,...await page.locator('main').evaluate(inspectControls)})
   const actual=await page.evaluate(()=>document.documentElement.scrollWidth)
   expect.soft(actual,'screen '+screen+' at '+width).toBeLessThanOrEqual(width)
   let bottom=0
   if(width===1920&&[3,5,6].includes(screen)){
    const row=main.locator('tbody tr:visible').nth(14)
    await expect(row).toBeVisible()
    const bounds=await row.boundingBox()
    bottom=bounds!.y+bounds!.height
    expect.soft(bottom,'row 15 on screen '+screen).toBeLessThanOrEqual(height)
    await page.screenshot({path:'evidence/f2/1920-'+screen+'.png'})
   }
   metrics.push([screen,width,actual,bottom])
  }
 }
 writeFileSync('evidence/f2/viewport-extremes.json',JSON.stringify(metrics))
 expect(audit).toHaveLength(134)
 writeFileSync('evidence/f2/controls-extremes.json',JSON.stringify(audit))
 expect(errors).toEqual([])
})

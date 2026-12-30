import {expect,type Page} from '@playwright/test'
import {writeFileSync} from 'node:fs'

export async function verifyNarrowReturn(page:Page,nr:string,screen:string,address:string,errors:string[]){
 const main=page.locator('main')
 await page.setViewportSize({width:360,height:800})
 await expect(page).toHaveURL(address)
 await expect(main).toHaveAttribute('data-screen',screen)
 await main.focus()
 await page.keyboard.press('Tab')
 if(await main.locator(':scope > header').count()){
  await expect(page.locator('.skipNavigation')).toBeFocused({timeout:3000})
  await page.keyboard.press('Enter')
 }
 await expect.poll(()=>main.evaluate(el=>{
  const focus=document.activeElement
  if(!focus||focus===el||!el.contains(focus)||focus.closest('header,.skipNavigation'))return false
  const rect=focus.getBoundingClientRect()
  return rect.width>0&&rect.height>0&&rect.bottom>0&&rect.top<innerHeight&&rect.right>0&&rect.left<innerWidth
 }),{timeout:3000,message:'Visible keyboard entry after scenario '+nr}).toBe(true)
 const width=await page.evaluate(()=>document.documentElement.scrollWidth)
 const path='evidence/scenarios/'+nr+'-360'
 await page.screenshot({path:path+'.png',animations:'disabled'})
 writeFileSync(path+'.json',JSON.stringify({nr,screen,width}))
 expect(width,'Narrow return '+nr+' screen '+screen).toBeLessThanOrEqual(360)
 await page.setViewportSize({width:1920,height:1080})
 await expect(main).toHaveAttribute('data-screen',screen)
 await expect(page).toHaveURL(address)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1920)
 expect(errors).toEqual([])
}

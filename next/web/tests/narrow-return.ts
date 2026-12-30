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

// Compare user-visible data before scenario-specific post-reload actions.
// Only category names leave this process, never field values or message text.
export async function readSurface(page:Page):Promise<Record<string,string>>{
 return page.locator('main').evaluate(el=>{
  if(!(el instanceof HTMLElement))throw Error('Missing HTML surface')
  const visible=(item:Element)=>!!item.getClientRects().length
  const fields=Array.from(el.querySelectorAll('input,textarea,select')).filter(visible)
  const controls=Array.from(el.querySelectorAll('button,a')).filter(visible)
  return {
   text:el.innerText.replace(/\s+/g,' ').trim(),
   fields:JSON.stringify(fields.map(node=>{
    const f=node as HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement
    const checked=f instanceof HTMLInputElement&&['checkbox','radio'].includes(f.type)
    return [f.name,checked?f.checked:f.value,f.disabled]
   })),
   actions:JSON.stringify(controls.map(node=>[
    node.getAttribute('data-action'),node.getAttribute('href'),node.matches(':disabled'),
    node.getAttribute('aria-pressed'),node.getAttribute('aria-expanded'),node.classList.contains('current')
   ])),
   panels:JSON.stringify(Array.from(el.querySelectorAll('details,dialog')).filter(visible).map(node=>node.hasAttribute('open')))
  }
 })
}

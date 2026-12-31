import {expect,type Page} from '@playwright/test'
import {inspectControls} from './f2-controls'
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
 // Check the download links in the expanded, interactive state.
 const proofs=main.locator('details.batchLetter')
 if(nr==='35'){
  await expect(proofs).toHaveCount(4)
  for(const proof of await proofs.all()){
   await proof.locator('summary').click()
   await expect(proof.locator('a[download]')).toBeVisible()
  }
 }
 for(const probe of [320,901,1280]){
  await page.setViewportSize({width:probe,height:probe===320?800:960})
  await expect(page).toHaveURL(address)
  await expect(main).toHaveAttribute('data-screen',screen)
  const controls=await main.evaluate(inspectControls)
  const extent=await page.evaluate(()=>document.documentElement.scrollWidth)
  const context='Return '+nr+' screen '+screen+' at '+probe
  expect.soft(extent,context).toBeLessThanOrEqual(probe)
  expect.soft(controls.visible,context).toBeGreaterThan(0)
  expect.soft(controls.flags,context).toEqual([])
 }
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


// Supplement the original action screenshots. Do not mask controls, blur an
// editor, change stored data, reposition scroll containers or inject styles.
export async function settledSurface(page:Page,nr:string,phase:'before'|'after'){
 await page.mouse.move(0,0)
 await expect(page.locator('body > [role=status]')).toBeEmpty({timeout:8000})
 await page.evaluate(async()=>{await document.fonts.ready})
 const name='evidence/scenarios/'+nr+'-settled-'+phase
 const pixels=await page.screenshot({path:name+'.png',fullPage:true,animations:'disabled'})
 return {surface:await readSurface(page),pixels}
}

export async function compareSettled(page:Page,nr:string,before:Buffer,after:Buffer){
 const result=await page.evaluate(async images=>{
  const frames=await Promise.all(images.map(async source=>{
   const image=new Image()
   image.src='data:image/png;base64,'+source
   await image.decode()
   const canvas=document.createElement('canvas')
   canvas.width=image.naturalWidth
   canvas.height=image.naturalHeight
   const ctx=canvas.getContext('2d')!
   ctx.drawImage(image,0,0)
   return ctx.getImageData(0,0,canvas.width,canvas.height)
  }))
  const [a,b]=frames
  if(a.width!==b.width)throw Error('Different widths on reload')
  let pixels=a.width*Math.abs(a.height-b.height)
  for(let i=0;i<Math.min(a.data.length,b.data.length);i+=4){
   if(a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2]||a.data[i+3]!==b.data[i+3])pixels++
  }
  return {width:a.width,heights:[a.height,b.height],pixels}
 },[before.toString('base64'),after.toString('base64')])
 writeFileSync('evidence/scenarios/'+nr+'-settled.json',JSON.stringify({nr,...result}))
 console.log('F2-SETTLED',nr,result.pixels)
}

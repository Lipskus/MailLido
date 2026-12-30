import {chromium,expect,test} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'

// Chromium exposes tab zoom to extension service workers, not to web content.
// Load this minimal fixture only inside an empty Playwright profile.
test('27 · native 200% tab zoom, German task, keyboard and focus return',async({baseURL},info)=>{
 const extension=info.outputPath('zoom-fixture')
 mkdirSync(extension,{recursive:true})
 writeFileSync(extension+'/manifest.json',JSON.stringify({
  manifest_version:3,name:'MailLido local zoom test',version:'1.0',
  background:{service_worker:'zoom.js'}
 }))
 writeFileSync(extension+'/zoom.js','chrome.runtime.onInstalled.addListener(()=>{})')
 const context=await chromium.launchPersistentContext('',{
  channel:'chromium',headless:true,baseURL,viewport:null,
  args:['--window-size=1440,900','--disable-extensions-except='+extension,'--load-extension='+extension]
 })
 try{
  const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:15000})
  const page=context.pages()[0]||await context.newPage()
  await page.goto('/f2/#/moje-konto')
  await page.locator('[name=taskLanguage]').selectOption('Deutsch')
  await page.locator('[name=dark]').check()
  await page.locator('[data-action=save]').first().click()
  await page.goto('/f2/#/poczta/marta')
  const baseline=await page.evaluate(()=>innerWidth)
  const factor=await worker.evaluate(async()=>{
   type Tabs={
    query:(options:{active:boolean})=>Promise<{id:number}[]>
    setZoom:(id:number,zoom:number)=>Promise<void>
    getZoom:(id:number)=>Promise<number>
   }
   const {tabs}=(globalThis as unknown as {chrome:{tabs:Tabs}}).chrome
   const [tab]=await tabs.query({active:true})
   await tabs.setZoom(tab.id,2)
   return tabs.getZoom(tab.id)
  })
  expect(factor).toBe(2)
  await expect.poll(()=>page.evaluate(()=>innerWidth)).toBeLessThanOrEqual(baseline/2+1)
  const trigger=page.locator('.thread [data-action=task]')
  await trigger.focus({timeout:8000})
  await page.keyboard.press('Enter')
  const panel=page.locator('.inbox>.task')
  await expect(panel.locator('[name=number]')).toBeFocused()
  const save=panel.locator('[data-action=saveTask]')
  await expect(save).toHaveText('Aufgabe speichern')
  for(let i=0;i<20&&!await save.evaluate(el=>el===document.activeElement);i++)await page.keyboard.press('Tab')
  await expect(save).toBeFocused()
  await expect(save).toBeInViewport({ratio:0.95})
  const size=await page.evaluate(()=>({width:innerWidth,height:innerHeight,total:document.documentElement.scrollWidth}))
  expect(size.total).toBeLessThanOrEqual(size.width+1)
  console.log('F2-ZOOM',JSON.stringify({baseline,factor,...size}))
  await page.screenshot({path:'evidence/f2/states/27-native-zoom.png',animations:'disabled'})
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
 }finally{await context.close()}
})

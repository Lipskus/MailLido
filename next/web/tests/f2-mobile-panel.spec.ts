import {test,expect} from '@playwright/test'

const choices:[string,string,number][]=[
 ['kampanie/porty','person:8',0],
 ['kolejka-wysylek','batch:1DE',0],
 ['skrzynki','inspectBox:1',0],
 ['domeny','domainRow:2',0],
 ['dziennik-audytu','auditItem:2',0],
 ['certyfikaty-tls','pickTls:4',0],
 ['kopie-zapasowe','pickPair:20261226',1]
]
for(const width of [360,720])test('27 · return to the exact table row at '+width,async({page})=>{
 test.setTimeout(80000)
 await page.setViewportSize({width,height:width===360?800:450})
 for(const [route,key,index] of choices){
  await page.goto('/f2/#/'+route)
  const origin=page.locator('[data-action="'+key+'"]').nth(index)
  await origin.click({timeout:6000})
  const back=page.locator('.detailBack')
  await expect(back,route).toBeFocused()
  await expect(back,route).toBeInViewport()
  if(width===360)await back.click()
  else await page.keyboard.press('Escape')
  await expect(origin,route).toBeFocused()
  await expect(origin,route).toBeInViewport()
  await expect(back).toHaveCount(0)
 }
})

test('27 · agenda details return to the selected record after moving to the next case',async({page})=>{
 test.setTimeout(80000)
 for(const route of ['dzisiaj','tryb-ciemny']){
  await page.goto('/f2/#/'+route)
  const list=page.locator('.scroll:has(#agendaAll)')
  const origin=page.locator('[data-action="agendaItem:1"]')
  const back=page.locator('.detailBack')
  for(const width of [320,360,390,720]){
   await page.setViewportSize({width,height:810})
   expect(await list.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1)
   await origin.click()
   await expect(back).toBeFocused()
   await expect(back).toBeInViewport()
   await page.keyboard.press('Escape')
   await expect(origin).toBeFocused()
   if(route==='tryb-ciemny'){
    await origin.click()
    await page.locator('[data-action="agendaMove:1"]').click()
    const key=await page.locator('tr.chosen [data-agenda]').getAttribute('data-agenda')
    await back.click()
    await expect(page.locator('[data-action="agendaItem:'+key+'"]')).toBeFocused()
   }
  }
 }
})

test('27 · Escape przywraca wiersz z panelu również przy 1024 i 1586 px',async({page})=>{
 test.setTimeout(80000)
 const routes:[string,string,number][]=[...choices,['dzisiaj','agendaItem:1',0],['tryb-ciemny','agendaItem:1',0]]
 for(const width of [1024,1586]){
  await page.setViewportSize({width,height:820})
  for(const [route,key,index] of routes){
   await page.goto('/f2/#/'+route)
   const origin=page.locator('[data-action="'+key+'"]').nth(index)
   if(route==='kampanie/porty'){
    await origin.click()
    await expect(origin).toBeFocused()
   }
   await origin.press('Enter',{timeout:5000})
   const focused=page.locator('main [tabindex="-1"]:focus')
   await expect(focused,route).toHaveCount(1)
   await expect(focused,route).toBeInViewport()
   await page.keyboard.press('Escape')
   await expect(origin,route).toBeFocused()
   await expect(origin,route).toBeInViewport()
  }
 }
})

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

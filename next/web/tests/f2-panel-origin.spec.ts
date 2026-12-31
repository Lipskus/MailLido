import {test,expect} from '@playwright/test'

const views=[
 ['pola-wlasne','pickDefinition:1','.definitionDesk>aside'],
 ['kampanie','campaignRow:0','.campaignDirectory>aside'],
 ['kwalifikacja-odbiorcow','qualificationRow:4','.qualification>aside'],
 ['szablony','libraryPick:1','.templates .module>aside'],
 ['szanse-lista-i-etapy','pickDeal:primary','.dealList>aside'],
 ['stan-systemu','inspectService:6','.systemDesk>aside']
]
for(const width of [360,1440])test('Panel → wiersz · '+width+' px',async({page})=>{
 await page.setViewportSize({width,height:810})
 for(const [route,key,selector] of views){
  await page.goto('/f2/#/'+route)
  const origin=page.locator('[data-action="'+key+'"]').first()
  await origin.click()
  const panel=page.locator(selector)
  const back=panel.locator('.detailBack')
  if(width===360){
   await expect(back).toBeFocused()
   await expect(back).toBeInViewport()
  }else await expect(panel).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(origin).toBeFocused()
  await expect(origin).toBeInViewport()
  await expect(back).toHaveCount(0)
  if(width===360){
   await origin.click()
   await back.click()
   await expect(origin).toBeFocused()
  }
 }
})

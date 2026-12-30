import {test,expect} from '@playwright/test'

test('05/11 · company and contact from a second thread return to its own draft',async({page})=>{
 await page.goto('/f2/#/poczta/marta?list=1')
 const draft=page.locator('.thread [name=draft]')
 const context=page.locator('.inbox>.task>.row').first()
 await draft.fill('Termin dla Klausa')
 for(const name of ['Hafenlogistik GmbH','Otwórz kartę ↗']){
  await context.getByRole('link',{name}).click()
  await expect(page.locator('main')).toContainText('Klaus Weber')
  await page.getByRole('link',{name:'Otwórz wątek'}).click()
  await expect(draft).toHaveValue('Termin dla Klausa')
 }
 await page.goto('/f2/#/poczta/marta?list=0')
 await expect(draft).not.toHaveValue('Termin dla Klausa')
 await expect(context).toContainText('Marta Nowak')
})

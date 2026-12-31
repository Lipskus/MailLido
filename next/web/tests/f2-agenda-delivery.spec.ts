import {test,expect} from '@playwright/test'

for(const route of ['dzisiaj','tryb-ciemny']){
 test('54 · daily totals open matching rows in the account zone · '+route,async({page})=>{
  await page.goto('/f2/#/moje-konto')
  await page.locator('[name=zone]').fill('Asia/Nicosia')
  await page.locator('[data-action=save]').click()
  await page.goto('/f2/#/'+route)
  const selected=page.locator('[data-action="agendaItem:1"]')
  const checked=page.locator('[data-agenda="2"]')
  await selected.click()
  await checked.check()
  const directory=page.locator('.queueHistory')
  const link=(key:string)=>page.locator('[data-day-view="'+key+'"]')
  for(const key of ['today','sent','held']){
   const count=(await link(key).innerText()).split('·').pop()!.trim()
   await link(key).click()
   await expect(directory.locator('h2')).toContainText('· '+count)
   if(key==='today'){
    await expect(directory).toContainText('Asia/Nicosia')
    await expect(directory.locator('tbody tr').first()).toContainText('2025-01-21 10:00')
   }
   if(key==='sent'){
    await expect(directory).toContainText('Wysłane · 140')
    await page.locator('[name=historyTerm]').fill('nieistniejący odbiorca')
    await page.locator('[data-action=historyFilter]').click()
    await expect(directory).toContainText('Wysłane · 0')
   }
   await page.goBack()
   await expect(selected).toBeFocused()
   await expect(checked).toBeChecked()
  }
  await link('sent').click()
  await expect(directory).toContainText('Wysłane · 140')
 })
}

import {test,expect} from '@playwright/test'

test('19: utrata i wznowienie jednej szansy nie przelicza drugiej waluty',async({page})=>{
 const report=async()=>{
  await page.goto('/f2/#/raport-sprzedazy')
  const rows=page.locator('.salesDesk section table').first().locator('tbody tr')
  await expect(rows).toHaveCount(2)
  return rows
 }
 const before=await report()
 const eur=await before.first().innerText()
 await expect(before.last().locator('td')).toHaveText(['PLN','8 000 PLN','0 PLN','0 PLN'])
 for(const lost of [true,false]){
  await page.goto('/f2/#/szansa-sprzedazy')
  if(lost)await page.locator('[name=loss]').fill('Cena')
  await page.locator('[data-action=otherDeal]').click()
  const after=await report()
  await page.reload()
  expect(await after.first().innerText()).toEqual(eur)
  await expect(after.last().locator('td')).toHaveText(['PLN',lost?'0 PLN':'8 000 PLN','0 PLN',lost?'8 000 PLN':'0 PLN'])
 }
})

test('20: odłożenie alertu nie przesuwa spotkania przez północ',async({page})=>{
 await page.clock.setFixedTime(new Date('2025-01-24T22:35:00Z'))
 await page.goto('/f2/#/spotkanie-i-zaproszenia')
 await page.locator('[name=time]').fill('23:45')
 await page.locator('[data-action=save]').click()
 await page.locator('[data-action=snoozeMeeting]').click()
 await page.reload()
 await expect(page.locator('main')).toContainText('Alert odłożony do 2025-01-24T22:45:00.000Z')
 await expect(page.locator('[data-action=snoozeMeeting]')).toHaveCount(0)
 await page.goto('/f2/#/kalendarz')
 await expect(page.locator('main')).toContainText('23:45')
 await expect(page.locator('main')).toContainText('Kontynuacja')
 await page.locator('[data-action^="meet:"]').filter({hasText:'Kontynuacja'}).first().click()
 await expect(page.locator('[name=time]')).toHaveValue('23:45')
 await expect(page.locator('[name=date]')).toHaveValue('2025-01-24')
})

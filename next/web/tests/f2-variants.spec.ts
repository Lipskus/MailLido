import {test,expect} from '@playwright/test'

test('55 · dwie godziny jesienią, luka wiosną i jedna decyzja UTC',async({page})=>{
 await page.goto('/f2/#/nadawcy-i-czas')
 const slot=page.locator('[data-action=slot]')
 const status=page.getByRole('status')
 await slot.click()
 await expect(status).toContainText('Wybierz strefę')
 await page.locator('[name=zone]').selectOption({label:'Europe/Berlin'})
 await slot.click()
 await expect(status).toContainText('dwa razy')
 for(const [option,hour] of [['Pierwsze','00'],['Drugie','01']]){
  await page.locator('[name=fold]').selectOption({label:option})
  await slot.click()
  await page.reload()
  await expect(page.getByText('Jeden termin ·')).toHaveCount(1)
  await expect(page.getByText('Jeden termin ·')).toContainText('2026-10-25T'+hour+':30:00.000Z')
 }
 await page.locator('[name=localSlot]').fill('2026-03-29T02:30')
 await slot.click()
 await expect(status).toContainText('nie istnieje')
 await expect(page.getByText('Jeden termin ·')).toContainText('2026-10-25T01:30')
})

test('59 · dwa oddzielne listy bez usługi publicznej, wznowienie nie dubluje',async({page})=>{
 await page.goto('/f2/#/nowa-kampania')
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:5000})
 await hit('kind:0')
 await page.locator('[name=offline]').check()
 await page.locator('[name=second]').check()
 await hit('signBatch')
 await hit('runBatch')
 await page.reload()
 await hit('runBatch')
 const letters=page.locator('details pre.source')
 await expect(letters).toHaveCount(2)
 for(const [i,address] of ['marta@port.example','biuro@marina.example'].entries()){
  await expect(letters.nth(i)).toHaveText('To: '+address+' Content-Type: text/plain; charset=UTF-8 Przesyłam uzgodniony dokument. Adam Kowalski · Zespół.')
 }
 for(const i of [1,2,3]){
  await hit('kind:'+i)
  await hit('runBatch')
  await expect(page.getByRole('status')).toContainText('niedostępna')
 }
 await expect(letters).toHaveCount(2)
})

test('59 · lista B nie dziedziczy zapisu A, wycofanie przed startem',async({page})=>{
 await page.goto('/f2/#/nowa-kampania')
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:5000})
 await hit('kind:3')
 await page.locator('[name=basis]').check()
 const consent=page.locator('[name=subscription]')
 await consent.check()
 const list=page.locator('[name=listChoice]')
 await list.selectOption({label:'B'})
 await expect(consent).not.toBeChecked()
 await hit('runBatch')
 await expect(page.getByRole('status')).toContainText('Brak zapisu')
 await list.selectOption({label:'A'})
 await expect(consent).toBeChecked()
 await hit('signBatch')
 await consent.uncheck()
 await hit('runBatch')
 await expect(page.getByRole('status')).toContainText('Brak zapisu')
 await expect(page.locator('details pre.source')).toHaveCount(0)
})

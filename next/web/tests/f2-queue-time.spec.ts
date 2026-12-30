import {test,expect} from '@playwright/test'

for(const zone of ['Europe/Warsaw','Europe/Berlin']){
 test('55 · Filtr kolejki i termin odbiorcy · '+zone,async({page})=>{
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  const day=page.locator('[data-action="queueDay:1"]')
  const save=page.locator('[data-action="slot"]')
  const main=page.locator('main')
  await page.goto('/f2/#/kolejka-wysylek')
  await day.click()
  await page.goto('/f2/#/nadawcy-i-czas')
  await expect(main).toContainText('Nie wybrano terminu')
  await main.locator('[name=zone]').selectOption({label:zone})
  await main.locator('[name=localSlot]').fill('2026-10-25T02:30')
  await save.click()
  await expect(page.locator('[role=status]')).toContainText('dwa razy')
  for(const [fold,hour] of [['Pierwsze','00'],['Drugie','01']]){
   await main.locator('[name=fold]').selectOption({label:fold})
   await save.click()
   await expect(main).toContainText('2026-10-25T'+hour+':30:00.000Z')
  }
  await page.goto('/f2/#/kolejka-wysylek')
  await expect(day).toHaveClass(/primary/)
  for(const action of ['queueDay:all','queueDay:0','queueSearch']){
   await page.locator('[data-action="'+action+'"]').first().click()
  }
  await page.goto('/f2/#/nadawcy-i-czas')
  await expect(main).toHaveAttribute('data-screen','24')
  await page.reload()
  const utc='2026-10-25T01:30:00.000Z'
  await expect(main).toContainText(utc)
  await main.locator('[name=localSlot]').fill('2026-03-29T02:30')
  await save.click()
  await expect(page.locator('[role=status]')).toContainText('nie istnieje')
  await page.reload()
  await expect(main).toContainText(utc)
  expect(errors).toEqual([])
 })
}

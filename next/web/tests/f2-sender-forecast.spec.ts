import {test, expect} from '@playwright/test'

test('55 · distinguish the two New York instants in the operator’s Nicosia time zone',async({page})=>{
 await page.goto('/f2/#/moje-konto')
 await page.locator('[name=zone]').fill('Asia/Nicosia')
 await page.locator('[data-action=save]').click()
 await page.goto('/f2/#/nadawcy-i-czas')
 await page.locator('[name=zone]').selectOption('America/New_York')
 await page.locator('[name=localSlot]').fill('2026-11-01T01:30')
 const save=page.locator('[data-action=slot]')
 await save.click()
 await expect(page.getByRole('status')).toContainText('dwa razy')
 for(const [fold,utc,local] of [['Pierwsze','05','07'],['Drugie','06','08']]){
  await page.locator('[name=fold]').selectOption(fold)
  await save.click()
  await page.reload()
  const result=page.locator('.savedSlot')
  await expect(result).toHaveCount(1)
  await expect(result).toContainText('2026-11-01T'+utc+':30:00.000Z')
  await expect(result).toContainText('Operator · Asia/Nicosia · 2026-11-01T'+local+':30')
 }
})

test('56 · regional closure recomputes forecast and leaves missing year without effects',async({page})=>{
 await page.goto('/f2/#/nadawcy-i-czas')
 const rows=page.locator('.weekForecast tbody tr')
 const total=rows.last().locator('td')
 await expect(total).toHaveText(['Razem','60','60','120'])
 await page.locator('[name=region]').selectOption('DE')
 await page.locator('[data-action=holiday]').click()
 await expect(rows.first().locator('td')).toHaveText(['Pon 20 sty','13','0','13'])
 await expect(total).toHaveText(['Razem','60','53','113'])
 await expect(page.locator('.weekForecast')).toContainText('Poza planem · 7')
 await page.locator('[name=year]').fill('2028')
 await page.locator('[data-action=holiday]').click()
 await page.reload()
 await expect(total).toHaveText(['Razem','60','53','113'])
 await page.locator('[data-action=restoreMonday]').click()
 await expect(total).toHaveText(['Razem','60','60','120'])
})

test('55 · each sender address fits one line on narrow screens',async({page})=>{
 await page.goto('/f2/#/nadawcy-i-czas')
 const senders=page.locator('.scheduleDesk button[data-action^="boxLimits:"]')
 await expect(senders).toHaveCount(2)
 for(const width of [320,360,390,768]){
  await page.setViewportSize({width,height:800})
  for(const sender of await senders.all()){
   const lines=await sender.evaluate(button=>{
    const range=document.createRange()
    range.selectNodeContents(button)
    return range.getClientRects().length
   })
   expect(lines).toBe(1)
   await sender.click({trial:true})
  }
 }
})

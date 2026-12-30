import {test,expect} from '@playwright/test'

test('19 · closed result overrides forecast and reopening preserves explicit blank values',async({page})=>{
 await page.goto('/f2/#/szanse-lista-i-etapy')
 const row=page.locator('tr:has([data-action="pickDeal:primary"])')
 const chance=page.locator('[name=chance]')
 const close=page.locator('[name=close]')
 const change=async(stage:string)=>{
  await page.locator('[name=stage]').selectOption(stage)
  await page.locator('[data-action="moveDeal:primary"]').click()
 }
 await expect(row).toContainText('15.03.2025')
 await expect(chance).toHaveValue('60')
 await chance.fill('0')
 await close.fill('')
 await page.locator('[data-action="forecast:primary"]').click()
 await change('Wygrane')
 await page.reload()
 await expect(row.locator('td').nth(5)).toHaveText('100%')
 await expect(chance).toHaveCount(0)
 await expect(page.locator('.dealList aside')).toContainText('Wynik · Wygrane')
 await change('Oferta')
 await expect(chance).toHaveValue('0')
 await expect(close).toHaveValue('')
 await expect(row.locator('td').nth(5)).toHaveText('0%')
 await expect(row.locator('td').nth(6)).toHaveText('—')
})

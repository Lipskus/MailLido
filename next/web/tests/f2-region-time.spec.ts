import {test,expect} from '@playwright/test'

test('56 · regional closure keeps every unaffected slot and can be reversed',async({page})=>{
 const plan='/f2/#/kolejka-wysylek',calendar='/f2/#/nadawcy-i-czas'
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:6000})
 const recipients=async()=>{
  await page.goto(plan)
  await hit('batch:1PL')
  await hit('drill:1PL')
  const rows=page.locator('.dispatchRows section tbody tr')
  const read=()=>rows.evaluateAll(items=>items.map(row=>[row.children[1].textContent,row.children[0].textContent]))
  const first=await read()
  await hit('queueNext')
  return [...first,...await read()]
 }
 const original=await recipients()
 expect(original).toHaveLength(13)
 await page.goto(calendar)
 await page.locator('[name=region]').selectOption('DE')
 await hit('holiday')
 await expect(page.locator('main')).toContainText('Wtorek')
 await page.reload()
 expect(await recipients()).toEqual(original)
 await page.goto(calendar)
 await hit('restoreMonday')
 await page.goto(plan)
 await hit('queueDay:all')
 await expect(page.locator('[data-action="batch:1DE"]')).toBeVisible()
 await expect(page.locator('[data-action="batch:1PL"]')).toBeVisible()
})

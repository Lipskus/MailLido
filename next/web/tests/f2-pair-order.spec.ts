import {test,expect} from '@playwright/test'

test('26 · one sort order for CRM and public copies retains the selected pair',async({page})=>{
 await page.goto('/f2/#/kopie-zapasowe')
 const hit=(k:string)=>page.locator('[data-action="'+k+'"]').first().click({timeout:6000})
 await hit('pickPair:20261227')
 await hit('sortPairs:EDGE')
 await page.reload()
 const selected=page.locator('.pairSummary')
 await expect(selected).toContainText('CRM-20261227')
 await expect(selected).toContainText('EDGE-20261227')
 await expect(selected).toContainText('27.12.2026 02:06')
 await expect(selected).toContainText('27.12.2026 02:04')
 const first=page.locator('.pairArchive tbody tr:first-child')
 await expect(first).toHaveText([/25.12.2026/,/25.12.2026/])
 await hit('sortPairs:CRM')
 await expect(first).toHaveText([/28.12.2026/,/28.12.2026/])
 await expect(page.locator('.pairArchive th[aria-sort=descending]')).toHaveCount(2)
 await expect(selected).toContainText('EDGE-20261227')
})

test('39, 55, 65 · desktop navigation pictograms keep the links accessible',async({page})=>{
 await page.setViewportSize({width:1301,height:900})
 for(const route of ['raport-sprzedazy','kopie-zapasowe','pierwszy-dzien']){
  await page.goto('/f2/#/'+route)
  const nav=page.locator('main>header')
  await expect(nav.locator('a>svg[aria-hidden=true]')).toHaveCount(8)
  await expect(nav.getByRole('link',{name:'Kontakty',exact:true})).toBeVisible()
  expect(await nav.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBeTruthy()
 }
})

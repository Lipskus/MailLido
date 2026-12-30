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

test('01, 39, 55, 65 · shared navigation keeps the same labels, destinations and brand',async({page})=>{
 await page.setViewportSize({width:1301,height:900})
 const nav=page.locator('main>header')
 const signature=()=>nav.locator('a').evaluateAll(nodes=>nodes.map(el=>[el.getAttribute('href'),el.textContent,el.querySelector('img')?.getAttribute('src'),el.querySelectorAll('svg').length]))
 await page.goto('/f2/#/poczta/marta')
 const baseline=await signature()
 expect(baseline).toHaveLength(9)
 for(const route of ['raport-sprzedazy','kopie-zapasowe','pierwszy-dzien']){
  await page.goto('/f2/#/'+route)
  await expect(nav.getByRole('link',{name:'Kontakty',exact:true})).toBeVisible()
  expect(await signature()).toEqual(baseline)
  expect(await nav.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBeTruthy()
 }
})

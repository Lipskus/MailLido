import {test, expect} from '@playwright/test'

test.use({viewport:{width:1440,height:900}})
test('19 · deal ordering keeps currencies separate, unknown chances last and selection on reload',async({page})=>{
 await page.goto('/f2/#/szanse-lista-i-etapy')
 const table=page.locator('.dealList section tbody')
 await expect(table.locator('tr')).toHaveCount(10)
 await expect(table.locator('tr').last()).toBeInViewport({ratio:.99})
 await page.selectOption('[name=dealSize]','25')
 const selected=page.locator('[data-compare-deal=primary]')
 await selected.check()
 const sort=(key:string)=>page.locator('[data-action="sortDeals:'+key+'"]').click()
 for(const [key,col,first,last] of [
  ['amount',4,'3 000 EUR','8 000 PLN'],['amount',4,'12 000 EUR','8 000 PLN'],
  ['chance',6,'20%','—'],['chance',6,'100%','—']
 ] as const){
  await sort(key)
  const cells=table.locator('tr td:nth-child('+col+')')
  await expect(cells.first()).toHaveText(first)
  await expect(cells.last()).toHaveText(last)
 }
 await page.reload()
 await expect(page.locator('th[aria-sort=descending]')).toContainText('Prawd.')
 await expect(selected).toBeChecked()
 for(const key of ['stage','owner','firm','contact']){
  await sort(key)
  await expect(page.locator('th[aria-sort=ascending] [data-action="sortDeals:'+key+'"]')).toBeVisible()
  await expect(selected).toBeChecked()
 }
})

test('19 · sales stage names fit without a broken word on desktop',async({page})=>{
 await page.goto('/f2/#/szanse-lista-i-etapy')
 await page.selectOption('[name=dealSize]','25')
 const names=page.locator('.dealList td .dealStage')
 await expect(names).toHaveCount(22)
 for(const width of [1280,1440,1586,1920]){
  await page.setViewportSize({width,height:900})
  expect(await names.evaluateAll(stages=>stages.every(stage=>{
   const range=document.createRange()
   range.selectNodeContents(stage)
   return range.getClientRects().length===1 && stage.scrollWidth<=stage.clientWidth+1
  }))).toBeTruthy()
 }
})

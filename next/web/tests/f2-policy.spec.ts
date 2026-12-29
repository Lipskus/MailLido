import {test, expect} from '@playwright/test'

for (const [kind,label] of ['Korespondencja','Cold mailing','Marketing','Newsletter'].entries()){
 test('F2 59 · '+label+' · kontrola przed zapisem kopii',async({page})=>{
  await page.goto('/f2/#/nowa-kampania')
  const act=(k:string)=>page.locator('[data-action="'+k+'"]').click()
  const main=page.locator('main')
  const toggle=(name:string)=>page.locator('[name="'+name+'"]').click()
  await act('kind:'+kind)
  await toggle('offline')
  await act('signBatch')
  await act('runBatch')
  if(kind===0){
   await expect(page.locator('details .source')).toHaveCount(1)
   await expect(page.locator('details .source')).not.toContainText('https://')
  }else{
   await expect(main).toContainText('Odbiornik lokalny · 0')
   await toggle('offline')
   await act('signBatch')
   await expect(page.getByRole('status')).toContainText('Niepotwierdzona')
   await toggle('basis')
   if(kind===3){
    await toggle('subscription')
    await act('signBatch')
    await toggle('subscription')
    await act('runBatch')
    await expect(main).toContainText('Odbiornik lokalny · 0')
    await toggle('subscription')
    await page.locator('[name=listChoice]').selectOption({label:'B'})
    await expect(main).toContainText('Brak zapisu na listę B')
    await page.locator('[name=listChoice]').selectOption({label:'A'})
   }
   if(kind===1)await page.locator('[name=language]').selectOption({label:'DE'})
   await act('signBatch')
   await act('runBatch')
  }
  await act('runBatch')
  await expect(page.locator('details .source')).toHaveCount(1)
  await expect(page.locator('details .source')).toContainText('Content-Type: text/plain')
  if(kind===1){
   await expect(page.locator('details .source')).toContainText('Antworten Sie mit STOP')
   await expect(page.locator('details .source')).not.toContainText('<html')
  }
  await toggle('all')
  await act('runBatch')
  await expect(page.getByRole('status')).toContainText('Zakaz całej wysyłki')
  await page.reload()
  await expect(page.locator('details .source')).toHaveCount(1)
 })
}

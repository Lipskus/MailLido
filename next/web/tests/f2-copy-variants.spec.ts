import {test,expect,type Page} from '@playwright/test'

const hit=(page:Page,key:string)=>page.locator('[data-action="'+key+'"]:visible').first().click()
const field=(page:Page,key:string)=>page.locator('main [name="'+key+'"]').first()

test('12 · quarantine and address validation leave the reply untouched',async({page})=>{
 await page.goto('/f2/#/poczta/marta')
 await field(page,'draft').fill('Prywatna odpowiedź')
 await field(page,'forwardTo').fill('błędny adres')
 await field(page,'forward').fill('Do przekazania')
 await hit(page,'blockFile')
 await page.reload()
 await hit(page,'forwardMail')
 await expect(page.getByRole('status')).toContainText('kwarantannie')
 await hit(page,'unblockFile')
 await hit(page,'forwardMail')
 await expect(page.getByRole('status')).toContainText('Podaj adres')
 await expect(field(page,'forward')).toHaveValue('Do przekazania')
 await field(page,'forwardTo').fill('port@marina.example')
 await hit(page,'forwardMail')
 await page.reload()
 await expect(field(page,'forward')).toHaveValue('')
 await expect(field(page,'draft')).toHaveValue('Prywatna odpowiedź')
})

test('16 · cancel leaves zero events, repeated visit after confirmation leaves one',async({page})=>{
 const publicPage='/f2/#/rezygnacja'
 const network='/f2/#/siec-i-uslugi-publiczne'
 await page.goto(publicPage)
 await hit(page,'cancel')
 await page.goto(network)
 await expect(page.locator('main')).toContainText('Potwierdzone decyzje: 0')
 await page.goto(publicPage)
 await hit(page,'unsubscribe')
 await page.reload()
 await expect(page.locator('main')).toContainText('Rezygnacja zapisana')
 await expect(page.locator('[data-action=unsubscribe]')).toHaveCount(0)
 await page.goto(network)
 await expect(page.locator('main')).toContainText('Potwierdzone decyzje: 1')
})

test('45 · separate forms of address, unresolved fields and blocked DE sample',async({page})=>{
 await page.goto('/f2/#/tresc-i-kroki')
 const preview=page.locator('.variantSamples pre')
 await hit(page,'variantCheck')
 await expect(preview).toHaveCount(2)
 await expect(preview.first()).toContainText('Dzień dobry Pani Marto')
 await expect(preview.last()).toContainText('Dzień dobry,')
 await expect(preview.last()).not.toContainText('Marto')
 for(const name of ['subject','text']){
  const input=field(page,name)
  const value=await input.inputValue()
  await input.fill(value+' {{brak}}')
  await hit(page,'save')
  await expect(page.getByRole('status')).toContainText('pole personalizacji')
  await input.fill(value)
 }
 await field(page,'version').selectOption('DE')
 await hit(page,'variantCheck')
 await page.reload()
 await expect(preview).toHaveCount(0)
 await expect(page.locator('main')).toContainText('Brak pola w DE')
})

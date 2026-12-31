import {test,expect} from '@playwright/test'
const variants: [string,Record<string,string>][]=[
 ['Zainteresowanie',{dealName:'Oferta dla terminalu',quickWhen:'2027-01-21'}],
 ['Telefon',{quickPhone:'555123',quickWhen:'2027-01-21T11:00'}],
 ['Materiały',{quickBody:'Cennik portowy'}],
 ['Odmowa',{quickReason:'Brak budżetu'}],
 ['Sprzeciw',{quickReason:'Prośba adresata'}],
 ['Polecenie',{quickName:'Anna Port',quickEmail:'ada@port.example'}]
]
for(const [n,[label,fields]] of variants.entries()){
 test('47 · '+label+' na stronie 3 bez wysyłki',async({page})=>{
  const hit=(key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:5000})
  await page.goto('/f2/#/poczta/marta')
  await hit('mailSize')
  await hit('mailPage:1')
  await hit('mailPage:2')
  await expect(page.locator('.thread')).toContainText('Marie Fischer')
  await hit('quickMenu')
  await hit('quickPick:'+n)
  for(const [name,value] of Object.entries(fields))await page.locator('dialog [name="'+name+'"]').fill(value)
  await hit('quickSave:'+n)
  await expect(page.locator('dialog')).not.toBeVisible()
  await page.reload()
  await expect(page.locator('.threadExtras')).toContainText(label+' · ')
  await expect(page.locator('.thread .messageBody')).toHaveCount(0)
  if(n===2)await expect(page.locator('[name=draft]')).toHaveValue('Cennik portowy')
  if(n===1)await expect(page.locator('[name=number]').first()).toHaveValue('555123')
  await hit('quickMenu')
  await hit('quickPick:'+n)
  await expect(page.locator('dialog')).toContainText('Zapisano')
  await expect(page.locator('dialog [data-action^=quickSave]')).toHaveCount(0)
  await hit('close')
  await hit('next')
  await expect(page.locator('.thread')).toContainText('Wojciech Szymański')
  await expect(page.locator('.list')).toContainText('Strona 3')
 })
}
test('47 · third page offers shared materials only and keeps the selected version in the editor',async({page})=>{
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]:visible').first().click()
 await page.goto('/f2/#/poczta/marta')
 for(const k of ['mailSize','mailPage:1','mailPage:2','quickMenu','quickPick:2'])await hit(k)
 const docs=page.locator('dialog [name=quickDocument]')
 await expect(docs).not.toContainText('Oferta_Port_')
 await expect(docs).not.toContainText('Plan.pdf')
 await expect(docs).not.toContainText('Umowa_Wdrozenie_wzor')
 await docs.selectOption({label:'Prezentacja_MarinaKeeper.pdf · 1 · PL · 5,8 MB'})
 await page.locator('dialog [name=quickBody]').fill('Materiały do rozmowy')
 await hit('quickSave:2')
 await page.reload()
 await hit('expand')
 await expect(page.locator('dialog')).toContainText('Prezentacja_MarinaKeeper.pdf')
 await expect(page.locator('dialog [name=draft]')).toHaveValue('Materiały do rozmowy')
 await hit('close')
 await expect(page.locator('.thread .messageBody')).toHaveCount(0)
 await hit('next')
 await expect(page.locator('.thread')).toContainText('Wojciech Szymański')
 await expect(page.locator('.thread')).not.toContainText('Prezentacja_MarinaKeeper.pdf')
})

for(const all of [false,true])test('47 · scope of an objection survives reload on page three · '+all,async({page})=>{
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]:visible').first().click()
 await page.goto('/f2/#/poczta/marta')
 for(const k of ['mailSize','mailPage:1','mailPage:2','quickMenu','quickPick:4'])await hit(k)
 const scope=all?'Cała poczta wychodząca':'Marketing'
 await page.locator('dialog [name=quickScope]').selectOption(scope)
 await page.locator('dialog [name=quickReason]').fill('Prośba adresata')
 await hit('quickSave:4')
 await page.reload()
 await expect(page.locator('.threadExtras')).toContainText(scope)
 await page.locator('.thread [name=draft]').fill('Odpowiedź na zgłoszenie')
 await hit('send')
 if(all){
  await expect(page.getByRole('status')).toContainText('Wysyłka zablokowana')
  await expect(page.locator('.thread [name=draft]')).toHaveValue('Odpowiedź na zgłoszenie')
  await expect(page.locator('.thread .messageBody')).toHaveCount(0)
 }else await expect(page.locator('.thread .messageBody')).toHaveCount(1)
 await page.goto('/f2/#/blokady-i-archiwum')
 await page.locator('[name=blockScope]').selectOption(all?'Wszystkie':'Marketing')
 await hit('filterBlocks')
 await expect(page.locator('[data-action="pickBlock:person-8"]')).toBeVisible()
})

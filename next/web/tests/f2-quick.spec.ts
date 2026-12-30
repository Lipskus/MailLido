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
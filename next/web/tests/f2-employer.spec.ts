import {test,expect} from '@playwright/test'

test('30 · current employer and previous Port opportunity stay separate after reload',async({page})=>{
 const main=page.locator('main')
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 const save=()=>main.locator('[data-action="save"]').first().click()
 const employer=main.locator('[name=affiliation]')
 await save()
 await expect(main).not.toContainText('Port → Port')
 const company='Druga Marina & Synowie <PL>'
 await employer.fill(company)
 await save()
 await expect(main).toContainText('Port → '+company)
 await page.reload()
 const row=main.locator('tr').filter({hasText:'Marta Nowak'}).first()
 await expect(row).toContainText(company)
 await expect(row.locator('a[href*="karta-firmy"]')).toHaveCount(0)
 await row.locator('a[href*="kontakty/marta"]').first().click()
 await expect(main).toHaveAttribute('data-screen','2')
 const profile=main.locator('.contact>aside').first()
 await expect(profile).toContainText(company)
 await expect(profile).not.toContainText('Usługi portowe')
 await expect(profile.locator('a[href*="karta-firmy"]')).toHaveText('Port ↗')
 await expect(main).toContainText('Szansa sprzedaży · Port')
})

test('30 · choosing the historic proposal again does not release it to the new employer',async({page})=>{
 const choose=(key:string)=>page.locator('[data-action="'+key+'"]').first().click({timeout:6000})
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 await page.locator('[name=affiliation]').fill('Marina')
 await page.locator('[name=mail]').fill('marta@marina.example')
 await choose('save')
 await page.goto('/f2/#/materialy')
 await page.reload()
 for(const key of ['attach','oldFile','fileRow:3','addMaterial:3']){
  await choose(key)
  if(key!=='fileRow:3')await expect(page.getByRole('status')).toContainText('Oferta Portu wymaga')
  await expect(page.locator('main')).toHaveAttribute('data-screen','15')
 }
 await choose('fileRow:6')
 await choose('addMaterial:6')
 await expect(page.locator('[name=to]')).toHaveValue('marta@marina.example')
 await expect(page.locator('main')).toContainText('Cennik_MarinaKeeper_2025.pdf')
})

for(const field of ['cc','bcc']){
 test('53 · a second selection checks unrelated '+field+' recipients too',async({page})=>{
  await page.goto('/f2/#/nowa-wiadomosc')
  await page.locator('[name='+field+']').fill('inna@port.example')
  await page.goto('/f2/#/materialy')
  await page.locator('[data-action=attach]').click()
  await expect(page.getByRole('status')).toContainText('Sprawdź Do, DW i UDW')
  await page.goto('/f2/#/nowa-wiadomosc')
  await expect(page.locator('[data-action=detach]')).toHaveCount(0)
  await expect(page.locator('[name='+field+']')).toHaveValue('inna@port.example')
 })
}

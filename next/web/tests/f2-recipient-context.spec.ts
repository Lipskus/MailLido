import {test,expect} from '@playwright/test'
test('06: wybór jednej z dwóch osób i drugiej firmy nie miesza historii',async({page})=>{
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 await page.locator('[data-action="choose:1"]').click()
 const history=page.locator('#recipientPanel')
 await expect(history).toContainText('Odbiór dokumentów')
 await expect(history).not.toContainText('Odpowiedź Marty')
 await expect(history).not.toContainText('Wniosek o cennik')
 await page.locator('[name=to]').fill('anna@marina.example')
 await page.reload()
 await expect(history).toContainText('Marina')
 await expect(history).not.toContainText('Odbiór dokumentów')
 await page.locator('[name=to]').fill('zakupy@port.example')
 await expect(history).toContainText('Wniosek o cennik')
})
for(const address of [true,false]){
 test('30/53: ochrona załącznika po zmianie '+(address?'adresu':'pracodawcy'),async({page})=>{
  const hit=(key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:5000})
  await page.goto('/f2/#/materialy')
  await hit('attach')
  await page.locator('[name=body]').fill('Dokument dla Portu')
  if(address)await page.locator('[name=to]').fill('anna@marina.example')
  else{
   await page.goto('/f2/#/kontakty-i-edycja-osoby')
   await page.locator('[name=affiliation]').fill('Nowa firma')
   await hit('save')
   await page.goto('/f2/#/nowa-wiadomosc')
  }
  await page.reload()
  await hit('compose')
  await expect(page.getByRole('status')).toContainText('Usuń załącznik')
  await expect(page.locator('[name=body]')).toHaveValue('Dokument dla Portu')
  await hit('detach')
  await expect(page.locator('[data-action=detach]')).toHaveCount(0)
 })
}

for(const copy of ['cc','bcc']){
 test('53: zmiana '+copy+' wymaga ponownego wyboru pliku',async({page})=>{
  const hit=(key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:5000})
  await page.goto('/f2/#/materialy')
  await hit('attach')
  await page.locator('[name=body]').fill('Kopia dla biura')
  await page.locator('[name='+copy+']').fill('biuro@port.example')
  await page.reload()
  await hit('compose')
  await expect(page.getByRole('status')).toContainText('Usuń załącznik')
  await hit('detach')
  await page.goto('/f2/#/materialy')
  await hit('attach')
  await expect(page.locator('[name='+copy+']')).toHaveValue('biuro@port.example')
  await hit('compose')
  await expect(page).toHaveURL(/sent=1/)
 })
}

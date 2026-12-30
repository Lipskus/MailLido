import {test,expect} from '@playwright/test'

test('19 · contact card reflects a loss and reopening and shows one size for the same offer',async({page})=>{
 const profile='/f2/#/kontakty/marta'
 const deal='/f2/#/szansa-sprzedazy'
 await page.goto(profile)
 const meter=page.getByRole('progressbar',{name:'Etap szansy'})
 await expect(meter).toHaveAttribute('aria-valuenow','3')
 await expect(page.locator('.contactHistory')).toContainText('2,1 MB')
 await expect(page.locator('.contact aside').last()).toContainText('2,1 MB')
 await page.goto(deal)
 await page.locator('[data-action=lost]').click()
 await page.locator('dialog [name=lostReason]').fill('Zmiana terminu')
 await page.locator('dialog [data-action="confirmLoss:primary"]').click()
 await page.goto(profile)
 await page.reload()
 await expect(meter).toHaveAttribute('aria-valuetext','Przegrane')
 await expect(meter.locator('.closedLost')).toHaveCount(5)
 await page.goto(deal)
 await page.locator('[data-action=reopenPrimary]').click()
 await page.goto(profile)
 await expect(meter).toHaveAttribute('aria-valuetext','Oferta')
 await expect(meter.locator('.reached')).toHaveCount(3)
})

test('30 · changing employer blocks copying the Port offer and hides the new employer’s contact details',async({page})=>{
 const sales='/f2/#/szansa-sprzedazy'
 await page.goto(sales)
 await expect(page.locator('[data-action=resendOffer]')).toBeVisible()
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 await page.locator('[name=affiliation]').fill('Nabrzeże')
 await page.locator('[name=mail]').fill('nowy@nabrzeze.example')
 await page.locator('[name=phone]').fill('123456789')
 await page.locator('main [data-action=save]').click()
 await page.goto(sales)
 await page.reload()
 await expect(page.locator('[data-action=resendOffer]')).toHaveCount(0)
 const card=page.locator('.triple')
 await expect(card).toContainText('Dawny kontakt')
 await expect(card).not.toContainText('nowy@nabrzeze.example')
 await expect(card).not.toContainText('123456789')
 await expect(card).toContainText('Wersja 2 · kopie: 1')
 await expect(card).toContainText('12 000 EUR')
})

test('19 · notes and drafts stay on the selected opportunity when switching currency and activity type',async({page})=>{
 const sales='/f2/#/szansa-sprzedazy'
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]').first().click({timeout:6000})
 await page.goto(sales)
 await hit('dealActivity:3')
 const note=page.locator('[name=opportunityNote]')
 await note.fill('Tylko EUR')
 await hit('dealActivity:1')
 await expect(page.locator('.dealActivity')).not.toContainText('Tylko EUR')
 await hit('dealActivity:3')
 await expect(note).toHaveValue('Tylko EUR')
 await hit('saveDealNote')
 await page.reload()
 await expect(page.locator('.dealActivity .event')).toHaveCount(1)
 await expect(page.locator('.dealActivity')).toContainText('Tylko EUR')
 await page.goto(sales+'?offer=pln')
 await expect(page.locator('main')).not.toContainText('Tylko EUR')
 await page.goBack()
 await expect(page.locator('.dealActivity')).toContainText('Tylko EUR')
})

test('19 · sales search respects the historical employer for both Port offers',async({page})=>{
 const find=async(value:string)=>{
  await page.locator('[name=salesText]').fill(value)
  await page.locator('[data-action=findDeals]').click()
 }
 const list='/f2/#/szanse-lista-i-etapy'
 await page.goto(list)
 await find('marta@port.example')
 await expect(page.locator('[data-compare-deal=primary]')).toBeVisible()
 await expect(page.locator('[data-compare-deal=second]')).toBeVisible()
 await page.locator('[data-action=clearDeals]').click()
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 await page.locator('[name=affiliation]').fill('Nabrzeże')
 await page.locator('[name=mail]').fill('nowy@nabrzeze.example')
 await page.locator('[name=phone]').fill('123456789')
 await page.locator('main [data-action=save]').click()
 await page.goto(list)
 await page.reload()
 for(const key of ['primary','second']){
  const row=page.locator('tr:has([data-compare-deal="'+key+'"])')
  await expect(row).toContainText('Dawny kontakt · Port')
  await expect(row).not.toContainText('nowy@nabrzeze.example')
  await expect(row).not.toContainText('123456789')
 }
 await find('nowy@nabrzeze.example')
 await expect(page.locator('[data-compare-deal]')).toHaveCount(0)
})

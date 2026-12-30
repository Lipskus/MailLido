import {test,expect} from '@playwright/test'

test('01 · five outcomes in one cohort survive reload and keep the original denominator',async({page})=>{
 const go=(route:string)=>page.goto('/f2/#/'+route)
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]:visible').first().click()
 const field=(name:string)=>page.locator('[name="'+name+'"]').first()
 const main=page.locator('main')
 const decisions=[
  [0,'Telefon','Piątek po 12'],
  [6,'Cennik','Cennik do porównania'],
  [16,'Odmowa','Tylko ta oferta'],
  [30,'Sprzeciw','Proszę nie pisać'],
  [50,'Polecenie','Jan z portu'],
 ] as const
 for(const [id,kind,note] of decisions){
  await go('raport-kampanii')
  await hit('goReply:'+id)
  await field('decision').selectOption(kind)
  await field('decisionNote').fill(note)
  if(kind==='Polecenie'){
   await field('referral').fill('marta@port.example')
   await hit('classify:'+id)
   await expect(page.getByRole('status')).toContainText('już istnieje')
   await field('referral').fill('jan@port.example')
  }
  await hit('classify:'+id)
  await page.reload()
  await expect(page.locator('.results aside')).toContainText(note)
  if(kind==='Cennik'){
   await page.getByText('Otwórz prośbę o cennik').click()
   await hit('draftPrice')
   await hit('quickPick:0')
   await field('dealName').fill('Cennik · rozmowa z portem')
   await field('quickWhen').fill('2025-01-28')
   await hit('quickSave:0')
   await hit('send')
   await hit('checkPrice')
   await page.reload()
   await expect(main).toContainText('Kontrola · wtorek')
   await expect(main).toContainText('Wysłano cennik · Cennik_v2.pdf')
   await expect(page.locator('.messageBody')).toHaveCount(1)
  }
 }
 await go('raport-kampanii')
 await expect(main).toContainText('5 / 80 · 6,25%')
 for(const [id,kind] of decisions)await expect(page.locator('tr').filter({has:page.locator('[data-action="goReply:'+id+'"]')})).toContainText(kind)
 await go('blokady-i-archiwum')
 await expect(page.locator('tr').filter({hasText:'Odbiorca 31'})).toContainText('STOP')
 await go('kontakty-i-edycja-osoby')
 await expect(page.locator('tr').filter({hasText:'Jan z portu'})).toHaveCount(1)
})

import {test,expect} from '@playwright/test'

for(const blocked of [true,false]){
 test('57 · własny zestaw, osobna decyzja i powtórzenie · blokada '+blocked,async({page})=>{
  const hit=(key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:5000})
  await page.goto('/f2/#/moje-konto')
  await page.locator('[name=bundleLabel]').fill('Kwalifikacja po rozmowie')
  await page.locator('[name=bundleOrder]').selectOption({label:'Szansa → Telefon'})
  await hit('keepBundle')
  if(blocked){
   await page.goto('/f2/#/role-i-uprawnienia')
   await hit('withdraw')
  }
  await page.goto('/f2/#/poczta/marta')
  await expect(page.locator('[data-action=bundle]')).toHaveText('Kwalifikacja po rozmowie')
  await hit('bundle')
  await expect(page.locator('[data-action=saveTask]')).toHaveText('Zapisz zadanie')
  if(blocked){
   await expect(page.locator('[data-action=applyBundle]')).toHaveText('Zatwierdź tylko telefon')
   await expect(page.locator('[name=bundleDeal]')).toHaveCount(0)
  }else{
   await page.locator('[name=bundleDeal]').fill('Przegląd sezonowy')
   await page.locator('[name=bundleDate]').fill('2027-01-30')
  }
  await hit('applyBundle')
  await page.reload()
  await hit('bundle')
  await expect(page.locator('[data-action=applyBundle]')).toHaveCount(0)
  await expect(page.locator('main')).toContainText('Zadanie już istnieje')
  await page.goto('/f2/#/zadania')
  await expect(page.locator('[data-action="job:0"]')).toHaveCount(1)
  await page.goto('/f2/#/sprzedaz')
  await expect(page.getByText('Przegląd sezonowy',{exact:false})).toHaveCount(blocked?0:1)
 })
}

test('57 · zamknięcie podglądu nie tworzy telefonu, a sama szansa po cofnięciu prawa jest zablokowana',async({page})=>{
 const go=(route:string)=>page.goto('/f2/#/'+route)
 const hit=(name:string)=>page.locator('[data-action="'+name+'"]').click()
 await go('poczta/marta')
 await hit('bundle')
 await hit('cancelBundle')
 await page.reload()
 await expect(page.locator('[data-action=applyBundle]')).toHaveCount(0)
 await go('moje-konto')
 await page.locator('[name=bundleLabel]').fill('Tylko nowa oferta')
 await page.locator('[name=bundleOrder]').selectOption('Tylko szansa')
 await hit('keepBundle')
 await go('role-i-uprawnienia')
 await hit('withdraw')
 await go('poczta/marta')
 await hit('bundle')
 await expect(page.locator('main')).toContainText('Brak prawa tworzenia szans')
 await expect(page.locator('main')).toContainText('Brak czynności do wykonania')
 await expect(page.locator('[data-action=applyBundle]')).toHaveCount(0)
 await hit('cancelBundle')
 await go('zadania')
 await expect(page.locator('main')).toContainText('Telefony · 0')
})

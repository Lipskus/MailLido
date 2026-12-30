import {test,expect} from '@playwright/test'

test('27 · select only filtered cases and retain a partial selection in both themes',async({page})=>{
 await page.goto('/f2/#/tryb-ciemny')
 await page.locator('[name=agendaType]').selectOption('Wiadomości')
 await page.getByRole('button',{name:'Nowa notatka w sprawie'}).click()
 const note=page.locator('[name=agendaNote]')
 await expect(note).toBeFocused()
 await note.fill('Do potwierdzenia')
 const all=page.locator('#agendaAll')
 const checks=page.locator('[data-agenda]')
 const total=await checks.count()
 expect(total).toBeGreaterThan(1)
 await all.check()
 await expect(page.locator('[data-agenda]:checked')).toHaveCount(total)
 await checks.first().uncheck()
 await expect(all).toHaveJSProperty('indeterminate',true)
 await page.reload()
 await expect(note).toHaveValue('Do potwierdzenia')
 await page.goto('/f2/#/dzisiaj')
 await expect(all).toHaveJSProperty('indeterminate',true)
 await expect(page.locator('[data-agenda]:checked')).toHaveCount(total-1)
 await expect(page.locator('[data-agenda="0"]')).toHaveCount(0)
 await all.check()
 await all.uncheck()
 await expect(page.locator('.agendaBulk')).toBeHidden()
 await expect(note).toHaveValue('Do potwierdzenia')
})

test('27 · both agendas show the current employer and name after reload',async({page})=>{
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 const form=page.locator('.crmList aside')
 await form.locator('[name=firstName]').fill('Maria')
 await form.locator('[name=affiliation]').fill('Port Zachodni')
 await form.locator('[data-action=save]').click()
 for(const route of ['tryb-ciemny','dzisiaj']){
  await page.goto('/f2/#/'+route)
  await page.reload()
  const item=page.locator('[data-action="agendaItem:0"]')
  await item.click()
  await expect(page.locator('.agendaContact')).toContainText('Maria Nowak')
  await expect(page.locator('.agendaContact')).toContainText('Port Zachodni')
  await expect(page.locator('tr.chosen')).toContainText('Port Zachodni')
 }
})

test('27 · group calls by their actual date in both agendas',async({page})=>{
 for(const [date,group] of [['24.01.2025','Nadchodzące'],['2025-01-21','Dzisiaj'],['20.01.2025','Zaległe'],['31.02.2025','Do ustalenia']]){
  await page.goto('/f2/#/poczta/marta')
  await page.locator('[name=when]').fill(date+' 12:30')
  await page.locator('[data-action=saveTask]').click()
  for(const route of ['dzisiaj','tryb-ciemny']){
   await page.goto('/f2/#/'+route)
   await page.reload()
   await page.locator('[name=dailyGroup]').selectOption(group)
   await expect(page.locator('tr.group')).toContainText(group)
   await expect(page.locator('[data-action="agendaItem:0"]')).toBeVisible()
   await page.locator('[name=dailyGroup]').selectOption('Wszystkie')
  }
 }
})

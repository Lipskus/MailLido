import {test,expect} from '@playwright/test'
for(const route of ['dzisiaj','tryb-ciemny']){
 test('Agenda: wybór sprawy i powrót · '+route,async({page})=>{
  await page.goto('/f2/#/'+route)
  await page.locator('[data-action="agendaItem:1"]').click({timeout:5000})
  const side=page.locator('aside')
  await expect(side).toContainText('Klaus Weber')
  await expect(side).not.toContainText('marta@port.example')
  await side.getByText('Otwórz wątek ↗').click()
  await expect(page.locator('.thread')).toContainText('Klaus Weber')
  await page.goBack()
  await expect(page.locator('tr.chosen')).toContainText('Hafenlogistik')
  await page.locator('[data-action="daily:Nieprzypisane"]').click()
  await expect(side).not.toContainText('Klaus Weber')
 })
}
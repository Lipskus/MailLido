import {test, expect} from '@playwright/test'

test('32/54 · a failed Reply-To retains its diagnostic target and pending response after changing the signature',async({page})=>{
 const action=(key:string)=>page.locator('[data-action="'+key+'"]').click()
 const changeReply=async(address:string)=>{
  await page.goto('/f2/#/nadawca-i-podpis')
  await page.locator('[name=reply]').fill(address)
  await action('save')
 }
 await changeReply('biuro@zespol.example')
 await page.goto('/f2/#/skrzynki')
 await action('replyFailure')
 await action('replyWaiting')
 await changeReply('hello@zespol.example')
 for(const route of ['dzisiaj','tryb-ciemny']){
  await page.goto('/f2/#/skrzynki')
  await action('inspectBox:0')
  await page.goto('/f2/#/'+route)
  await action('agendaItem:1')
  const link=page.locator('.agendaHealth.offline')
  await expect(link).toContainText('1/2 · ostatni sukces 10:39')
  await link.click()
  const detail=page.locator('.inspector')
  await expect(detail).toContainText('Diagnostyka · biuro@zespol.example')
  await expect(detail).toContainText('Oczekujące odpowiedzi: 1')
  await expect(detail).toContainText('Błąd Reply-To')
  await page.goBack()
  await expect(page.locator('[data-action="agendaItem:1"]')).toBeFocused()
 }
 await page.goto('/f2/#/skrzynki')
 await action('replyFailure')
 await page.reload()
 await expect(page.locator('.accountDesk .mailProblem')).toHaveCount(0)
 await page.goto('/f2/#/dzisiaj')
 await expect(page.locator('.agendaHealth').first()).toContainText('2/2')
 await expect(page.locator('.agendaHealth.offline')).toHaveCount(0)
})

import {test,expect} from '@playwright/test'

test('04/67 · repeated note text keeps the author and individual times with the chosen record',async({page})=>{
 const choose=(n:number)=>page.locator('[data-action="agendaItem:'+n+'"]').click()
 const notes=page.locator('aside .caseNote')
 await page.goto('/f2/#/tryb-ciemny')
 await choose(1)
 for(let i=0;i<2;i++){
  await page.locator('[name=agendaNote]').fill('Kolejny kontakt <test>')
  await page.locator('[data-action="agendaNote:1"]').click()
  await expect(notes).toHaveCount(i+1)
 }
 await expect(notes.first().locator('strong')).toHaveText('Adam Kowalski')
 const stamps=await notes.locator('time').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('datetime')))
 for(const stamp of stamps)expect(Date.parse(stamp||'')).toBeGreaterThan(0)
 await choose(0)
 await expect(notes).toHaveCount(0)
 await page.goto('/f2/#/dzisiaj')
 await choose(1)
 await page.reload()
 await expect(notes).toHaveCount(2)
 await expect(notes.first()).toContainText('Kolejny kontakt <test>')
 await expect(notes.locator('test')).toHaveCount(0)
 expect(await notes.locator('time').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('datetime')))).toEqual(stamps)
})

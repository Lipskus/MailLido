import {test, expect} from '@playwright/test'

test('02 · edit just the marked lines, keep plain text in both reply editors and reload',async({page})=>{
 await page.setViewportSize({width:1366,height:768})
 await page.goto('/f2/#/poczta/marta')
 await expect(page.locator('.draftBar [data-action=send]')).toBeInViewport({ratio:.99})
 const draft=page.locator('main [name=draft]')
 const original='Wstęp\nA\nB\nKoniec'
 await draft.fill(original)
 await draft.evaluate((el:HTMLTextAreaElement)=>el.setSelectionRange(6,10))
 const press=(kind:string)=>page.locator('main [data-action="replyText:'+kind+'"]').click()
 for(const [kind,text] of [['numbers','1. A\n2. B'],['bullets','• A\n• B']]){
  await press(kind)
  await expect(draft).toHaveValue('Wstęp\n'+text+'\nKoniec')
  await press(kind)
  await expect(draft).toHaveValue(original)
 }
 await press('quote')
 await page.locator('[data-action=expand]').click()
 const editor=page.locator('dialog [name=draft]')
 await editor.evaluate((el:HTMLTextAreaElement)=>el.setSelectionRange(1,1))
 await page.locator('dialog [data-action="replyText:smile"]').click()
 const result='W🙂stęp\n> A\n> B\nKoniec'
 await expect(editor).toHaveValue(result)
 await page.keyboard.press('Escape')
 await page.reload()
 await expect(draft).toHaveValue(result)
})

test('02 · cała akcja odpowiedzi mieści się na ekranie po zmianie proporcji',async({page})=>{
 await page.goto('/f2/#/poczta/marta')
 await page.evaluate(()=>document.fonts.ready.then(()=>true))
 const send=page.locator('.draftBar [data-action=send]')
 const draft=page.locator('main [name=draft]')
 await draft.fill('Zachowaj odpowiedź')
 for(const [width,height] of [[1280,720],[1366,768],[1440,810],[1536,864],[1586,992],[1600,900],[1920,900],[1920,1080]]){
  await page.setViewportSize({width,height})
  await expect(send).toBeInViewport({ratio:.99})
  await expect(draft).toHaveValue('Zachowaj odpowiedź')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1)
 }
})

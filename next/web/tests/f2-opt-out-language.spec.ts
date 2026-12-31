import {test,expect} from '@playwright/test'

test('16/31 · public language and cancellation cannot change the recipient scope',async({page})=>{
 const address='/f2/#/rezygnacja'
 await page.goto(address+'?scope=office')
 const language=page.locator('[name=publicLanguage]')
 const main=page.locator('main')
 await language.selectOption('Deutsch')
 await expect(language).toBeFocused()
 await expect(main.locator('.optOut')).toHaveAttribute('lang','de')
 await page.getByRole('button',{name:'Abbrechen'}).click()
 await expect(main).toContainText('Keine Änderungen')
 await language.selectOption('English')
 await expect(main).toContainText('No changes made')
 await expect(main.locator('button')).toHaveCount(0)
 await page.reload()
 await page.getByRole('button',{name:'Confirm unsubscribe'}).click()
 await language.selectOption('Polski')
 await expect(main).toContainText('Rezygnacja zapisana')
 await page.goto(address)
 await expect(main).toContainText('Czy chcesz')
 await expect(main).not.toContainText('@')
 await expect(main.locator('header,a')).toHaveCount(0)
 await page.goto(address+'?scope=office')
 await expect(main).toContainText('Rezygnacja zapisana')
})

test('59 · invalid scope cannot unsubscribe the default address and retry only rereads state',async({page})=>{
 const address='/f2/#/rezygnacja'
 const confirm=page.locator('[data-action=unsubscribe]')
 for(const query of ['?scope=unknown','?scope=office&scope=office','?scope=','?state=invalid']){
  await page.goto(address+query)
  await expect(page.locator('h1')).toHaveText('Nieprawidłowy link')
  await expect(page.locator('main button,main a')).toHaveCount(0)
 }
 await page.goto(address+'?scope=office&state=unavailable')
 await expect(confirm).toHaveCount(0)
 await page.locator('[data-action=checkOptOut]').click()
 await expect(confirm).toBeVisible()
 await expect(page).toHaveURL(/rezygnacja\?scope=office$/)
 await confirm.click()
 await expect(page.locator('h1')).toHaveText('Rezygnacja zapisana')
 await page.goto(address)
 await expect(confirm).toBeVisible()
})

test('16/59 · all recipient locales fit mobile and language changes never submit',async({page})=>{
 await page.setViewportSize({width:360,height:800})
 await page.goto('/f2/#/rezygnacja')
 const lang=page.locator('[name=publicLanguage]')
 const choices=await lang.locator('option').allTextContents()
 expect(choices).toHaveLength(15)
 const seen=new Set<string>()
 for(const name of choices){
  await lang.selectOption(name)
  const locale=await page.locator('.optOut').getAttribute('lang')
  expect(locale).toMatch(/^[a-z]{2}$/)
  seen.add(locale!)
  await expect(page.locator('[data-action=unsubscribe]')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await expect(page.locator('main')).not.toContainText('@')
 }
 expect(seen.size).toBe(15)
})

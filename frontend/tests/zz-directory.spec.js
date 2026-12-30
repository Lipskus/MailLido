import {randomUUID} from 'node:crypto'
import {test,expect} from '@playwright/test'
import {account} from './f3/account.js'

test('F3 05: third DE page, company tab and restored contact row against Django',async({page})=>{
 test.setTimeout(90000)
 const operator=account('admin')
 const button=name=>page.getByRole('button',{name,exact:true})
 await page.goto('/crm/')
 await page.getByLabel('Nazwa użytkownika').fill(operator.name)
 await page.getByLabel('Hasło',{exact:true}).fill(operator.secret)
 await button('Zaloguj się').click()
 await expect(button('Kontakty')).toBeVisible()
 const key=randomUUID()
 const org='Port '+key
 const prefix='000-'+key.slice(0,8)+'-'
 const entries=Array.from({length:201},(_,i)=>{
  const label=prefix+String(i).padStart(3,'0')
  return [label+'@port.example',label,org,'de'].join(',')
 })
 const csv=['email,name,company,language',...entries].join('\n')
 const csrf=(await (await page.request.get('/api/v1/auth/csrf/')).json()).csrfToken
 const response=await page.request.post('/api/v1/contacts/import/apply/',{
  headers:{'X-CSRFToken':csrf},data:{csv,request_key:key}
 })
 expect(response.ok()).toBeTruthy()
 expect((await response.json()).created).toBe(201)
 const language=page.locator('#search [name=language]')
 await language.selectOption('de')
 await page.locator('#search button.primary').click()
 for(const offset of [100,200]){
  const loaded=page.waitForResponse(r=>r.url().includes('/api/v1/contacts/?')&&new URL(r.url()).searchParams.get('offset')===String(offset))
  await button('Dalej').click()
  expect((await loaded).ok()).toBeTruthy()
 }
 const contact=page.locator('tbody button.record').filter({hasText:prefix}).first()
 await expect(contact).toBeVisible()
 const name=await contact.innerText()
 const selected=button(name)
 await selected.click()
 const email=page.locator('#edit [name=email]')
 await expect(email).toHaveValue(name+'@port.example')
 const tab=page.waitForEvent('popup')
 await page.getByRole('link',{name:'Otwórz firmę w nowej karcie ↗'}).click()
 const company=await tab
 await expect(company.locator('#edit [name=name]')).toHaveValue(org)
 await company.close()
 await page.bringToFront()
 await page.reload()
 await expect(email).toHaveValue(name+'@port.example')
 await expect(language).toHaveValue('de')
 await expect(page.locator('tr.picked')).toContainText(name)
 const state=await page.evaluate(()=>history.state)
 expect(state.offset).toBe(200)
 expect(JSON.stringify(state)).not.toContain('@port.example')
 await email.press('Escape')
 await expect(selected).toBeFocused()
 await expect(language).toHaveValue('de')
 await page.reload()
 await expect(selected).toBeVisible()
 await expect(language).toHaveValue('de')
 await button('Wyczyść').click()
 await expect(language).toHaveValue('')
})

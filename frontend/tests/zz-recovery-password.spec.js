import {randomUUID} from 'node:crypto'
import {test,expect} from '@playwright/test'
import {account} from './f3/account.js'

test('A3 · an ordinary member changes their password and returns with the new one',async({page})=>{
 const operator=account('member')
 const next=randomUUID()
 const button=name=>page.getByRole('button',{name,exact:true})
 const login=async secret=>{
  await page.getByLabel('Nazwa użytkownika').fill(operator.name)
  await page.getByLabel('Hasło',{exact:true}).fill(secret)
  const response=page.waitForResponse(r=>r.url().endsWith('/api/v1/auth/login/')&&r.request().method()==='POST')
  await button('Zaloguj się').click()
  expect((await response).status()).toBe(200)
  await expect(button('Kontakty')).toBeVisible()
 }
 await page.goto('/crm/')
 await login(operator.secret)
 await button('Sesje').click()
 await page.getByText('Zmiana hasła',{exact:true}).click()
 const form=page.locator('#changePassword')
 await form.locator('[name=current]').fill(operator.secret)
 await form.locator('[name=replacement]').fill(next)
 await form.locator('[name=repeat]').fill(randomUUID())
 await button('Zmień hasło i wyloguj').click()
 await expect(page.getByText('Nowe hasła różnią się.')).toBeVisible()
 await form.locator('[name=repeat]').fill(next)
 const result=page.waitForResponse(r=>r.url().endsWith('/api/v1/auth/password/')&&r.request().method()==='POST',{timeout:8000})
 await button('Zmień hasło i wyloguj').click()
 expect((await result).status()).toBe(204)
 await expect(page.locator('[role=alert]').first()).toHaveText('Hasło zmienione. Zaloguj się ponownie.')
 await expect(page.locator('#login [name=password]')).toHaveValue('')
 await login(next)
})

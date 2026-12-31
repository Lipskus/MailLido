import {test,expect} from '@playwright/test'

test('09 · updated profile, postal address and secondary mailbox survive a merge',async({page})=>{
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 const field=(k:string)=>page.locator('.crmList [name="'+k+'"]')
 await field('firstName').fill('Maria')
 await field('street').fill('Portowa 10')
 await field('alternate').fill('portowa@marina.example')
 await page.locator('.crmList [data-action=save]').click()
 await page.goto('/f2/#/scalanie-duplikatow')
 await expect(page.locator('.mergeSelected')).toContainText('Maria Nowak')
 await page.locator('[data-action="mergeChoice:1"]').click()
 for(const value of ['Maria Nowak','Portowa 10','portowa@marina.example','mn@port.example']){
  await expect(page.locator('.mergeReview')).toContainText(value)
  await expect(page.locator('.mergeDesk aside')).toContainText(value)
 }
 await page.locator('[name=confirm]').check()
 await page.locator('[data-action=merge]').click()
 await page.goto('/f2/#/kontakty/marta')
 await page.reload()
 await page.locator('.mergeHistory summary').click()
 for(const value of ['Portowa 10','portowa@marina.example','mn@port.example','marta@port.example']){
  await expect(page.locator('.mergeHistory')).toContainText(value)
 }
})

test('09 · switching the source requires reviewing the new profile before merging',async({page})=>{
 await page.goto('/f2/#/scalanie-duplikatow')
 const review=page.locator('.mergeReview')
 const chosen=review.locator('[data-action^="mergeChoice:"][aria-pressed=true]')
 const capacity=review.locator('[data-action^="mergeCapacity:"][aria-pressed=true]')
 await expect(capacity).toHaveText('120')
 const confirm=page.locator('[name=confirm]')
 await expect(chosen).toHaveText('Kierowniczka zakupów')
 await confirm.check()
 await review.getByRole('button',{name:'Kontakt handlowy'}).click()
 await expect(confirm).not.toBeChecked()
 await expect(chosen).toHaveText('Kontakt handlowy')
 await expect(capacity).toHaveText('120')
 await page.locator('[data-action=merge]').click()
 await expect(confirm).toBeVisible()
 await page.reload()
 await expect(chosen).toHaveText('Kontakt handlowy')
 await expect(capacity).toHaveText('120')
 await expect(confirm).not.toBeChecked()
})

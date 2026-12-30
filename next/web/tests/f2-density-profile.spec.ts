import {test,expect} from '@playwright/test'

test('27 · comfortable row height belongs to the active profile only',async({page})=>{
 const profile='/f2/#/moje-konto'
 const list='/f2/#/kontakty-i-edycja-osoby'
 const height=async()=>{
  await page.goto(list)
  const cell=page.locator('.crmList>section table tbody tr').first()
  await expect(cell).toBeVisible()
  return (await cell.boundingBox())!.height
 }
 const compact=await height()
 await page.goto(profile)
 const density=page.locator('[name=density]')
 await expect(density).toHaveValue('Kompaktowa')
 await density.selectOption('Wygodna')
 await page.locator('[data-action=save]').click()
 await page.reload()
 await expect(density).toHaveValue('Wygodna')
 expect(await height()).toBeGreaterThan(compact)
 await page.goto(profile)
 await page.locator('main [data-action=role]').first().click()
 await expect(page.locator('main')).toHaveAttribute('data-screen','32')
 await page.goto(profile)
 await expect(density).toHaveValue('Kompaktowa')
 await expect(page.locator('main')).not.toHaveClass(/roomy/)
})

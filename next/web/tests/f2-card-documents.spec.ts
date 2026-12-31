import {test, expect} from '@playwright/test'

test('02 · contact documents open their own version even after filtering the library',async({page})=>{
 await page.goto('/f2/#/materialy')
 await page.locator('[data-action="folderFiles:3"]').click()
 await page.locator('[name=local]').fill('inne')
 await page.goto('/f2/#/kontakty/marta')
 for(const [section,index,file] of [
  ['.contactHistory',0,'Oferta_Port_v2.pdf'],
  ['.cardFiles',3,'Oferta_Port_EN_v2.pdf'],
  ['.cardFiles',1,'Oferta_Port_v1.pdf'],
  ['.cardFiles',0,'Oferta_Port_v2.pdf']
 ]){
  await page.locator(section+' [data-action="openMaterial:'+index+'"]').click()
  await expect(page.locator('.fileRows button.current')).toContainText(String(file))
  await expect(page.locator('.materialMeta')).toContainText(String(file))
  await expect(page.locator('[name=local]')).toHaveValue('')
  await page.goBack()
  await expect(page.locator('.cardFiles')).toBeVisible()
 }
 await page.getByRole('button',{name:'Zaplanuj telefon',exact:true}).click()
 await page.locator('dialog [data-action=saveTask]').click()
 await page.locator('.contact [data-action="openJob:0"]').click()
 await expect(page.locator('.jobLinks')).toContainText('Marta Nowak')
 await expect(page.locator('main aside [name=owner]')).toHaveValue('Ewa Lis')
})

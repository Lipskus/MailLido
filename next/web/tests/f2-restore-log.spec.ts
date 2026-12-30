import {test,expect} from '@playwright/test'

test('26 · showing only discrepancies keeps the restore interlock and the source logs',async({page})=>{
 await page.goto('/f2/#/odtwarzanie')
 const rows=page.locator('.restoreDesk aside table').last().locator('tbody tr')
 const toggle=page.locator('[data-action=restoreIssues]')
 await expect(rows).toHaveCount(6)
 await toggle.click()
 await page.reload()
 await expect(rows).toHaveCount(3)
 await expect(rows).toHaveText([/36 brakujących/,/28 rezygnacji/,/7 prób/])
 await page.locator('[data-action=repairGuide]').click()
 await expect(page.getByRole('button',{name:'Wznów kolejkę'})).toBeDisabled()
 await toggle.click()
 await expect(rows).toHaveCount(6)
 await expect(rows.first()).toContainText('CRM-20261228')
})

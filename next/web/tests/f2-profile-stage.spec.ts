import {test,expect} from '@playwright/test'

test('19 · contact card reflects a loss and reopening and shows one size for the same offer',async({page})=>{
 const profile='/f2/#/kontakty/marta'
 const deal='/f2/#/szansa-sprzedazy'
 await page.goto(profile)
 const meter=page.getByRole('progressbar',{name:'Etap szansy'})
 await expect(meter).toHaveAttribute('aria-valuenow','3')
 await expect(page.locator('.contactHistory')).toContainText('2,1 MB')
 await expect(page.locator('.contact aside').last()).toContainText('2,1 MB')
 await page.goto(deal)
 await page.locator('[data-action=lost]').click()
 await page.locator('dialog [name=lostReason]').fill('Zmiana terminu')
 await page.locator('dialog [data-action="confirmLoss:primary"]').click()
 await page.goto(profile)
 await page.reload()
 await expect(meter).toHaveAttribute('aria-valuetext','Przegrane')
 await expect(meter.locator('.closedLost')).toHaveCount(5)
 await page.goto(deal)
 await page.locator('[data-action=reopenPrimary]').click()
 await page.goto(profile)
 await expect(meter).toHaveAttribute('aria-valuetext','Oferta')
 await expect(meter.locator('.reached')).toHaveCount(3)
})

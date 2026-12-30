import {test,expect} from '@playwright/test'

test('58 · editing a calendar conflict needs a separate export to each provider',async({page})=>{
 const hit=(k:string)=>page.locator('[data-action="'+k+'"]').click({timeout:6000})
 await page.goto('/f2/#/spotkanie-i-zaproszenia')
 await hit('save')
 await page.goto('/f2/#/kalendarze-zewnetrzne')
 for(const k of [0,1]){
  await hit('availability:'+k)
  await hit('sync:'+k)
 }
 const side=page.locator('.calendarDesk aside')
 await side.getByRole('button',{name:'Zmień termin · 12:30'}).click()
 await page.locator('[name=time]').fill('13:00')
 await hit('save')
 await page.getByRole('link',{name:'Sprawdź konflikty'}).click()
 await expect(side).not.toContainText('Kolizja ·')
 const stale=side.locator('.event').filter({hasText:'eksport nieaktualny'})
 await expect(stale).toHaveCount(2)
 await hit('sync:0')
 await page.reload()
 await expect(stale).toHaveCount(1)
 await expect(stale).toContainText('Microsoft 365')
 await expect(side.locator('.event').first()).toContainText('13:00')
 await hit('sync:1')
 await expect(stale).toHaveCount(0)
 await expect(side.locator('.event')).toHaveCount(2)
})

import {test,expect,type Page} from '@playwright/test'

for(const saved of [false,true])test('47 · delegation revoked '+(saved?'after saving a draft':'before confirming the action'),async({page})=>{
 const base='/f2/?room=test-session'
 const peer=await page.context().newPage()
 const hit=(p:Page,k:string)=>p.locator('[data-action="'+k+'"]').click({timeout:6000})
 await page.goto(base+'#/poczta/marta')
 await peer.goto(base+'&view=ewa#/role-i-uprawnienia')
 await expect(peer.locator('[data-action=peerWithdraw]')).toBeVisible()
 for(const k of ['mailSize','mailPage:1','mailPage:2','quickMenu','quickPick:2'])await hit(page,k)
 const body='Oferta bez wysyłki'
 await page.locator('dialog [name=quickBody]').fill(body)
 if(saved){
  await hit(page,'quickSave:2')
  await hit(page,'expand')
 }
 await hit(peer,'peerWithdraw')
 await expect(page.locator('dialog [role=alert]')).toContainText('Delegacja cofnięta')
 await expect(page.locator('dialog [data-action="'+(saved?'send':'quickSave:2')+'"]')).toBeDisabled()
 await hit(page,'close')
 await page.reload()
 await expect(page.locator('.list')).toContainText('Strona 3')
 await expect(page.locator('.thread .messageBody')).toHaveCount(0)
 const draft=page.locator('.thread [name=draft]')
 if(saved){
  await expect(draft).toHaveValue(body)
  await page.locator('.thread [data-action=send]').click()
  await expect(page.getByRole('status')).toContainText('Materiał niedostępny')
  await expect(draft).toHaveValue(body)
 }else{
  await expect(draft).not.toHaveValue(body)
  await hit(page,'quickMenu');await hit(page,'quickPick:2')
  await expect(page.locator('dialog')).toContainText('Delegacja cofnięta')
 }
})

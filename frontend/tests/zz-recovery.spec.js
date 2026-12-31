import {execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {test,expect} from '@playwright/test'
import {account} from './f3/account.js'

test.use({trace:'off',screenshot:'off',video:'off'})

test('F3 04 · revoked browser must log in before reopening a private draft',async({browser,page})=>{
 await recover(browser,page,false)
})

test.describe('F3 04 · optional second factor',()=>{
 test('recovery codes protect a draft after revocation and cannot be reused',async({browser,page})=>{
  await recover(browser,page,true)
 })
})

async function recover(browser,page,mfa){
 test.setTimeout(90000)
 const operator=account('member')
 const box= randomUUID()
 execFileSync('../backend/.venv/bin/python',['manage.py','shell','-c',`
import os
from django.conf import settings
from django.contrib.auth import get_user_model
from mailboxes.models import Mailbox, MailboxGrant
if settings.SETTINGS_MODULE != 'config.dev_settings' or os.environ.get('CI') != 'true':
    raise RuntimeError('Isolated CI database required')
user=get_user_model().objects.get(username=os.environ['FIXTURE_NAME'])
box=Mailbox.objects.create(id=os.environ['FIXTURE_BOX'],organization_id=1,name=user.username)
MailboxGrant.objects.create(user=user,mailbox=box,can_send=True)
`],{cwd:'../backend',env:{...process.env,FIXTURE_NAME:operator.name,FIXTURE_BOX:box}})
 const subject='Szkic po powrocie '+randomUUID()
 const text='Pierwszy akapit\n\nDrugi akapit <b>bez HTML</b>'
 const draftURL='/api/v1/drafts/'+randomUUID()+'/'
 const csrf=async p=>({'X-CSRFToken':(await (await p.request.get('/api/v1/auth/csrf/')).json()).csrfToken})
 const login=async (p,code,replay=false)=>{
  await p.locator('input[name=username]').fill(operator.name)
  await p.locator('input[name=password]').fill(operator.secret)
  await p.locator('form button[type=submit], form button.primary').first().click()
  if(code){
   const form=p.locator('.mfa-card')
   await expect(form).toBeVisible()
   await expect(p.locator('.composer-fields')).toHaveCount(0)
   await expect(p.locator('body')).not.toContainText(subject)
   expect([401,403]).toContain((await p.request.get(draftURL)).status())
   await form.locator('input[type=checkbox]').check()
   await form.locator('input[autocomplete=one-time-code]').fill(code)
   await form.getByRole('button',{name:'Potwierdź kod'}).click()
   if(replay){
    await expect(form.getByRole('alert')).toContainText('wykorzystany',{timeout:15000})
    expect((await p.request.get(draftURL)).status()).toBe(403)
    return
   }
  }
  await expect(p.locator('summary').filter({hasText:'Moje szkice wiadomości'})).toBeVisible()
 }
 const open=async()=>{
  await page.locator('summary').filter({hasText:'Moje szkice wiadomości'}).click()
  await page.getByRole('button',{name:subject,exact:true}).click()
  await expect(page.locator('.composer-fields textarea').first()).toHaveValue(text)
  await expect(page.locator('.composer-fields').first().getByLabel('Temat wiadomości')).toHaveValue(subject)
 }
 const sends=[]
 page.on('request',req=>{
  if(req.method()==='POST'&&req.url().includes('/api/v1/correspondence/'))sends.push(req.url())
 })
 await page.goto('/#conversations')
 await login(page)
 let codes=[]
 if(mfa){
  const post=async(path,data)=>page.request.post('/api/v1/auth/mfa/'+path+'/',{headers:await csrf(page),data})
  const enrollment=await post('enroll',{})
  expect(enrollment.status()).toBe(200)
  const token=execFileSync('../backend/.venv/bin/python',['-c','import sys,pyotp; print(pyotp.TOTP(sys.stdin.read()).now())'],{
   input:(await enrollment.json()).secret,encoding:'utf8'
  }).trim()
  const verification=await post('verify',{token})
  expect(verification.status()).toBe(200)
  codes=(await verification.json()).recovery_codes
  expect(codes.length).toBe(8)
 }
 const saved=await page.request.put(draftURL,{headers:await csrf(page),data:{
  revision:0,mailbox_id:box,recipient:'port@port.example',purpose:'correspondence',language:'pl',subject,text
 }})
 expect(saved.status()).toBe(200)
 await page.reload()
 await open()
 const peer=await browser.newPage({baseURL:'http://127.0.0.1:5173'})
 try{
  await peer.goto('/#conversations')
  await login(peer,codes[0])
  const sessions='/api/v1/security/sessions/'
  const others=(await (await peer.request.get(sessions)).json()).filter(s=>!s.current)
  expect(others).toHaveLength(1)
  const revoked=await peer.request.delete(sessions+others[0].id+'/',{headers:await csrf(peer)})
  expect(revoked.status()).toBe(204)
  await page.reload()
  await expect(page.locator('input[name=username]')).toBeVisible()
  await expect(page.locator('.composer-fields')).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText(subject)
  expect([401,403]).toContain((await page.request.get(draftURL)).status())
  await login(page,codes[1])
  await open()
  expect(await (await page.request.get(draftURL)).json()).toMatchObject({revision:1,subject,text})
  if(mfa){
   const replay=await browser.newPage({baseURL:'http://127.0.0.1:5173'})
   try{
    await replay.goto('/#conversations')
    await login(replay,codes[1],true)
    await expect(replay.locator('body')).not.toContainText(subject)
   }finally{await replay.close()}
  }
  expect(sends).toEqual([])
 }finally{await peer.close()}
}

test('A3 · an ordinary member changes their password and returns with the new one',async({page,browser})=>{
 test.setTimeout(60000)
 const operator=account('member')
 // The login is a hex UUID. Use a disjoint alphabet to avoid random similarity rejections.
 const next='Z!'+randomUUID().replaceAll('-','').split('').map(c=>'ghijklmnopqrstuv'[parseInt(c,16)]).join('')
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
 const peer=await browser.newPage({baseURL:'http://127.0.0.1:5173'})
 try{
 await peer.goto('/crm/')
 await peer.getByLabel('Nazwa użytkownika').fill(operator.name)
 await peer.getByLabel('Hasło',{exact:true}).fill(operator.secret)
 await peer.getByRole('button',{name:'Zaloguj się',exact:true}).click()
 const contacts=peer.getByRole('button',{name:'Kontakty',exact:true})
 await expect(contacts).toBeVisible()
 await button('Sesje').click()
 await page.getByText('Zmiana hasła',{exact:true}).click()
 const form=page.locator('#changePassword')
 await form.locator('[name=current]').fill(operator.secret)
 await form.locator('[name=replacement]').fill(next)
 await form.locator('[name=repeat]').fill(randomUUID())
 await button('Zmień hasło i wyloguj').click()
 await expect(page.getByText('Nowe hasła różnią się.')).toBeVisible()
 const change=async()=>{
  const response=page.waitForResponse(r=>r.url().endsWith('/api/v1/auth/password/')&&r.request().method()==='POST')
  await button('Zmień hasło i wyloguj').click()
  return (await response).status()
 }
 for(const name of ['replacement','repeat'])await form.locator('[name='+name+']').fill(operator.name)
 expect(await change()).toBe(400)
 await expect(page.getByText('Sprawdź obecne hasło i siłę nowego hasła.')).toBeVisible()
 await expect(form.locator('[name=current]')).toHaveValue('')
 await form.locator('[name=current]').fill(operator.secret)
 for(const name of ['replacement','repeat'])await form.locator('[name='+name+']').fill(next)
 await expect(contacts).toBeVisible()
 expect(await change()).toBe(204)
 await expect(page.locator('[role=alert]').first()).toHaveText('Hasło zmienione. Zaloguj się ponownie.')
 await expect(page.locator('#login [name=password]')).toHaveValue('')
 await login(next)
 await expect(peer.locator('#login')).toBeVisible({timeout:24000})
 await expect(contacts).toHaveCount(0)
 expect((await peer.request.get('/api/v1/session/')).status()).toBe(403)
 await expect(button('Kontakty')).toBeVisible()
 }finally{await peer.close()}
})

test('A3 · cancelling and then confirming logout of other sessions keeps this profile',async({page,browser})=>{
 const operator=account('member')
 const peer=await browser.newPage({baseURL:'http://127.0.0.1:5173'})
 try{
  for(const p of [peer,page]){
   await p.goto('/crm/')
   await p.getByLabel('Nazwa użytkownika').fill(operator.name)
   await p.getByLabel('Hasło',{exact:true}).fill(operator.secret)
   await p.getByRole('button',{name:'Zaloguj się',exact:true}).click()
   await expect(p.getByRole('button',{name:'Kontakty',exact:true})).toBeVisible()
  }
  await page.getByRole('button',{name:'Sesje',exact:true}).click()
  const revoke=page.getByRole('button',{name:'Wyloguj pozostałe sesje'})
  page.once('dialog',d=>d.dismiss())
  await revoke.click()
  expect((await peer.request.get('/api/v1/session/')).status()).toBe(200)
  await page.route('**/api/v1/security/other-sessions/',route=>route.fulfill({
   status:403,json:{error:{code:'recent_authentication_required'}}
  }),{times:1})
  page.once('dialog',d=>d.accept())
  await revoke.click()
  await page.getByLabel('Hasło do potwierdzenia').fill(operator.secret)
  await page.getByRole('button',{name:'Potwierdź tożsamość'}).click()
  await expect(page.locator('#confirmIdentity')).toHaveCount(0)
  expect((await peer.request.get('/api/v1/session/')).status()).toBe(200)
  page.once('dialog',d=>d.accept())
  await revoke.click()
  await expect(revoke).toHaveCount(0)
  expect((await peer.request.get('/api/v1/session/')).status()).toBe(403)
  expect((await page.request.get('/api/v1/session/')).status()).toBe(200)
 }finally{await peer.close()}
})

test('F3 · ownership needs a second browser and ends both sessions only on acceptance',async({page,browser})=>{
 const first=account('owner'),next=account('member')
 const peer=await browser.newPage({baseURL:'http://127.0.0.1:5173'})
 const button=(p,name)=>p.getByRole('button',{name,exact:true})
 try{
  for(const [p,operator] of [[page,first],[peer,next]]){
   await p.goto('/crm/')
   await p.getByLabel('Nazwa użytkownika').fill(operator.name)
   await p.getByLabel('Hasło',{exact:true}).fill(operator.secret)
   await button(p,'Zaloguj się').click()
   await expect(button(p,'Kontakty')).toBeVisible()
  }
  await button(page,'Zespół').click()
  await page.getByRole('row').filter({hasText:next.name}).getByRole('button',{name:'Zmień rolę'}).click()
  page.once('dialog',d=>d.accept())
  await button(page,'Zaproponuj przekazanie własności').click()
  await expect(page.getByRole('status')).toContainText('czeka na przyjęcie')
  await button(peer,'Sesje').click()
  await button(peer,'Sprawdź propozycje').click()
  const accept=button(peer,'Przyjmij własność')
  peer.once('dialog',d=>d.dismiss())
  await accept.click()
  for(const p of [page,peer])expect((await p.request.get('/api/v1/session/')).status()).toBe(200)
  peer.once('dialog',d=>d.accept())
  await accept.click()
  await expect(button(peer,'Zaloguj się')).toBeVisible()
  for(const p of [page,peer])expect((await p.request.get('/api/v1/session/')).status()).toBe(403)
 }finally{await peer.close()}
})

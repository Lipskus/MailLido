import {execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {test,expect} from '@playwright/test'
import {account} from './f3/account.js'

test('F3 04 · revoked browser must log in before reopening a private draft',async({browser,page})=>{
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
 const login=async p=>{
  await p.locator('input[name=username]').fill(operator.name)
  await p.locator('input[name=password]').fill(operator.secret)
  await p.locator('form button[type=submit], form button.primary').first().click()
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
 const saved=await page.request.put(draftURL,{headers:await csrf(page),data:{
  revision:0,mailbox_id:box,recipient:'port@port.example',purpose:'correspondence',language:'pl',subject,text
 }})
 expect(saved.status()).toBe(200)
 await page.reload()
 await open()
 const peer=await browser.newPage({baseURL:'http://127.0.0.1:5173'})
 try{
  await peer.goto('/#conversations')
  await login(peer)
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
  await login(page)
  await open()
  expect(await (await page.request.get(draftURL)).json()).toMatchObject({revision:1,subject,text})
  expect(sends).toEqual([])
 }finally{await peer.close()}
})

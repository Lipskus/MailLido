import {execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {test,expect} from '@playwright/test'
import {account} from './f3/account.js'

function mailboxFixture(username,email,revoke=false){
 execFileSync('../backend/.venv/bin/python',['manage.py','shell','-c',`
import os, uuid
from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import timezone
from contacts.models import Contact
from conversations.models import Thread, Message
from mailboxes.models import Mailbox, MailboxGrant
from sales.models import Task
if settings.SETTINGS_MODULE != 'config.dev_settings' or os.environ.get('CI') != 'true':
    raise RuntimeError('Isolated CI database required')
user=get_user_model().objects.get(username=os.environ['FIXTURE_NAME'])
contact=Contact.objects.get(identity__email=os.environ['FIXTURE_EMAIL'])
if os.environ['FIXTURE_MODE']=='remove':
    MailboxGrant.objects.filter(user=user,mailbox__name=user.username).delete()
else:
    box=Mailbox.objects.create(organization_id=1,name=user.username)
    MailboxGrant.objects.create(mailbox=box,user=user)
    thread=Thread.objects.create(mailbox=box,contact=contact,subject='Poufna oferta Portu')
    Task.objects.create(request_key=uuid.uuid4(),created_by=user,owner=user,contact=contact,
        title='Poufne zadanie ze skrzynki',thread=thread,due_at=timezone.now())
    Message.objects.create(mailbox=box,thread=thread,direction='inbound',received_at=timezone.now(),
        sender=contact.identity.email,text='Termin <b>piątek</b>',html='<img src="https://invalid.example/">')
`],{cwd:'../backend',env:{...process.env,FIXTURE_NAME:username,FIXTURE_EMAIL:email,FIXTURE_MODE:revoke?'remove':'create'}})
}

test('F3 05: third DE page, company tab and restored contact row against Django',async({page})=>{
 test.setTimeout(90000)
 const operator=account('admin')
 const button=name=>page.getByRole('button',{name,exact:true})
 await page.goto('/crm/')
 await page.getByLabel('Nazwa użytkownika').fill(operator.name)
 await page.getByLabel('Hasło',{exact:true}).fill(operator.secret)
 await button('Zaloguj się').click()
 await expect(button('Kontakty')).toBeVisible()
 const key=randomUUID()
 const org='Port '+key
 const prefix='000-'+key.slice(0,8)+'-'
 const entries=Array.from({length:201},(_,i)=>{
  const label=prefix+String(i).padStart(3,'0')
  return [label+'@port.example',label,org,'de'].join(',')
 })
 const csv=['email,name,company,language',...entries].join('\n')
 const csrf=(await (await page.request.get('/api/v1/auth/csrf/')).json()).csrfToken
 const response=await page.request.post('/api/v1/contacts/import/apply/',{
  headers:{'X-CSRFToken':csrf},data:{csv,request_key:key}
 })
 expect(response.ok()).toBeTruthy()
 expect((await response.json()).created).toBe(201)
 const language=page.locator('#search [name=language]')
 await language.selectOption('de')
 await page.locator('#search [name=q]').fill(prefix)
 await page.locator('#search button.primary').click()
 for(const offset of [100,200]){
  const loaded=page.waitForResponse(r=>r.url().endsWith('/api/v1/contacts/search/')&&r.request().postDataJSON().offset===offset)
  await button('Dalej').click()
  expect((await loaded).ok()).toBeTruthy()
 }
 const contact=page.locator('tbody button.record').filter({hasText:prefix}).first()
 await expect(contact).toBeVisible()
 const name=await contact.innerText()
 mailboxFixture(operator.name,name+'@port.example')
 const selected=button(name)
 await selected.click()
 const email=page.locator('#edit [name=email]')
 await expect(email).toHaveValue(name+'@port.example')
 const tab=page.waitForEvent('popup')
 await page.getByRole('link',{name:'Otwórz firmę w nowej karcie ↗'}).click()
 const company=await tab
 await expect(company.locator('#edit [name=name]')).toHaveValue(org)
 await company.locator('[data-do=members]').click()
 const query=company.locator('#search [name=q]')
 await expect(company.locator('[data-do=backCompany]')).toBeVisible()
 await query.fill(name)
 const search=company.waitForResponse(r=>r.url().endsWith('/contacts/search/'))
 await company.locator('#search button.primary').click()
 const request=(await search).request()
 expect(request.method()).toBe('POST')
 expect(request.postDataJSON().company).toBeTruthy()
 await company.locator('tbody button.record').filter({hasText:name}).click()
 await expect(company.locator('#edit [name=email]')).toHaveValue(name+'@port.example')
 await company.reload()
 await expect(company.locator('tr.picked')).toContainText(name)
 await expect(query).toHaveValue(name)
 const saved=await company.evaluate(()=>history.state)
 expect(saved.company).toBe(request.postDataJSON().company)
 expect(JSON.stringify(saved)).not.toContain(org)
 expect(JSON.stringify(saved)).not.toContain(prefix)
 await company.locator('[data-do=backCompany]').click()
 await expect(company.locator('#edit [name=name]')).toHaveValue(org)
 await expect(company.locator('[data-do=members]')).toBeFocused()
 await company.close()
 await page.bringToFront()
 await page.reload()
 await expect(email).toHaveValue(name+'@port.example')
 await expect(language).toHaveValue('de')
 await expect(page.locator('tr.picked')).toContainText(name)
 const state=await page.evaluate(()=>history.state)
 expect(state.offset).toBe(200)
 expect(state.reference).toBeTruthy()
 expect(JSON.stringify(state)).not.toContain(prefix)
 expect(page.url()).not.toContain(prefix)
 await expect(page.locator('#search [name=q]')).toHaveValue(prefix)
 expect(JSON.stringify(state)).not.toContain('@port.example')
 const thread=button('Otwórz wątek')
 const preview=page.locator('#mailPreview')
 await thread.click()
 await expect(preview).toContainText('Termin <b>piątek</b>')
 await expect(preview.locator('img,b')).toHaveCount(0)
 await button('Wróć do historii').press('Escape')
 await expect(thread).toBeFocused()
 await expect(email).toHaveValue(name+'@port.example')
 await thread.click()
 await expect(preview).toBeVisible()
 await expect(page.locator('.taskList')).toContainText('Poufne zadanie ze skrzynki')
 await button('Zaplanuj telefon bez udostępniania wątku').click()
 const title=page.locator('#planTask [name=title]')
 await expect(title).toBeFocused()
 await expect(title).toHaveValue('Telefon')
 await title.fill('Rozmowa o porcie')
 mailboxFixture(operator.name,name+'@port.example',true)
 const reloaded=page.waitForResponse(r=>r.url().endsWith('/history/'))
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 expect((await reloaded).ok()).toBeTruthy()
 await expect(preview).toHaveCount(0)
 await expect(thread).toHaveCount(0)
 await expect(page.locator('main')).not.toContainText('Poufna oferta Portu')
 await expect(page.locator('.taskList')).not.toContainText('Poufne zadanie ze skrzynki')
 await expect(title).toHaveValue('Rozmowa o porcie')
 await page.locator('#planTask button[type=reset]').click()
 await expect(title).toHaveValue('Telefon')
 await expect(page.locator('#planTask button[type=reset]')).toBeHidden()
 await expect(language).toHaveValue('de')
 await email.press('Escape')
 await expect(selected).toBeFocused()
 await expect(language).toHaveValue('de')
 await page.reload()
 await expect(selected).toBeVisible()
 await expect(language).toHaveValue('de')
 await button('Wyczyść').click()
 await expect(language).toHaveValue('')
})

test('F3 22: revoke mailbox access while the CRM agenda is open',async({page})=>{
 test.setTimeout(60000)
 const operator=account('member')
 const email=randomUUID()+'@port.example'
 await page.goto('/crm/')
 await page.getByLabel('Nazwa użytkownika').fill(operator.name)
 await page.getByLabel('Hasło',{exact:true}).fill(operator.secret)
 await page.getByRole('button',{name:'Zaloguj się',exact:true}).click()
 const agenda=page.getByRole('button',{name:'Zadania',exact:true})
 await expect(agenda).toBeVisible()
 const csrf=(await (await page.request.get('/api/v1/auth/csrf/')).json()).csrfToken
 const created=await page.request.post('/api/v1/contacts/',{
  headers:{'X-CSRFToken':csrf},data:{email,language:'de'}
 })
 expect(created.ok()).toBeTruthy()
 mailboxFixture(operator.name,email)
 await agenda.click()
 const row=page.locator('tbody tr').filter({hasText:'Poufne zadanie ze skrzynki'})
 await expect(row).toHaveCount(1)
 const date=page.locator('#agenda [name=day]')
 await date.fill('2028-07-14')
 const focus=async()=>{
  const wait=page.waitForResponse(r=>r.url().includes('/api/v1/tasks/?'))
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  const response=await wait
  expect(response.ok()).toBeTruthy()
  expect(response.url()).not.toContain('after=')
  await expect(page.locator('main')).toBeVisible()
 }
 await row.getByRole('button').focus()
 await focus()
 await expect(row.getByRole('button')).toBeFocused()
 await expect(date).toHaveValue('2028-07-14')
 mailboxFixture(operator.name,email,true)
 await focus()
 await expect(row).toHaveCount(0)
 await expect(page.locator('main')).not.toContainText('Poufne zadanie ze skrzynki')
 await expect(date).toHaveValue('2028-07-14')
 await expect(date).toBeFocused()
 await expect(page.locator('[role=status]')).toContainText('Zadanie nie jest już dostępne')
})

test('F3 22: company card removes a revoked mailbox task but preserves unsaved company notes',async({page})=>{
 test.setTimeout(60000)
 const operator=account('member')
 const email=randomUUID()+'@port.example'
 const name='Firma '+randomUUID()
 await page.goto('/crm/')
 await page.getByLabel('Nazwa użytkownika').fill(operator.name)
 await page.getByLabel('Hasło',{exact:true}).fill(operator.secret)
 await page.getByRole('button',{name:'Zaloguj się',exact:true}).click()
 await expect(page.getByRole('button',{name:'Firmy',exact:true})).toBeVisible()
 const csrf=(await (await page.request.get('/api/v1/auth/csrf/')).json()).csrfToken
 const response=await page.request.post('/api/v1/contacts/',{
  headers:{'X-CSRFToken':csrf},data:{email,company:name,language:'de'}
 })
 expect(response.ok()).toBeTruthy()
 const company=(await response.json()).company_id
 expect(company).toBeTruthy()
 mailboxFixture(operator.name,email)
 await page.goto('/crm/#companies/'+company)
 await page.reload()
 await expect(page.locator('#edit [name=name]')).toHaveValue(name)
 const tasks=page.locator('#companyTasks')
 await expect(tasks).toContainText('Poufne zadanie ze skrzynki')
 const notes=page.locator('#edit textarea[name=notes]')
 await notes.fill('Rozmowa o stanowisku')
 mailboxFixture(operator.name,email,true)
 const fresh=page.waitForResponse(r=>r.url().endsWith('/companies/'+company+'/'))
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 expect((await fresh).ok()).toBeTruthy()
 await expect(tasks).toContainText('Zadania · 0')
 await expect(page.locator('main')).not.toContainText('Poufne zadanie ze skrzynki')
 await expect(notes).toHaveValue('Rozmowa o stanowisku')
 await expect(page.locator('#edit [type=reset]')).toBeVisible()
})

test('F3 22: revoke an open conversation without changing browser focus',async({page})=>{
 test.setTimeout(80000)
 const operator=account('member')
 const email=randomUUID()+'@port.example'
 await page.goto('/crm/')
 await page.getByLabel('Nazwa użytkownika').fill(operator.name)
 await page.getByLabel('Hasło',{exact:true}).fill(operator.secret)
 await page.getByRole('button',{name:'Zaloguj się',exact:true}).click()
 await expect(page.getByRole('button',{name:'Kontakty',exact:true})).toBeVisible()
 const csrf=(await (await page.request.get('/api/v1/auth/csrf/')).json()).csrfToken
 const response=await page.request.post('/api/v1/contacts/',{
  headers:{'X-CSRFToken':csrf},data:{email,language:'de'}
 })
 expect(response.ok()).toBeTruthy()
 const id=(await response.json()).id
 mailboxFixture(operator.name,email)
 await page.goto('/crm/#contacts/'+id)
 await page.reload()
 await page.getByRole('button',{name:'Otwórz wątek'}).click()
 await expect(page.locator('#mailPreview')).toContainText('Termin <b>piątek</b>')
 await page.getByRole('button',{name:'Zaplanuj telefon bez udostępniania wątku'}).click()
 const title=page.locator('#planTask [name=title]')
 await title.fill('Oddzwonić do klienta')
 const historyURL='**/api/v1/contacts/'+id+'/history/'
 await page.route(historyURL,r=>r.fulfill({status:503,json:{}}))
 const retry=page.getByRole('button',{name:'Sprawdź dostęp ponownie'})
 await expect(retry).toBeVisible({timeout:35000})
 await expect(page.locator('#mailPreview')).toBeHidden()
 await expect(title).toBeHidden()
 const failed=page.waitForResponse(r=>r.url().endsWith('/history/')&&r.status()===503)
 await retry.click()
 await failed
 await expect(title).toBeHidden()
 await page.unroute(historyURL)
 await retry.click()
 await expect(page.locator('#mailPreview')).toBeVisible()
 await expect(title).toHaveValue('Oddzwonić do klienta')
 await expect(title).toBeFocused()
 mailboxFixture(operator.name,email,true)
 await expect(page.locator('#mailPreview')).toHaveCount(0,{timeout:35000})
 await expect(page.locator('main')).not.toContainText('Poufna oferta Portu')
 await expect(page.locator('main')).not.toContainText('Poufne zadanie ze skrzynki')
 await expect(title).toHaveValue('Oddzwonić do klienta')
 await expect(title).toBeFocused()
})

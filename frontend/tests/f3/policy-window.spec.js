import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {createInterface} from 'node:readline'
import {test,expect} from '@playwright/test'

test.use({trace:'off',screenshot:'off',video:'off'})

test('42 · real directory window protects two tabs, revoked rights and local drafts',async({page,context})=>{
 test.setTimeout(90000)
 const password=randomUUID()
 const server=spawn('../backend/.venv/bin/python',['tests/f3/policy_fixture.py'],{
  env:{...process.env,PILOT_PASSWORD:password},stdio:['ignore','pipe','inherit']
 })
 try{
  let origin
  for await(const line of createInterface({input:server.stdout})){
   if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
  }
  expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  const endpoint=origin+'/api/v2/contact-window/'
  const auth=async(action,username)=>{
   const {csrfToken}=await (await context.request.get(origin+'/api/v1/auth/csrf/')).json()
   const response=await context.request.post(origin+'/api/v1/auth/'+action+'/',{
    headers:{'X-CSRFToken':csrfToken},data:username?{username,password}:{}
   })
   expect(response.ok()).toBeTruthy()
  }
  await auth('login','owner')
  const peer=await context.newPage()
  const open=async tab=>{
   await tab.goto(origin+'/f2/#/organizacja-i-zespol')
   await tab.locator('[data-action=contactPeriod]').click()
   await expect(tab.locator('dialog [name=contactDays]')).toBeEnabled()
  }
  const save=async(tab,value,status)=>{
   await tab.locator('dialog [name=contactDays]').fill(String(value))
   const response=tab.waitForResponse(r=>r.url()===endpoint&&r.request().method()==='PUT')
   await tab.locator('[data-action=savePeriod]').click()
   expect((await response).status()).toBe(status)
  }
  await open(page)
  await open(peer)
  await save(page,21,200)
  await expect(page.locator('[data-action=contactPeriod]')).toContainText('21 dni')
  await save(peer,28,409)
  await expect(peer.locator('dialog [role=alert]')).toContainText('innej karcie')
  await expect(peer.locator('dialog [name=contactDays]')).toHaveValue('28')
  await peer.getByText('Pobierz bieżące ustawienia').click()
  await expect(peer.locator('dialog [name=contactDays]')).toHaveValue('21')
  await save(peer,28,200)
  expect(await (await context.request.get(endpoint)).json()).toEqual({days:28,revision:3})
  await open(page)
  await auth('logout')
  await auth('login','viewer')
  await save(page,35,403)
  await expect(page.locator('dialog [role=alert]')).toContainText('Brak prawa')
  await auth('logout')
  await auth('login','owner')
  expect(await (await context.request.get(endpoint)).json()).toEqual({days:28,revision:3})
 }finally{server.kill()}
})

test('U4 · owner and successor need separate sessions and both must sign in after acceptance',async({browser,page,context})=>{
 test.setTimeout(90000)
 const password=randomUUID()
 const server=spawn('../backend/.venv/bin/python',['tests/f3/policy_fixture.py'],{
  env:{...process.env,PILOT_PASSWORD:password},stdio:['ignore','pipe','inherit']
 })
 const second=await browser.newContext()
 try{
  let origin
  for await(const line of createInterface({input:server.stdout})){
   if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
  }
  expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  const login=async(ctx,username)=>{
   const {csrfToken}=await (await ctx.request.get(origin+'/api/v1/auth/csrf/')).json()
   const response=await ctx.request.post(origin+'/api/v1/auth/login/',{
    headers:{'X-CSRFToken':csrfToken},data:{username,password}
   })
   expect(response.ok()).toBeTruthy()
  }
  await login(context,'owner')
  await login(second,'ewa')
  const ewa=await second.newPage()
  const pick=(tab,name)=>tab.locator('[data-owner-pilot]').getByRole('button',{name})
  await page.goto(origin+'/f2/#/organizacja-i-zespol')
  const preview=page.locator('[data-departure]')
  await pick(page,'Sprawdź zależności konta').click()
  await expect(preview.locator('dd')).toHaveText(['1','0','0','1','0','0','0'])
  await expect(preview).not.toContainText('Private directory entry')
  await pick(page,'Przekaż własność').click()
  await expect(pick(page,'Anuluj przekazanie')).toBeVisible()
  await expect(pick(page,'Przyjmij własność')).toHaveCount(0)
  await pick(page,'Sprawdź zależności konta').click()
  await expect(preview).toContainText('Oczekujące przekazanie')
  await ewa.goto(origin+'/f2/#/moje-konto')
  await pick(ewa,'Odrzuć propozycję').click()
  await expect(ewa.locator('[data-owner-pilot]')).toContainText('Brak aktywnej')
  await pick(page,'Odśwież stan').click()
  await pick(page,'Przekaż własność').click()
  await expect(pick(page,'Anuluj przekazanie')).toBeVisible()
  await pick(ewa,'Odśwież stan').click()
  await expect(pick(ewa,'Sprawdź zależności konta')).toHaveCount(0)
  await pick(page,'Sprawdź zależności konta').click()
  await expect(preview).toContainText('Oczekujące przekazanie')
  await pick(ewa,'Przyjmij własność').click()
  await expect(ewa.locator('[data-owner-pilot]')).toContainText('Zaloguj się ponownie')
  await pick(page,'Odśwież zależności konta').click()
  await expect(preview).toContainText('Nie potwierdzono dostępu')
  await expect(preview.locator('dd')).toHaveCount(0)
  for(const ctx of [context,second]){
   const blocked=await ctx.request.get(origin+'/api/v2/ownership/')
   expect([401,403]).toContain(blocked.status())
  }
  await login(second,'ewa')
  const state=await second.request.get(origin+'/pilot/member/')
  expect((await state.json()).owner).toBe(true)
 }finally{server.kill();await second.close()}
})

test('22 · klucz w jednej skrzynce, druga sesja i odwołanie po przeładowaniu',async({page,context,browser})=>{
 test.setTimeout(90000)
 const password=randomUUID()
 const server=spawn('../backend/.venv/bin/python',['tests/f3/policy_fixture.py'],{
  env:{...process.env,PILOT_PASSWORD:password},stdio:['ignore','pipe','inherit']
 })
 const second=await browser.newContext()
 try{
  let origin
  for await(const line of createInterface({input:server.stdout})){
   if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
  }
  expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  for(const [ctx,username] of [[context,'owner'],[second,'ewa']]){
   const {csrfToken}=await (await ctx.request.get(origin+'/api/v1/auth/csrf/')).json()
   const response=await ctx.request.post(origin+'/api/v1/auth/login/',{
    headers:{'X-CSRFToken':csrfToken},data:{username,password}
   })
   expect(response.ok()).toBeTruthy()
  }
  const route=origin+'/f2/#/dostep-api'
  const peer=await second.newPage()
  await peer.goto(route)
  await expect(peer.locator('[data-key-pilot] [role=status]')).toContainText('sprawdź dostęp')
  await expect(peer.locator('[data-issue]')).toBeDisabled()
  await page.goto(route)
  const pending=page.waitForResponse(r=>r.url()===origin+'/api/v2/read-keys/'&&r.request().method()==='POST')
  await page.locator('[data-issue]').click()
  expect((await pending).headers()['cache-control']).toContain('no-store')
  const once=page.locator('[data-once] code')
  await expect(once).toBeVisible()
  const token=await once.textContent()
  expect(token?.length).toBe(43)
  const {readScope}=await (await context.request.get(origin+'/pilot/member/')).json()
  const path=origin+'/api/v2/integration/threads/'+readScope.thread+'/subject/'
  const read=()=>context.request.get(path,{headers:{Authorization:'Bearer '+token}})
  const first=await read()
  expect(first.status()).toBe(200)
  expect(first.headers()['cache-control']).toContain('no-store')
  expect(await first.json()).toEqual({subject:'Raport testowy'})
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,history.state,location.href]).includes(document.querySelector('[data-once] code').textContent))).toBe(false)
  const detached=await once.elementHandle()
  await page.goto(origin+'/f2/#/organizacja-i-zespol')
  await expect(page.locator('[data-owner-pilot]')).toBeVisible()
  expect(await detached.evaluate(node=>node.textContent.length)).toBe(0)
  await page.goto(route)
  await page.reload()
  const revoke=page.getByRole('button',{name:/Unieważnij · Raporty/})
  await expect(revoke).toBeVisible()
  await expect(once).toBeEmpty()
  await revoke.click()
  await expect(page.locator('[data-key-pilot] [role=status]')).toContainText('Aktywne klucze: 0')
  expect((await read()).status()).toBe(403)
  // Revoke from another tab while the one-time value is still visible.
  await page.locator('[data-issue]').click()
  await expect(once).toBeVisible()
  const other=await context.newPage()
  await other.goto(route)
  await expect(other.locator('[data-once] code')).toBeEmpty()
  await other.getByRole('button',{name:/Unieważnij · Raporty/}).click()
  await expect(other.locator('[data-key-pilot] [role=status]')).toContainText('Aktywne klucze: 0')
  await expect(once).toBeEmpty({timeout:10000})
  await expect(page.locator('[data-key-pilot] [role=status]')).toContainText('Aktywne klucze: 0')
  await expect(revoke).toHaveCount(0)
 }finally{server.kill();await second.close()}
})

test.describe('03 · pusta instalacja',()=>{
 test('błąd w terminalu, pierwszy właściciel i pusty CRM po odświeżeniu',async({page,context})=>{
  test.setTimeout(90000)
  const password=randomUUID()
  const server=spawn('../backend/.venv/bin/python',['tests/f3/first_install.py'],{
   env:{...process.env,PILOT_PASSWORD:password},stdio:['ignore','pipe','inherit']
  })
  try{
   let origin
   for await(const line of createInterface({input:server.stdout})){
    if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
   }
   expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
   await page.goto(origin+'/crm/')
   await page.locator('#login [name=username]').fill('owner@port.example')
   await page.locator('#login [name=password]').fill(password)
   await page.getByRole('button',{name:'Zaloguj się',exact:true}).click()
   for(const width of [1440,360]){
    await page.setViewportSize({width,height:810})
    await expect(page.locator('header strong')).toHaveText('Port')
    await expect(page.locator('main h1')).toHaveText('Kontakty')
    await expect(page.locator('tbody tr')).toHaveCount(0)
    await expect(page.locator('footer')).toContainText('0 z 0')
    await expect(page.locator('main')).toContainText('Brak wyników w tym widoku.')
    const setup=await context.request.get(origin+'/api/v1/system/setup/')
    expect(setup.status()).toBe(200)
    expect(await setup.json()).toMatchObject({
     visible_mailboxes:0,verified_mailboxes:0,mfa_confirmed:false,has_contacts:false,
     has_campaigns:false,recipient_initialized:false,recipient_paused:true
    })
    if(width===1440)await page.reload()
   }
   await page.locator('[data-do=logout]').click()
   await expect(page.locator('#login')).toBeVisible()
   await expect(page.locator('header')).toHaveCount(0)
  }finally{server.kill()}
 })
})

test('A3 · private settings reject stale changes and switched accounts',async({page,context})=>{
 test.setTimeout(90000)
 const password=randomUUID()
 const server=spawn('../backend/.venv/bin/python',['tests/f3/policy_fixture.py'],{
  env:{...process.env,PILOT_PASSWORD:password},stdio:['ignore','pipe','inherit']
 })
 try{
  let origin
  for await(const line of createInterface({input:server.stdout})){
   if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
  }
  expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  const endpoint=origin+'/api/v2/preferences/'
  const auth=async(action,username)=>{
   const {csrfToken}=await (await context.request.get(origin+'/api/v1/auth/csrf/')).json()
   const response=await context.request.post(origin+'/api/v1/auth/'+action+'/',{
    headers:{'X-CSRFToken':csrfToken},data:username?{username,password}:{}
   })
   expect(response.ok()).toBeTruthy()
  }
  await auth('login','owner')
  const peer=await context.newPage()
  const field=(tab,name)=>tab.locator('[data-preference="'+name+'"]')
  const status=tab=>tab.locator('[data-profile-pilot] [role=status]')
  const save=async(tab,code)=>{
   const response=tab.waitForResponse(r=>r.url()===endpoint&&r.request().method()==='PUT')
   await tab.getByRole('button',{name:'Zapisz ustawienia konta'}).click()
   expect((await response).status()).toBe(code)
  }
  for(const tab of [page,peer]){
   await tab.goto(origin+'/f2/#/moje-konto')
   await expect(status(tab)).toHaveText('Pobrano · wersja 0')
  }
  await field(page,'first_name').fill('Pierwszy profil')
  await field(page,'timezone').fill('Unknown/Zone')
  await save(page,400)
  await expect(status(page)).toContainText('Nie zapisano')
  await field(page,'timezone').fill('Asia/Nicosia')
  await field(page,'language').selectOption('de')
  await field(page,'theme').selectOption('dark')
  await field(page,'density').selectOption('comfortable')
  await field(page,'date_format').selectOption('YYYY-MM-DD')
  await save(page,200)
  await expect(status(page)).toHaveText('Zapisano · wersja 1')
  await expect(page.locator('main.dark.roomy')).toBeVisible()
  await expect(page.locator('[data-profile-example][lang=de]')).toHaveText(/ · \d{4}-\d{2}-\d{2} · \d{2}:\d{2} · Asia\/Nicosia$/)
  await field(peer,'first_name').fill('Inna wersja')
  await save(peer,409)
  await expect(status(peer)).toContainText('innej karcie')
  await expect(field(peer,'first_name')).toHaveValue('Inna wersja')
  await peer.getByRole('button',{name:'Odrzuć zmiany i pobierz ustawienia'}).click()
  await expect(field(peer,'first_name')).toHaveValue('Pierwszy profil')
  await expect(peer.locator('main.dark.roomy')).toBeVisible()
  await expect(field(peer,'language')).toHaveValue('de')
  await expect(field(peer,'timezone')).toHaveValue('Asia/Nicosia')
  await page.reload()
  await expect(field(page,'first_name')).toHaveValue('Pierwszy profil')
  await expect(page.locator('main.dark.roomy')).toBeVisible()
  // Hold a successful pre-logout check in the second tab until PUT is rejected.
  const verified=await context.request.get(endpoint,{headers:{'X-Profile-Check':'1'}})
  expect(verified.status()).toBe(204)
  await peer.route(endpoint,route=>route.request().headers()['x-profile-check']==='1'
   ?route.fulfill({response:verified}):route.continue())
  await field(peer,'first_name').fill('Obca zmiana')
  await auth('logout')
  await auth('login','ewa')
  await save(peer,403)
  await expect(field(peer,'first_name')).toHaveCount(0)
  await expect(field(page,'first_name')).toHaveCount(0,{timeout:10000})
  await expect(page.locator('[data-profile-pilot]')).toContainText('Nie potwierdzono sesji')
  for(const tab of [peer,page]){
   await expect(tab.locator('[data-profile-example]')).toHaveCount(0)
   await expect(tab.locator('main.dark.roomy')).toHaveCount(0)
  }
  await page.reload()
  await expect(status(page)).toHaveText('Pobrano · wersja 0')
  await expect(field(page,'first_name')).toHaveValue('')
  await expect(field(page,'timezone')).toHaveValue('Europe/Warsaw')
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toContain('Pierwszy profil')
 }finally{server.kill()}
})

test('09–10 · CSV, stale preview and reload on the Django pilot',async({page,context})=>{
 test.setTimeout(90000)
 const password=randomUUID()
 const server=spawn('../backend/.venv/bin/python',['tests/f3/policy_fixture.py'],{
  env:{...process.env,PILOT_PASSWORD:password},stdio:['ignore','pipe','inherit']
 })
 try{
  let origin
  for await(const line of createInterface({input:server.stdout})){
   if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
  }
  expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  const auth=async(action,username)=>{
   const {csrfToken}=await (await context.request.get(origin+'/api/v1/auth/csrf/')).json()
   const response=await context.request.post(origin+'/api/v1/auth/'+action+'/',{
    headers:{'X-CSRFToken':csrfToken},data:username?{username,password}:{}
   })
   expect(response.ok()).toBeTruthy()
  }
  await auth('login','owner')
  await page.goto(origin+'/f2/#/import-i-mapowanie')
  const panel=page.locator('[data-csv-pilot]')
  const status=panel.getByRole('status')
  const csv='email,name,company,language\npilotcsv@port.example,Ewa,Port,pl\n'
  await panel.locator('textarea').fill(csv)
  await panel.locator('[data-import]').click()
  await expect(status).toHaveText('Dodano 1 · pominięto 0.')
  await expect(panel.locator('textarea')).toHaveValue('')
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toContain('pilotcsv@')
  await panel.locator('a').click()
  const check=panel.locator('[data-preview]')
  const confirm=panel.locator('[data-confirm]')
  await check.click()
  await expect(status).toHaveText('Do kosza 1 · pozostanie 0.')
  const popup=page.waitForEvent('popup')
  await page.evaluate(()=>{window.open(location.href,'_blank')})
  const peer=await popup
  await peer.locator('[data-preview]').click()
  await expect(peer.locator('[data-confirm]')).toBeEnabled()
  await confirm.click()
  await expect(status).toContainText('Podgląd wygasł')
  await expect(confirm).toBeDisabled()
  await check.click()
  await confirm.click()
  await expect(status).toHaveText('Przeniesiono do kosza 1 · zachowano 0.')
  await page.reload()
  await check.click()
  await expect(status).toHaveText('Przeniesiono do kosza 1 · zachowano 0.')
  await expect(confirm).toBeDisabled()
  await auth('logout')
  await auth('login','viewer')
  await page.reload()
  await check.click()
  await expect(status).toContainText('Brak uprawnień')
 }finally{server.kill()}
})

test('43 · independent accounts reschedule, finish and cancel delegated calls',async({browser,page,context})=>{
 test.setTimeout(90000)
 const password=randomUUID()
 const server=spawn('../backend/.venv/bin/python',['tests/f3/policy_fixture.py'],{
  env:{...process.env,PILOT_PASSWORD:password,PILOT_CALLS:'1'},stdio:['ignore','pipe','inherit']
 })
 const second=await browser.newContext()
 const third=await browser.newContext()
 try{
  let origin
  for await(const line of createInterface({input:server.stdout})){
   if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
  }
  expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  const open=async(tab,username)=>{
   const api=tab.context().request
   const {csrfToken}=await (await api.get(origin+'/api/v1/auth/csrf/')).json()
   const auth=await api.post(origin+'/api/v1/auth/login/',{
    headers:{'X-CSRFToken':csrfToken},data:{username,password}
   })
   expect(auth.ok()).toBeTruthy()
   await tab.goto(origin+'/f2/#/zadania')
   return tab.locator('[data-call-pilot]')
  }
  const author=await open(page,'owner')
  const ewa=await second.newPage()
  const assignee=await open(ewa,'ewa')
  const button=(panel,name)=>panel.getByRole('button',{name,exact:true})
  const refresh=async panel=>button(panel,'Odśwież zadania').click()
  const create=async(title,n)=>{
   await author.getByLabel('Opis zadania').fill(title)
   await author.getByRole('combobox').selectOption({label:'ewa'})
   await author.getByLabel('Termin',{exact:true}).first().fill('2030-07-12T10:00')
   await button(author,'Zleć telefon').click()
   await expect(author.getByRole('status')).toContainText('Zadania · '+n)
   await refresh(assignee)
   await expect(assignee.getByRole('heading',{name:title})).toBeVisible()
  }
  await expect(assignee.getByRole('status')).toContainText('Zadania · 0')
  await create('Uzgodnij termin',1)
  await expect(assignee).not.toContainText('Raport testowy')
  const item=assignee.locator('section').filter({hasText:'Uzgodnij termin'})
  await item.getByLabel('Termin').fill('2030-07-13T11:00')
  await button(item,'Zmień termin').click()
  await expect(assignee.getByRole('status')).toContainText('Zadania · 1')
  await author.getByLabel('Powód anulowania').fill('Nieaktualna wersja')
  await button(author,'Anuluj zlecenie').click()
  await expect(author.getByRole('status')).toContainText('Zadanie już się zmieniło')
  await refresh(author)
  await expect(author.locator('section').getByLabel('Termin')).toHaveValue('2030-07-13T11:00')
  await button(item,'Zapisz wynik').click()
  await expect(item.getByLabel('Wynik rozmowy')).toBeFocused()
  await item.getByLabel('Wynik rozmowy').fill('Kontakt potwierdzony')
  await button(item,'Zapisz wynik').click()
  await expect(item).toContainText('Wykonano · Kontakt potwierdzony')
  await page.reload()
  await expect(author).toContainText('Wykonano · Kontakt potwierdzony')
  await create('Drugi telefon',2)
  await author.getByLabel('Powód anulowania').fill('Klient przełożył spotkanie')
  await button(author,'Anuluj zlecenie').click()
  await expect(author).toContainText('Anulowano · Klient przełożył spotkanie')
  await ewa.reload()
  await expect(assignee).toContainText('Anulowano · Klient przełożył spotkanie')
  await expect(button(assignee,'Zapisz wynik')).toHaveCount(0)
  const viewer=await open(await third.newPage(),'viewer')
  await expect(viewer.getByRole('status')).toContainText('Brak dostępu')
  await expect(viewer).not.toContainText('Kontakt potwierdzony')
  const records=await (await context.request.get(origin+'/api/v1/tasks/?completed=all')).json()
  expect(records.count).toBe(2)
  for(const task of records.results){
   expect(task.completed_at).toBeTruthy()
   expect((await third.request.get(origin+'/api/v2/calls/'+task.id+'/outcome/')).status()).toBe(403)
  }
  const draft=author.getByLabel('Opis zadania')
  await draft.fill('Prywatny szkic telefonu')
  const {csrfToken}=await (await context.request.get(origin+'/api/v1/auth/csrf/')).json()
  const logout=await context.request.post(origin+'/api/v1/auth/logout/',{headers:{'X-CSRFToken':csrfToken},data:{}})
  expect(logout.ok()).toBeTruthy()
  await expect(author.getByRole('status')).toContainText('Sesja wygasła',{timeout:10000})
  await expect(draft).toHaveCount(0)
  await expect(author).not.toContainText('Kontakt potwierdzony')
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toContain('Prywatny szkic telefonu')
  await refresh(assignee)
  await expect(assignee).toContainText('Wykonano · Kontakt potwierdzony')
 }finally{
  server.kill()
  await second.close()
  await third.close()
 }
})

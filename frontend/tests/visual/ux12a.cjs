// Run from frontend with node tests/visual/ux12a.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux12a'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-15T07:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const mobile=process.env.UX12A_MOBILE==='1'
 let theme=mobile?'system':'dark'
 const at='2027-01-15T08:42:00Z'
 const base={revision:1,owner:user.username,created:at,updated:at,used:at}
 const hooks=['n8n · Sprzedaż','CRM · Kontakty','Raport dzienny','Formularz','Archiwum'].map((name,i)=>({...base,name,id:'h'+i,target:'n8n',event:i%2?'contacts':'deals',state:['active','paused','active','new','paused'][i],history:[{id:'one',at,status:204,test:true},{id:'two',at:'2027-01-14T15:10:00Z',test:true,status:503}]}))
 const keys=['n8n · Sprzedaż','BI · Raporty','Import CRM','Panel zarządu','Testy'].map((name,i)=>({...base,name,id:['76a91c30','d4e02b51','b7c91d2e','a5f24e03','c3d90f77'][i],scopes:['deals'],expires:Date.parse('2027-'+['04-15','03-24','01-10','04-30','01-12'][i])/1000,state:['active','active','expired','active','revoked'][i]}))
 const slot=(d,h)=>[0,30].map(m=>new Date(Date.UTC(2027,0,d,h-1,m)).toISOString())
 const calendars=['Outlook · Praca','Google · Zespół','Projekty'].map((name,i)=>({...base,name,id:'c'+i,slots:[[slot(15,11),slot(15,14),slot(16,9),slot(16,13)],[slot(15,11),...Array.from({length:5},(_,j)=>slot(17,j+8))],[slot(18,9),slot(18,10),slot(18,11)]][i]}))
 const db={hooks,keys,calendars}
 const secret='ml_synthetic_one_time'
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data){theme=data.theme;return send({theme})}
  if(p==='integrations/'){
   if(user.role==='viewer'&&q.get('kind')!=='calendars')return r.fulfill({status:403,json:{}})
   const items=db[data?.kind||q.get('kind')]
   if(!data)return send({items,targets:['n8n']})
   let item=items.find(r=>r.id===data.id)
   if(data.action==='test')item.history.unshift({id:'trial',test:true,at,status:503})
   if(data.action==='revoke')item.state='revoked'
   if(data.action==='create'){
    if(data.kind==='keys')assert.deepEqual(data.scopes,['contacts'])
    else{
     assert.ok(!JSON.stringify(data).includes('PRIVATE'))
     assert.deepEqual(data.slots,[slot(15,11)])
    }
    item={...base,...data,id:'12345678',expires:keys[0].expires,state:'active'}
    items.unshift(item)
   }
   return send({item,...(data.action==='create'&&data.kind==='keys'?{secret}:{})})
  }
  const value={'account/theme/':{theme},'auth/csrf/':{csrfToken:'test'},'session/':user,'mailboxes/':[{id:'b',email:'kontakt@maillido.pl',active:true}]}[p]
  if(!value)errors.push(p)
  return send(value||{})
 })
 page.setDefaultTimeout(5000)
 const loc=q=>page.locator(q).first(),click=q=>loc(q).click()
 async function systemTest(id){
  for(const colorScheme of ['dark','light']){
   await page.emulateMedia({colorScheme,reducedMotion:'reduce'})
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t,colorScheme)
   assert.equal(await loc('#theme-picker').inputValue(),'system')
   console.log(id,colorScheme,'system OK')
  }
 }
 async function shot(id){
  if(mobile)return systemTest(id)
  for(const t of ['dark','light']){
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux12a/'+id+'-'+t+'.png'))
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,2560,3840,desktop]){
    await page.setViewportSize({width,height:width===desktop?height:840})
    const overflow=await page.evaluate(()=>{
     const d=document.querySelector('dialog[open]')
     return Math.max(document.documentElement.scrollWidth-innerWidth,d?d.scrollWidth-d.clientWidth:0)
    })
    assert.equal(overflow,0,id+' '+width+' overflow '+overflow)
    if(width===desktop||width===390){
     await page.mouse.move(1,1)
     await page.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
     await page.screenshot({fullPage:width===390,path:dir+'/'+id+'-'+t+'-'+(width===390?'390':'desktop')+'.png',animations:'disabled'})
    }
   }
   console.log(id,t)
  }
 }
 async function checkDialog(){
  await loc('dialog[open]').waitFor()
  assert.ok(await loc('dialog[open]').evaluate(d=>d.scrollWidth<=d.clientWidth&&d.getBoundingClientRect().right<=innerWidth),'dialog overflow')
 }
 const act=a=>click('[data-con="'+a+'"]')
 if(mobile)await page.setViewportSize({width:320,height:740})
 await page.goto('http://localhost/crm/#integrations')
 await loc('.hooks .active11').waitFor()
 await shot('40')
 await act('create')
 await checkDialog()
 await page.keyboard.press('Escape')
 await act('test')
 await page.getByText('Wynik próby · HTTP 503').waitFor()
 await click('.mtabs [href="#api-keys"]')
 await loc('.keys .active11').waitFor()
 await shot('41')
 await act('create')
 await checkDialog()
 await loc('dialog input[name=name]').fill('Kopia testowa')
 assert.equal(await page.locator('dialog input:checked').count(),0)
 await click('dialog .go')
 await page.getByText(/Wybierz co najmniej/).waitFor()
 await click('dialog [value=contacts]')
 await click('dialog .go')
 await loc('dialog input[readonly]').waitFor()
 await checkDialog()
 assert.equal(await loc('dialog input[readonly]').inputValue(),secret)
 await page.keyboard.press('Escape')
 await loc('dialog').waitFor({state:'detached'})
 assert.ok(!(await page.content()).includes(secret))
 await act('revoke')
 await page.getByText(/Klucz został unieważniony/).waitFor()
 await click('.mtabs [href="#external-calendars"]')
 await loc('.calendars .active11').waitFor()
 await shot('42')
 assert.equal(await page.locator('.slot12 .warn12').count(),1)
 await act('create')
 await checkDialog()
 await loc('dialog input[name=name]').fill('Prywatny')
 const upload=content=>loc('input[type=file]').setInputFiles({name:'events.ics',mimeType:'text/calendar',buffer:Buffer.from(content)})
 const body=['BEGIN:VCALENDAR','BEGIN:VEVENT','DTSTART;TZID=Europe/Warsaw:20270115T110000','DTEND:20270115T103000Z','SUMMARY:PRIVATE','END:VEVENT','END:VCALENDAR'].join('\r\n')
 await upload(body.replace('SUMMARY','RRULE:FREQ=DAILY\r\nSUMMARY'))
 await page.getByText(/Serie wymagają/).waitFor()
 await upload(body)
 await page.getByText('Terminy: 1 · kolizje: 1').waitFor()
 await click('dialog .go')
 await loc('.active11').getByText('Prywatny').waitFor()
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await loc('.info9').evaluate(n=>getComputedStyle(n).animationName),'none')
 const search=loc('.find5 input')
 await search.fill('BrakTakiegoKalendarza')
 await page.getByText('Brak wyników.').waitFor()
 await search.fill('')
 await loc('.entry11.active11').waitFor()
 user.role='viewer'
 await page.reload()
 await loc('.calendars').waitFor()
 assert.equal(await page.locator('[data-con=replace],[data-con=remove],[data-con=create]').count(),0)
 await click('.mtabs [href="#api-keys"]')
 await page.getByText(/To miejsce jest dostępne/).waitFor()
 assert.equal(await page.locator('[data-con=create],[data-con=rotate]').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX12A OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

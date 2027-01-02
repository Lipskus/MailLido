// Run from frontend with node tests/visual/ux12b.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux12b'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-15T07:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const mobile=process.env.UX12B_MOBILE==='1'
 let theme=mobile?'system':'dark'
 const at='2027-01-15T08:42:00Z'
 const items=['kontakt@maillido.pl','adam@maillido.pl','oferty@port.example','info@marina.example','crm@maillido.pl','serwis@port.example'].map((email,i)=>({
  id:'b'+i,name:['Biuro','Adam Lis','Sprzedaż','Recepcja','Zespół','Serwis'][i],email,active:i!==2&&i!==4,configured:true,limit:80,used:32,configuration_version:1,signing_status:'disabled',
  sync:['INBOX','Sent','Archive'].map((folder,j)=>({folder,checked_at:at.replace('42',['42','40','38'][j]),status:j===2?'sync_failed':'synchronized'})),
  tests:i===4?[]:['smtp','imap'].map(protocol=>({protocol,status:i===2&&protocol==='imap'?'failed':'passed',checked_at:at.replace('42','40'),code:'test'}))
 }))
 const cfg={...items[0],daily_limit:80,smtp:{host:'smtp.maillido.pl',port:465,tls:'implicit',username:items[0].email},imap:{host:'imap.maillido.pl',port:993,tls:'implicit',username:items[0].email},draft_usage:[{name:'Porty',languages:['pl']},{name:'Oferta wiosenna',languages:['pl','en']}],signatures:[{language:'pl',display_name:'Adam Lis',text:'Pozdrawiam,\nAdam Lis\nMailLido · Sprzedaż\nkontakt@maillido.pl'},{language:'en',display_name:'Adam',text:'Regards'}]}
 let deliveries=0,queued=0,probes=0,attempt=0,created=false
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data){theme=data.theme;return send({theme})}
  if(p==='mailbox-control/'){
   if(!data)return send({items})
   if(data.action==='draft')return send({status:data.protocol==='smtp'?'passed':'failed',code:'test'})
   if(data.action==='test'){probes++;return send(items.find(r=>r.id===data.mailbox))}
   if(data.action==='limit')return send({limit:data.limit,active:true})
   if(data.action==='dns'){
    attempt++
    return send({at,selector:data.selector,records:['SPF','DKIM','DMARC','MX'].map(key=>{
     const missing=key==='DMARC'&&attempt===2
     return {key,name:key==='DMARC'?'_dmarc.maillido.pl':'maillido.pl',status:missing?'missing':'found',values:missing?[]:['synthetic']}
    })})
   }
  }
  if(p==='mailboxes/'&&data){created=true;return send({id:'b0'})}
  if(p.endsWith('/test-message/')){
   assert.equal(data.recipient,items[0].email)
   if(!deliveries++)return r.fulfill({status:403,json:{error:{code:'recent_authentication_required'}}})
   return send({state:'queued'})
  }
  if(p==='auth/reauthenticate/')return send({})
  if(p.endsWith('/settings/'))return send(cfg)
  if(p.endsWith('/signatures/')){cfg.signatures=data;return send(data)}
  if(p.endsWith('/sync/')){queued++;return send({status:'queued'})}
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
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux12b/'+id+'-'+t+'.png'))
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
 const act=a=>click('[data-op="'+a+'"]')
 const tab=h=>click('.mtabs [href="#'+h+'"]')
 const done=()=>loc('.view12:not([aria-busy])').waitFor()
 if(mobile)await page.setViewportSize({width:320,height:740})
 await page.goto('http://localhost/crm/#boxes')
 await loc('.entry11.active11').waitFor();await shot('43')
 await act('message');await checkDialog();await click('[value=cancel]')
 await done();assert.equal(deliveries,0)
 await act('message');await click('[value=send]');await loc('dialog input[name=password]').fill('synthetic')
 await click('[value=send]');await done();assert.equal(deliveries,2)
 await click('[data-mark]');await act('batch');await done();assert.equal(probes,2)
 await tab('box-add')
 const fill=(k,x)=>loc('[name='+k+']').fill(x)
 await fill('email',items[0].email);await fill('labelB','Biuro')
 for(const p of ['smtp','imap']){
  await fill(p+'host',cfg[p].host);await fill(p+'password','fake-secret')
 }
 await click('[name=same]');assert.equal(await loc('[name=imapport]').inputValue(),'993')
 await click('[name=same]')
 await act('both');await done()
 assert.match(await loc('#imapState').innerText(),/Błąd/)
 await shot('44')
 await click('.accountB button.go:not([type])');await loc('.entry11.active11').waitFor();assert.ok(created)
 await tab('box-sync');await loc('progress').waitFor();await shot('45')
 await act('sync');await done();assert.equal(queued,1)
 await loc('[type=number]').fill('90');await act('limit');await done()
 assert.equal(await loc('progress').getAttribute('max'),'90')
 await tab('sender');await loc('.paperB').waitFor();await shot('46')
 await loc('.editorB textarea').fill('<b>test</b>');assert.equal(await page.locator('.paperB b').count(),0)
 await act('save');await done()
 assert.equal(cfg.signatures.find(r=>r.language==='en').text,'Regards')
 await tab('domains');await click('[data-id=b2]');await act('dns');await done()
 await click('[data-id=b0]');await act('dns');await done();await shot('47')
 assert.match(await loc('.info9').innerText(),/Brak rekordu DMARC/)
 await act('dns');await done();assert.doesNotMatch(await loc('.info9').innerText(),/Brak rekordu/)
 await tab('boxes');await act('edit')
 await loc('[name=smtppassword]').waitFor()
 assert.equal(await loc('[name=smtppassword]').inputValue(),'')
 assert.equal(await loc('[name=imaphost]').inputValue(),cfg.imap.host)
 await tab('boxes');await loc('[data-id=b0]').waitFor()
 user.role='viewer';await page.reload()
 await page.getByText('Wymagany dostęp administratora.').waitFor()
 assert.equal(await page.locator('.rail a[href="#boxes"]').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX12B OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

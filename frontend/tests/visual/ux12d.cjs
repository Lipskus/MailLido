// Run from frontend with node tests/visual/ux12d.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux12d'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},locale:'pl-PL',timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-15T07:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'owner',workspace:'Konto firmowe',username:'Adam Lis'}
 const mobile=process.env.UX12D_MOBILE==='1'
 let theme=mobile?'system':'dark'
 const at='2027-01-15T08:42:00Z'
 const delivery={enabled_by_operator:true,paused:false,version:'1.8.2'}
 const storage={attachment_bytes:384*1048576,attachment_limit_mb:1024,trash_days:30}
 const boxes=[{id:'a',name:'Biuro'},{id:'b',name:'Sprzedaż'}]
 const diagnostics={heartbeats:['dispatch','mailbox-sync','recipient-sync'].map((component,i)=>({component,checked_at:new Date(Date.parse(at)-i*60000),status:'current'})),mailbox_sync:boxes.map(({id},i)=>({mailbox_id:id,folder:'INBOX',status:i?'sync_failed':'synchronized'})),recovery:{backup:'2027-01-15T01:00Z',offsite:'2027-01-15T01:15Z',restore:'2027-01-10T11:00Z'},uncertain_submissions:0}
 const targets=['core','public'].map((id,i)=>({id,hostname:(i?'links':'crm')+'.example.org',zone:'example.org',method:i?'http01':'dns_cloudflare',status:'valid',credential_configured:true,issuer:"Let's Encrypt",expires_at:'2027-03-15T00:00Z'}))
 let recent=false,fail=false,job,denied=false
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data){theme=data.theme;return send({theme})}
  if(p==='auth/reauthenticate/'){recent=true;return send({})}
  if(p==='mailboxes/')return send(boxes)
  if(denied&&/^(system|certificates|recipient-service)/.test(p))errors.push('unexpected private request '+p)
  if(p==='system/diagnostics/')return send(diagnostics)
  if(p==='system/delivery/'){if(data)Object.assign(delivery,data);return send(delivery)}
  if(p==='system/storage/'){if(data)Object.assign(storage,data);return send(storage)}
  if(p==='recipient-service/')return send({configured:true,initialized:true,paused:false,tracking_enabled:true,tracking_health:'current'})
  if(p.startsWith('recipient-service/'))return fail?r.fulfill({status:503,json:{}}):send({ready:true})
  if(p==='certificates/')return send({available:true,configured:true,targets,jobs:targets.map((x,i)=>({target:x.id,action:i?'renew':'check',status:'succeeded'}))})
  if(p==='certificates/jobs/'){
   if(!recent)return r.fulfill({status:403,json:{error:{code:'recent_authentication_required'}}})
   job=data;return send({status:'queued'})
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
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux12d/'+id+'-'+t+'.png'))
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,2560,3840,desktop]){
    await page.setViewportSize({width,height:width===desktop?height:840})
    const overflow=await page.evaluate(()=>{
     const d=document.querySelector('dialog[open]')
     const elements=[...document.querySelectorAll('.uxD button,.uxD aside,.uxD section,.uxD label,.mtabs,.rightsC')]
     return Math.max(document.documentElement.scrollWidth-innerWidth,d?d.scrollWidth-d.clientWidth:0,
      ...elements.filter(el=>el.clientWidth).map(el=>el.scrollWidth-el.clientWidth-2))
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
 const act=a=>click('[data-service="'+a+'"]')
 const tab=h=>click('.mtabs [href="#'+h+'"]')
 const done=()=>loc('.view12:not([aria-busy])').waitFor()
 const submit=()=>click('dialog [value=save]')
 if(mobile)await page.setViewportSize({width:320,height:740})
 await page.goto('http://localhost/crm/#network')
 const ready=async()=>{await loc('.uxD aside').waitFor();await done()}
 await ready();await act('test');await done();await act('https');await done();await shot('51')
 fail=true;await act('https');await done();assert.match(await loc('.uxD aside').innerText(),/Brak potwierdzenia/);fail=false
 await tab('tls');await ready();await shot('52')
 await act('host1');await act('check');await checkDialog()
 await loc('dialog input').fill('fake');await submit();await done();assert.equal(job.target,'public')
 await tab('unsubscribe');await ready();await shot('53')
 await loc('[name=lang]').selectOption('en');await act('accept');assert.match(await loc('.previewD').innerText(),/saved/)
 await click('[name=state][value="2"]');await act('reset')
 await tab('health');await ready();await shot('54')
 const report=page.waitForEvent('download');await act('report')
 assert.doesNotMatch(fs.readFileSync(await (await report).path(),'utf8'),/INBOX|Biuro|mailbox_id/)
 await act('settings');await checkDialog();await loc('dialog [name=limit]').fill('512');await submit();await done();assert.equal(storage.attachment_limit_mb,512)
 await tab('backups');await ready();await shot('55');await act('guide');await checkDialog();await submit();await done()
 const file=async(role,pair)=>{
  await loc('[name='+role+']').setInputFiles({name:'manifest.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({role,pair,schema:1,size:100,version:'1.8.2',sha256:(role==='core'?'a':'b').repeat(64)}))})
  await done()
 }
 await file('core','A');await file('public','B');assert.match(await loc('.uxD aside').innerText(),/Niezgodne/)
 await file('public','A');assert.match(await loc('.uxD aside').innerText(),/Zgodne metadane/)
 await act('clear');delivery.paused=true;await tab('restore');await ready();await shot('56');assert.ok(await loc('.uxD [type=checkbox]').isDisabled())
 delivery.paused=false;await tab('updates');await ready()
 await loc('[name=version]').fill('1.8.3');await loc('[name=start]').fill('2027-01-17T22:00');await shot('57')
 const plan=page.waitForEvent('download');await act('plan')
 assert.equal(JSON.parse(fs.readFileSync(await (await plan).path(),'utf8')).version,'1.8.3')
 assert.equal(delivery.paused,false);await act('pause');await checkDialog();await submit();await done();assert.equal(delivery.paused,true)
 denied=true;user.role='member';await page.reload();await page.getByText('Wymagany dostęp administratora.').waitFor()
 assert.deepEqual(errors,[]);console.log('UX12D OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

// Run from frontend with node tests/visual/ux12e.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux12e'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},locale:'pl-PL',timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-15T07:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'owner',workspace:'Konto firmowe',username:'Adam Lis'}
 const mobile=process.env.UX12E_MOBILE==='1'
 let theme=mobile?'system':'dark'
 const at='2027-01-15T08:42:00Z'
 let signed=false,pending=false,badTheme=false,invite=false,reset=false,org={name:'Konto firmowe',currency:'PLN',timezone:'Europe/Warsaw'}
 let sessions=[{id:1,current:true,created_at:at},{id:2,current:false,created_at:at}]
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),data=req.postDataJSON()
  const send=(json,status=200)=>r.fulfill({json,status})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  if(p==='session/')return pending?send({mfa_required:true,mfa_enrolled:true}):signed?send(user):send({},403)
  if(p==='auth/csrf/')return send({csrfToken:'test'})
  if(p==='auth/login/'){if(data.password==='bad')return send({},401);pending=true;return send({csrfToken:'login'})}
  if(p==='auth/logout/'){pending=signed=false;return send({})}
  if(p==='auth/recovery/')return send({status:'requested'})
  if(p==='auth/recovery/confirm/'){reset=data.uid==='1'&&data.token==='fixture';return send({})}
  if(p==='auth/invitations/accept/'){invite=true;return send({},400)}
  if(p==='auth/mfa/verify/'){
   if(data.token!=='123456')return send({},403)
   const login=pending
   pending=false;signed=true
   return send({recovery_codes:login?[]:['example-backup-code']})
  }
  if(p==='auth/mfa/enroll/')return send({secret:'TEST'})
  if(p==='auth/reauthenticate/')return send({})
  if(p==='account/theme/'){
   if(data&&badTheme)return send({},503)
   if(data)theme=data.theme
   return send({theme})
  }
  if(p==='workspace/'){if(data)org=data;return send(org)}
  if(p==='security/sessions/')return send(sessions)
  if(p==='security/sessions/2/'){sessions=sessions.slice(0,1);return send({})}
  errors.push(p);return send({},404)
 })
 page.setDefaultTimeout(6000)
 const loc=q=>page.locator(q).first(),click=q=>loc(q).click()
 async function systemTest(id){
  for(const colorScheme of ['dark','light']){
   await page.emulateMedia({colorScheme,reducedMotion:'reduce'})
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t,colorScheme)
   assert.equal(await loc('#guestTheme,#theme-picker').inputValue(),'system')
   console.log(id,colorScheme,'system OK')
  }
 }
 async function shot(id){
  if(mobile)return systemTest(id)
  for(const t of ['dark','light']){
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux12e/'+id+'-'+t+'.png'))
   await page.evaluate(t=>{const el=document.querySelector('#guestTheme,#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#guestTheme,#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,2560,3840,desktop]){
    await page.setViewportSize({width,height:width===desktop?height:840})
    const overflow=await page.evaluate(()=>{
     const d=document.querySelector('dialog[open]')
     const elements=[...document.querySelectorAll('.uxE button,.uxE aside,.uxE section,.uxE label,.mtabs,.cardE,.accessE,.optionsE,.cardE input,.cardE button')]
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
 if(mobile)await page.setViewportSize({width:320,height:740})
 const go=async hash=>{await page.goto('about:blank');await page.goto('http://localhost/crm/'+hash)}
 const fill=(name,value)=>loc('[name='+name+']').fill(value)
 const submit=()=>click('form .primary')
 const login=async pass=>{await fill('username','adam');await fill('password',pass);await submit()}
 await page.goto('http://localhost/crm/#account')
 await loc('#login').waitFor()
 await fill('password','test-example')
 await shot('61')
 await click('.passwordE button');assert.equal(await loc('#entryPassword').getAttribute('type'),'text')
 await click('[data-do=recover]');await shot('63')
 await fill('email','adam@example.org');await submit();await page.getByText(/Jeśli adres/).waitFor()
 await click('[data-do=backLogin]');await click('[data-do=invite]');await shot('64')
 await fill('token','fixture');await fill('username','tester')
 const passwords=async()=>{await fill('password','example-only-123');await fill('repeat','example-only-123')}
 await passwords();await submit();await page.getByText(/Sprawdź nazwę/).waitFor()
 assert.ok(invite);assert.equal(await loc('[name=password]').inputValue(),'')
 await go('#reset/1/fixture');await loc('#savePassword').waitFor()
 assert.ok(!page.url().includes('fixture'));await passwords();await submit();await loc('#login').waitFor();assert.ok(reset)
 await go('#account');await login('bad');await page.getByText('Sprawdź dane logowania.').waitFor()
 await login('example');await loc('#mfa').waitFor();await shot('62')
 await fill('token','111111');await submit();await page.getByText(/Kod odrzucony/).waitFor();assert.equal(await loc('[name=token]').inputValue(),'')
 await click('[name=recovery]');await fill('token','123456');await submit()
 await loc('.uxE aside').waitFor();await shot('59')
 await click('[data-density=comfortable]');assert.ok(await loc('.roomE').count())
 badTheme=true
 const saved=theme
 await click('[data-theme-choice='+(theme==='light'?'dark':'light')+']')
 await page.getByText(/Nie udało się zsynchronizować/).waitFor()
 assert.equal(await loc('#theme-picker').inputValue(),saved)
 assert.equal(await loc('[data-theme-choice='+saved+']').getAttribute('aria-pressed'),'true');badTheme=false
 const confirm=()=>click('dialog button[value=save]')
 await click('[data-account=enroll]');await checkDialog();await fill('password','example');await confirm()
 await fill('token','123456');await confirm();await loc('textarea').waitFor()
 assert.match(await loc('textarea').inputValue(),/backup-code/);await click('dialog [value=cancel]')
 await click('[href="#account-sessions"]');await click('[data-account=end1]');await checkDialog()
 await fill('password','example');await fill('token','123456');await confirm()
 await loc('[data-account=end1]').waitFor({state:'detached'});assert.equal(sessions.length,1)
 await page.goto('http://localhost/crm/#setup');await loc('#workspaceE').waitFor();await shot('60')
 await fill('name','Nowy zespół');await submit();await page.waitForURL('**/#today');assert.equal(org.name,'Nowy zespół')
 console.log('UX12E OK')
 assert.deepEqual(errors.filter(x=>!['summary/','system/setup/','mailboxes/'].includes(x)),[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

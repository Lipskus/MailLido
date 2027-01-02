// Run from frontend with node tests/visual/ux12c.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux12c'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-15T07:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'owner',workspace:'Konto firmowe',username:'Adam Lis'}
 const mobile=process.env.UX12C_MOBILE==='1'
 let theme=mobile?'system':'dark'
 const at='2027-01-15T08:42:00Z'
 const members=['anna.lis','adam.lis','jan.nowak','ewa.mazur','piotr.kowal'].map((username,i)=>({username,id:24+i,role:['member','owner','admin','viewer','member'][i],active:i!==4,last_login:at,mailbox_count:2,can_export:false}))
 const boxes=[{email:'kontakt@maillido.pl',id:'a',access:'send'},{email:'biuro@port.example',id:'b',access:'read'}]
 const events=['membership.changed','invitation.created','mailbox.connection_tested','mailbox.limit','mailbox.signatures_changed','mailbox.activate','invitation.revoked','mailbox.dns_checked'].map((action,i)=>({action,id:1058-i,actor__username:members[[1,2,2,1,0,1,2,1][i]].username,created_at:'2027-01-15T'+['08:42','08:40','08:35','08:22','08:17','08:02','07:54','07:31'][i]+':00Z',target_id:String(24+i)}))
 let invites=[],recent=false,stale=false,denied=false,query
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data){theme=data.theme;return send({theme})}
  if(p==='team/')return send(members)
  if(p==='team-control/'){
   const mem=members.find(x=>x.id===Number(data?.member_id||q.get('member_id')))
   if(data)for(const ch of data.changes)boxes.find(b=>b.id===ch.mailbox).access=ch.access
   return send({...mem,version:4,boxes,editable:mem.role!=='owner',tasks:3,deals:2})
  }
  if(p==='auth/reauthenticate/'){recent=true;return send({})}
  if(p==='team/invitations/'){
   if(!data)return send(invites)
   if(!recent)return r.fulfill({status:403,json:{error:{code:'recent_authentication_required'}}})
   invites=[{id:1,...data,expires_at:'2027-01-17T09:00:00Z'}]
   return send({token:'synthetic-secret',expires_at:invites[0].expires_at})
  }
  if(p==='team/invitations/1/'){invites[0].revoked=true;return send({})}
  if(p==='team/24/'){
   if(stale||data.version!==4)return r.fulfill({status:409,json:{}})
   Object.assign(members[0],data);return send(members)
  }
  if(p==='security/audit/'){
   query=q
   if(denied)return r.fulfill({status:403,json:{}})
   return send(events.filter(x=>(!q.get('actor')||x.actor__username===q.get('actor'))&&(!q.get('target')||x.target_id===q.get('target'))))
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
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux12c/'+id+'-'+t+'.png'))
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,2560,3840,desktop]){
    await page.setViewportSize({width,height:width===desktop?height:840})
    const overflow=await page.evaluate(()=>{
     const d=document.querySelector('dialog[open]')
     const elements=[...document.querySelectorAll('.uxC button,.uxC aside,.uxC section,.uxC label,.mtabs,.rightsC')]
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
 const act=a=>click('[data-team="'+a+'"]')
 const tab=h=>click('.mtabs [href="#'+h+'"]')
 const done=()=>loc('.view12:not([aria-busy])').waitFor()
 const submit=()=>click('dialog [value=save]')
 if(mobile)await page.setViewportSize({width:320,height:740})
 await page.goto('http://localhost/crm/#people')
 await loc('[data-team=person24]').waitFor();await shot('48')
 await act('invite');await checkDialog()
 await loc('dialog input[name=email]').fill('new@example.test');await submit()
 await loc('dialog input[name=password]').fill('synthetic');await submit()
 await loc('dialog textarea').waitFor();await checkDialog()
 await click('dialog [value=cancel]');await done()
 assert.ok(!(await page.content()).includes('synthetic-secret'))
 await act('revoke0');await done();assert.ok(invites[0].revoked)
 await act('toggle');await checkDialog()
 assert.match(await loc('dialog').innerText(),/zadania: 3/)
 await click('dialog [value=cancel]');await done()
 await loc('[data-grant="1"]').selectOption('send');await act('grants');await done()
 assert.equal(boxes[1].access,'send')
 await loc('[data-grant="1"]').selectOption('read');await act('grants');await submit();await done()
 await act('role');await loc('[name=extra]').check();await shot('49')
 stale=true;await act('save');await done();assert.match(await loc('.note9').innerText(),/innej sesji/)
 stale=false;await act('save');await done();assert.ok(members[0].can_export)
 await loc('.pickC').selectOption('25');await done()
 assert.equal(await page.locator('[data-team=save]').count(),0)
 await tab('audit-log');await loc('[data-team=actor]').waitFor();await shot('50')
 await act('actor');await done();assert.equal(query.get('actor'),'adam.lis')
 await act('target');await done();assert.equal(query.get('target'),'24')
 await act('filters');await checkDialog();await loc('dialog input[name=end]').fill('2027-01-15');await submit();await done()
 assert.equal(query.get('until'),'2027-01-15T23:00:00.000Z')
 denied=true;await act('reset');await done()
 assert.equal(await page.locator('.view12 .rowC').count(),0)
 user.role='viewer'
 for(const h of ['people','roles','audit-log']){
  await page.goto('http://localhost/crm/#'+h)
  await page.reload();await page.getByText('Wymagany dostęp administratora.').waitFor()
  assert.equal(await page.locator('.rail a[href="#people"]').count(),0)
 }
 assert.deepEqual(errors,[])
 console.log('UX12C OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

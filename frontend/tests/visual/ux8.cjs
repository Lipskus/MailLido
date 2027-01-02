// Run from frontend with node tests/visual/ux8.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux8'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2025-01-16T08:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const people=Array.from({length:8},(_,i)=>{
  const j=i%10,name=['Marta Nowak','Jan Wrona','Ewa Maj','Piotr Król','Anna Lis','Tomasz Kot','Michał Zając','Julia Wójcik','Paweł Mazur','Rafał Płonka'][j]
  const company='Nordline Portico Solera Navis Baltica Sfera Invero Novica Verto Merit'.split(' ')[j]
  return {id:'p'+i,name,company,language:i===4?'en':'pl',email:name.split(' ')[0].toLowerCase()+'@'+company.toLowerCase()+'.pl',state:'active',outbound_blocked:[5,7].includes(i)}
 })
 const boxes=['kontakt','biuro','adam'].map((v,i)=>({id:String(i+1),email:v+'@maillido.pl',active:true,daily_limit:[100,200,50][i]}))
 const variants={pl:{subject:'Dokumenty portowe',text:'Dzień dobry, przesyłam uzgodnione dokumenty.\n\nPozdrawiam,\nAdam Lis'},en:{subject:'Port documents',text:'Here are your documents.'}}
 let plan={id:'1',version:3,revision:3,state:'draft',campaign:'1',synced:true,payload:{name:'Porty',category:'correspondence',basis:'Uzgodnienia z zarządem portu.',confirmed:true,contact_ids:people.filter(p=>!p.outbound_blocked).map(p=>p.id),variants,steps:[{delay_days:3,variants}],timezone:'Europe/Warsaw',daily_limit:20,window_start:9,window_end:17,mailbox_id:'1',language_mode:'contact',fallback_language:''}}
 let theme='dark',posts=[],requireAuth=true
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data)theme=data.theme
  if(p==='dispatch/'&&q.has('wizard')){
   if(data){
    posts.push(data.action)
    if(!data.version)plan={id:data.id,version:0,state:"draft"}
    assert.equal(data.version,plan.version)
    plan.version++
    if(data.action==='save'){plan.payload=data.payload;plan.synced=false}
    if(data.action==='sync'){plan.revision++;plan.synced=true}
    if(data.action==='prepare')plan.state='prepared'
    if(data.action==='approve')plan.approved=true
    if(data.action==='start')plan.state='running'
    return send(plan)
   }
   return send({boxes,people,plans:[],plan:q.has('plan')?plan:null})
  }
  if(p==='contacts/')return send({results:people,count:8})
  if(p.startsWith('contacts/'))return send(people.find(v=>v.id===p.split('/')[1]))
  if(p==='campaigns/1/test/'){
   if(requireAuth)return r.fulfill({status:403,json:{}})
   posts.push('test');return send({state:'queued'})
  }
  if(p==='dispatch/')return send({campaign:{id:'1',state:'running',name:'Porty'},people:[],batches:[],control:{enabled_by_operator:true}})
  if(p==='auth/reauthenticate/'){requireAuth=false;return send({})}
  if(p==='campaigns/1/preview/')return send({messages:[{step:0,subject:'Dokumenty',recipient:people[0].email,language:'pl',text:'Test'}]})
  const value={'account/theme/':{theme},'auth/csrf/':{csrfToken:'test'},'session/':user,'mailboxes/':[{id:'b',email:'kontakt@maillido.pl',active:true}]}[p]
  if(!value)errors.push(p)
  return send(value||{})
 })
 page.setDefaultTimeout(5000)
 const loc=q=>page.locator(q).first(),click=q=>loc(q).click()
 async function shot(id){
  for(const t of ['dark','light']){
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux8/'+id+'-'+t+'.png'))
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
 const act=a=>click('[data-action="'+a+'"]')
 await page.goto('http://localhost/crm/#plan/1')
 await loc('[name=name]').waitFor()
 for(const [i,id] of ['19','21','22','23','24','25'].entries()){
  if(i)await act('next')
  if(i===1)await loc('[name=all]').waitFor()
  await shot(id)
 }
 assert.equal(posts.length,0)
 assert.ok(await loc('[data-action=start]').isDisabled())
 await page.emulateMedia({reducedMotion:'reduce'})
 await act('step-1');await loc('[name=all]').waitFor()
 assert.equal(await loc('.layout8').evaluate(n=>getComputedStyle(n).animationName),'none')
 assert.equal(await page.locator('[name=person]:disabled').count(),2)
 await click('[name=all]');assert.equal(await loc('.big8').innerText(),'0')
 await click('[name=all]');assert.equal(await loc('.big8').innerText(),'6')
 await act('step-2');await act('add');await act('remove')
 await act('lang-en');await act('var-company')
 await act('step-5');assert.ok(await loc('[data-action=prepare]').isDisabled())
 await act('step-3');await click('[name=confirmed]')
 await act('step-4');await loc('[name=window_end]').selectOption('8')
 await act('step-5');assert.ok(await loc('[data-action=prepare]').isDisabled())
 await act('step-4');await loc('[name=window_end]').selectOption('17')
 await act('step-5');await loc('[name=test]').fill('team@example.org')
 await act('test');await loc('dialog input').fill('synthetic');await click('dialog .go')
 await page.getByText('Test dodany',{exact:false}).waitFor()
 await act('prepare');await page.locator('[data-action=approve]:enabled').waitFor()
 assert.ok(await loc('[data-action=start]').isDisabled())
 await act('preview');await click('dialog button');await act('step-2');assert.ok(await loc('[name=text]').isDisabled());await act('part-1');await act('step-5')
 await act('approve');await page.locator('[data-action=start]:enabled').waitFor()
 await act('start');await page.waitForURL(/#campaign\/1$/)
 assert.deepEqual(posts,['save','sync','test','prepare','approve','start'])
 await page.goto('http://localhost/crm/#wizard');await loc('[name=name]').fill('Nowy szkic')
 await click('[value=newsletter]');await act('save');await page.getByText('Zapisano szkic',{exact:false}).waitFor()
 assert.equal(plan.payload.category,'newsletter')
 user.role='viewer';await page.reload();await page.getByText('Kreator wymaga',{exact:false}).waitFor()
 assert.deepEqual(errors,[])
 console.log('UX8 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

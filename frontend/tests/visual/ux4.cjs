// Run from frontend with node tests/visual/ux4.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux4'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2025-01-16T08:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const names=['Jan Wrona','Ewa Maj','Marta Nowak','Piotr Król','Anna Lis','Tomasz Kot','Michał Zając']
 const people=names.map((name,i)=>({name,id:String(i+1),email:'marta@nordline.pl',company:['Portico','Solena','Nordline','Navis','Baltica','Sfera','Invero'][i]}))
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const jobs=['Oddzwonić do klienta','Wysłać wycenę','Termin prezentacji','Omówienie oferty','Prezentacja','Telefon'].map((title,i)=>({id:i,title,contact_id:i+1,due_at:['2025-01-15T15:00','2025-01-15T16:30','2025-01-16T10:00','2025-01-16T10:30','2025-01-16T12:00','2025-01-16T14:30'][i],thread_id:i===2?'m':null}))
 const preview='Dzień dobry, czy możemy przesunąć prezentację na piątek na 11:00? Proszę o potwierdzenie.'
 const thread={id:'m',subject:'Termin prezentacji',sender:people[2].email,contact__name:names[2],contact__company:'Nordline',received:'2025-01-16T09:08',assignee__username:user.username,preview}
 const unanswered=[thread,{...thread,id:'z',subject:'Pytanie o wdrożenie',contact__name:names[6],contact__company:'Invero',received:'2025-01-16T08:47'},...[1,2,3].map(id=>({...thread,id,assignee__username:null}))]
 let boxCount=4,theme='dark',reminders=jobs.slice(0,2),sent=0
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url()),path=u.pathname.slice(8)
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  if(path==='account/theme/'&&r.request().method()==='PUT')theme=r.request().postDataJSON().theme
  if(/^reminders\/\d+\/$/.test(path)){reminders=reminders.filter(x=>x.id!==+path.split('/')[1]);return r.fulfill({status:204})}
  if(path==='correspondence/'){sent++;assert.equal(r.request().postDataJSON().thread_id,'m');return r.fulfill({json:{}})}
  const json={
   'session/':user,'account/theme/':{theme},'auth/csrf/':{csrfToken:'test'},
   'system/setup/':{has_contacts:true,verified_mailboxes:0,visible_mailboxes:0},'team/':[user],'team/invitations/':[],
   'today/':{tasks:jobs,unanswered,unanswered_count:5,mailbox_attention_count:0,due_count:6},'tasks/':{results:jobs},
   'mailboxes/':Array.from({length:boxCount},(_,id)=>({id,sync:[{checked_at:'2025-01-16T09:12'}]})),
   'contacts/':{results:[people[2]]},'conversations/':{results:[thread]},
   'conversations/m/':{thread:{...thread,revision:1,mailbox_id:'box'},latest_inbound_sender:thread.sender,messages:[{direction:'inbound',text:preview}]},
   'campaigns/':{results:u.searchParams.has('q')?[{name:'Marta – oferta',id:'offer'}]:[{id:'b',name:'Kampania Baltic',creator:user.username,audience_count:120,state:'running',statuses:{queued:120,accepted:48,blocked:12}}]},
   'sales/opportunities/':{results:[{id:'v'}]},'sales/opportunities/v/':{id:'v',title:'Vergo',owner_name:user.username,next_tasks:[]},
   'reminders/':{count:reminders.length,results:reminders},'outbox/':{results:[]}
  }[path]||people.find(x=>path==='contacts/'+x.id+'/')
  if(!json)errors.push(path)
  return r.fulfill({json:json||{}})
 })
 page.setDefaultTimeout(4500)
 const loc=q=>page.locator(q).first(),click=q=>loc(q).click()
 const widths=[320,360,390,768,900,1024,1100,1440,1920,1586]
 const draft='Dzień dobry, potwierdzam piątek o 11:00.'
 const shot=async n=>{
  for(const t of ['dark','light']){
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of widths){
    await page.setViewportSize({width,height:width===1586?992:840})
    const overflow=await page.evaluate(()=>{
     const d=document.querySelector('dialog')
     return Math.max(document.documentElement.scrollWidth-innerWidth,d?d.scrollWidth-d.clientWidth:0)
    })
    if(overflow>1)errors.push([n,t,width,overflow])
    if([390,1586].includes(width)){
     await page.mouse.move(1,1);await page.evaluate(()=>scrollTo(0,0))
     await page.waitForTimeout(260)
     await page.screenshot({path:dir+'/'+n+'-'+t+'-'+width+'.png',fullPage:width===390&&n==='04'})
    }
   }
  }
 }
 await page.goto('http://localhost/crm/#today')
 await click('[data-act=reply]')
 assert.equal(await page.locator('.row4').count(),9)
 assert.equal(await loc('.toggle').isVisible(),false)
 await loc('textarea').fill(draft)
 await shot('04')
 const original=await loc('textarea').elementHandle()
 await click('.find4')
 for(const q of ['Porty','Nordline','Marta']){
  await loc('.results4 input').fill(q)
  if(q!=='Marta')await loc('.results4 input').press('Enter')
 }
 await loc('.results-list a').waitFor()
 await shot('58')
 await click('.note4 button')
 await page.waitForFunction(()=>document.querySelectorAll('.note4').length===1)
 await click('.clear4')
 assert.equal(await page.locator('.recent4 button').count(),0)
 await page.keyboard.press('Escape')
 await page.locator('dialog').waitFor({state:'detached'})
 assert.equal(await loc('textarea').inputValue(),draft)
 await click('.notify')
 await loc('#alerts4').waitFor()
 await click('dialog button[aria-label="Zamknij"]')
 await click('.find4')
 await loc('dialog').waitFor()
 await page.goBack()
 await page.locator('dialog').waitFor({state:'detached'})
 await click('.new4 summary')
 await click('.new4 a[href="#first"]')
 await loc('.intro4 a').waitFor()
 await shot('65')
 assert.equal(await loc('.intro4 a').getAttribute('href'),'/#mailboxes?new=1')
 await click('.step4')
 assert.equal(await loc('.intro4 a').getAttribute('href'),'#contacts')
 await click('.steps4>a')
 await page.locator('dialog').waitFor({state:'detached'})
 assert.ok(await original.evaluate(el=>el.isConnected))
 await loc('textarea').waitFor()
 assert.equal(await loc('textarea').inputValue(),draft)
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await loc('.draft4').evaluate(el=>getComputedStyle(el).animationName),'none')
 await click('.actions4 .go')
 await page.getByText('Wiadomość w kolejce.',{exact:false}).waitFor()
 assert.equal(sent,1)
 await page.setViewportSize({width:360,height:720})
 await click('.notify')
 await loc('#alerts4').waitFor()
 assert.equal(await loc('dialog').evaluate(el=>getComputedStyle(el).animationName),'none')
 await page.keyboard.press('Escape')
 await page.locator('dialog').waitFor({state:'detached'})
 await click('.toggle')
 await click('.rail a[href="#today"]')
 await click('.scopes4 button:nth-child(2)')
 await page.locator('.row4').first().waitFor()
 assert.equal(await page.locator('.row4').count(),3)
 user.role='viewer'
 await page.goto('http://localhost/crm/#today')
 await page.reload()
 await click('.row4.g1 button')
 await page.getByText('Tylko odczyt').waitFor()
 assert.equal(await page.locator('[data-act=reply]').count(),0)
 boxCount=0
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await loc('#login').waitFor()
 assert.equal(await page.locator('.ux').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX4 OK · 60 layouts, 12 screenshots, search, reminder, first steps, draft, motion, send')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

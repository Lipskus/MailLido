// Run from frontend with node tests/visual/ux7.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux7'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2025-01-16T08:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const names=['Porty','Mariny','Logistyka','Stocznie','Hotele','Transport','Spedycja','Usługi IT','Deweloperzy','Spotkania','Partnerzy']
 const owners=['Adam Lis','Ewa Nowak','Tomasz Kowal','Marta Zielińska','Piotr Maj','Anna Wójcik','Krzysztof Baran','Magdalena Kaczmarek','Paweł Szymański','Aleksandra Dąbrowska','Adam Lis']
 const campaigns=names.map((name,i)=>({id:String(i+1),name,box:(i===0?'kontakt':i===7?'it':name.toLowerCase())+'@maillido.pl',owner:owners[i],state:'running paused running draft running completed running draft paused completed running'.split(' ')[i],started:[3,7].includes(i)?0:80,total:200,replies:[12,8,15,0,9,28,11,0,6,19,14][i],issues:[3,1,4,0,2,5,3,0,2,1,3][i],next:[0,2,4,6,10].includes(i)?'2025-01-16T10:00':null,waiting:120,accepted:77,zone:'Europe/Warsaw',start:9,end:17,limit:100,used:80,revision:3,sync:'synchronized',active:true}))
 const people=Array.from({length:200},(_,i)=>{
  const j=i%10,name=['Marta Nowak','Jan Wrona','Ewa Maj','Piotr Król','Anna Lis','Tomasz Kot','Michał Zając','Julia Wójcik','Paweł Mazur','Rafał Płonka'][j]
  const company='Nordline Portico Solera Navis Baltica Sfera Invero Novica Verto Merit'.split(' ')[j]
  const state=i>=10?'queued':'accepted queued replied accepted queued failed replied accepted queued failed'.split(' ')[i]
  return {id:'p'+i,name,company,language:'pl',email:name.split(' ')[0].toLowerCase()+'@'+company.toLowerCase()+'.pl',state,step:state==='replied'?2:1,last:state==='queued'?null:'2025-01-16T09:08'}
 })
 people[1].accepted=true
 const items=people.map((p,i)=>({id:String(i),campaign:'Porty',state:!i?'unknown':i%2?'accepted':'queued',recipient:p.email,started:'2025-01-16T09:'+String(8+i%50).padStart(2,'0'),step:1,box:campaigns[0].box,message_id:'<porty-083@maillido.pl>',code:'timeout',attempt:'a'}))
 const control={paused:false,enabled_by_operator:true}
 let theme='dark',posts=[],requireAuth=true
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data)theme=data.theme
  if(p==='dispatch/'){
   if(data){posts.push(data);return send({id:'4'})}
   const campaign=campaigns[Number(q.get('campaign'))-1],start=Number(q.get('offset'))
   if(q.has('intent'))return send({item:items[+q.get('intent')]})
   if(q.has('queue'))return send({summary:campaign,control,choices:campaigns,results:items.slice(start,start+10),count:200,totals:{waiting:120,accepted:77,issues:3}})
   if(campaign)return send({control,campaign,people,batches:[{id:'4',name:'Nowa partia',total:20,started:0,state:'draft'}]})
   const results=campaigns.filter(c=>!q.has('owner')||c.owner===q.get('owner'))
   return send({control,results,count:results.length,owners:[...new Set(owners)]})
  }
  if(p==='contacts/')return send({count:1,results:[{name:'Iga Lis',email:'iga@example.org',id:'new'}]})
  if(p==='outbox/attempts/a/review/'){
   if(requireAuth)return r.fulfill({status:403,json:{}})
   posts.push(data);items[0].reviewed=true;return r.fulfill({status:204})
  }
  if(p==='auth/reauthenticate/'){requireAuth=false;return send({})}
  if(p==='campaigns/1/pause/'){campaigns[0].state='paused';return send(campaigns[0])}
  const value={'account/theme/':{theme},'auth/csrf/':{csrfToken:'test'},'session/':user,'mailboxes/':[{id:'b',email:'kontakt@maillido.pl',active:true}]}[p]
  if(!value)errors.push(p)
  return send(value||{})
 })
 page.setDefaultTimeout(5000)
 const loc=q=>page.locator(q).first(),click=q=>loc(q).click()
 async function shot(id){
  const [desktop,height]={18:[1585,992],20:[1585,992],26:[1561,1008],27:[1585,992],'03':[1585,992]}[id]
  for(const t of ['dark','light']){
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,desktop]){
    await page.setViewportSize({width,height:width===desktop?height:840})
    const overflow=await page.evaluate(()=>{
     const d=document.querySelector('dialog[open]')
     return Math.max(document.documentElement.scrollWidth-innerWidth,d?d.scrollWidth-d.clientWidth:0)
    })
    assert.equal(overflow,0,id+' '+width+' overflow '+overflow)
    if(width===desktop||width===390){
     await page.mouse.move(1,1)
     await page.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
     await page.screenshot({path:dir+'/'+id+'-'+t+'-'+(width===390?'390':'desktop')+'.png',animations:'disabled'})
    }
   }
   console.log(id,t)
  }
 }
 await page.goto('http://localhost/crm/#campaigns')
 await loc('.campaignList7 .row7').waitFor()
 await shot('18')
 await loc('[data-key=owner]').selectOption('Adam Lis')
 await page.waitForFunction(()=>document.querySelectorAll('.campaignList7 .row7').length===2)
 await click('.campaignList7 .row7');await loc('.inspector7').waitFor()
 await shot('20')
 await click('.tabs7 [href="#audience/1"]');await loc('.audience7').waitFor()
 await shot('03')
 await loc('[data-key=state]').selectOption('accepted');await loc('.row7 .p-queued').waitFor();await loc('[data-key=state]').selectOption('')
 await click('.heads7 input');assert.equal(await page.locator('.row7 input:checked').count(),10)
 await click('[data-act=clear]')
 await click('.tabs7 [href="#queue/1"]');await loc('.queue7 .row7').waitFor()
 await shot('26')
 await click('.uncertain7');await loc('dialog textarea').waitFor()
 await shot('27')
 await click('dialog .go');assert.equal(posts.length,0)
 await loc('dialog select').selectOption({index:1})
 await click('dialog .go');assert.equal(posts.length,0)
 await loc('dialog textarea').fill('Potwierdzenie serwera poczty z 09:08')
 await click('dialog .go');await loc('dialog [type=password]').fill('synthetic')
 await click('dialog .go');await page.getByText('Zweryfikowano ›').first().waitFor()
 assert.equal(posts.length,1)
 await click('.pager7 [data-offset="10"]');await loc('[data-item="10"]').waitFor()
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.evaluate(()=>location.hash='campaign/1')
 await click('[data-act=transition]');await loc('.crumb7 .p-paused').waitFor()
 assert.equal(await loc('.inspector7').evaluate(el=>getComputedStyle(el).animationName),'none')
 await click('[data-act=batch]');await click('.contacts7 input');await click('dialog .go')
 await loc('.audience7').waitFor();assert.equal(posts[1].action,'batch')
 await click('.row7 input');await click('[data-act=exclude]')
 await page.waitForFunction(()=>!document.querySelector('.selection7 button'))
 assert.equal(posts[2].action,'exclude')
 user.role='viewer';await page.reload();await loc('.audience7').waitFor()
 assert.equal(await page.locator('[data-act=batch],[data-act=transition],.top4 .go').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX7 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

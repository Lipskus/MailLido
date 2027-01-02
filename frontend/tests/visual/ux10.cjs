// Run from frontend with node tests/visual/ux10.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux10'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-15T07:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const team=['Adam Lis','Ewa Maj','Jan Wrona','Piotr Król','Paweł Mazur','Marta Nowak'].map((user__username,i)=>({user_id:i+1,user__username}))
 const rows=[]
 function add(day,time,title,duration=0,owner=1){
  const due_at='2027-01-'+String(day).padStart(2,'0')+'T'+time+':00+01:00'
  rows.push({id:String(rows.length+1),mine:owner===1,delegated:owner===2,title,owner_id:owner,owner_name:team[owner-1].user__username,due_at,duration_minutes:duration,location:duration?'Sala A':'',contact_id:'c1',client:'Nordline',revision:1})
 }
 add(14,'14:00','Telefon do Marty')
 add(15,'10:00','Oferta dla Baltica')
 add(15,'11:00','Prezentacja systemu',60)
 add(15,'15:30','Projekt umowy')
 add(16,'10:00','Odbiór pomostu',45)
 add(16,'14:00','Uzgodnienie zakresu modernizacji',60)
 add(17,'11:00','Aktualizacja harmonogramu')
 add(18,'12:00','Przygotowanie materiałów marketingowych')
 add(19,'10:00','Spotkanie statusowe projektu',30)
 add(20,'14:00','Weryfikacja dokumentacji')
 add(21,'16:00','Podsumowanie etapu i dalsze kroki',60)
 for(let i=1;i<=31;i++){
  if(i>=14&&i<=21)continue
  add(i,'10:00',['Oferta','Telefon','Analiza','Wycena'][i%4],0,2)
  if(i%7!==2&&i%7!==3)add(i,'14:00',i%2?'Spotkanie':'Prezentacja',60,2)
 }
 add(15,'14:00','Telefon do Marty',0,2)
 add(30,'23:30','Przegląd',90,2)
 const mobile=process.env.UX10_MOBILE==='1'
 let theme=mobile?'system':'dark',conflict=false,posts=[]
 const dialogs=[]
 page.on('dialog',d=>{dialogs.push(d.message());d.accept()})
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data){theme=data.theme;return send({theme})}
  if(p==='sales/assignees/')return send({results:team})
  if(p==='contacts/')return send({count:1,results:[{id:'c1',name:'Marta Nowak',company:'Nordline'}]})
  if(p==='drafts/')return send({count:0,results:[]})
  if(p.startsWith('drafts/')&&req.method()==='PUT'){assert.equal(data.recipient,'marta@example.org');return send({revision:1,attachments:[]})}
  if(p==='tasks/'&&!data){
   const n=Number(q.get('offset'))
   return send({count:rows.length,results:[...rows].sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at)).slice(n,n+20)})
  }
  if(data){
   posts.push(data)
   if(p==='tasks/'){
    add(21,'18:00',data.title)
    return send(Object.assign(rows.at(-1),data))
   }
   if(p.startsWith('tasks/')){
    const row=rows.find(t=>t.id===p.split('/')[1])
    if(conflict){conflict=false;return r.fulfill({status:409,json:{}})}
    assert.equal(data.revision,row.revision)
    Object.assign(row,data);row.revision++
    if('completed' in data)row.completed_at=data.completed?row.due_at:null
    return send(row)
   }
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
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux10/'+id+'-'+t+'.png'))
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
 const act=a=>click('[data-act="'+a+'"]')
 if(mobile)await page.setViewportSize({width:320,height:740})
 await page.goto('http://localhost/crm/#plan')
 await loc('.text10').waitFor()
 assert.equal(await page.locator('.text10').count(),11)
 await shot('32')
 await act('scope:delegated');await act('page:1')
 await act('scope:mine')
 await click('.mtabs [href="#calendar"]')
 await loc('.month10').waitFor()
 await shot('33')
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await loc('.grid10').evaluate(n=>getComputedStyle(n).animationName),'none')
 await act('next');assert.match(await loc('.cal10 h2').innerText(),/Luty/)
 await act('prev');await act('today')
 for(const mode of ['week','day','agenda','month'])await act('mode:'+mode)
 assert.equal(await page.locator('[data-date="2027-01-31"] .green10').count(),1)
 await act('day:2027-01-15');await act('open:3')
 await loc('.info9 input').fill('marta@example.org')
 await shot('34')
 const download=page.waitForEvent('download')
 await act('ics')
 const content=fs.readFileSync(await (await download).path(),'utf8')
 assert.match(content,/DTSTART:20270115T100000Z/)
 assert.match(content,/DTEND:20270115T110000Z/)
 assert.equal(posts.length,0)
 await page.evaluate(async()=>{
  const {calendar,ics}=await import('/crm/plan-time.js')
  const z=calendar('Europe/Warsaw')
  for(const time of ['2027-03-28T02:30','2027-10-31T02:30']){
   let blocked=false
   try{z.parse(time)}catch{blocked=true}
   if(!blocked)throw Error('DST')
  }
  const lines=ics({title:'Łódź'.repeat(60)+'\nX:1',id:'1',revision:2,due_at:'2027-01-01T10:00Z',duration_minutes:30}).split('\r\n')
  if(lines.some(l=>new TextEncoder().encode(l).length>75||l.startsWith('X:')))throw Error('ICS')
 })
 await act('invite')
 assert.equal(await loc('[name=to]').inputValue(),'marta@example.org')
 assert.match(await loc('textarea').inputValue(),/Sala A/)
 assert.equal(posts.length,0)
 await page.goto('http://localhost/crm/#calendar')
 await loc('.agenda10').waitFor()
 await click('.create10')
 const set=(k,v)=>loc('dialog [name="'+k+'"]').fill(v)
 await set('title','Kolizja');await set('start','2027-01-15T11:30')
 await set('end','2027-01-15T11:00');await click('dialog .go')
 await page.getByText(/Koniec musi/).waitFor()
 await set('end','2027-01-15T12:30');await click('dialog .go')
 await loc('.info9').waitFor()
 assert.ok(dialogs.some(d=>d.includes('nakładania')))
 await click('.mtabs [href="#plan"]')
 await act('move:1');await set('start','2027-01-18T16:00');await click('dialog .go')
 await page.getByText('Zapisano.',{exact:true}).waitFor()
 assert.equal(rows[0].due_at,'2027-01-18T15:00:00.000Z')
 conflict=true;await click('[data-complete="2"]')
 await page.getByText(/Wpis zmienił/).waitFor()
 await click('[data-complete="2"]')
 await page.waitForFunction(()=>!document.querySelector('[data-complete="2"]'))
 user.role='viewer';await page.reload();await loc('.text10').waitFor()
 assert.equal(await page.locator('.create10,input[data-complete]:enabled').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX10 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

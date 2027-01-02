// Run from frontend with node tests/visual/ux9.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux9'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-29T08:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const team=['Adam Lis','Ewa Maj','Jan Wrona','Piotr Król','Paweł Mazur','Marta Nowak'].map((user__username,i)=>({user_id:i+1,user__username}))
 const titles=['Obsługa mariny','Modernizacja pomostów','System rezerwacji','Rozbudowa portu','Nowe stanowiska','Aplikacja mobilna','Rozbudowa infrastruktury','Modernizacja doku','Modernizacja oświetlenia','Integracja z ERP','Nowa hala serwisowa','Centrum operacyjne','System kontroli dostępu','Wymiana nabrzeża']
 const stages=['proposal','new','qualified','negotiation']
 const amount=[24,120,72,180,68,48,160,54,44,36,120,68,88,85]
 const owner=[1,1,3,1,2,6,3,4,5,1,2,3,4,5]
 const company=['Nordline','Baltica','Portico','Baltica','Solera','Nordline','Portico','Navis','Verto','Baltica','Solera','Portico','Navis','Verto']
 const contacts={Nordline:'Marta Nowak',Portico:'Jan Wrona',Baltica:'Anna Lis',Solera:'Ewa Maj',Navis:'Piotr Król',Verto:'Paweł Mazur'}
 const tasks=['Telefon do Marty','Wysłać ofertę','Omówić warunki umowy'].map((title,i)=>({id:String(i+1),title,revision:1,owner__username:i===1?'Marta Nowak':'Adam Lis',due_at:['2027-01-29T14:00','2027-01-30T10:00','2027-01-31T11:00'][i]}))
 const history=['29T10:42','29T10:15','28T16:27','28T12:03','27T14:20','27T09:17'].map((t,i)=>({created_at:'2027-01-'+t,actor__username:i===1||i===3?'Marta Nowak':'Adam Lis',action:['opportunity.updated','task.created','opportunity.updated','task.created','opportunity.updated','opportunity.created'][i],changes:[{stage:{before:'qualified',after:'proposal'}},{},{value:{before:'18 000 PLN',after:'24 000 PLN'}},{},{stage:{before:'new',after:'qualified'}},{}][i],task__title:i===1?'Telefon do Marty':i===3?'Przygotować ofertę':null}))
 const rows=titles.map((title,i)=>({id:String(i+1),title,owner_id:owner[i],owner_name:team[owner[i]-1].user__username,contact_id:'c1',contact_name:contacts[company[i]],company:company[i],revision:1,stage:stages[[0,1,2,3,1,2,0,3,1,2,0,3,1,0][i]],value:amount[i]*1000,currency:[7,8,9,13].includes(i)?'EUR':'PLN',expected_close:i?'2027-02-'+String(i+10):'2027-01-30',next_tasks:i===0?tasks:[5,6,7,10].includes(i)?[]:[{title:'Telefon',due_at:i<5?'2027-01-29T'+[14,10,11,16,12][i]+':00':'2027-02-02T10:00'}],history,source_thread_id:'abc'}))
 const mobile=process.env.UX9_MOBILE==='1'
 let theme=mobile?'system':'dark',conflict=false,posts=[]
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data)theme=data.theme
  if(p==='sales/assignees/')return send({results:team})
  if(p==='contacts/')return send({count:1,results:[{id:'c1',name:'Marta Nowak',company:'Nordline'}]})
  if(p==='sales/opportunities/'&&!data){const n=Number(q.get('offset'));return send({count:rows.length,results:rows.slice(n,n+8)})}
  if(data&&p!=='account/theme/')posts.push(data)
  if(p==='tasks/'){tasks.push({...data,id:'4',revision:1,owner__username:team[data.owner_id-1].user__username});return send({})}
  if(p==='tasks/1/'){tasks.shift();return send({})}
  if(p==='sales/opportunities/'){rows.unshift({...rows[0],...data,id:'15'});return send({id:'15'})}
  if(p.startsWith('sales/opportunities/')){
   const row=rows.find(d=>d.id===p.split('/')[2])
   if(data){
    if(conflict){conflict=false;row.revision++;row.stage='negotiation';return r.fulfill({status:409,json:{}})}
    assert.equal(data.revision,row.revision)
    Object.assign(row,data);row.revision++
   }
   return send(row)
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
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux9/'+id+'-'+t+'.png'))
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
 const act=a=>click('[data-do9="'+a+'"]')
 const stage=k=>loc('[data-stage="'+k+'"]')
 if(mobile)await page.setViewportSize({width:320,height:740})
 await page.goto('http://localhost/crm/#sales')
 await loc('.tile9').waitFor()
 assert.equal(await page.locator('.tile9').count(),14)
 assert.match(await loc('.proposal .sum9').innerText(),/304 000 PLN/)
 await shot('29')
 await click('.mtabs [href="#opportunities"]');await loc('.row9 a').waitFor()
 await shot('30')
 await act('page-1');assert.equal(await page.locator('.row9 a:first-child').count(),3)
 await act('page-0');assert.equal(await page.locator('.row9 a:first-child').count(),11)
 await click('.row9 a');await loc('.event9').waitFor()
 await shot('31')
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await loc('.split9').evaluate(n=>getComputedStyle(n).animationName),'none')
 await act('task')
 assert.equal(await loc('dialog').evaluate(n=>n.scrollWidth-n.clientWidth),0)
 const set=(k,v)=>loc('dialog [name="'+k+'"]').fill(v)
 await set('title','Spotkanie');await set('due_at','2027-02-02T10:00')
 await click('dialog .go');assert.equal(posts.length,0)
 await loc('dialog select').selectOption('2');await click('dialog .go')
 await page.getByText('Spotkanie',{exact:true}).waitFor()
 assert.equal(posts[0].owner_id,2);assert.equal(rows[0].owner_id,1)
 await click('.job9 input');await page.waitForFunction(()=>document.querySelectorAll('.job9').length===3)
 await act('lost');await click('dialog .go');assert.equal(posts.length,2)
 await set('lost_reason','Termin');await click('dialog .go')
 await loc('[data-do9=reopen]').waitFor();await act('reopen');await loc('[data-do9=won]').waitFor()
 await act('won');await click('dialog .go');await loc('[data-do9=reopen]').waitFor()
 await click('.mtabs [href="#sales"]');await loc('.tile9').waitFor()
 const tile=loc('[data-id="2"]')
 if(mobile)await stage(2).selectOption('qualified')
 else await tile.dragTo(loc('.lane9.qualified h2'))
 await loc('.qualified [data-id="2"]').waitFor()
 conflict=true;await stage(2).selectOption('proposal')
 await loc('.negotiation [data-id="2"]').waitFor()
 assert.match(await loc('.note9').innerText(),/zmieniły/)
 await act('sum-negotiation-PLN');await loc('.row9 a').waitFor()
 await stage(2).selectOption('new')
 await page.getByText(/nie pasuje już/).waitFor()
 await click('.create9');await set('title','Dodatkowe stanowiska')
 await loc('[name=contact_id]').selectOption('c1');await set('value','456')
 await click('dialog .go');await page.waitForURL(/#deal\/15$/)
 user.role='viewer';await page.reload();await loc('.event9').waitFor()
 assert.equal(await page.locator('.create9,[data-do9=edit],select.stage9').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX9 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

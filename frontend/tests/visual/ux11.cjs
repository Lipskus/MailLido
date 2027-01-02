// Run from frontend with node tests/visual/ux11.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux11'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2027-01-15T07:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const mobile=process.env.UX11_MOBILE==='1'
 let theme=mobile?'system':'dark'
 const stages=['new','qualified','proposal','negotiation','won','lost']
 const rules=['Telefon po ofercie','Ustal potrzeby','Potwierdź zakres','Przekaż do realizacji','Zapisz powód utraty','Pierwszy kontakt','Przypomnij o wycenie'].map((title,i)=>({title,version:i%3+1,revision:i+1,stage:stages[[2,1,3,4,5,0,2][i]],enabled:i%3!==2,task:'Telefon do klienta',delay:1,limit:20,author:'Adam Lis'}))
 const owners=['Adam Lis','Ewa Maj','Jan Wrona']
 const decisions=['Obsługa mariny','Modernizacja portu','Pakiet serwisowy','Umowa sezonowa','Dostawa sprzętu','Szkolenie zespołu'].map((name,i)=>({id:i+1,state:'pending',title:rules[i].title,name,task:rules[i].task,owner:owners[i%3],deal:String(i+1),version:rules[i].version,at:'2027-01-15T0'+(7-i)+':15:00Z',due:'2027-01-16T07:15:00Z'}))
 const deals=decisions.map(d=>({id:d.deal,title:d.name,stage:'proposal'}))
 const rows=stages.flatMap((stage,i)=>Array.from({length:[4,3,4,3,6,2][i]},(_,j)=>({id:String(i*10+j),stage,title:j===5?'=Test':decisions[i].name,currency:j===3?'EUR':'PLN',owner_id:j%3+1,owner__username:owners[j%3],value:[12500,21000,16500,23000,15000,20000][i]*(j+1),lost_reason:i===5?'Termin':''})))
 const daily=[15,27,25,11,21,34,32,14,29,39,22,32,35,27,18].map((n,i)=>({day:'2027-01-'+String(i+1).padStart(2,'0'),attempts:n+3,accepted:n,replies:2}))
 const accepted=daily.reduce((a,b)=>a+b.accepted,0)
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data){theme=data.theme;return send({theme})}
  if(p==='insights/'){
   if(q.get('view')==='sales')return send({export:true,rows})
   if(q.get('view'))return send({export:true,authors:[{intent__campaign__created_by_id:1,intent__campaign__created_by__username:'Adam Lis'}],campaigns:[{id:'a',name:'Porty',mailbox_id:'b'}],steps:[1,2,3],daily,start:daily[0].day,end:daily.at(-1).day,attempts:accepted+45,accepted,replies:30,people:190,unique:186,open:null,click:null,failed:38,unknown:7,breakdown:[190,116,accepted-306].map((accepted,intent__step)=>({intent__step,accepted,replies:10,bounces:2}))})
   if(data?.action==='save'){
    assert.equal(data.stage,'proposal')
    assert.equal(data.task,'Telefon do klienta')
    rules.push({...data,revision:8,version:1,enabled:false,author:owners[0]})
    return send({revision:8})
   }
   if(data?.action==='reject'){
    assert.equal(data.decision,2)
    assert.equal(data.reason,'Duplikat')
    Object.assign(decisions[1],{state:'approved',actor:'Jan Wrona',resolved_at:decisions[1].at})
    return r.fulfill({status:409,json:{state:'approved'}})
   }
   if(data?.action==='test')return send({state:'ready',owner:owners[0]})
   if(data?.action==='toggle')rules[0].enabled=!rules[0].enabled
   if(data?.action==='approve')Object.assign(decisions[0],{state:'approved',actor:owners[0],resolved_at:decisions[0].at})
   return send({rules,decisions,deals})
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
   const {width:desktop,height}=require('pngjs').PNG.sync.read(fs.readFileSync('../docs/product-pl/ux11/'+id+'-'+t+'.png'))
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,2560,3840,desktop]){
    await page.setViewportSize({width,height:width===desktop?height:840})
    const overflow=await page.evaluate(()=>{
     const d=document.querySelector('dialog[open]')
     return Math.max(document.documentElement.scrollWidth-innerWidth,d?d.scrollWidth-d.clientWidth:0)
    })
    assert.equal(overflow,0,id+' '+width+' overflow '+overflow)
    if(width===desktop&&Number(id)>=37){
     const y=await page.locator('.filters11>*').evaluateAll(nodes=>nodes.map(n=>n.offsetTop))
     assert.ok(Math.max(...y)-Math.min(...y)<10,'desktop toolbar wraps')
    }
    if(width===desktop||width===390){
     await page.mouse.move(1,1)
     await page.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
     await page.screenshot({fullPage:width===390,path:dir+'/'+id+'-'+t+'-'+(width===390?'390':'desktop')+'.png',animations:'disabled'})
    }
   }
   console.log(id,t)
  }
 }
 const act=a=>click('[data-op="'+a+'"]')
 if(mobile)await page.setViewportSize({width:320,height:740})
 await page.goto('http://localhost/crm/#rules')
 await loc('.entry11.active11').waitFor()
 await shot('35')
 await act('test')
 await page.getByText(/Symulacja nie/).waitFor()
 await act('toggle')
 await page.getByText(/Włącz$/).waitFor()
 await act('copy')
 await loc('dialog input').waitFor()
 await page.keyboard.press('Escape')
 await act('add')
 await loc('dialog input[name=title]').fill('Kolejny telefon')
 await click('dialog .go')
 await loc('.active11').getByText('Kolejny telefon').waitFor()
 await loc('.active11').getByText('Wyłączona').waitFor()
 await click('.mtabs [href="#decisions"]')
 await loc('.dec11').waitFor()
 await shot('36')
 await act('reject')
 await page.getByText(/Wpisz powód/).waitFor()
 await act('approve')
 await page.getByText(/Do zatwierdzenia.*5/).first().waitFor()
 await act('history')
 await loc('.active11').getByText('Utworzono zadanie').waitFor()
 await act('pending')
 await loc('.dec11 textarea').fill('Duplikat')
 await act('reject')
 await loc('.note9').getByText(/Utworzono zadanie.*Jan Wrona/).waitFor()
 await loc('.active11').getByText('Modernizacja portu').waitFor()
 await page.goto('http://localhost/crm/#reports')
 await loc('.bars11').waitFor()
 await shot('37')
 await act('definition')
 await loc('dialog table').waitFor()
 await page.keyboard.press('Escape')
 await click('.mtabs [href="#operations"]')
 await loc('.bars11:not(.accepted11)').waitFor()
 await shot('38')
 await act('next')
 await act('bin:2')
 await loc('dialog table').waitFor()
 await page.keyboard.press('Escape')
 await click('.mtabs [href="#pipeline"]')
 await loc('.pipeline11').waitFor()
 await shot('39')
 await act('deals:new:PLN')
 await loc('.detail11').waitFor()
 await page.keyboard.press('Escape')
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await loc('.pipeline11 rect').evaluate(n=>getComputedStyle(n).animationName),'none')
 if(!mobile){
  const download=page.waitForEvent('download')
  await act('csv')
  assert.ok(fs.readFileSync(await (await download).path(),'utf8').includes("'=Test"))
 }
 await loc('select[name=currency]').selectOption('EUR')
 await page.getByText('Wartość szans · EUR').waitFor()
 user.role='viewer'
 await page.goto('http://localhost/crm/#rules')
 await page.reload()
 await loc('.entry11.active11').waitFor()
 assert.equal(await page.locator('[data-op=toggle],[data-op=add]').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX11 OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

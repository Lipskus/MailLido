// Run from frontend with node tests/visual/ux6.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux6'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2025-01-16T08:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 let theme='dark',conflict=false,sent=[],uploads=[],drafts=[]
 const body='Dzień dobry,\n\npotwierdzam prezentację w piątek o 11:00. W załączniku przesyłam agendę spotkania.\n\nPozdrawiam,\nAdam Lis.'
 const names=['Potwierdzenie prezentacji','Pierwszy kontakt','Po spotkaniu','Oferta handlowa','Zaproszenie','Przypomnienie','Podziękowanie','Prośba o opinię','Wdrożenie','Kontakt po targach']
 const files='Agenda.pdf Oferta.pdf Cennik.pdf Wdrożenie.txt Prezentacja.pdf Umowa.pdf Warunki.txt Instrukcja.pdf Raport.pdf Analiza.pdf Plan.txt'.split(' ')
 const items=(kind,values,versions)=>values.map((name,i)=>({id:i+1,series:kind+i,number:versions[i],name,language:'pl',kind,shared:true,mine:true,author:'Adam Lis',size:1024*[128,412,196,28,2460,495,34,1126,876,732,22][i],subject:'Termin prezentacji',text:kind==='file'?'Agenda prezentacji dla klienta.':body,created:'2025-01-15T16:24'}))
 const db={file:items('file',files,[3,2,2,1,2,3,1,2,1,1,1]),template:items('template',names,[3,1,2,4,1,2,1,2,3,1])}
 drafts=['Oferta dla Nordline','Podsumowanie spotkania','Materiały prezentacyjne','Harmonogram wdrożenia','Dostęp do panelu'].map((subject,i)=>({id:'m'+i,subject,revision:1,mailbox_id:'b',cc:[],bcc:[],extra_to:[],recipient:'',purpose:'correspondence',language:'pl',attachments:[],updated_at:'2025-01-16T'+['09:05','08:47','08:21','07:56','07:38'][i],text:['Przesyłam zaktualizowaną ofertę oraz…','W nawiązaniu do dzisiejszego spotkania…','Udostępniam materiały z prezentacji…','Proponuję następujący harmonogram…','Poniżej przesyłam instrukcję nadania dostępu…'][i]}))
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url()),p=u.pathname.slice(8),q=u.searchParams,send=json=>r.fulfill({json})
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  const data=req.postDataJSON()
  if(p==='account/theme/'&&data)theme=data.theme
  if(p==='library/'){
   if(data){if(!data.withdraw)db[data.kind].unshift({...data,id:99,series:'new',number:1,mine:true,author:user.username});return send({series:'new'})}
   let results=db[q.get('kind')].filter(x=>x.name.toLowerCase().includes(q.get('q')||''))
   if(q.has('series')){
    const x=results.find(i=>i.series===q.get('series'))
    results=[x,...(x.number===3?[{...x,number:2,id:22,size:124*1024,created:'2025-01-14T10:37'},{...x,number:1,id:21,size:118*1024,created:'2025-01-10T09:12'}]:[])]
   }
   return send({results,count:results.length})
  }
  if(p==='correspondence/'){sent.push(data);return send({status:'queued'})}
  if(p==='drafts/')return send({results:drafts,count:drafts.length})
  if(p.startsWith('drafts/')){
   const id=p.split('/')[1],old=drafts.find(x=>x.id===id)
   if(!data)return send(old)
   if(conflict||data.revision!==(old?.revision||0))return r.fulfill({status:409,json:{}})
   if(p.endsWith('files/')){
    uploads.push(data);old.revision++
    if(data.remove_id)old.attachments=old.attachments.filter(f=>f.id!==data.remove_id)
    else old.attachments.push({id:'a'+uploads.length,name:data.name||'Agenda.pdf',size:131072})
    return send(old)
   }
   const fresh={...data,id,revision:data.revision+1,attachments:old?.attachments||[],updated_at:'2025-01-16T09:12'}
   drafts=[fresh,...drafts.filter(x=>x.id!==id)]
   return send(fresh)
  }
  const value={'account/theme/':{theme},'auth/csrf/':{csrfToken:'x'},'session/':user,'mailboxes/':[{id:'b',email:'kontakt@maillido.pl',active:true}]}[p]
  if(!value)errors.push(p)
  return send(value||{})
 })
 page.setDefaultTimeout(5000)
 const loc=q=>page.locator(q).first(),click=q=>loc(q).click(),fill=(q,v)=>loc(q).fill(v)
 const check=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
 const visit=async hash=>{await click('.mtabs a[href="#'+hash+'"]');await loc('.mtabs [aria-current][href="#'+hash+'"]').waitFor()}
 async function shot(id){
  for(const t of ['dark','light']){
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,1586]){
    await page.setViewportSize({width,height:width===1586?992:840})
    await check()
    if(width===1586||width===390){
     await page.mouse.move(1,1)
     await page.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
     await page.screenshot({path:dir+'/'+id+'-'+t+'-'+width+'.png',animations:'disabled'})
     if(width===390&&id!=='14'){
      await click('.pick6');await loc('.use6').waitFor();await check()
      await page.screenshot({path:dir+'/'+id+'-'+t+'-detail.png',animations:'disabled'})
      await click('.back6')
     }
    }
   }
   console.log(id,t)
  }
 }
 await page.goto('http://localhost/crm/#compose')
 await fill('[name=to]','marta@nordline.pl')
 await visit('templates');await loc('.use6').waitFor()
 await shot('28')
 await loc('[aria-label="Język wersji"]').selectOption('de')
 assert.match(await loc('.notice6').textContent(),/Brak/)
 await click('.use6');await loc('textarea').waitFor()
 assert.equal(await loc('textarea').inputValue(),body)
 await visit('materials');await loc('.use6').waitFor()
 await shot('15')
 await click('.use6');await loc('.files6 a').waitFor()
 assert.equal(uploads[0].library_id,1)
 await shot('14')
 await click('.files6 button')
 await loc('.files6 a').waitFor({state:'detached'})
 await loc('[type=file]').setInputFiles(['one','two'].map(name=>({name:name+'.txt',mimeType:'text/plain',buffer:Buffer.from(name)})))
 await page.waitForFunction(()=>document.querySelectorAll('.files6 a').length===2)
 await click('[data-toggle=cc]');await fill('[name=cc]','cc@example.test')
 await click('[data-toggle=bcc]');await fill('[name=bcc]','hidden@example.test')
 await click('[data-send]')
 await page.waitForFunction(()=>document.querySelector('.notice6').textContent.includes('kolejki'))
 assert.deepEqual(sent[0].bcc,['hidden@example.test']);assert.deepEqual(sent[0].cc,['cc@example.test'])
 await fill('textarea','lokalny tekst');conflict=true;await click('[data-save]');await loc('.fork6').waitFor()
 assert.equal(await loc('textarea').inputValue(),'lokalny tekst')
 conflict=false;await click('.fork6')
 await page.waitForFunction(()=>document.querySelector('.saved6').textContent.includes('Zapisano'))
 await page.emulateMedia({reducedMotion:'reduce'})
 await visit('templates');await click('.create6:visible')
 await fill('dialog [name=name]','Nowy');await fill('dialog [name=subject]','Test');await fill('dialog textarea','Treść')
 await click('dialog .go');await page.getByText('Nowy',{exact:true}).first().waitFor()
 assert.equal(await loc('.section6').evaluate(el=>getComputedStyle(el).animationName),'none')
 user.role='viewer';await page.reload();await loc('.pick6').waitFor()
 assert.equal(await page.locator('.create6,.use6,.write5').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX6 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

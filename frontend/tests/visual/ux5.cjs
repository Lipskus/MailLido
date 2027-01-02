// Run from frontend with node tests/visual/ux5.cjs. Only synthetic requests.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='test-results/ux5'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const page=await b.newPage({viewport:{width:1586,height:992},timezoneId:'Europe/Warsaw'})
 await page.clock.setFixedTime(new Date('2025-01-16T08:12:00Z'))
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const user={role:'admin',workspace:'Konto firmowe',username:'Adam Lis'}
 const names=['Marta Nowak','Jan Wrona','Ewa Maj','Piotr Król','Anna Lis','Tomasz Kot','Michał Zając','Katarzyna Śliwa','Rafał Płonka','Justyna Dąbrowska','Paweł Mazur','Julia Wójcik']
 const firms='Nordline Portico Solera Navis Baltica Sfera Invero Lunex Merit Eltron Verto Novica'.split(' ')
 const titles=['Termin prezentacji','Oddzwonić do klienta','Wysłać wycenę','Omówienie oferty','Prezentacja','Telefon','Pytanie o wdrożenie','Aktualizacja umowy','Status realizacji','Materiały marketingowe','Spotkanie podsumowujące','Dostęp do panelu']
 const previews=['Dzień dobry, czy możemy przesunąć prezentację…','Proszę o kontakt w sprawie finalizacji oferty…','W załączeniu przesyłam aktualną wycenę dla…','Czy możemy spotkać się w przyszłym tygodniu…','Przesyłam finalną wersję prezentacji do wglądu…','Proszę o krótki telefon w sprawie współpracy…','Czy możecie potwierdzić dostępne terminy wdrożenia?','Czy możemy nanieść drobne zmiany w umowie?','Jaki jest obecny status zamówienia?','Przesyłam nowe materiały do kampanii…','Proponuję spotkanie podsumowujące projekt…','Proszę o nadanie dostępu do panelu dla nowego…']
 const data=names.map((name,i)=>({id:String(i),mailbox_id:'b',revision:1,assignee_id:1,subject:titles[i],summary:{name,company:firms[i],sender:name.split(' ')[0].toLowerCase()+'@'+firms[i].toLowerCase()+'.pl',text:previews[i],time:'2025-01-16T'+'09:08 08:55 08:49 08:32 08:24 08:17 08:10 08:05 07:58 07:52 07:46 07:39'.split(' ')[i]}}))
 let theme='dark',folder,fail=false,patches=[],sent=[],uploads=[],query
 page.on('dialog',d=>d.accept())
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url()),path=u.pathname.slice(8)
  if(u.pathname.startsWith('/crm/'))return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
  if(path==='account/theme/'&&r.request().method()==='PUT')theme=r.request().postDataJSON().theme
  if(path==='conversations/'){
   query=u.searchParams;folder=query.get('desk')
   const count=folder==='unlinked'?6:24
   return r.fulfill({json:{results:data.slice(0,count).map(x=>({...x,state:folder==='unlinked'?'active':folder})),count,active_count:24,unlinked_count:6}})
  }
  if(path.startsWith('conversations/')){
   const row=data[path.split('/')[1]],sender=row.summary.sender
   const thread={...row,state:folder==='unlinked'?'active':folder}
   if(r.request().method()==='PATCH'){
    const patch=r.request().postDataJSON()
    patches.push(patch)
    if(fail&&row.id==='1')return r.fulfill({status:409,json:{}})
    return r.fulfill({json:{...thread,...patch,revision:2}})
   }
   const messages=[{sender,text:'Czy możemy przesunąć prezentację na piątek na 11:00…',received_at:'2025-01-15T16:24'},{direction:'outbound',sender:'Adam Lis',text:'Dziękuję za wiadomość. Sprawdzę dostępność zespołu…',received_at:'2025-01-15T17:03'},
   {sender,direction:'inbound',to_recipients:['kontakt@maillido.pl'],received_at:row.summary.time,text:'Dzień dobry,\nczy możemy przesunąć prezentację na piątek na 11:00? Proszę o potwierdzenie.\n\nPozdrawiam,\nMarta Nowak',attachments:[{id:'a',name:'Agenda.pdf'}]}].slice(folder==='unlinked'?2:0)
   return r.fulfill({json:{thread,messages,message_count:messages.length,latest_inbound_sender:sender}})
  }
  if(path.startsWith('drafts/')){
   uploads.push(r.request().postDataJSON())
   return r.fulfill({json:{revision:uploads.length}})
  }
  if(path==='companies/')return r.fulfill({json:[{id:'c',name:'Portico'}]})
  if(path==='sales/opportunities/')return r.fulfill({json:{results:[{id:'d',title:'Szansa testowa'}]}})
  if(path==='correspondence/'){sent.push(r.request().postDataJSON());return r.fulfill({status:202,json:{}})}
  const json={'drafts/':{count:0,results:[]},'session/':user,'account/theme/':{theme},'auth/csrf/':{csrfToken:'test'},'mailboxes/':[{id:'b',email:'kontakt@maillido.pl'}],'mailboxes/b/assignees/':[{id:1,username:user.username}],'contacts/':{results:[{name:names[0],company:firms[0],email:data[0].summary.sender,id:'x'},{name:'Marta Lis',company:'Portico',email:'marta@portico.pl',id:'y'}]}}[path]
  if(!json)errors.push(path)
  return r.fulfill({json:json||{}})
 })
 page.setDefaultTimeout(4000)
 const loc=q=>page.locator(q).first(),click=q=>loc(q).click()
 const draft='Dzień dobry, potwierdzam piątek o 11:00.'
 const check=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
 await page.goto('http://localhost/crm/#mail')
 for(const [id,hash] of [['01','mail'],['16','trash'],['17','unlinked']]){
  if(id!=='01')await click('.mtabs a[href="#'+hash+'"]')
  await loc('.mtabs [aria-current][href="#'+hash+'"]').waitFor()
  await loc('[open] .body5').waitFor()
  if(id==='01')await loc('textarea').fill(draft)
  if(id==='16'){await click('.mrow input');await click('.mrow:nth-child(2) input')}
  if(id==='17'){
   await loc('.end5 input').fill('Marta')
   await click('.results5 input')
  }
  for(const t of ['dark','light']){
   await page.evaluate(t=>{const el=document.querySelector('#theme-picker');el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))},t)
   await page.waitForFunction(t=>document.documentElement.dataset.theme===t&&!document.querySelector('#theme-picker').disabled,t)
   for(const width of [320,360,390,768,900,1024,1100,1440,1920,1586]){
    await page.setViewportSize({width,height:width===1586?992:840})
    await check()
    await page.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
    if(width===1586||width===390)await page.screenshot({path:dir+'/'+id+'-'+t+'-'+width+'.png',animations:'disabled'})
   }
   console.log(id,t)
  }
  if(id==='01'){
   await click('.mrow:nth-child(2) .pick5');await click('.pick5')
   await page.waitForFunction(()=>document.querySelector('textarea')?.value)
   assert.equal(await loc('textarea').inputValue(),draft)
   await click('.send5 .go');await page.getByText('Przekazano do wysyłki.').waitFor()
   assert.equal(sent[0].recipient,'marta@nordline.pl')
  }
  if(id==='16'){
   fail=true;await click('.mbar .go');await click('[data-op=undo]')
   await page.waitForFunction(()=>document.querySelector('.mailStatus').textContent.includes('1 z 1'))
   assert.deepEqual(patches.map(x=>x.state),['active','active','trash'])
  }
  if(id==='17'){
   await click('.send5 .go');await page.waitForFunction(()=>document.querySelector('.mailStatus').textContent.includes('Powiązano'))
   assert.equal(patches.at(-1).person_id,'x')
  }
 }
 await click('.mtabs a[href="#archive"]')
 await loc('.tools5 [data-op=active]').waitFor()
 assert.equal(await page.locator('.editor5').count(),0)
 await click('.mrow .more5');await click('[data-op=star]')
 await page.getByText('★',{exact:true}).waitFor()
 assert.equal(patches.at(-1).starred,true)
 await click('[data-op=filter]');await click('[name=files]')
 await loc('.tools5').waitFor()
 assert.equal(query.get('files'),'1')
 for(const [index,key,id] of [[2,'company_id','c'],[3,'deal_id','d']]){
  if(index===2)await click('.mtabs a[href="#unlinked"]')
  await click('.types5 button:nth-child('+index+')')
  await click('.results5 input');await click('.send5 .go')
  await loc('.types5').waitFor()
  assert.equal(patches.at(-1)[key],id)
 }
 await click('.mtabs a[href="#mail"]')
 await loc('textarea').fill('Plik')
 await loc('[type=file]').setInputFiles({name:'a.txt',mimeType:'text/plain',buffer:Buffer.from('test')})
 await click('.send5 .go');await page.getByText('Przekazano do wysyłki.').waitFor()
 assert.equal(uploads[1].data,'dGVzdA==')
 assert.equal(sent.at(-1).draft_revision,2)
 await click('.mtabs a[href="#trash"]');await loc('.warn5').waitFor()
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:320,height:710})
 await click('.mtabs a[href="#mail"]');await click('.pick5');await loc('textarea').waitFor()
 await check()
 assert.equal(await loc('[open] .body5').evaluate(el=>getComputedStyle(el).animationName),'none')
 await click('.back5');await click('[data-op=filter]');await check()
 await click('.write5');await loc('[type=email]').waitFor();await check()
 user.role='viewer';await page.goto('http://localhost/crm/#mail');await page.reload();await click('.pick5');await loc('[open] .body5').waitFor()
 assert.equal(await page.locator('.write5,.editor5,.tools5').count(),0)
 assert.deepEqual(errors,[])
 console.log('UX5 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

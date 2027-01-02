import {guest,setup} from './access.js'
import {startDesk,inDesk} from './desk.js'
let stopDesk,deskBoxes
import {compactAccount,decorateFields,directoryUI} from './directory-ui.js'
import {navIcons,picker,syncTheme,clearAppearance} from './appearance.js'
const root=document.querySelector('main')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,cls='')=>'<button type="button" class="'+cls+'" data-do="'+a+'">'+esc(t)+'</button>'
const input=(k,t,v='',attr='')=>'<label>'+t+'<input name="'+k+'" value="'+esc(v)+'" '+attr+'></label>'
const langs='pl en de tr ru lt lv it fr es uk nl cs sk pt'.split(' ')
const language=(v,all=false)=>'<label>Język<select name="language">'+(all?'<option value="">Wszystkie</option>':'')+langs.map(l=>'<option value="'+l+'" '+(l===v?'selected':'')+'>'+l.toUpperCase()+'</option>').join('')+'</select></label>'
const date=x=>new Date(x).toLocaleString('pl-PL')
const list=(title,rows)=>'<h3>'+title+' · '+rows.length+'</h3>'+rows.join('')
const submit=t=>'<button class="primary">'+t+'</button>'
const error='<p role="alert"></p>'
const logo='<img src="./logo.svg" alt="MailLido">'
const tabs=typeof BroadcastChannel==='function'?new BroadcastChannel('maillido-crm-session'):null
let verifying=false,sessionVersion=0
let parentList=null
let user,csrf,revision,selected,epoch=0,busy=false,dirty=false,section='contacts',filter={},shown=[]
const admin=()=>['owner','admin'].includes(user.role)
const canWrite=()=>user.role!=='viewer'
const tell=message=>{const el=root.querySelector('[role=alert]');if(el)el.textContent=message}
const status=message=>{const el=root.querySelector('[role=status]');if(el)el.textContent=message}
const url=()=>section+'/'
async function api(path,method='GET',data){
 const requestEpoch=sessionVersion
 const headers={Accept:'application/json'}
 if(method!=='GET'){
  if(!csrf)csrf=(await api('auth/csrf/')).csrfToken
  if(requestEpoch!==sessionVersion)throw new Error('stale')
  headers['X-CSRFToken']=csrf
  headers['Content-Type']='application/json'
 }
 const res=await fetch('/api/v1/'+path,{method,headers,body:data?JSON.stringify(data):undefined,credentials:'same-origin',cache:'no-store',redirect:'error'})
 if(requestEpoch!==sessionVersion)throw new Error('stale')
 if(res.ok&&method==='POST'&&path==='contacts/'&&res.status===200)throw Object.assign(new Error('duplicate'),{code:422})
 if(res.status===403&&(path.startsWith('system/')||path.startsWith('recipient-service/')||path.startsWith('certificates/')||path.endsWith('/test-message/')||(method==='DELETE'&&path.startsWith('security/'))||path.startsWith('team/')||path==='team-control/')){
  const denied=await res.json().catch(()=>null)
  if(requestEpoch!==sessionVersion)throw new Error('stale')
  if(denied?.error?.code==='recent_authentication_required')throw new Error('reauthenticate')
 }
 if(!res.ok)throw Object.assign(new Error('API'),{code:res.status})
 const body=await res.text()
 if(requestEpoch!==sessionVersion)throw new Error('stale')
 return body?JSON.parse(body):null
}
let suspended=null
function suspendPreview(){
 if(suspended)return
 root.querySelector('dialog[open]')?.close()
 const notice=document.createElement('section')
 notice.className='auth'
 notice.innerHTML='<p role="alert">Nie udało się potwierdzić dostępu. Dane ukryto. Szkic pozostaje w tej karcie.</p>'+btn('retry','Sprawdź dostęp ponownie')+btn('leave','Porzuć szkic i zamknij widok')
 suspended={notice,focused:document.activeElement}
 root.style.display='none'
 root.before(notice)
 const retry=notice.querySelector('[data-do=retry]')
 retry.onclick=verifySession
 notice.querySelector('[data-do=leave]').onclick=endLocalSession
 retry.focus()
}
function resumePreview(){
 if(!suspended)return
 const {notice,focused}=suspended
 suspended=null
 notice.remove()
 root.style.display=''
 const panel=root.querySelector('dialog')
 if(panel&&!panel.open)panel.showModal()
 return focused
}
function reset(){
 stopDesk?.();stopDesk=null;deskBoxes=null
 clearAppearance()
 delete root.dataset.section
 resumePreview()
 sessionVersion++
 parentList=null
 taskRows=[];taskOffset=0
 ++epoch;user=csrf=selected=revision=null;filter={};shown=[];dirty=false;section='contacts'
 root.innerHTML=''
}
const taskMarker='maillido:pending-task'
function pendingTask(value){
 try{
  if(value===null)sessionStorage.removeItem(taskMarker)
  else if(value)sessionStorage.setItem(taskMarker,value)
  return sessionStorage.getItem(taskMarker)
 }catch{return null}
}
function taskHistory(hash,filters,taskId){
 const {day,completed,owner,offset}=filters
 return {hash,workspace:user.workspace,username:user.username,role:user.role,taskId,filter:{day,completed,owner,offset}}
}
function directoryOrigin(hash){
 if(section!=='contacts'||parentList&&parentList.section!=='companies')return null
 if(!filter.company&&!filter.reference&&(filter.q||!filter.language&&!filter.offset))return null
 return {hash,workspace:user.workspace,username:user.username,role:user.role,kind:'contactList',company:filter.company,
  language:filter.language||'',offset:filter.offset||0,reference:filter.reference}
}
function taskOrigin(hash){
 if(!hash||section!=='contacts'||parentList?.section!=='tasks')return null
 return taskHistory(hash,parentList.filter,parentList.taskId)
}
function recoverTaskOrigin(){
 const entry=history.state
 if(!entry||entry.hash!==location.hash||entry.username!==user.username||entry.workspace!==user.workspace||entry.role!==user.role)return
 if(entry.kind==='contactList'){
  if(section==='contacts'&&(entry.language===''||langs.includes(entry.language))&&
     Number.isSafeInteger(entry.offset)&&entry.offset>=0&&entry.offset%100===0){
   filter={language:entry.language,offset:entry.offset}
   if(entry.company!=null){
    if(typeof entry.company!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(entry.company)){filter={};return}
    filter.company=entry.company
    parentList={section:'companies',id:entry.company,filter:{}}
   }
   if(typeof entry.reference==='string'&&/^[a-f0-9-]{36}$/i.test(entry.reference))filter.reference=entry.reference
  }
  return
 }
 const agenda=location.hash==='#tasks'
 if(!agenda&&(section!=='contacts'||!/^[a-f0-9-]{1,64}$/i.test(String(entry.taskId))))return
 const {day,owner,completed,offset}=entry.filter||{}
 if(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return
 }
 if(offset!=null&&(!Number.isSafeInteger(offset)||offset<0||offset%100))return
 if(owner&&(typeof owner!=='string'||!/^[a-f0-9-]{1,64}$/i.test(owner)))return
 const restored={day,owner,completed:completed==='all'?'all':'',offset:offset||0}
 if(agenda)filter=restored
 else parentList={section:'tasks',taskId:entry.taskId,filter:restored}
}
let resetLink=location.hash.match(/^#reset\/([0-9]{1,10})\/([a-zA-Z0-9_-]{1,130})$/)
if(location.hash.startsWith('#reset/'))history.replaceState(null,'',location.pathname)
function auth(mfa=false,message=''){
 history.replaceState(null,'',location.pathname+location.hash)
 pendingTask(null)
 reset()
 guest(root,mfa?'mfa':resetLink?'reset':location.hash==='#invite'?'invite':'login')
 tell(message)
}
async function session(){
 const token=++epoch
 const result=await api('session/')
 if(token!==epoch)return
 if(result.mfa_required)return auth(true)
 if(!result.username)throw Error('session')
 user=result
 resetLink=null
 let themeError=''
 await syncTheme(api,text=>{themeError=text})
 if(token!==epoch)return
 if(location.hash==='#setup'&&user.role==='owner'){
  const org=await api('workspace/')
  if(token===epoch)setup(root,{user,esc},org)
  return
 }
 if(inDesk()){
  section='desk'
  stopDesk=startDesk(root,user,async (...args)=>{
   const response=await api(...args)
   if(args[0]==='mailboxes/'&&Array.isArray(response))deskBoxes=mailboxIds(response)
   return response
  },esc)
  if(themeError)tell(themeError)
  return
 }
 const route=/^#(companies|contacts)\/([0-9a-f-]{1,64})$/i.exec(location.hash)
 if(location.hash==='#tasks'){section='tasks';recoverTaskOrigin()}
 else if(route){section=route[1].toLowerCase();recoverTaskOrigin()}
 else if(location.hash==='#contacts')recoverTaskOrigin()
 if(section==='contacts'&&filter.company){
  const token=epoch
  try{
   const company=await api('companies/'+filter.company+'/')
   if(token!==epoch)return
   filter.label=company.name
  }catch(error){
   if(token!==epoch)return
   if(error.code!==404)throw error
   filter={};parentList=null;section='companies'
   return directory('Firma jest niedostępna. Wybierz inną firmę.')
  }
 }
 await directory()
 if(themeError&&user===result)tell(themeError)
 if(route){
  try{await openRecord(route[2])}
  catch(e){if(e.code!==404)throw e;tell('Rekord niedostępny.')}
 }
}
function shell(content){
 const nav=[['contacts','Kontakty'],['companies','Firmy'],['tasks','Zadania'],['sessions','Sesje'],...(admin()?[['team','Zespół'],['audit','Dziennik']]:[])]
 root.dataset.section=section
 root.innerHTML='<header><a href="/" aria-label="MailLido">'+logo+'</a>'+nav.map(([key,label])=>btn(key,label,key===section?'active':'')).join('')+
 '<span class="space"></span>'+picker()+'<strong>'+esc(user.workspace)+'</strong><span>'+esc(user.username)+'</span>'+'<a class="profileLinkE" href="#account">Moje konto</a>'+btn('logout','Wyloguj')+'</header><div class="feedback">'+error+'<span role="status"></span></div>'+content
 const header=root.querySelector('header')
 header.querySelector('a').insertAdjacentHTML('beforeend','<img class="night-brand" src="./logo-dark.svg" alt="">')
 navIcons(header)
 header.addEventListener('click',event=>{
  if(dirty&&event.target.closest('a')&&!confirm('Odrzucić niezapisane zmiany?'))event.preventDefault()
 })
 if(['contacts','companies'].includes(section)){
  const heading=root.querySelector('.bar h1')
  const tabs=document.createElement('nav')
  tabs.className='shortcuts directory-tabs'
  tabs.setAttribute('aria-label','Rodzaj kontaktu')
  for(const [key,label] of [['contacts','Osoby'],['companies','Firmy']]){
   const tab=document.createElement('button')
   tab.type='button'
   tab.textContent=label
   tab.setAttribute('aria-label',label+' w katalogu')
   if(section===key)tab.setAttribute('aria-current','page')
   else tab.dataset.do=key
   tabs.append(tab)
  }
  heading.after(tabs)
 }

}
async function recipientPanel(retry){
 const panel=root.querySelector('#recipientState')
 if(!panel||!admin()||section!=='audit')return
 let note=''
 if(retry){
  if(!confirm('Pobrać do 100 zdarzeń i ponowić potwierdzenie? Marketing pozostanie wstrzymany.'))return
  try{
   const result=await api('recipient-service/retry-paused/','POST',{})
   const outcomes={
    more_events_paused:'Zapisano stronę. Pozostały kolejne zdarzenia.',
    caught_up_paused:'Potwierdzono zdarzenia do numeru z początku kontroli.'
   }
   if(result?.ready!==false||!Object.hasOwn(outcomes,result.status))throw Error('response')
   note=outcomes[result.status]
  }catch(e){
   if(e.message==='stale'||[401,403].includes(e.code))throw e
   note=e.code===409?'Stan synchronizacji uległ zmianie.':'Nie potwierdzono uzgodnienia. Sprawdź dziennik i stan obu usług.'
  }
 }
 try{
  const result=await api('recipient-service/')
  if(['configured','initialized','paused'].some(key=>typeof result?.[key]!=='boolean'))throw Error('response')
  const {configured,initialized,paused}=result
  const label=!configured?'Brak konfiguracji':!initialized?'Nie zainicjalizowano':paused?'Marketing wstrzymany':'Synchronizacja bez pauzy'
  panel.innerHTML='<strong>'+label+'</strong> '+(configured&&initialized&&paused?btn('retryRecipient','Ponów uzgodnienie'):'')
  status(note)
 }catch(e){
  if(e.message==='stale'||[401,403].includes(e.code))throw e
  panel.textContent='Nie potwierdzono stanu synchronizacji.'
  status(note)
 }
}
function handoverPanel(){
 return '<section><h2>Własność organizacji</h2>'+btn('transferList','Sprawdź propozycje')+'<div id="handover"></div></section>'
}
function teamPage(){
 const rows=shown.map((r,i)=>{
  const allowed=r.username!==user.username&&r.role!=='owner'&&(r.role!=='admin'||user.role==='owner')
  return '<tr><td>'+esc(r.username)+'</td><td>'+esc(r.role)+'</td><td>'+(r.active?'Aktywne':'Wyłączone')+'</td><td>'+r.mailbox_count+'</td><td>'+(r.can_export?'Tak':'Nie')+'</td><td>'+(allowed?btn('access:'+i,'Zmień rolę'):'—')+'</td></tr>'
 })
 shell('<div class="bar"><h1>Zespół i dostęp</h1></div>'+handoverPanel()+'<div class="layout"><section class="scroll"><table><thead><tr><th>Osoba</th><th>Rola</th><th>Konto</th><th>Skrzynki</th><th>Dodatkowy eksport</th><th>Uprawnienia</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></section><aside>Wybierz osobę. Zmiana roli kończy jej aktywne sesje.</aside></div>')
}
function accessPage(member){
 selected=member.id
 const roles=[['viewer','Tylko odczyt'],['member','Członek zespołu'],...(user.role==='owner'?[['admin','Administrator']]:[])]
 root.querySelector('aside').innerHTML='<h2>'+esc(member.username)+'</h2><form id="permission"><label>Rola<select name="role">'+roles.map(([role,name])=>'<option value="'+role+'" '+(role===member.role?'selected':'')+'>'+name+'</option>').join('')+'</select></label><p>Zmiana roli unieważni sesje tej osoby. Dodatkowe prawo eksportu zostanie wyłączone.</p>'+submit('Zapisz rolę')+'</form>'+(user.role==='owner'&&member.active?btn('transferStart','Zaproponuj przekazanie własności'):'')
}
function restrictions(r){
 if(!admin())return ''
 return '<details><summary>Blokada wysyłki · '+(r.outbound_blocked?'aktywna':'nieaktywna')+'</summary><form id="block"><p>Zmiana dotyczy całej wysyłki na adres '+esc(r.email)+'. Nie zmienia sprzeciwu marketingowego ani nie wznawia kolejki.</p><label>Uzasadnienie<textarea name="note" required minlength="10" maxlength="1000"></textarea></label>'+submit(r.outbound_blocked?'Zdejmij blokadę':'Zablokuj wysyłkę')+'</form></details>'
}
async function agenda(token){
 const offset=filter.offset||0
 const params=new URLSearchParams({offset})
 if(filter.owner)params.set('owner',filter.owner)
 if(filter.completed==='all')params.set('completed','all')
 if(filter.day){
  const start=new Date(filter.day+'T00:00:00')
  const end=new Date(start)
  end.setDate(end.getDate()+1)
  params.set('after',start.toISOString())
  params.set('before',end.toISOString())
 }
 const [data,team]=await Promise.all([api('tasks/?'+params),api('sales/assignees/')])
 if(epoch!==token)return
 dirty=false;selected=revision=null
 shown=data.results
 const names=new Map(team.results.map(o=>[o.user_id,o.user__username]))
 const options=[...names].map(([id,name])=>'<option value="'+id+'" '+(String(id)===filter.owner?'selected':'')+'>'+esc(name)+'</option>').join('')
 const controls='<form id="agenda"><label>Wykonawca<select name="owner"><option value="">Wszyscy</option>'+options+'</select></label>'+
  input('day','Dzień (czas urządzenia)',filter.day,'type="date"')+
  '<label>Stan<select name="completed"><option value="open">Otwarte</option><option value="all" '+(filter.completed==='all'?'selected':'')+'>Wszystkie</option></select></label>'+submit('Filtruj')+btn('clear','Wyczyść')+'</form>'
 const rows=shown.map((r,i)=>'<tr><td>'+esc(r.title)+'</td><td>'+date(r.due_at)+'</td><td>'+esc(names.get(r.owner_id)||'Nieaktywny')+'</td><td>'+(r.completed_at?'Wykonano':new Date(r.due_at)<new Date()?'Po terminie':'Otwarte')+'</td><td>'+(r.contact_id?btn('taskContact:'+i,'Pokaż kontakt'):'—')+'</td></tr>')
 history.replaceState(taskHistory('#tasks',filter),'',location.pathname+'#tasks')
 document.title='Zadania · MailLido'
 shell('<div class="bar"><h1>Zadania · '+data.count+'</h1>'+controls+'</div><section class="scroll"><table><thead><tr><th>Zadanie</th><th>Termin</th><th>Wykonawca</th><th>Stan</th><th>Kontakt</th></tr></thead><tbody>'+
  (rows.join('')||'<tr><td colspan="5">Brak zadań dla wybranych filtrów.</td></tr>')+'</tbody></table></section><footer>'+
  (offset?btn('prev','Wstecz'):'')+(offset+rows.length<data.count?btn('next','Dalej'):'')+'</footer>')
}
async function directory(message=''){
 history.replaceState(null,'',location.pathname)
 const token=++epoch
 if(section==='tasks')return agenda(token)
 const companies=section==='companies',audit=section==='audit',sessions=section==='sessions'
 const offset=filter.offset||0
 const params=new URLSearchParams({offset,q:filter.q||''})
 if(audit){
  for(const key of ['actor','action','target'])if(filter[key]?.trim())params.set(key,filter[key].trim())
  if(filter.start)params.set('since',new Date(filter.start+'T00:00:00').toISOString())
  if(filter.end){
   const next=new Date(filter.end+'T00:00:00')
   next.setDate(next.getDate()+1)
   params.set('until',next.toISOString())
  }
 }
 if(filter.language)params.set('language',filter.language)
 if(filter.company)params.set('company',filter.company)
 let result
 if(section==='contacts'&&(filter.reference||filter.q?.trim())){
  const query=filter.reference?{reference:filter.reference}:{phrase:filter.q}
  try{
   result=await api('contacts/search/','POST',{...query,company:filter.company,offset,language:filter.language||''})
  }catch(error){
   if(token!==epoch)return
   if(error.code!==404||!filter.reference)throw error
   filter={company:filter.company,label:filter.label,language:filter.language,offset:0}
   return directory('Filtr wygasł. Wpisz ponownie szukaną frazę.')
  }
  if(token!==epoch)return
  filter={...filter,reference:result.reference,q:result.phrase}
 }else result=await api((sessions||audit?'security/':'')+url()+'?'+params)
 if(token!==epoch)return
 dirty=false;selected=revision=null
 shown=result.results||result
 if(section==='team'){teamPage();status(message);return}
 const contactState=directoryOrigin('#contacts')
 if(contactState)history.replaceState(contactState,'',location.pathname+'#contacts')
 const title=sessions?'Aktywne sesje':audit?'Dziennik zmian':companies?'Firmy':'Kontakty'
 document.title=title+' · MailLido'
 const auditFields=audit?input('actor','Login wykonawcy',filter.actor,'maxlength="150"')+
  input('action','Czynność',filter.action,'maxlength="80"')+input('target','Identyfikator obiektu',filter.target,'maxlength="80"')+
  input('start','Od dnia',filter.start,'type="date" min="0002-01-01" max="9998-12-31"')+
  input('end','Do dnia włącznie',filter.end,'type="date" min="0002-01-01" max="9998-12-31"'):''
 const controls=sessions?'':'<form id="search">'+input('q','Szukaj',filter.q,section==='contacts'?'maxlength="254"':'maxlength="160"')+(section==='contacts'?language(filter.language,true):'')+auditFields+submit('Szukaj')+btn('clear','Wyczyść')+'</form>'
 const pager=sessions?'':'<footer>'+(offset?btn('prev','Wstecz'):'')+'<span>'+ (shown.length?offset+1+'–'+(offset+shown.length):'0')+(result.count!=null?' z '+result.count:'')+'</span>'+((result.count!=null?offset+shown.length<result.count:shown.length===100)?btn('next','Dalej'):'')+'</footer>'
 const relationship=section==='contacts'&&shown.some(r=>r.custom?.relationship)
 const lastContact=section==='contacts'&&shown.some(r=>r.custom?.last_contact)
 const heads=sessions?['Początek','Urządzenie','Dostęp']:audit?['Czas','Użytkownik','Czynność','Identyfikator']:companies?['Firma','Strona WWW','Branża','Kontakty']:['Osoba','Firma',relationship?'Relacja':'E-mail',lastContact?'Ostatni kontakt':'Język','Wysyłka']
 const rows=shown.map((r,i)=>{
  const cells=sessions?[date(r.created_at),r.current?'Bieżąca':'Inna sesja',r.current?'—':btn('revoke:'+i,'Odwołaj')]:
  audit?[date(r.created_at),esc(r.actor__username),esc(r.action),esc(r.target_id)]:
  [btn('open:'+i,r.name||r.email,'record'),...(companies?[esc(r.website),esc(r.industry),r.contacts]:[esc(r.company),esc(r.email),esc(r.language.toUpperCase()),r.outbound_blocked?'Blokada':r.suppressed?'Sprzeciw':'—'])]
  if(section==='contacts'){
   const job=r.custom?.position
   cells[0]='<div class="identity"><span class="initials" aria-hidden="true">'+initials(r.name||r.email)+'</span><div>'+cells[0]+(job?'<small>'+esc(job)+'</small>':'')+'</div></div>'
   if(relationship){
    const value=r.custom?.relationship
    const tone=value==='Klient'?'customer':value==='Partner'?'partner':'other'
    cells[2]=value?'<span class="relation '+tone+'">'+esc(value)+'</span>':'—'
   }
   if(lastContact)cells[3]=esc(r.custom?.last_contact||'—')
  }
  return '<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>'
 }).join('')
 const data='<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+(rows?'':'<p>Brak wyników w tym widoku.</p>')+pager
 shell('<div class="bar"><h1>'+title+'</h1>'+controls+(sessions&&shown.some(r=>!r.current)?btn('revokeOthers','Wyloguj pozostałe sesje'):'')+(!sessions&&!audit&&canWrite()?btn('new',companies?'＋ Dodaj firmę':'＋ Dodaj osobę','primary'):'')+'</div>'+
 (sessions?handoverPanel()+'<details class="bar"><summary>Zmiana hasła</summary><form id="changePassword">'+
  '<p>Użyj co najmniej 12 znaków. Po zapisaniu zaloguj się ponownie na wszystkich urządzeniach.</p>'+
  input('current','Obecne hasło','','type="password" maxlength="1024" required autocomplete="current-password"')+
  input('replacement','Nowe hasło','','type="password" minlength="12" maxlength="1024" required autocomplete="new-password"')+
  input('repeat','Powtórz nowe hasło','','type="password" minlength="12" maxlength="1024" required autocomplete="new-password"')+
  submit('Zmień hasło i wyloguj')+'</form></details>':'')+
 (audit&&admin()?'<div class="bar">'+btn('readRecipient','Sprawdź synchronizację sprzeciwów')+'<span id="recipientState" aria-live="polite"></span></div>':'')+
 (section==='contacts'&&parentList?.section==='tasks'?'<p>'+btn('backTasks','← Wróć do zadań')+'</p>':'')+
 (filter.company?'<p>'+btn('backCompany','← Wróć do firmy')+' Kontakty firmy: '+esc(filter.label)+'</p>':'')+(audit||sessions?data:'<div class="layout"><section>'+data+'</section><aside>Wybierz rekord z listy.</aside></div>'))
 if(section==='contacts')directoryUI(root,shown)
 status(message)
}
let taskOffset=0
function deviceMinute(d){
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
function taskEditor(task,index,operators){
 if(task.completed_at||!canWrite())return ''
 const choices=operators.results.map(o=>'<option value="'+o.user_id+'" '+(o.user_id===task.owner_id?'selected':'')+'>'+esc(o.user__username)+'</option>').join('')
 const unavailable=operators.results.some(o=>o.user_id===task.owner_id)?'':'<option value="" selected disabled>Wybierz aktywną osobę</option>'
 return '<details><summary>Edytuj zadanie</summary><form id="changeTask-'+index+'" data-task="'+index+'">'+
  input('title','Tytuł zadania',task.title,'required maxlength="200"')+
  input('due_at','Termin (czas urządzenia)',deviceMinute(new Date(task.due_at)),'type="datetime-local" required')+
  '<label>Wykonawca<select name="owner_id" required>'+unavailable+choices+'</select></label>'+
  submit('Zapisz zadanie')+'<button type="reset" hidden>Wycofaj edycję zadania</button></form></details>'
}
function taskPanel(history){
 const {tasks,operators}=history
 const names=new Map(operators.results.map(o=>[o.user_id,o.user__username]))
 const options=operators.results.map(o=>'<option value="'+o.user_id+'" '+(o.user__username===user.username?'selected':'')+'>'+esc(o.user__username)+'</option>').join('')
 const warning=pendingTask()?'<p class="pendingTask">W tej karcie pozostała niepotwierdzona próba. Sprawdź listę zadań. Ponów z tym samym kontaktem i danymi lub świadomie rozpocznij nowe zadanie.</p>'+btn('forgetTask','Rozpocznij osobne zadanie'):''
 const create=canWrite()?warning+'<details><summary>Zaplanuj zadanie</summary><form id="planTask">'+
  input('title','Zadanie','Telefon','required maxlength="200"')+
  input('due_at','Termin (czas urządzenia)','','type="datetime-local" required')+
  '<label>Wykonawca<select name="owner_id" required>'+options+'</select></label>'+submit('Dodaj zadanie')+'<button type="reset" hidden>Wycofaj zmiany zadania</button>'+'</form></details>':''
 const rows=tasks.results.map((t,i)=>'<div class="taskRow"><strong>'+esc(t.title)+'</strong><small>'+date(t.due_at)+' · '+esc(names.get(t.owner_id)||'Nieaktywny')+'</small>'+
  (t.completed_at?'Wykonano · '+date(t.completed_at):'Otwarte')+
  taskEditor(t,i,operators)+(canWrite()?btn('taskState:'+i,t.completed_at?'Otwórz ponownie':'Oznacz jako wykonane'):'')+'</div>')
 return '<section class="taskList"><h3>Zadania kontaktu · '+tasks.count+'</h3>'+create+rows.join('')+
  (taskOffset?btn('taskPrev','Poprzednie zadania'):'')+(taskOffset+tasks.results.length<tasks.count?btn('taskNext','Kolejne zadania'):'')+'</section>'
}
let taskRows=[]
function companyTasks(tasks){
 return list('Zadania',tasks.map(d=>'<p>'+esc(d.title)+'</p>'))
}
function initials(name){
 return esc(String(name||'').trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase())
}
// Only render existing text and list definitions. Ownership and grants never come from labels.
function contactField(record,definitions,key){
 const spec=definitions.find(item=>item.key===key)
 if(!spec)return ''
 const name='extra-'+key
 const value=record.custom?.[key]??''
 if(spec.kind==='text')return input(name,esc(spec.label),value,'maxlength="2000" '+(key==='phone'?'type="tel"':''))
 if(spec.kind!=='choice')return ''
 return '<label>'+esc(spec.label)+'<select name="'+name+'"><option value="">—</option>'+
  spec.options.map(option=>'<option '+(option===value?'selected':'')+' value="'+esc(option)+'">'+esc(option)+'</option>').join('')+'</select></label>'
}
function detail(r={},history){
 selected=r.id;revision=r.revision;dirty=false
 const company=section==='companies'
 const extra=key=>contactField(r,history?.fields||[],key)
 const fields=company?input('website','Strona WWW',r.website,'type="url"')+input('industry','Branża',r.industry,'maxlength="160"')+'<label>Notatki<textarea name="notes" maxlength="10000">'+esc(r.notes)+'</textarea></label>':
 input('company','Firma',r.company,'maxlength="160"')+extra('position')+
 input('email','E-mail',r.email,'type="email" required '+(r.id?'readonly':''))+extra('phone')+language(r.language||'pl')+extra('owner_label')
 const side=root.querySelector('aside')
 const hash=r.id?'#'+section+'/'+encodeURIComponent(r.id):''
 window.history.replaceState(taskOrigin(hash)||(hash?directoryOrigin(hash):null),'',location.pathname+hash)
 for(const b of root.querySelectorAll('button.record')){
  const row=shown[Number(b.dataset.do.split(':')[1])]
  b.closest('tr').classList.toggle('picked',!!r.id&&row.id===r.id)
 }
 side.innerHTML='<h2>'+(r.id?esc(r.name||r.email):company?'Nowa firma':'Nowy kontakt')+'</h2><form id="edit"><fieldset '+(canWrite()?'':'disabled')+'>'+input('name',company?'Nazwa firmy':'Imię i nazwisko',r.name,'maxlength="160" required')+fields+(canWrite()?submit('Zapisz'):'')+'</fieldset></form>'+btn('cancel','Zamknij')
 if(r.id&&company)side.insertAdjacentHTML('beforeend',btn('members','Kontakty firmy · '+r.contacts)+list('Otwarte szanse',r.deals.map(d=>'<p>'+esc(d.title)+' · '+esc(d.value)+' '+esc(d.currency)+'</p>'))+'<section id="companyTasks">'+companyTasks(r.tasks)+'</section>')
 if(history){
  taskRows=history.tasks.results
  side.insertAdjacentHTML('beforeend',restrictions(r)+taskPanel(history))
  side.insertAdjacentHTML('beforeend',(canWrite()?'<form id="note"><label>Notatka wewnętrzna<textarea name="text" required maxlength="10000"></textarea></label>'+submit('Dodaj notatkę')+'</form>':'')+list('Ograniczenia',history.exclusions.map(e=>'<p>'+esc(e.scope)+' · '+esc(e.source)+'</p>'))+'<section id="contactEvents"></section>')
  contactEvents(history)

 }
 if(!company&&r.company_id){
  const companyHash='#companies/'+encodeURIComponent(r.company_id)
  side.insertAdjacentHTML('afterbegin','<p><a href="'+companyHash+'" target="_blank" rel="noopener">Otwórz firmę w nowej karcie ↗</a></p>')
 }
 if(hash)side.insertAdjacentHTML('afterbegin','<a href="'+hash+'" target="_blank" rel="noopener">Otwórz w nowej karcie ↗</a>')
 for(const form of side.querySelectorAll('form')){
  if(canWrite()&&!form.querySelector('[type=reset]'))form.insertAdjacentHTML('beforeend','<button type="reset" hidden>Wycofaj zmiany</button>')
 }
 if(!company&&r.id){
  const heading=side.querySelector('h2')
  heading.insertAdjacentHTML('beforebegin','<div class="person"><span class="initials" aria-hidden="true">'+initials(r.name||r.email)+'</span><div></div></div>')
  const title=side.querySelector('.person')
  title.lastChild.append(heading)
  const subtitle=[r.company,r.custom?.position].filter(Boolean).join(' · ')
  if(subtitle)heading.insertAdjacentHTML('afterend','<small>'+esc(subtitle)+'</small>')
  const close=side.querySelector('[data-do=cancel]')
  close.setAttribute('aria-label','Zamknij')
  title.append(close)
  side.prepend(title)
  const links=document.createElement('nav')
  links.className='shortcuts'
  links.setAttribute('aria-label','Karta kontaktu')
  for(const [text,selector] of [['Dane','#edit'],['Historia','#contactEvents'],['Zadania','.taskList']]){
   const destination=side.querySelector(selector)
   if(!destination)continue
   const jump=document.createElement('button')
   jump.type='button'
   jump.setAttribute('aria-label',text+' kontaktu')
   jump.textContent=text
   if(text==='Dane')jump.setAttribute('aria-current','location')
   jump.onclick=()=>{
    links.querySelector('[aria-current]')?.removeAttribute('aria-current')
    jump.setAttribute('aria-current','location')
    destination.tabIndex=-1
    destination.focus({preventScroll:true})
    destination.scrollIntoView({block:'nearest'})
   }
   links.append(jump)
  }
  title.after(links)
  const edit=side.querySelector('#edit')
  links.after(edit)
  decorateFields(edit)
  compactAccount(root.querySelector('header'),user.username.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase())
  const save=edit.querySelector('.primary')
  if(save){
   const actions=document.createElement('div')
   actions.className='edit-actions'
   save.before(actions)
   save.textContent='Zapisz zmiany'
   actions.append(save)
   actions.insertAdjacentHTML('beforeend',btn('cancel','Anuluj'))
  }
  side.scrollTop=0
 }
 side.scrollIntoView({block:'nearest'})
}
// Keep private mail on the current card only. No raw HTML, remote images or storage.
function contactEvents(data){
 const panel=root.querySelector('#contactEvents')
 if(!panel)return
 const events=[...data.notes.map(n=>[n.created_at,n.author__username,n.text]),
  ...data.conversations.map(t=>[t.updated_at,'Poczta',t.subject,t.id]),
  ...data.submissions.map(t=>[t.created_at,t.campaign__name,t.subject])]
 events.sort((a,b)=>Date.parse(b[0])-Date.parse(a[0]))
 panel.innerHTML=list('Historia kontaktu',events.map(([time,actor,body,id])=>
  '<article><small>'+date(time)+' · '+esc(actor)+'</small><p>'+esc(body)+'</p>'+
   (id&&/^[a-f0-9-]{36}$/i.test(id)?btn('readThread:'+id,'Otwórz wątek'):'')+'</article>'))
}
async function readThread(id,offset=0){
 const selector='[data-do="readThread:'+id+'"]'
 const trigger=root.querySelector('#contactEvents '+selector)
 if(!trigger||!selected||section!=='contacts')return
 root.querySelector('#mailPreview')?.remove()
 let data
 try{data=await api('conversations/'+id+'/?offset='+offset)}
 catch(e){
  if(e.code!==403&&e.code!==404)throw e
 }
 if(!trigger.isConnected)return
 if(!data||data.thread.contact_id!==selected||data.thread.id!==id){
  const panel=root.querySelector('#contactEvents')
  panel.replaceChildren()
  const refreshed=await api('contacts/'+selected+'/history/')
  if(panel.isConnected)contactEvents(refreshed)
  tell('Wątek nie jest już dostępny dla tego kontaktu.')
  return '[data-do=cancel]'
 }
 const rows=data.messages.map(m=>'<article><small>'+esc(m.sender||'—')+' · '+date(m.received_at)+'</small><p>'+
  esc(m.text||'Brak wersji tekstowej.').replaceAll('\n','<br>')+'</p>'+
  m.attachments.map(f=>'<p>Załącznik · '+esc(f.name)+' · '+esc(f.size)+' B</p>').join('')+'</article>')
 const controls=(offset?btn('readThread:'+id+':'+Math.max(0,offset-200),'Nowsze wiadomości'):'')+
  (offset+rows.length<data.message_count?btn('readThread:'+id+':'+(offset+200),'Starsze wiadomości'):'')
 trigger.insertAdjacentHTML('afterend','<section id="mailPreview" data-id="'+id+'" data-offset="'+offset+'">'+
  btn('closeThread','Wróć do historii')+(canWrite()?btn('contactCall','Zaplanuj telefon bez udostępniania wątku'):'')+controls+list('Wiadomości',rows)+'</section>')
 return '[data-do=closeThread]'
}
// Revalidate the open preview even when the operator never changes tabs.
let checkingPreview=false
async function checkPreview(){
 const preview=root.querySelector('#mailPreview')
 if(suspended||!preview||checkingPreview||busy||verifying||document.hidden||!user||!selected)return
 const contact=selected,version=sessionVersion
 const current=()=>version===sessionVersion&&contact===selected&&preview.isConnected
 checkingPreview=true
 try{
  const [fresh,tasks]=await Promise.all([
   api('contacts/'+contact+'/history/'),
   taskRows.some(t=>t?.thread_id)?api('tasks/?completed=all&contact='+contact+'&offset='+taskOffset):null
  ])
  if(!current())return
  const visible=new Set(tasks?.results.map(t=>t.id))
  let restoreFocus=false
  root.querySelectorAll('.taskList .taskRow').forEach((row,index)=>{
   if(!taskRows[index]?.thread_id||visible.has(taskRows[index].id))return
   restoreFocus ||= row.contains(document.activeElement)
   taskRows[index]=null
   row.textContent='Zadanie poza bieżącym zakresem.'
  })
  const title=root.querySelector('.taskList h3')
  if(title&&tasks)title.textContent='Zadania kontaktu · '+tasks.count
  dirty=!!root.querySelector('form[data-dirty]')
  if(!fresh.conversations.some(t=>t.id===preview.dataset.id)){
   restoreFocus ||= preview.contains(document.activeElement)
   contactEvents(fresh)
   status('Podgląd zamknięty. Wątek nie jest już dostępny w historii kontaktu.')
  }
  if(restoreFocus)root.querySelector('[data-do=cancel]')?.focus({preventScroll:true})
 }catch(e){
  if(current()){
   if(e instanceof TypeError||e.code===429||e.code>=500)suspendPreview()
   else endLocalSession()
  }
 }finally{checkingPreview=false}
}
setInterval(checkPreview,15000)
function changedSession(fresh,active){
 return !fresh||fresh.mfa_required||fresh.username!==active.username||fresh.workspace!==active.workspace||fresh.role!==active.role
}
const mailboxIds=boxes=>boxes.map(box=>box.id).sort().join(',')
async function deskAccessChanged(){
 if(!stopDesk||deskBoxes==null)return false
 const fresh=await api('mailboxes/')
 return stopDesk&&deskBoxes!==mailboxIds(fresh)
}
let pollingSession=false
async function checkOpenSession(){
 if(pollingSession||!user||busy||verifying||document.hidden||suspended)return
 const active=user,version=sessionVersion
 const current=()=>version===sessionVersion&&user===active&&!verifying&&!suspended
 pollingSession=true
 try{
  const fresh=await api('session/')
  if(current()&&(changedSession(fresh,active)||await deskAccessChanged())&&current())endLocalSession()
 }catch(e){
  if(current()){
   if(e instanceof TypeError||e.code===429||e.code>=500)suspendPreview()
   else endLocalSession()
  }
 }finally{pollingSession=false}
}
setInterval(checkOpenSession,15000)
async function refreshAgenda(focused){
 const form=root.querySelector('#agenda')
 if(!form||!shown.some(task=>task.thread_id))return
 const draft=new FormData(form)
 const taskIndex=focused?.dataset.do?.match(/^taskContact:(\d+)$/)?.[1]
 const taskId=shown[taskIndex]?.id
 const token=++epoch
 await agenda(token)
 if(epoch!==token)return
 const current=root.querySelector('#agenda')
 for(const name of ['day','owner','completed']){
  const control=current.elements.namedItem(name)
  const value=draft.get(name)
  if(control.type==='date'||[...control.options].some(o=>o.value===value))control.value=value
 }
 if(taskId){
  const next=shown.findIndex(task=>task.id===taskId&&task.contact_id)
  if(next>=0)return '[data-do="taskContact:'+next+'"]'
  status('Zadanie nie jest już dostępne na tej stronie.')
  return '#agenda [name=day]'
 }
 if(['day','owner','completed'].includes(focused?.name))return '#agenda [name='+focused.name+']'
}
async function refreshCompanyTasks(){
 const panel=root.querySelector('#companyTasks')
 if(!panel||!selected)return
 const target=selected
 const item=await api('companies/'+target+'/')
 if(!panel.isConnected||target!==selected||section!=='companies')return
 if(item.id!==target)throw Error('wrong company')
 const row=shown.find(r=>r.id===target)
 if(row)row.tasks=item.tasks
 panel.innerHTML=companyTasks(item.tasks)
}
async function refreshMail(){
 if(section==='companies')return refreshCompanyTasks()
 const panel=root.querySelector('#contactEvents')
 if(!panel||!selected||section!=='contacts')return
 const current=panel.querySelector('#mailPreview')
 const restoreFocus=current?.contains(document.activeElement)
 const [data,tasks]=await Promise.all([
  api('contacts/'+selected+'/history/'),
  taskRows.some(t=>t?.thread_id)?api('tasks/?completed=all&contact='+selected+'&offset='+taskOffset):null
 ])
 if(!panel.isConnected)return
 if(tasks){
  const visible=new Set(tasks.results.map(t=>t.id))
  const rows=root.querySelectorAll('.taskList .taskRow')
  rows.forEach((row,i)=>{
   const task=taskRows[i]
   if(!task?.thread_id||visible.has(task.id))return
   taskRows[i]=null
   row.textContent='Zadanie poza bieżącym zakresem.'
  })
  root.querySelector('.taskList h3').textContent='Zadania kontaktu · '+tasks.count
  dirty=!!root.querySelector('form[data-dirty]')
 }
 contactEvents(data)
 if(current){
  const target=await readThread(current.dataset.id,Number(current.dataset.offset))
  if(restoreFocus)return target||'[data-do=cancel]'
 }
}
async function openRecord(id,offset=0){
 const token=++epoch
 const item=await api(url()+id+'/')
 const index=shown.findIndex(row=>row.id===id)
 if(token===epoch&&index>=0)shown[index]=item
 if(token===epoch&&index<0)shown.push(item)
 if(token!==epoch)return
 let history=null
 if(section==='contacts'){
  const [fields,events,tasks,operators]=await Promise.all([api('contacts/fields/').catch(error=>{if(error.code>=500)return [];throw error}),api('contacts/'+id+'/history/'),api('tasks/?completed=all&contact='+id+'&offset='+offset),api('sales/assignees/')])
  if(token!==epoch)return
  taskOffset=offset
  history={...events,tasks,operators,fields}
 }
 if(token===epoch)detail(item,history)
}
async function perform(action,form){
 const [key,index]=action.split(':')
 const values=form?Object.fromEntries(new FormData(form)):{}
 if(key==='init')return session()
 if(key==='readThread')return readThread(index,Number(action.split(':')[2]||0))
 if(key==='contactCall'){
  const form=root.querySelector('#planTask')
  if(!form||!root.querySelector('#mailPreview'))return
  form.closest('details').open=true
  status('Zadanie będzie dotyczyć kontaktu. Nie kopiuj prywatnej treści do tytułu.')
  return '#planTask [name=title]'
 }
 if(key==='closeThread'){
  const preview=root.querySelector('#mailPreview')
  if(!preview)return
  preview.remove()
  return '[data-do="readThread:'+preview.dataset.id+'"]'
 }
 if(key==='readRecipient'||key==='retryRecipient')return recipientPanel(key==='retryRecipient')
 if(['recover','invite','backLogin'].includes(key)){
  resetLink=null
  if(location.hash==='#invite')history.replaceState(null,'',location.pathname)
  guest(root,key)
  return
 }
 if(key==='workspaceE'){
  await api('workspace/','PATCH',values)
  location.hash='today'
  return
 }
 if(key==='requestLink'){
  const result=await api('auth/recovery/','POST',values)
  form.reset()
  return tell(result.status==='operator'?'Poczta techniczna nie jest skonfigurowana. Skontaktuj się z administratorem.':'Jeśli adres jest przypisany do aktywnego konta, otrzymasz link ważny przez 30 minut.')
 }
 if(key==='savePassword'||key==='join'){
  form.elements.password.value=form.elements.repeat.value=''
  if(values.password!==values.repeat)return tell('Hasła różnią się. Wpisz je ponownie.')
  if(key==='join'){
   const {token,username,password}=values
   form.elements.token.value=''
   const data=await api('auth/invitations/accept/','POST',{token,username,password})
   csrf=data.csrfToken
   history.replaceState(null,'',location.pathname+'#today')
   return session()
  }
  if(!resetLink)return tell('Poproś o nowy link.')
  await api('auth/recovery/confirm/','POST',{...values,uid:resetLink[1],token:resetLink[2]})
  resetLink=null
  return auth(false,'Hasło zmienione. Zaloguj się ponownie.')
 }
 if(key==='login'){
  csrf=null
  const result=await api('auth/login/','POST',values)
  csrf=result.csrfToken
  form.reset()
  return session()
 }
 if(key==='mfa'){
  form.elements.token.value=''
  await api('auth/mfa/verify/','POST',{token:values.recovery?values.token.trim():values.token.replace(/\s/g,''),recovery:!!values.recovery})
  return session()
 }
 if(key==='changePassword'){
  if(values.replacement!==values.repeat)return tell('Nowe hasła różnią się.')
  if(values.current===values.replacement)return tell('Nowe hasło musi się różnić od obecnego.')
  form.reset()
  try{await api('auth/password/','POST',values)}
  catch(e){
   if(e.code===400)return tell('Sprawdź obecne hasło i siłę nowego hasła.')
   if(e.code===429)return tell('Za dużo prób. Odczekaj pięć minut.')
   throw e
  }
  history.replaceState(null,'',location.pathname)
  tabs?.postMessage('logout')
  return auth(false,'Hasło zmienione. Zaloguj się ponownie.')
 }
 if(key==='logout'){history.replaceState(null,'',location.pathname);await api('auth/logout/','POST');tabs?.postMessage('logout');auth();return}
 if(['note','block','edit','planTask','changeTask','taskState','taskPrev','taskNext'].includes(key)&&[...root.querySelectorAll('aside form[data-dirty]')].some(f=>f!==form))return tell('Wycofaj zmiany w jednym formularzu, aby zapisać drugi.')
 if(key==='taskPrev'||key==='taskNext')return openRecord(selected,Math.max(0,taskOffset+(key==='taskNext'?100:-100)))
 if(key==='forgetTask'){
  if(!confirm('Usunąć identyfikator próby? Poprzednie zadanie mogło zostać zapisane.'))return
  pendingTask(null)
  delete root.querySelector('#planTask').dataset.requestKey
  root.querySelector('.pendingTask')?.remove()
  root.querySelector('[data-do=forgetTask]')?.remove()
  return status('Następny zapis utworzy osobne zadanie.')
 }
 if(key==='planTask'){
  const local=new Date(values.due_at)
  if(!Number.isFinite(local.getTime())||deviceMinute(local)!==values.due_at)return tell('Sprawdź godzinę w lokalnej strefie.')
  const payload={title:values.title,contact_id:selected,owner_id:Number(values.owner_id),due_at:local.toISOString()}
  form.dataset.requestKey=pendingTask()||form.dataset.requestKey||crypto.randomUUID()
  const remembered=pendingTask(form.dataset.requestKey)
  try{
   await api('tasks/','POST',{...payload,request_key:form.dataset.requestKey})
  }catch(e){
   if(e.message==='stale')throw e
   if(e.code===400){
    if(!root.querySelector('[data-do=forgetTask]'))form.insertAdjacentHTML('beforebegin',btn('forgetTask','Rozpocznij osobne zadanie'))
    return tell('Nie zapisano. Sprawdź pola i zgodność z poprzednią próbą. Przed osobnym zapisem sprawdź listę zadań.')
   }
   if(e.code<500)throw e
   return tell('Brak potwierdzenia. Ponów bez zmiany formularza, aby sprawdzić tę samą próbę.'+(remembered?'':' Nie odświeżaj karty.'))
  }
  pendingTask(null)
  await openRecord(selected)
  return status('Zapisano zadanie.')
 }
 if(key==='changeTask'){
  const task=taskRows[form.dataset.task]
  const update={revision:task.revision}
  if(!values.title.trim())return tell('Podaj tytuł zadania.')
  if(values.title.trim()!==task.title)update.title=values.title.trim()
  if(Number(values.owner_id)!==task.owner_id)update.owner_id=Number(values.owner_id)
  if(values.due_at!==deviceMinute(new Date(task.due_at))){
   const due=new Date(values.due_at)
   if(!Number.isFinite(due.getTime())||deviceMinute(due)!==values.due_at)return tell('Sprawdź godzinę w lokalnej strefie.')
   update.due_at=due.toISOString()
  }
  if(Object.keys(update).length===1)return tell('Nie zmieniono zadania.')
  await api('tasks/'+task.id+'/','PATCH',update)
  await openRecord(selected,taskOffset)
  return status('Zmieniono zadanie.')
 }
 if(key==='taskState'){
  const task=taskRows[index]
  await api('tasks/'+task.id+'/','PATCH',{completed:!task.completed_at,revision:task.revision})
  await openRecord(selected,taskOffset)
  return status(task.completed_at?'Ponownie otwarto zadanie.':'Zadanie wykonane.')
 }
 if(key==='permission'){
  if(!confirm('Zapisać rolę i zakończyć sesje tej osoby?'))return
  await api('team/'+selected+'/','PATCH',{role:values.role,can_export:false})
  return directory('Zmieniono rolę i zakończono sesje.')
 }
 if(key==='block'){
  const item=shown.find(r=>r.id===selected)
  if(!item||!confirm('Potwierdź zmianę blokady: '+item.email))return
  await api('contacts/'+selected+'/outbound-block/','POST',{blocked:!item.outbound_blocked,note:values.note})
  const id=selected
  await directory('Zmieniono blokadę.')
  if(shown.some(r=>r.id===id))await openRecord(id)
  return
 }
 if(key==='edit'){
  if(selected)values.revision=revision
  if(selected&&section==='contacts'){
   const record=shown.find(item=>item.id===selected)
   for(const key of ['position','phone','owner_label']){
    const name='extra-'+key
    if(!Object.hasOwn(values,name))continue
    const value=values[name]
    delete values[name]
    if(value===(record.custom?.[key]??''))continue
    values.custom??={...record.custom}
    if(value)values.custom[key]=value
    else delete values.custom[key]
   }
  }
  const saved=await api(url()+(selected?selected+'/':''),selected?'PATCH':'POST',values)
  dirty=false
  if(!selected)filter=filter.company?{company:filter.company,label:filter.label,q:saved.email}:{q:section==='contacts'?saved.email:saved.name}
  await directory('Zapisano dane.')
  await openRecord(saved.id)
  return
 }
 if(key==='note'){
  if(form.closest('aside').querySelector('#edit').dataset.dirty)return tell('Najpierw zapisz zmiany kontaktu.')
  await api('contacts/'+selected+'/history/','POST',values)
  await openRecord(selected);status('Dodano notatkę.');return
 }
 if(key==='cancelIdentity'){root.querySelector('#confirmIdentity')?.remove();return}
 if(key==='confirmIdentity'){
  form.reset()
  try{await api('auth/reauthenticate/','POST',values)}
  catch(e){
   if(e.code===403)return tell('Nie potwierdzono tożsamości. Sprawdź dane.')
   throw e
  }
  return directory(form.dataset.transfer?'Tożsamość potwierdzona. Ponownie wybierz czynność.':'Tożsamość potwierdzona. Wybierz ponownie sesje do wylogowania.')
 }
 if(key.startsWith('transfer')){
  if(dirty)return tell('Najpierw zapisz zmiany lub wróć do listy.')
  const path='team/transfer/'
  const panel=root.querySelector('#handover')
  if(!panel)return
  if(key==='transferStart'){
   const recipient=shown.find(row=>row.id===selected)
   if(!recipient||!confirm('Zaproponować przekazanie własności użytkownikowi '+recipient.username+'? Do przyjęcia zachowasz rolę właściciela. Po przyjęciu wygasną Twoje oczekujące zaproszenia do roli administratora.'))return
   await api(path,'POST',{member_id:recipient.id})
   return directory('Propozycja czeka na przyjęcie. Następca znajdzie ją w zakładce Sesje.')
  }
  if(key==='transferList'){
   const pending=await api(path)
   const owner=user.role==='owner'
   panel.innerHTML=pending.map(item=>{
    const member=section==='team'&&shown.find(row=>row.id===item.successor_id)
    return '<p>'+(owner?'Następca: '+esc(member?.username||'#'+item.successor_id):'Możesz przejąć własność organizacji. Obecny właściciel zostanie administratorem. Obie osoby będą musiały zalogować się ponownie.')+'</p>'+
      (owner?btn('transferCancel:'+item.id,'Anuluj propozycję'):btn('transferAccept:'+item.id,'Przyjmij własność')+btn('transferDecline:'+item.id,'Odrzuć propozycję'))
   }).join('')||'<p>Brak oczekujących propozycji.</p>'
   return '#handover button'
  }
  const decision={transferCancel:'cancel',transferDecline:'decline',transferAccept:'accept'}[key]
  if(!decision||!confirm({accept:'Przejąć własność i zakończyć sesje obu osób? Oczekujące zaproszenia poprzedniego właściciela do roli administratora wygasną.',decline:'Odrzucić propozycję?',cancel:'Anulować propozycję?'}[decision]))return
  await api(path+'resolve/','POST',{offer:index,action:decision})
  if(decision==='accept'){
   tabs?.postMessage('logout')
   return auth(false,'Własność przejęta. Zaloguj się ponownie.')
  }
  return directory(decision==='cancel'?'Anulowano propozycję.':'Odrzucono propozycję.')
 }
 if(key==='revokeOthers'){
  if(!confirm('Wylogować wszystkie pozostałe sesje? Ta sesja pozostanie aktywna.'))return
  await api('security/other-sessions/','DELETE')
  return directory('Wylogowano pozostałe sesje.')
 }
 if(key==='revoke'){
  if(!confirm('Odwołać tę sesję?'))return
  await api('security/sessions/'+shown[index].id+'/','DELETE')
  return directory('Sesja odwołana.')
 }
 if(dirty&&!confirm('Odrzucić niezapisane zmiany?'))return
 tell('')
 if(key==='taskContact'){
  const id=shown[index].contact_id
  parentList={section:'tasks',filter:{...filter},taskId:shown[index].id};section='contacts';filter={}
  await directory()
  return openRecord(id)
 }
 if(key==='access')return accessPage(shown[index])
 if(key==='new')return detail(filter.company?{company:filter.label}:{})
 if(key==='open')return openRecord(shown[index].id)
 if(key==='reload')return openRecord(selected)
 if(key==='backTasks'&&section==='contacts'&&parentList?.section==='tasks'){
  const origin=parentList
  section='tasks';filter=origin.filter;parentList=null
  await directory()
  if(section!=='tasks')return
  const row=shown.findIndex(task=>task.id===origin.taskId)
  if(row<0)status('Zadania nie ma już na tej stronie. Sprawdź filtry lub stan zadania.')
  return row<0?'#agenda [name=day]':'[data-do="taskContact:'+row+'"]'
 }
 if(key==='backCompany'&&parentList?.section==='companies'){
  const origin=parentList
  section='companies';filter=origin.filter;parentList=null
  await directory()
  await openRecord(origin.id)
  return '[data-do=members]'
 }
 if(key==='cancel'&&['contacts','companies'].includes(section)){
  const prior=selected
  await directory()
  if(!prior)return '[data-do=new]'
  const index=shown.findIndex(row=>row.id===prior)
  return index<0?'#search [name=q]':'[data-do="open:'+index+'"]'
 }
 if(key==='members'){
  parentList={section:'companies',filter:{...filter},id:selected}
  filter={company:selected,label:shown.find(r=>r.id===selected).name}
  section='contacts'
 }else if(key==='agenda')filter=values
 else if(key==='search'){
  if(section==='audit'&&values.start&&values.end&&values.start>values.end)return status('Data końcowa nie może być wcześniejsza od początkowej.')
  filter={...values,offset:0,company:filter.company,label:filter.label}
 }
 else if(key==='next'||key==='prev')filter.offset=(filter.offset||0)+(key==='next'?100:-100)
 else if(['contacts','companies','audit','sessions','team','tasks'].includes(key)){parentList=null;section=key;filter={}}
 else if(key==='clear')filter=filter.company?{company:filter.company,label:filter.label}:{}
 else if(key!=='cancel')return
 await directory()
}
async function run(action,form){
 if(suspended||busy||verifying)return
 busy=true
 root.inert=true
 if(!root.querySelector('[data-do=reload]'))tell('')
 status('')
 let focusTarget
 try{focusTarget=await perform(action,form)}
 catch(e){
  if(e.message==='stale')return
  if(action==='savePassword'&&e.code===422)return tell('Wybierz inne, silniejsze hasło.')
  if(action==='savePassword'&&e.code===400)return tell('Link wygasł lub został użyty. Poproś o nowy link.')
  if(action==='join'&&e.code===400)return tell('Sprawdź nazwę i hasło. Jeśli kod wygasł lub został użyty, poproś o nowe zaproszenie.')
  if(action==='workspaceE'&&e.code===400)return tell('Sprawdź nazwę organizacji i strefę czasową.')
  if(root.querySelector('.accessE')&&e.code!==401&&e.code!==403&&e.code!==429){
   const password=form?.elements.password
   if(password)password.value=''
   return tell('Nie udało się potwierdzić operacji. Sprawdź połączenie i spróbuj ponownie.')
  }
  if(e.message==='reauthenticate'){
   tell(action.startsWith('transfer')?'Potwierdź tożsamość. Własność nie została zmieniona.':'Potwierdź tożsamość. Żadna sesja nie została odwołana.')
   root.querySelector('#confirmIdentity')?.remove()
   root.querySelector('.feedback').insertAdjacentHTML('afterend','<form class="bar" id="confirmIdentity">'+
    input('password','Hasło do potwierdzenia','','type="password" required autocomplete="current-password"')+
    (user.mfa_enrolled?input('token','Kod weryfikacyjny','','type="password" required autocomplete="one-time-code"'):'')+
    submit('Potwierdź tożsamość')+btn('cancelIdentity','Anuluj')+'</form>')
   if(action.startsWith('transfer'))root.querySelector('#confirmIdentity').dataset.transfer='1'
   queueMicrotask(()=>root.querySelector('#confirmIdentity input')?.focus())
   return
  }
  if(e.code===401||e.code===403){
   if(action==='mfa'&&e.code===403)tell('Kod odrzucony. Sprawdź kod lub zaloguj się ponownie.')
   else auth(false,action==='login'?'Sprawdź dane logowania.':action==='init'?'':'Sesja wygasła lub brak dostępu. Zaloguj się ponownie.')
  }else if(e.code===409){
   tell('Ktoś zmienił ten rekord. Twój formularz nie został zapisany.')
   root.querySelector('[role=alert]').insertAdjacentHTML('beforeend',btn('reload','Pobierz aktualne dane'))
  }else if(e.code===422)tell('Kontakt z tym adresem już istnieje. Nie zmieniono jego danych.')
  else if(e.code===400)tell('Sprawdź wymagane pola, format danych i powtórzoną nazwę firmy.')
  else if(e.code===429)tell(action==='login'?'Za dużo prób logowania. Spróbuj ponownie za 5 minut.':'Za dużo prób. Spróbuj później.')
  else{
   reset()
   root.innerHTML='<section class="auth">'+logo+'<p role="alert">Nie udało się potwierdzić stanu danych. Sprawdź listę przed ponowieniem zapisu.</p>'+btn('init','Połącz ponownie')+'</section>'
  }
 }finally{busy=false;root.inert=verifying}
 if(['backTasks','backCompany','cancel','readThread','closeThread','contactCall','transferList'].includes(action.split(':')[0])&&typeof focusTarget==='string')root.querySelector(focusTarget)?.focus()
}
root.addEventListener('keydown',e=>{
 if(suspended||e.key!=='Escape'||e.defaultPrevented||e.isComposing||busy||verifying)return
 if(root.querySelector('#mailPreview')){e.preventDefault();run('closeThread');return}
 if(!root.querySelector('aside #edit')||e.target.matches('select')||e.target.closest('details[open]'))return
 e.preventDefault()
 run('cancel')
})
root.addEventListener('reset',e=>{
 const form=e.target
 if(form.id==='edit'&&form.closest('aside')?.querySelector('.person'))form.closest('aside').scrollTop=0
 if(!form.dataset.dirty)return
 delete form.dataset.dirty
 const reset=form.querySelector('[type=reset]')
 if(reset)reset.hidden=true
 dirty=!!root.querySelector('form[data-dirty]')
 if(!root.querySelector('[data-do=reload]'))tell('')
})
root.addEventListener('change',e=>{
 if(e.target.id==='theme-picker')void syncTheme(api,tell,e.target.value)
})
root.addEventListener('input',e=>{
 const form=e.target.form
 if(form?.hasAttribute('data-task')||['edit','note','block','permission','planTask'].includes(form?.id)){dirty=true;form.dataset.dirty='1';const reset=form.querySelector('[type=reset]');if(reset)reset.hidden=false}
})
root.addEventListener('submit',e=>{e.preventDefault();run(e.target.hasAttribute('data-task')?'changeTask':e.target.id,e.target)})
root.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)run(b.dataset.do)})
function endLocalSession(){
 history.replaceState(null,'',location.pathname)
 auth(false,'Sesja zakończona. Zaloguj się ponownie.')
}
if(tabs)tabs.onmessage=e=>{if(e.data==='logout')endLocalSession()}
async function verifySession(){
 if(!user||verifying||document.hidden)return
 if(busy){setTimeout(verifySession,120);return}
 const active=user,focused=suspended?.focused||document.activeElement
 let focusTarget
 verifying=true
 root.inert=true
 root.style.visibility='hidden'
 try{
  const fresh=await api('session/')
  if(active===user&&(changedSession(fresh,active)||await deskAccessChanged())&&active===user)endLocalSession()
  else if(active===user)focusTarget=section==='tasks'?await refreshAgenda(focused):await refreshMail()
  if(active===user&&suspended){
   resumePreview()
   if(!focused?.isConnected)focusTarget='[data-do=cancel]'
  }
 }catch(e){
  if(active===user){
   if((suspended||stopDesk||root.querySelector('#mailPreview'))&&(e instanceof TypeError||e.code===429||e.code>=500))suspendPreview()
   else endLocalSession()
  }
 }finally{
  verifying=false
  root.inert=busy
  root.style.visibility=document.hidden&&user?'hidden':''
  if(!document.hidden&&!suspended&&active===user){
   if(focusTarget)root.querySelector(focusTarget)?.focus({preventScroll:true})
   else if(focused?.isConnected)focused.focus({preventScroll:true})
  }
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&user)root.style.visibility='hidden'
 else if(!document.hidden){if(user)verifySession();else root.style.visibility=''}
})
addEventListener('focus',verifySession)
addEventListener('pagehide',reset)
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
run('init')

addEventListener('hashchange',()=>{if(!stopDesk&&user&&(inDesk()||location.hash==='#setup'||root.querySelector('#workspaceE')))location.reload()})

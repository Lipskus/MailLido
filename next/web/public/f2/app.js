import {openWorkspace} from './session-store.js'
import {agendaGerman} from './agenda-de.js'
import {connectCalls,connectCsv,connectPreferences,connectReadKeys,connectPeriod,connectOwnership,policyPilot} from './window-policy.js'
import {beginProfiles,localTeam} from './local-team.js'
import {pairedDrafts} from './paired-drafts.js'
import {workspace} from './workspace.js'
function emptyOrg(){
 return workspace({w:s.workspace,id,url,issueDemoInvite,firstSteps,contactReady,link,title,btn,tag,grid,heading,stack,row,input,area,table,esc,notice,val,field,refresh(next){
 persist()
 if(next===id)render()
 else location.hash=url(next)
 }})
}
import {routes,names} from './routes.js'
const $=q=>document.querySelector(q), root=$('main'), dialog=$('dialog')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const url=n=>'#/'+routes[n-1]
const link=(n,label=names[n-1],cls='')=>'<a class="'+cls+'" href="'+url(n)+'">'+label+'</a>'
const btn=(a,t,c='',label='')=>'<button type="button" class="'+c+'" data-action="'+a+'"'+
 (label?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+t+'</button>'
const input=(k,t,v='',type='text',attrs='')=>'<label>'+t+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+attrs+'></label>'
const area=(k,t,v)=>'<label>'+t+'<textarea name="'+k+'">'+esc(v)+'</textarea></label>'
const select=(k,t,items,val,label)=>'<label>'+t+'<select name="'+k+'" aria-label="'+esc(label||t||k)+'">'+items.map(x=>'<option '+(x===val?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
const check=(k,t,on=false,label='')=>'<label><input name="'+k+'" type="checkbox" '+(label?'aria-label="'+esc(label)+'" ':'')+(on?'checked':'')+'> '+t+'</label>'
const box=(...x)=>'<div class="box">'+stack(...x)+'</div>'
const mint=x=>'<div class="box mint stack">'+x+'</div>'
const tag=t=>'<span class="tag">'+t+'</span>'
const heading=t=>'<h2>'+t+'</h2>'
const row=(...x)=>'<div class="row">'+x.join('')+'</div>'
const between=(...x)=>{
 const separate=x.length===2&&x.every(value=>value!=null&&value!==''&&!String(value).startsWith('<'))
 return '<div class="between">'+(separate?x.map(value=>'<span>'+value+'</span>'):x).join('')+'</div>'
}
const stack=(...x)=>'<div class="stack">'+x.map(v=>typeof v==='string'&&!v.startsWith('<')?'<div>'+v+'</div>':v).join('')+'</div>'
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+(Array.isArray(heads)?heads:heads.split('|')).map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const grid=(a,b,c='')=>'<div class="grid '+c+'"><section class="stack">'+a+'</section><aside class="stack">'+b+'</aside></div>'
const ava=(name,c='')=>'<span class="avatar '+c+'">'+esc(name.split(' ').map(x=>x[0]).slice(0,2).join(''))+'</span>'
const paths={
 pulse:'M2 12h5l3-9 4 18 3-9h5',
 pageBack:'M15 5l-7 7 7 7',
 pageNext:'M9 5l7 7-7 7',
 sortBoth:'M7 20V4m-5 5 5-5 5 5M17 4v16m-5-5 5 5 5-5',
 plus:'M3 12h18M12 3v18',
 folder:'M2 5h8l2 3h10v12H2zM2 10h20',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 hiddenEye:'M3 3l18 18M10 5q7-1 12 7l-3 4M6 7l-4 5q6 9 14 6M10 10a3 3 0 0 0 4 4',
 wallet:'M20 7V4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16V8H5a2 2 0 0 1-2-2m18 6h-6v4h6',
 star:'M12 2l3.08 6.25L22 9.25l-5 4.86 1.18 6.89L12 17.75 5.82 21 7 14.11 2 9.25l6.92-1z',
 label:'M3 3h9l10 10-9 9L3 12zM7 7h1v1H7z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v1',
 caution:'M12 3 2 21h20L12 3zM12 9v5M12 17v1',
 secure:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 upload:'M4 16v4h16v-4M12 16V3m-6 6 6-6 6 6',
 bullets:'M4 5h1M4 12h1M4 19h1M9 5h12M9 12h12M9 19h12',
 numbers:'M3 4l2-1v6M3 9h4M3 15a2 2 0 1 1 4 0l-4 5h4M11 6h10M11 17h10',
 quotation:'M3 12V6h7v7l-4 6H3l3-7zM14 12V6h7v7l-4 6h-3l3-7z',
 smile:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M8 9h.5M15.5 9h.5M8 14q4 6 8 0',
 copies:'M9 8h12v13H9zM5 16H3V3h12v2',
 excluded:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12h8',
 invalid:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9l6 6m0-6-6 6',
 check:'M4 12l5 5L20 6',
 settings:'M9 3l1-2h4l1 3 2 1 3-1 2 4-2 2v4l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-4L2 8l2-4 3 1z M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 database:'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 11l3 3 5-6',
 contacts:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2q0-5 7-5t7 5v2M16 4q6 4 0 8M18 15q4 1 4 6',
 phone:'M6 3H3c-1 10 8 19 18 18v-5l-5-2-2 2c-3-1-5-3-6-6l2-2-2-5z',world:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',file:'M5 2h10l5 5v15H5z M14 2v6h6M9 12h7M9 16h6',building:'M3 22V7h5V2h8v8h5v12z M8 10v1m4-1v1m4 3v1m-4-1v1m-4-1v1m4 3v4',search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 20q2 3 4 0',mail:'M2 5h20v14H2z M2 6l10 7L22 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l4 2',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2q0-5 8-5t8 5v2',archive:'M2 4h20v4H2z M4 8v12h16V8 M10 12h4',bin:'M3 6h18 M5 6l1 15h12l1-15 M9 6V3h6v3 M10 10v7 M14 10v7',send:'M2 10l20-8-8 20-3-9z M11 13L22 2',date:'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18',chat:'M3 4h18v13H9l-5 4v-4H3z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const iconBtn=(a,k,t)=>'<button class="flat" data-action="'+a+'" aria-label="'+t+'" title="'+t+'">'+icon(k)+'</button>'
const adam='Adam Kowalski',ewa='Ewa Lis',marta='Marta Nowak',offer='Wdrożenie Marina Keeper',phone='+48 000 000 123'
const quote='Czy możemy porozmawiać w piątek po 12:00? Chciałabym omówić przesłaną ofertę.'
const people=`Marta Nowak|Port|Re: Wdrożenie Marina Keeper|10:38
Klaus Weber|Hafenlogistik GmbH|Oferta dla portu w Kolonii|10:21
Anna Kowalska|Port Morze Sp. z o.o.|Dostęp dla zespołu portu|09:57
Piotr Nowak|Bałtyk Porty S.A.|Re: Integracja z systemem portowym|09:40
Hans Müller|Nordhafen AG|Harmonogram wdrożenia|09:15
Jan Lis|Port Gdańsk Logistics|Szkolenie dla obsługi|08:56
Lena Meyer|Elbe Ports GmbH|Rozszerzenie licencji|08:37
Baltic Marina|Baltic Marina|Potwierdzenie zamówienia|08:12
Marie Fischer|Ostsee Terminal GmbH|Umowa serwisowa|08:00
Wojciech Szymański|InterPort Sp. z o.o.|Zaproszenie|07:50
Julia Grabowska|Porty Polskie S.A.|Wycena|07:42
Florian Schmidt|Seehafen Bremen GmbH|Dokumentacja|07:32
Dominika Kaczmarek|Maritime Services Sp. z o.o.|Spotkanie|07:21
Michael Braun|Port Solutions GmbH|Raport|07:12
Magdalena Król|Port & Logistyka Sp. z o.o.|Test połączenia|07:00`.split('\n').map(x=>x.split('|'))
const initial={role:adam,task:null,notes:[],draft:'Dzień dobry Pani Marto,\n\nEwa zadzwoni w piątek o 12:30.',sent:'',folder:'Do odpowiedzi',campaign:true,mail:'marta@port.example',phone,language:'Polski',stage:'Oferta',filter:'',page:1,person:0,bulk:[],kind:'Cold mailing',log:{},fields:{},contacts:[],companies:[]}
// Same-origin demo: publish the selected views, never the full mail store.
const params=new URLSearchParams(location.search)
const remoteRoom=params.get('profiles')
const room=remoteRoom||params.get('room')
const delegate=params.get('view')==='ewa'
const shared=room&&/^[a-z0-9-]{8,48}$/i.test(room)
const sessionKey='maillido-f2'+(shared?':'+room+':'+(delegate?'ewa':'adam'):'')
const session=openWorkspace(sessionKey,initial)
const s=session.state
const team=session.blocked?null:remoteRoom?localTeam(remoteRoom,delegate,()=>notice('Nie potwierdzono operacji w profilu demonstracyjnym.')):shared?new BroadcastChannel('ml-tasks-'+room):null
// Older F2 sessions stored either a weekday or a recipient appointment in slot.
if(s.slot && typeof s.slot==='object' && Number.isFinite(s.slot.ms))s.recipientSlot??=s.slot
if(Number.isInteger(s.slot))s.queueWeekday??=s.slot
delete s.slot
if(delegate)s.role=ewa
const persist=session.save
function publishTasks(){
 if(!team||delegate||s.lockPeer)return
 team.postMessage({kind:'tasks',items:mailIds.flatMap(i=>{
  const task=conversation(i).task
  return task?.owner===ewa?[{i,task}]:[]
 })})
}
// The owning demo tab serializes decisions. An offline peer never commits locally.
let peerState=null
let pendingRequest=null
function sharedReport(){
 const data=reportData(s.reportAccess==='limited'||s.narrow)
 return {rate:data.rate,started:data.started,total:data.total,
  rows:data.replied.map(r=>[r.name,r.company,r.replies])}
}
function campaignRoom(address,manual=0){
 const {limit,reserve,hour}=accountLimits(address)
 return inactiveAccount(address)?0:Math.min(7*Number(hour||10),Math.max(0,Number(limit)-Math.max(Number(reserve),manual)))
}
function manualUsage(address){
 return address===email?s.manual||0:s.manualAccepted?.[address]||0
}
function dailyLimitReached(address){
 return manualUsage(address)>=Number(accountLimits(address).limit)
}
function accountManualReply(address){
 s.manualAccepted??={}
 s.manualAccepted[address]=(s.manualAccepted[address]||0)+1
 if(address===email){
  s.manual=(s.manual||0)+1
  if(s.fields[24])delete s.fields[24].manual
  s.queuePage=0
 }
}
function sharedCapacity(dayIndex=s.nextDay?1:0){
 const daily=Number(s.fields[45]?.limit??50),reserve=Number(s.fields[45]?.reserve??10)
 const manual=dayIndex===(s.nextDay?1:0)?s.manual||0:0,available=campaignRoom(email,manual)
 const first=Math.min(25,available)
 const allocation=s.priority?[available-first,first]:[first,available-first]
 return {daily,reserve,manual,available,allocation,day:20+dayIndex}
}
const historySamples=['Proszę o przesłanie warunków współpracy.','Dziękujemy za dokumentację.','Potwierdzam spotkanie w środę.','Proszę o nową wycenę.']
function inboxWork(address){
 return mailIds.filter(i=>threadMailbox(i)===address&&conversation(i).folder==='Do odpowiedzi').length
}
function sharedArchive(mail){
 return mail?.archive?'<details class="box sharedArchive"><summary>Otwórz starszą wiadomość · Marta</summary>'+
  '<p>Import archiwalny · bez tworzenia zadania</p><p>'+esc(mail.archive)+'</p></details>':''
}
function shareState(){
 if(!team||delegate)return
 if(s.shareMail&&!s.lockPeer)for(const record of s.external||[])record.key??=crypto.randomUUID()
 persist()
 const access=!!s.shareMail&&!s.lockPeer
 const scheduling=!!s.shareSchedule&&!s.lockPeer
 team.postMessage({kind:'snapshot',locked:!!s.lockPeer,access,canReply:access&&!!s.allowReply,
  report:!s.lockPeer&&['limited','all'].includes(s.reportAccess)?sharedReport():null,
  capacity:scheduling?sharedCapacity():null,
  health:scheduling?{broken:!!s.broken,last:s.lastCheck?.[email]||'10:42',current:inboxWork(email),archiveCount:s.mailHistory?.[email]||0}:null,
  change:access&&s.employerChanged?s.employmentLog?.[0]:null,
  mail:access?{version:s.sequence||0,messages:s.messages||[],unknown:s.unknown,mail:s.mail,archive:s.mailHistory?.[email]?historySamples[0]:null}:null,
  field:s.lockPeer?null:s.sharedField||{name:'Liczba miejsc',revision:0},
  records:access?s.external||[]:[],exportStatus:s.lockPeer?'':s.exportJob?.state,blocked:!!s.withdrawn})
}
function peerCommand(action,payload={}){
 if(!team||!delegate||!peerState||peerState.locked||pendingRequest)return
 const token=crypto.randomUUID()
 pendingRequest={token,action,draftEdit:s.peerDraftEdit}
 team.postMessage({kind:'request',action,token,...payload})
 notice('Oczekiwanie na potwierdzenie')
 setTimeout(()=>{
  if(pendingRequest?.token!==token)return
  pendingRequest=null
  notice('Brak potwierdzenia. Sprawdź stan w karcie Adama.')
 },3500)
}
function handlePeer(data){
 if(!delegate&&data.kind==='ready'){shareState();return !!s.lockPeer}
 if(!delegate&&data.kind==='request'){
  let message='Brak dostępu'
  if(!s.lockPeer){
   switch(data.action){
    case 'send':
     if(!s.shareMail||(team?.remote&&!s.allowReply))break
     if(inactiveAccount(email)){message='Skrzynka jest nieaktywna.';break}
     if(directHold(s.mail)){message='Wysyłka zablokowana';break}
     if(s.unknown)message='Nieznany wynik #P-1042'
     else if(dailyLimitReached(email))message='Wykorzystano dzienny limit skrzynki.'
     else if(sameResolvedAttempt(data.body))message='Sprawdź decyzję dla #P-1042'
     else if(data.version!==(s.sequence||0))message='Rozmowa zmieniona. Przeczytaj odpowiedź.'
     else if(typeof data.body==='string'&&data.body.trim()&&!['Kosz','Archiwum'].includes(s.folder)){
      const draft=s.draft
      deliver(s,data.body,ewa)
      s.draft=draft
      s.changed=true
      message='Odpowiedź Ewy zapisana'
     }
     break
    case 'label':
     if(data.revision!==(s.sharedField?.revision||0))message='Konflikt edycji. Odczytaj aktualną wersję.'
     else if(typeof data.name==='string'&&data.name.trim()){
      s.sharedField={name:data.name,revision:data.revision+1}
      message='Zapisano nazwę pola'
     }
     break
    case 'match':{
     if(!s.shareMail||typeof data.key!=='string'||!data.key)break
     const entry=s.external?.find(record=>record.key===data.key)
     if(!entry){message='Wpis niedostępny. Odśwież historię.';break}
     entry.matched=true
     message='Dopasowano do poczty'
     break
    }
    case 'linkTask':
     if(s.task?.owner!==ewa||s.task.key!==data.key||s.task.rule!=='pending'||s.rulePaused||s.archived||s.task.result)break
     s.task.rule='linked'
     logRule('ok','Powiązano istniejący telefon')
     message='Powiązano istniejący telefon'
     publishTasks()
     if(id===35||id===36||id===32)render()
     break
    case 'withdraw':
     revokeDelegation(ewa)
     message='Delegacja cofnięta';break
   }
  }
  shareState()
  team.postMessage({kind:'receipt',token:data.token,message})
  if(data.action==='send'&&id===1||data.action==='match'&&id===2||data.action==='withdraw'&&([10,25,49,58].includes(id)||id===1&&dialog.open&&dialog.querySelector('[name=folderQuery]')||id===14&&dialog.open&&dialog.querySelector('.letterTemplates,.letterExample'))){
   dialog.close();render()
  }
  if(data.action==='withdraw'&&s.withdrawn&&[1,66].includes(id)){
   const pending=dialog.querySelector('[data-action^="quickSave:"],[data-action="send"]')
   if(dialog.open&&pending){
    pending.disabled=true
    const warning=document.createElement('p')
    warning.setAttribute('role','alert')
    warning.textContent='Delegacja cofnięta. Nie zapisano działania ani nie wysłano wiadomości.'
    pending.before(warning)
   }
  }
  if(data.action==='label'&&id===13&&$('#mergeConflict')&&!mergedPair(mergePerson()))$('#mergeConflict').textContent='Pole zmieniono w drugiej karcie. Odśwież porównanie.'
  if(data.action==='label'&&id===11)notice('Zmieniono pole w drugiej karcie')
  return true
 }
 if(delegate&&data.kind==='snapshot'){
  const old=peerState
  peerState=data
  if(data.locked||!data.access)dialog.close()
  if(team?.remote&&(data.locked||!data.canReply&&pendingRequest?.action==='send'))pendingRequest=null
  if(data.locked||!old||old.locked||[1,2,11,24,37,43,49,54].includes(id)){
   const preserve=id===11&&old?.field&&!data.locked&&field('sharedName')?.value!==old.field.name
   if(!preserve)render()
  }
  return true
 }
 if(delegate&&data.kind==='receipt'&&pendingRequest?.token===data.token){
  const request=pendingRequest
  pendingRequest=null
  if(data.message==='Odpowiedź Ewy zapisana'&&request.action==='send'){
   if(request.draftEdit===s.peerDraftEdit){
    s.peerDraft='';delete s.draftVersion;persist();render()
   }else{
    notice('Zapisano wcześniejszą odpowiedź. Nowszy szkic zachowany. Sprawdź stan rozmowy.')
    return true
   }
  }
  if(data.message==='Zapisano nazwę pola')render()
  notice(data.message)
  return true
 }
 return false
}
function peerPage(){
 if(team?.remote&&!peerState)return heading('Sprawdzanie dostępu…')
 if(peerState?.locked)return authView('Sesja odwołana','Oczekuj na przywrócenie dostępu.')
 if(id===37&&peerState?.report){
  const report=peerState.report
  return title('Raport kampanii · Porty',spacer,link(32,'Moje zadania'))+
   grid(stack(heading('Odpowiedzi ludzi'),table('Odbiorca|Firma|Liczba wiadomości',report.rows.map(r=>r.map(esc)))),
   stack(heading('Udostępniony zakres'),esc(report.rate),'Rozpoczęto: '+report.started+' / '+report.total),'module')
 }
 if(id===24&&peerState?.capacity)return title('Nadawcy i czas',spacer,link(32,'Moje zadania'))+grid(capacity(peerState.capacity),stack(heading('Mariny DE'),tag('Podgląd wspólnego limitu'),link(43,'Stan skrzynki')),'module')
 if([43,54].includes(id)&&peerState?.health){
  const h=peerState.health
  return title(id===43?'Skrzynki':'Stan systemu',spacer,link(32,'Moje zadania'))+
   grid(stack(heading('Odbiór odpowiedzi'),table('Skrzynka|Stan|Ostatni sukces',[[email,h.broken?'Błąd odbioru':'Połączona',esc(h.last)]])),
    stack(heading('Dostępne skrzynki: 1'),between('Do odpowiedzi',String(h.current??0)),between('Historia · bez zadań',String(h.archiveCount??0)+' / 1200'),peerState.access?link(1,'Rozmowa z Martą'):'',id===43?link(54,'Wróć do stanu systemu'):link(43,'Sprawdź skrzynkę'),link(24,'Obciążenie konta')),'module')
 }
 if([1,2].includes(id)&&peerState?.access){
  const params=new URLSearchParams(location.hash.split('?').slice(1).join('?'))
  const allowed=id===1?['list','box','person']:['person']
  const seen=new Set()
  for(const [name,value] of params){
   if(!allowed.includes(name)||value!=='0'||seen.has(name))return stack(heading('Brak dostępu do wskazanego rekordu'),link(32,'Moje zadania'))
   seen.add(name)
  }
 }
 if(id===1&&team?.remote&&peerState?.access&&!peerState.canReply){
  const m=peerState.mail
  return title('Poczta · '+marta,spacer,link(32,'Moje zadania'))+stack(heading(offer),esc(m.mail),quote,...m.messages.map(v=>box(esc(v))),sharedArchive(m),tag('Tylko odczyt'))
 }
 if(id===1&&peerState?.access){
  const m=peerState.mail
  return title('Poczta · '+marta,spacer,link(32,'Moje zadania'))+grid(
   stack(heading(offer),esc(m.mail),quote,...m.messages.map(v=>box(esc(v))),sharedArchive(m),m.unknown?tag('Nieznany wynik #P-1042'):''),
   stack(heading('Odpowiedź · '+ewa),area('peerDraft','Prywatny szkic',s.peerDraft||''),btn('peerSend','Wyślij','primary'),btn('refreshPeer','Sprawdź stan')))
 }
 if(id===2&&peerState?.access)return stack(heading('Zarejestrowane listy'),peerState.change?box(heading('Udział wstrzymany · zmiana firmy'),esc(peerState.change),'Sprawdź dokumenty przed wysyłką'):'',...peerState.records.map((r,i)=>box(esc(r.body),r.matched?'Dopasowano do poczty':btn('peerMatch:'+i,'Potwierdź dopasowanie'))))
 if(id===11&&peerState?.field)return stack(heading('Pola własne'),sharedField(peerState.field))
 if(id===49&&peerState)return stack(heading('Delegacja Adama'),peerState.blocked?'Delegacja cofnięta · pauza z powodu utraty praw':btn('peerWithdraw','Odbierz delegację'),peerState.exportStatus?'Eksport: '+peerState.exportStatus:'')
 return ''
}
const customTypes=['Tekst','Liczba','Data','Tak / Nie','Lista wyboru']
function definitions(record=s.sharedField||{name:'Liczba miejsc'}){
  const defs=[['Typ obiektu','facility_type','Lista wyboru',148],['Lokalizacja','location','Tekst',146],[esc(record.name),'berths','Liczba',132],['Region','region','Tekst',112],['Długość maks.','max_length','Liczba',109],['Woda','water','Tak / Nie',106],['Wi-Fi','wifi','Tak / Nie',103],['System rezerwacji','booking','Lista wyboru',99],['Data przeglądu','review','Data',92],['Kapitan portu','manager','Tekst',87],['Akwen','basin','Tekst',86],['Sezon','season','Tekst',74]]
 for(const d of s.customDefs||[])defs.push([esc(d.label),d.key,d.type,s.fields[5]?.['custom_'+d.key]?1:0])
 return defs
}
function definitionOrder(){
 const table=root.querySelector('.definitionDesk section table')
 if(!table||!Number.isInteger(s.defOrder))return
 const col=s.defOrder
 const body=table.tBodies[0]
 const compare=new Intl.Collator('pl',{numeric:true,sensitivity:'base'})
 const value=r=>r.cells[col].textContent.trim()
 const ordinal=r=>Number(r.querySelector('[data-action^="pickDefinition:"]').dataset.action.split(':')[1])
 const rows=Array.from(body.rows)
 rows.sort((a,b)=>(s.defReverse?-1:1)*compare.compare(value(a),value(b))||ordinal(a)-ordinal(b))
 body.append(...rows)
 for(const th of table.tHead.rows[0].cells){
  if(th.cellIndex===col)th.setAttribute('aria-sort',s.defReverse?'descending':'ascending')
  else th.removeAttribute('aria-sort')
 }
}
function customEditor(d){
 const name='custom_'+d.key
 if(d.options)return select(name,esc(d.label),['',...d.options.map(esc)])
 return input(name,esc(d.label),'',d.type==='Data'?'date':d.type==='Liczba'?'number':'text')
}
function newDefinition(){
 show(stack(heading('Dodaj pole własne'),input('defLabel','Etykieta','','text','maxlength="60"'),
  input('defKey','Klucz','','text','maxlength="40" placeholder="np. port_macierzysty"'),
  'Klucz po zapisaniu pozostaje stały.',select('defType','Typ pola',customTypes),
  '<div class="defChoices" hidden>'+area('defChoices','Opcje · po jednej w wierszu')+'</div>',
  '<div class="defError" role="alert"></div>',btn('createDefinition','Zapisz pole','primary')))
}
document.addEventListener('change',e=>{
 if(id===11&&dialog.open&&e.target.name==='defType')dialog.querySelector('.defChoices').hidden=e.target.value!=='Lista wyboru'
})
function previewBounds(){
 const result=$('#fieldPreview')
 if(!result)return
 const value=val('sampleBerths'),low=val('min'),high=val('max')
 result.textContent=!low||!high||![+low,+high].every(Number.isSafeInteger)||+low>+high?'Sprawdź zakres.':
  !value?field('required').checked?'Wartość wymagana':'Pole opcjonalne':
  !Number.isSafeInteger(+value)||+value<+low||+value>+high?'Wartość poza zakresem':'Wartość poprawna'
}
function rememberBerths(){
 if(delegate||limited()||!field('sharedName')||!field('min'))return
 s.berthDraft={
  revision:Number(root.querySelector('[data-revision]').dataset.revision),
  name:field('sharedName').value,min:field('min').value,max:field('max').value,
  required:field('required').checked,sampleBerths:field('sampleBerths').value
 }
 persist()
}
function berthEditor(record,uses){
 const edit=s.berthDraft||{...s.fields[11],...record}
 const outdated=edit.revision!==record.revision
 const version='<small data-revision="'+edit.revision+'">Wersja '+edit.revision+'</small>'
 const controls=row(btn('renameField','Zapisz etykietę','small'),btn('refreshField','Odczytaj aktualną wersję','small'))
 return '<div class="stack berthEditor">'+
  between(heading(esc(record.name)),version)+
  (outdated?'<p role="alert">Konflikt edycji. Szkic dotyczy poprzedniej wersji. Odczyt aktualnej wersji zastąpi szkic.</p>':'')+
  row(input('sharedName','Etykieta',edit.name,'text','maxlength="60" required'),input('key','Klucz','berths','text','readonly'))+
  row('<label>Typ pola<input readonly value="Liczba całkowita"></label>','<label>Dotyczy<input readonly value="Firma"></label>')+
  controls+heading('Walidacja')+
  row(input('min','Wartość minimalna',edit.min??'0','number'),input('max','Wartość maksymalna',edit.max??'10000','number'))+
  check('required','Wymagane w formularzach dodawania i edycji',edit.required)+
  row(input('sampleBerths','Przykład wartości',edit.sampleBerths??'120','number'),'<span id="fieldPreview" aria-live="polite"></span>')+
  '<div class="fieldNotice">'+icon('caution')+' <b>Uwaga przed zmianą</b><p>Klucz berths pozostaje stały. Sprawdź wartości w '+uses+' użyciach przed zmianą zakresu. Zapis nie przeliczy istniejących danych.</p></div>'+
  row(spacer,btn('cancelDefinition','Anuluj'),save(icon('file')+' Zapisz zmiany'))+'</div>'
}
function sharedField(record){
 return box(heading('Etykieta współdzielona · berths'),input('sharedName','Etykieta',record.name),'<span data-revision="'+record.revision+'">Wersja '+record.revision+'</span>',row(btn('renameField','Zapisz etykietę'),btn('refreshField','Odczytaj aktualną wersję')))
}

const pendingOutcomes=new Set()
function connectTeam(){
 if(!team)return
 team.onmessage=({data})=>{
  if(handlePeer(data))return
  if(!delegate&&data.kind==='ready')return publishTasks()
  if(delegate&&data.kind==='tasks'){
   const incoming=new Map(data.items.map(x=>[x.i,x.task]))
   const same=mailIds.every(i=>JSON.stringify(conversation(i).task||null)===JSON.stringify(incoming.get(i)||null))
   if(same)return
   const oldKey=conversation(s.activeJob||0).task?.key
   for(const i of mailIds){
    const c=conversation(i),task=incoming.get(i)
    if(c.task&&(c.task.key!==task?.key||task?.result))pendingOutcomes.delete(c.task.key)
    c.task=task||null
   }
   persist()
   if(id===32){
    const old=field('outcome')?.value
    const key=oldKey
    render()
    if(old&&field('outcome')&&key===conversation(s.activeJob||0).task?.key&&!conversation(s.activeJob||0).task?.result)field('outcome').value=old
   }
  }
  if(!delegate&&!s.lockPeer&&data.kind==='result'&&mailIds.includes(data.i)){
   const c=conversation(data.i)
   if(!c.task||c.task.owner!==ewa||c.task.key!==data.key||c.task.result)return publishTasks()
   c.task.result=data.value
   c.folder='Do odpowiedzi'
   persist()
   publishTasks()
   if([4,67].includes(id)){
    const refresh=()=>{
     if(![4,67].includes(id)||dialog.open)return
     const note=field('agendaNote')
     const cursor=note&&document.activeElement===note?[note.selectionStart,note.selectionEnd]:null
     const selected=root.querySelector('tr.chosen [data-action^="agendaItem:"]')?.dataset.action
     render()
     const restored=field('agendaNote')
     if(cursor&&restored&&selected&&root.querySelector('tr.chosen [data-action^="agendaItem:"]')?.dataset.action===selected){
      restored.focus({preventScroll:true})
      restored.setSelectionRange(...cursor)
     }
    }
    if(dialog.open)dialog.addEventListener('close',refresh,{once:true})
    else refresh()
   }else if(id===32||id===2||id===33&&!dialog.open)render()
   notice('Ewa zakończyła telefon · '+customer(data.i))
  }
 }
 if(delegate)team.postMessage({kind:'ready'})
 else {shareState();publishTasks()}
}
let id,toast,listMode=false,taskMode=location.hash===url(66)
const limited=()=>s.role===ewa
const ids=[4,5,6,1,18,29,32,37]
const active=n=>n===2?5:n===3?18:n<5? n:n<14?[6,7].includes(n)?6:5:n<18||n===27?1:n<29?18:n<32?29:n<35?32:n>=37&&n<=39?37:n===66?1:n===67?4:0
function focusContent(){
 const targets=root.querySelectorAll('h1,h2,input,select,textarea,button:not(:disabled),a[href]')
 const visible=[...targets].filter(el=>!el.closest('header,.skipNavigation')&&el.getClientRects().length)
 const target=visible.find(el=>el.matches('h1'))||visible[0]
 if(!target)return
 if(target.matches('h1,h2'))target.tabIndex=-1
 target.focus()
 target.scrollIntoView({block:'nearest',inline:'nearest'})
}
function switchPreviewRole(){
 editingBackup=false
 const keys=['berthDraft','mailMarks','directoryColumns','directoryViews','directoryFilters','directoryOrder','directoryGroup','contactSelection','pinnedPages','checkedBatch','queueHistory','backupDraft','lastPlan','seenNotices','unreadOnly','removedNotices','noticeKind','noticeAge','searchScope','searchText','searchOrder','recentSearch','dark','revokedDevices','shortcuts','taskLanguage','factor','recovery','usedBackup','recipe','bundlePreview','loginLanguage']
 s.personal??={}
 s.personal[s.role]={fields:s.fields[59],log:s.log[59],values:Object.fromEntries(keys.map(k=>[k,s[k]]))}
 s.role=limited()?adam:ewa
 const own=s.personal[s.role]
 for(const k of keys)delete s[k]
 delete s.fields[59];delete s.log[59]
 if(own){
  Object.assign(s,own.values)
  if(own.fields)s.fields[59]=own.fields
  if(own.log)s.log[59]=own.log
 }
}
function agendaDE(){
 return (id===4||id===67)&&s.agendaDE&&!delegate&&!limited()&&!s.workspace
}
function agendaText(label){
 return agendaDE()&&Object.hasOwn(agendaGerman,label)?agendaGerman[label]:label
}
function agendaSelect(key,label,items,value,accessible){
 if(!agendaDE())return select(key,label,items,value,accessible)
 return '<label>'+agendaText(label)+'<select name="'+key+'" aria-label="'+agendaText(accessible||label)+'">'+items.map(item=>
  '<option value="'+item+'" '+(item===value?'selected':'')+'>'+agendaText(item)+'</option>').join('')+'</select></label>'
}
function accountMenu(){
 const more=agendaDE()?'Mehr':'Więcej'
 return btn('menu',ava(s.role,'user')+'<span class="moreLabel">'+more+'</span>','flat').replace('<button','<button aria-haspopup="dialog" aria-label="'+more+' · '+esc(s.role)+'"')
}
function screenFinder(){
 const links=names.map((name,i)=>link(i+1,(i+1)+' · '+name).replace('<a ', '<a data-route="'+(i+1)+'" '+(i+1===id?'aria-current="page" ':''))).join('')
 return '<section class="viewFinder">'+
  '<label>'+icon('search')+' Znajdź widok<input type="search" autocomplete="off" id="viewQuery" placeholder="Nazwa lub numer" aria-controls="viewResults"></label>'+
  '<small id="viewCount" aria-live="polite">Widoki: '+names.length+'</small>'+
  '<div class="navList" id="viewResults">'+links+'</div></section>'
}
function filterScreens(query){
 const key=text=>text.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')
 const words=key(query).trim().split(/\s+/)
 const items=dialog.querySelectorAll('#viewResults a')
 let count=0
 for(const item of items){
  const n=Number(item.dataset.route)
  item.hidden=!words.every(word=>/^\d+$/.test(word)?Number(word)===n:key(names[n-1]+' '+routes[n-1]).includes(word))
  if(!item.hidden)count++
 }
 dialog.querySelector('#viewCount').textContent=count?'Widoki: '+count:'Brak widoków. Zmień nazwę lub numer.'
}
function pageShortcuts(){
 const pinned=Array.isArray(s.pinnedPages)?s.pinnedPages:[]
 const pages=items=>items.map(([number,label])=>btn('goPage:'+number,esc(label||names[number-1]))).join('')
 const selected=pinned.includes(id)
 const primary=ids.map(n=>[n===32&&s.lastPlan===33?33:n,agendaText(n===32?'Plan':n===37?'Raporty':n===5?'Kontakty':names[n-1])])
 return '<section class="pageShortcuts"><h2>'+agendaText('Wszystkie widoki')+'</h2>'+
  '<div class="compactNav">'+pages(primary)+'</div>'+
  '<div class="toolNav">'+pages([[28,'Szablony'],[35,'Automatyzacje'],[9,'Importy'],[48,'Ustawienia'],[59,'Moje konto']])+'</div>'+
  '<details><summary>Poczta i administracja</summary><div class="toolNav">'+pages([[16,'Kosz i archiwum'],[17,'Do powiązania'],[43,'Skrzynki'],[46,'Nadawca i podpis'],[47,'Domeny'],[40,'Integracje'],[41,'Dostęp API'],[51,'Sieć i usługi publiczne'],[55,'Kopie zapasowe']])+'</div></details>'+
  btn('pinPage',selected?'Odepnij ten widok':'Przypnij ten widok','flat').replace('<button','<button aria-pressed="'+selected+'"')+
  (pinned.length?'<h2>Przypięte</h2><div class="pinnedNav">'+pages(pinned.map(n=>[n]))+'</div>':'')+'</section>'
}
const systemPalette=window.matchMedia('(prefers-color-scheme: dark)')
let accountAppearance
function applyAccountAppearance(data){
 accountAppearance=data?{theme:data.theme,density:data.density}:undefined
 root.classList.toggle('roomy',data?data.density==='comfortable':s.fields[59]?.density==='Wygodna')
 refreshPalette()
}
function darkPalette(){
 if(accountAppearance)return accountAppearance.theme==='system'?systemPalette.matches:accountAppearance.theme==='dark'
 return id===67||(s.fields[59]?.systemTheme?systemPalette.matches:!!s.dark)
}
function productMark(){
 return '<img alt="MailLido" src="'+(darkPalette()?'logo-dark.svg':'logo.svg')+'">'
}
function refreshPalette(){
 root.classList.toggle('dark',darkPalette())
 const logo=root.querySelector('header img[alt="MailLido"],.auth img[alt="MailLido"]')
 if(logo)logo.src=darkPalette()?'logo-dark.svg':'logo.svg'
}
systemPalette.addEventListener('change',refreshPalette)
function profileHome(){
 if(limited())return 32
 return ({Poczta:1,Kontakty:5,Firmy:6,Kalendarz:33,Zadania:32})[s.fields[59]?.landing]||4
}
function notificationButton(){
 const button=iconBtn('notify','bell',agendaText('Powiadomienia'))
 if(delegate||limited()||s.workspace)return button
 const count=workNotifications(true)
 const text=agendaDE()?'Ungelesen':'Nieprzeczytane'
 return button.replace('<button','<button data-unread="'+count+'" aria-description="'+text+': '+count+'"')
}
function headerLink(destination,label,current){
 if(!current)return link(destination,label)
 return '<a class="active" aria-current="'+(destination===id?'page':'location')+'" href="'+url(destination)+'">'+label+'</a>'
}
function header(){
 if(limited()&&!delegate)return '<button class="skipNavigation" type="button">Przejdź do treści</button><header class="restrictedNav">'+
  link(32,productMark())+headerLink(32,'Moje zadania',id===32)+headerLink(59,'Konto',id===59)+accountMenu()+'</header>'
 return '<button class="skipNavigation" type="button">Przejdź do treści</button><header>'+link(4,productMark())+ids.map(i=>{
  const label=agendaText(i===32?'Plan':i===37?'Raporty':i===5?'Kontakty':names[i-1])
  const destination=i===32&&s.lastPlan===33?33:i
  return headerLink(destination,label,active(id)===i)
 }).join('')+iconBtn('search','search',agendaText('Szukaj'))+btn('new',icon('plus')+(agendaDE()?'Neu':'Nowe'),'primary')+notificationButton()+accountMenu()+'</header>'
}
const title=(t,...actions)=>'<div class="bar"><h1>'+t+'</h1>'+actions.join('')+'</div>'
const spacer='<span class="grow"></span>'
const tabs=items=>'<div class="tabs">'+items.map(x=>link(x[0],x[1]||names[x[0]-1],id===x[0]?'active':'')).join('')+'</div>'
const event=(t,body,time='',on=false,symbol='')=>'<div class="event'+(symbol?' typedEvent':'')+'">'+(symbol?'<span class="eventIcon">'+icon(symbol)+'</span>':'')+'<div class="'+(on?'activeBg':'')+'"><time>'+time+'</time><strong>'+t+'</strong><p>'+body+'</p></div></div>'
function callTitle(i=0,de=false){
 const name=i?customer(i):directoryName()
 if(!i&&name===marta)return de?'Marta anrufen':'Telefon do Marty'
 return (de?'Anruf':'Telefon')+' · '+name
}
const taskLine=()=>s.task?'<strong>'+esc(callTitle())+'</strong><p>'+esc(s.task.when)+' · '+esc(s.task.owner)+'</p><p>'+esc(s.task.result||(s.folder==='Czekam na zespół'?'Czekam na zespół':'Do wykonania'))+'</p>':'Brak zaplanowanego telefonu'
const folderNames=['Do odpowiedzi','Nieprzypisane','Moje','Czekam na klienta','Czekam na zespół','Odłożone','Odebrane','Wysłane','Szkice','Zaplanowane','Archiwum','Kosz']
const sentLetters=()=>s.letters||[]
function reminders(){
 const rows=sentLetters().flatMap((letter,k)=>letter.remind&&!letter.done?[box(
  between(heading(esc(letter.subject)),tag('Przypomnienie')),
  esc(letter.to)+' · '+esc(letter.remind),
  letter.dueAt?stack('Przyjęcie · '+new Date(letter.acceptedAt).toISOString(),'Termin · '+new Date(letter.dueAt).toISOString(),letter.alertAt?tag('Alert · brak odpowiedzi'):btn('due:'+k,letter.manualDate?'Symuluj nadejście terminu':'Symuluj upływ 72 godzin')):'',
  row(btn('deferCall:'+k,'Odłóż kontrolę do wtorku'),btn('letter:'+k,'Otwórz wysłaną'),btn('dismiss:'+k,'Zamknij przypomnienie'))
 )]:[])
 const closed=sentLetters().filter(l=>l.closedByReply)
 return (rows.length?heading('Do sprawdzenia · '+rows.length)+rows.join(''):'')+
  (closed.length?'<details class="closedChecks"><summary>Kontrole zamknięte odpowiedzią · '+closed.length+'</summary>'+closed.map(l=>box(esc(l.subject),esc(l.to),esc(l.remind),'Odpowiedź · '+localClock(l.closedByReply,'Europe/Warsaw'))).join('')+'</details>':'')
}
const mailIds=people.slice(0,12).map((_,i)=>i)
function appendCaseNote(thread,text,prepend=false){
 // Preserve the text array used in contact and mail history. Never invent authors for legacy rows.
 const metadata=thread.noteMetadata??=Array(thread.notes.length).fill(null)
 const method=prepend?'unshift':'push'
 thread.notes[method](text)
 metadata[method]({author:s.role,at:new Date().toISOString()})
}
function agendaNoteRow(thread,n,label,de){
 const meta=thread.noteMetadata?.[n]
 const text=esc(thread.notes[n])
 if(!meta?.author||!Number.isFinite(Date.parse(meta.at)))return event(label,text)
 const date=new Intl.DateTimeFormat(de?'de-DE':'pl-PL',{dateStyle:'short',timeStyle:'short',timeZone:operatorZone()}).format(new Date(meta.at))
 return '<article class="caseNote">'+ava(meta.author)+'<div><strong>'+esc(meta.author)+'</strong><time datetime="'+esc(meta.at)+'">'+esc(date)+'</time><p>'+text+'</p></div></article>'
}
function conversation(i){
 if(!i)return s
 s.threads??={}
 return s.threads[i]??={folder:'Do odpowiedzi',draft:'',sent:'',notes:[]}
}
// The twelve demo conversations belong to two sample inboxes.
const threadMailbox=i=>i%2?'biuro@zespol.example':email
const inMailbox=address=>id!==1||!s.inboxAccount||s.inboxAccount===address
function mailbox(folder){
 return mailIds.filter(i=>{
  if(!inMailbox(threadMailbox(i)))return false
  const c=conversation(i)
  if(folder===c.folder)return true
  if(folder==='Wysłane')return !!c.sent
  if(['Archiwum','Kosz'].includes(c.folder))return false
  if(folder==='Szkice')return !!(c.draft||!i&&s.forward)
  if(folder==='Odebrane')return true
  if(folder==='Moje')return !i||!!c.task||c.agendaOwner===s.role
  return folder==='Nieprzypisane'&&i&&!c.task&&!c.agendaOwner
 })
}
const mailURL=i=>url(1)+'?list='+i+(id===1&&s.inboxAccount?'&box='+mailboxes().indexOf(s.inboxAccount):'')
const currentId=()=>[1,66].includes(id)?s.thread:id===32?s.activeJob||0:0
const customer=i=>people[i][0]
// Directory records and their messages share a domain. Campaign-only fixtures have no directory entry.
const directoryDomain=i=>i?'marina'+i+'.example':'port.example'
const contactMail=i=>i?'kontakt'+i+'@'+(i<people.length?directoryDomain(i):'port.example'):s.mail
function threadHistory(c){
 const past=(c.recovered||[]).filter(key=>pastLetters[key]&&conversation(pastLetters[key][0])===c).map(key=>'<details class="recoveredMail"><summary>Przywrócono · '+esc(pastLetters[key][2])+'</summary>'+pastLetter(key)+'</details>').join('')
 return past+(c.messages||[c.sent]).map((body,i)=>body&&box('<b>'+(c.replyAuthors?.[i]?esc(c.replyAuthors[i])+' · ':'')+'Wysłano w symulacji</b><p class="messageBody">'+esc(body)+'</p>')).join('')
}
function threadTools(i,c){
 const deleted=['Archiwum','Kosz','Odłożone'].includes(c.folder)
 return stack(
  c.priceRequested?stack(heading('Prośba o cennik'),esc(contactMail(i)),
   c.priceSent?tag('Wysłano cennik · '+esc(c.priceSent)):c.pendingMaterial?tag(esc(c.pendingMaterial)):btn('draftPrice','Dodaj cennik do szkicu'),
   c.quick?.[0]?link(30,'Szansa · '+esc(c.quick[0])):btn('quickPick:0','Dodaj szansę'),
   c.priceSent&&c.folder==='Czekam na klienta'?(c.checkPrice?tag('Kontrola · wtorek 10:00'):btn('checkPrice','Sprawdź we wtorek o 10:00')):''):'',
  c.remindAt?tag('Do '+new Date(c.remindAt).toLocaleString('pl-PL')):'',
  deleted?btn('returnMail','Przywróć do odpowiedzi'):'',
  ...c.notes.map(n=>event('Notatka',esc(n))),
  input('threadNote',mobileText('Notatka wewnętrzna','Interne Notiz')),btn('threadNote',mobileText('Dodaj notatkę','Notiz hinzufügen')),
  link(3,mobileText('Porty · pokaż odbiorcę ↗','Porty · Empfänger anzeigen ↗'),'recipientLink'))
}
function deliver(c,text,actor=adam,address=email){
 accountManualReply(address)
 if(c===s)s.sequence=(s.sequence||0)+1
 const folder=s.view||c.folder
 const ids=mailbox(folder)
 const from=currentId()
 const next=ids[(ids.indexOf(from)+1)%ids.length]
 s.afterSend=next!==undefined&&next!==from?{folder,from,next}:null
 c.messages??=c.sent?[c.sent]:[]
 c.replyAuthors??={}
 c.replyAuthors[c.messages.length]=actor
 c.messages.push(text)
 c.sent=text;c.draft=''
 if(c.folder==='Do odpowiedzi')c.folder='Czekam na klienta'
 s.view=c.folder
 notice('Symulacja · odpowiedź zapisana w Wysłanych')
}
function jobList(){
 return mailIds.filter(i=>conversation(i).task&&(!limited()||conversation(i).task.owner===ewa))
}
function scopedCalls(scope){
 const ids=jobList()
 if(limited()||!scope)return ids
 return ids.filter(i=>(conversation(i).task.owner===s.role)===(scope==='mine'))
}
function selectedJob(ids=jobList()){
 if(!ids.includes(s.activeJob))s.activeJob=ids[0]||0
 return s.activeJob
}
function localAssignments(scope){
 return visibleCompanySteps().filter(({a})=>a.localIndex!=null&&(!scope||(a.owner===s.role)===(scope==='mine')))
}
function visibleCompanySteps(){
 return (s.activities||[]).map((a,k)=>({a,k})).filter(({a})=>!limited()||a.owner===ewa)
}
function companySteps(scope=''){
 const list=id===32?[...localAssignments(scope),...(scope?[]:visibleCompanySteps().filter(({a})=>a.localIndex==null))]:visibleCompanySteps().filter(({a})=>a.localIndex==null)
 return list.map(({a,k})=>box(
  between(heading((a.localIndex==null?'Port':esc(s.contacts[a.localIndex][0]))+' · '+esc(a.step)),tag(a.done?'Wykonano':'Do wykonania')),
  shortDate(a.date)+' · '+esc(a.time)+' · '+esc(a.owner),
  btn('step:'+k,a.done?'Otwórz ponownie':'Oznacz jako wykonane')
 )).join('')
}
function workQueue(){
 const scope=limited()?'':s.callScope||''
 const ids=scopedCalls(scope)
 const i=selectedJob(ids),c=conversation(i),t=ids.includes(i)?c.task:null
 const scopes='<div class="callScopes">'+[['mine','Moje'],['assigned','Zlecone przeze mnie'],['','Zespół']].map(([key,label])=>
  btn('callScope:'+(key||'team'),label+' ('+(scopedCalls(key).length+localAssignments(key).length)+')',key===scope?'current':'flat').replace('<button','<button aria-pressed="'+(key===scope)+'"')).join('')+link(4,'Dzisiaj')+'</div>'
 return title('<small class="planPath">Plan / Zadania</small>Zadania',spacer,btn('role','Widok: '+s.role),limited()?'':link(33,'Kalendarz'),limited()||delegate||s.withdrawn?'':btn('newCall','＋ Nowe zadanie','primary'))+(limited()?tabs([[32,'Moje']]):scopes)+grid(
  (scope||limited()?'':reminders())+companySteps(scope)+(ids.length||limited()||scope?heading('Telefony · '+ids.length):'')+ids.map(k=>{
   const job=conversation(k).task
   return box(between(btn('job:'+k,customer(k)+' · '+esc(job.when),k===i?'current':''),tag(job.result?'Zakończone':'Do wykonania')),esc(job.owner),esc(job.note),esc(job.number),
    job.rule==='linked'?tag('Powiązano z zainteresowaniem'):job.rule==='pending'&&!job.result?stack(tag('Zainteresowanie · propozycja powiązania'),delegate?btn('linkTask:'+k,'Powiąż telefon'):''):'',
    job.result?mint(esc(job.result)):'',limited()?'Bez dostępu do korespondencji':'<a href="'+mailURL(k)+'">Otwórz wątek ↗</a>')
  }).join('')+(t||localAssignments(scope).length||!limited()&&!scope?'':'Brak przydzielonych zadań')+(limited()||scope?'':agendaTable()),
  limited()?(t?.result?box(heading(customer(i)),tag('Wynik przekazany Adamowi')):t?box(heading(customer(i)),area('outcome','Wynik',''),btn('result','Przekaż Adamowi','primary')):localAssignments(scope).length?'Zadania kontaktów':'Brak zadania'):scope&&!t?stack(heading('Brak telefonów w tym widoku'),btn('callScope:team','Pokaż zespół')):taskForm(i))
}
function phoneDeadline(when,de){
 const matched=when.match(/^(?:(?:Piątek|Freitag), )?(\d{2})\.(\d{2})\.(\d{4}) (\d{2}:\d{2})$/)
 const iso=when.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})$/)
 const date=matched?[matched[3],matched[2],matched[1]].join('-'):iso?.[1]
 const time=matched?.[4]||iso?.[2]
 if(!date||!time||agendaDeadline(date)==='Do ustalenia'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))return input('when','Termin',when)
 return '<div class="phoneDeadline">'+input('callDate',de?'Datum':'Data',date,'date')+input('callTime','<span>'+(de?'Uhrzeit':'Godzina')+'</span>',time,'time')+'</div>'
}
function callDeadline(){
 if(id!==66||!field('callDate'))return val('when')
 const date=val('callDate'),time=val('callTime')
 if(!date||!time)return ''
 const day=new Date(date+'T12:00Z').getUTCDay()
 return (day===5?(s.taskLanguage==='Deutsch'?'Freitag, ':'Piątek, '):'')+date.split('-').reverse().join('.')+' '+time
}
function taskForm(i=0){
 const c=conversation(i),de=s.taskLanguage==='Deutsch'
 const call=esc(callTitle(i,de))
 if(c.task?.result){
  const task=c.task
  return stack(between(heading(call),tag(de?'Erledigt':'Zakończone')),
   row(icon('user'),esc(task.owner)),row(icon('date'),esc(task.when)),row(icon('phone'),esc(task.number)),
   esc(task.note||''),id===32?'':mint(esc(task.result)),
   id===32?'<a href="'+mailURL(i)+'">'+(de?'Zur Unterhaltung':'Wróć do wątku')+'</a>':'',
   id===66?btn('closeTask',de?'Zurück':'Wróć'):'')
 }
 const deadline=c.task?.when||(de?'Freitag, 24.01.2025 12:30':'Piątek, 24.01.2025 12:30')
 const label=c.task||id===66||id===32?call:de?'Neue Aufgabe':'Nowe zadanie'
 const close=de?'Aufgabe schließen':'Zamknij zadanie'
 const save=c.task?(de?'Änderungen speichern':'Zapisz zmiany'):(de?'Aufgabe speichern':'Zapisz zadanie')
 return stack(
  between('<h3>'+icon(id===66||id===32?'phone':'date')+' '+label+'</h3>',btn('closeTask','<span aria-label="'+close+'">×</span>','mobile')),
  id===66?'<div class="callIdentity">'+icon('user')+esc(i?people[i][0]:directoryName())+'<span>'+esc(i?people[i][1]:s.affiliation||'Port')+'</span></div>':'',
  id===32?'<div class="jobLinks">'+heading('Powiązania')+row(icon('user'),recordLink(2,i,i?customer(i):directoryName()))+row(icon('building'),!i&&s.employerChanged?esc(s.affiliation):recordLink(7,i,i?people[i][1]:s.affiliation||'Port'))+row(icon('mail'),'<a href="'+mailURL(i)+'">'+esc(people[i][2])+'</a>')+'</div>':'',
  id===32?select('jobPriority','Priorytet',agendaLevels,agendaPriority(i)):'',
  input('number',id===32?'Numer telefonu':id===66?(de?'Telefonnummer':'Numer telefonu'):call,c.task?.number||(i?'':s.phone),'tel'),
  select('owner',de?'Zugewiesen an':'Przypisane do',[ewa,adam],c.task?.owner),
  id===66?phoneDeadline(deadline,de):input('when','Termin',deadline),
  area('note',de?'Notiz':'Notatka',c.task?.note??(de?'Angebot besprechen.':'Omówić ofertę.')),
  '<p class="warn small" id="access"'+(c.task&&c.task.owner!==ewa?' hidden':'')+'>⚠ '+(!i&&s.shareMail&&!s.lockPeer?(de?'Ewa hat bereits Zugriff auf die Unterhaltung':'Ewa ma już dostęp do wątku'):(de?'Ewa hat keinen Zugriff auf die Unterhaltung':'Ewa nie ma dostępu do wątku'))+'</p>',
  id===66?'<div class="phoneSave">'+btn('discardPhone',de?'Abbrechen':'Anuluj')+btn('saveTask',save,'primary')+'</div>':btn('saveTask',save,'primary full'),c.task&&!c.task.result?btn('cancelTask',de?'Aufgabe abbrechen':'Anuluj zadanie'):'')
}

const quickKinds=['Zainteresowanie','Telefon','Materiały','Odmowa','Sprzeciw','Polecenie']
function quickDocuments(i){
 const files=libraryFiles()
 return [0,6,5,7,4,3,1].filter(index=>files[index][2]==='Zespół'&&materialRecipientsAllowed(index,contactMail(i)))
  .map(index=>({file:files[index][0],label:files[index][0]+' · '+files[index][1]+' · '+files[index][3]}))
}
function quickDialog(i,n,c){
 const done=c.quick?.[n]
 if(s.withdrawn&&!done)return show(heading('Delegacja cofnięta · działanie niedostępne'))
 const consequences=['Nowa szansa z terminem. Bez wysyłki.','Jedno zadanie telefoniczne.','Wybierz wersję dokumentu. Dopisanie do szkicu, bez wysyłki.','Zakończ udział w Porty. Inne szanse bez zmian.','Źródło: odpowiedź w wątku. Blokada dotyczy tej osoby. Zaplanowane pozycje w Porty: '+Number(cohort().records[i]?.status==='Zaplanowano')+'.','Nowy kontakt bez udziału w kampanii.']
 const fields=[
 ()=>input('dealName','Nazwa szansy')+input('quickWhen','Termin','','date'),
 ()=>input('quickPhone','Numer','','tel')+input('quickWhen','Termin','','datetime-local')+select('quickOwner','Wykonawca',[adam,ewa]),
 ()=>select('quickDocument','Dokument i wersja',quickDocuments(i).map(item=>item.label))+area('quickBody','Dopisz do szkicu','Przesyłam materiały zgodnie z ustaleniami.'),
 ()=>input('quickReason','Powód odmowy'),
 ()=>select('quickScope','Zakres blokady',['Marketing','Cała poczta wychodząca'])+input('quickReason','Treść sprzeciwu'),
 ()=>input('quickName','Imię i nazwisko')+input('quickEmail','E-mail','','email')]
 return show(stack(heading(quickKinds[n]),esc((i?customer(i):directoryName())+' · '+contactMail(i)),consequences[n],c.task?'Istniejące zadanie: '+esc(c.task.when):'Brak zadania',done?tag('Zapisano · '+esc(done)):n===1&&c.task?'Otwórz istniejące zadanie.':stack(fields[n](),btn('quickSave:'+n,'Potwierdź','primary'))))
}
function commitQuick(i,n,c){
 if(s.withdrawn||limited()||s.changed&&!i||c.quick?.[n])return notice('Sprawdź dostęp i aktualność wątku.')
 const when=val('quickWhen'),reason=val('quickReason'),address=val('quickEmail').toLowerCase()
 let summary
 switch(n){
 case 0:
  if(!val('dealName')||!when)return notice('Podaj nazwę i termin.')
  summary=val('dealName')+' · '+when
  break
 case 1:
  if(c.task||!when||!val('quickPhone'))return notice('Sprawdź numer, termin i istniejące zadanie.')
  c.task={key:crypto.randomUUID(),number:val('quickPhone'),when,owner:val('quickOwner'),note:'Telefon po odpowiedzi'}
  summary=c.task.owner+' · '+when
  publishTasks();break
 case 2:{
  const doc=quickDocuments(i).find(item=>item.label===val('quickDocument'))
  if(!doc||s.blockedPeople?.includes(i)||!val('quickBody'))return notice('Sprawdź dostępność materiału i treść.')
  if(c.pendingMaterial&&c.pendingMaterial!==doc.file)return notice('W szkicu jest już inny dokument. Zachowano dotychczasową wersję.')
  c.draft=[c.draft,val('quickBody')].filter(Boolean).join('\n\n')
  c.pendingMaterial=doc.file
  c.pendingAddress=contactMail(i)
  summary=doc.label+' · szkic';break
 }
 case 3:case 4:
  if(!reason)return notice('Podaj uzasadnienie.')
  summary=reason
  if(n===4){
   const scope=val('quickScope')
   if(!['Marketing','Cała poczta wychodząca'].includes(scope))return notice('Wybierz zakres blokady.')
   const stopped=Number(cohort().records[i]?.status==='Zaplanowano')
   if(scope==='Cała poczta wychodząca'){
    s.absoluteHolds??={}
    s.absoluteHolds[i]=contactMail(i).trim().toLowerCase()
   }
   summary=scope+' · '+reason+' · Zatrzymano w planie Porty: '+stopped
   recordRestriction('Sprzeciw w rozmowie · '+summary,i)
   s.blockedPeople=[...new Set([...(s.blockedPeople||[]),i])]
   if(!i)s.stop=true
  }
  break
 case 5:
  if(!address||!field('quickEmail').validity.valid||!val('quickName'))return notice('Sprawdź nazwisko i adres.')
  if(s.fields[5]?.alternate?.toLowerCase()===address||annaAddresses.includes(address)||mailIds.some(k=>contactMail(k).toLowerCase()===address)||[...s.contacts,...(s.importRows||[])].some(r=>r[3]?.toLowerCase()===address))return notice('Kontakt już istnieje.')
  s.contacts.push([val('quickName'),people[i][1],'',address])
  summary=address;break
 default:return
 }
 c.quick??={};c.quick[n]=summary
 appendCaseNote(c,quickKinds[n]+' · '+summary,true)
 dialog.close();render();notice('Zapisano · bez wysyłki')
}
const phoneDE=()=>id===66&&s.taskLanguage==='Deutsch'
const mobileText=(pl,de)=>phoneDE()?de:pl
function phoneActions(){
 return row(btn('archive',mobileText('Archiwizuj','Archivieren')),btn('delay',mobileText('Odłóż','Zurückstellen')),btn('trash',mobileText('Do kosza','In den Papierkorb')),btn('next',mobileText('Następny wątek','Nächste Unterhaltung')),btn('quickMenu',mobileText('Działania','Aktionen')))
}
function threadMarkers(i){
 const mark=s.mailMarks?.[i]||{}
 const name=mobileText('Etykieta rozmowy','Unterhaltung beschriften')
 return '<span class="threadMarks">'+iconBtn('markLabel','label',name).replace('<button','<button aria-haspopup="dialog"')+
  iconBtn('markStar','star',mobileText('Ważna rozmowa','Wichtige Unterhaltung')).replace('<button','<button aria-pressed="'+!!mark.star+'"')+'</span>'
}
function threadBadge(i){
 const mark=s.mailMarks?.[i]
 return (mark?.star?'<span class="starred" aria-label="'+mobileText('Ważna rozmowa','Wichtige Unterhaltung')+'">★</span>':'')+(mark?.label?tag(esc(mark.label)):'')
}
function mobileConversation(i,c,person,thread){
 const name=i?person[0]:directoryName()
 const firm=i?recordLink(7,i,person[1]):currentEmployer()
 const profile=i?recordLink(2,i,name):link(2,esc(name))
 const de=s.taskLanguage==='Deutsch'
 const labels=de?['Unterhaltung','Details','Verknüpfungen']:['Wątek','Szczegóły','Powiązania']
 const count=1+Number(!c.removedLetter)+(c.messages||[c.sent]).filter(Boolean).length
 const tabs=labels.map((label,j)=>btn('phoneTab:'+j,label+(j?'':' ('+count+')'),'flat').replace('<button','<button aria-pressed="'+(j===0)+'" aria-controls="phonePanel'+j+'"')).join('')
 const lead=stack(between(heading(esc(person[2])),row(threadMarkers(i),btn('otherActions',de?'Mehr':'Więcej','flat'))),'<div class="threadMarkText">'+threadBadge(i)+'</div>',
  '<div class="phoneIdentity">'+ava(name)+stack(row('<b>'+profile+'</b>','/',firm),row(icon('mail'),esc(contactMail(i)),i?'':row(icon('phone'),esc(s.phone))))+'</div>',
  '<div class="phoneRelations">'+row(i?'':link(3,icon('archive')+' Porty'),i?'':link(31,stack(offer,primaryValue())),row(icon('user'),adam),c.task&&c.task.owner!==adam?row(icon('phone'),esc(c.task.owner)):'')+'</div>',
  '<div class="phoneTabs">'+tabs+'</div>')
 const detail=stack(heading(labels[1]),esc(person[2]),esc(contactMail(i)),tag(de?['Zu beantworten','Nicht zugewiesen','Meine','Warten auf Kunden','Warten auf Team','Zurückgestellt','Posteingang','Gesendet','Entwürfe','Geplant','Archiv','Papierkorb'][folderNames.indexOf(c.folder)]||c.folder:c.folder),
  c.task?box(heading(esc(callTitle(i,de))),row(ava(c.task.owner),esc(c.task.owner)),esc(c.task.when),esc(c.task.note||''),esc(c.task.result||'')):'')
 const related=stack(heading(labels[2]),profile,firm,i?'':relatedOffer(),c.task?link(32,de?'Aufgaben':'Zadania','jobLink'):'')
 return '<article class="thread phoneConversation stack" data-thread="'+i+'">'+lead+
  '<div id="phonePanel0" class="stack">'+thread+
  '</div><div id="phonePanel1" class="stack" hidden>'+detail+'</div><div id="phonePanel2" class="stack" hidden>'+related+'</div></article>'
}
const inboxSnippets=['Czy możemy porozmawiać w piątek po 12:00?', 'Dziękuję za ofertę, chciałbym poznać szczegóły.','Czy możemy dodać jeszcze dwie osoby?','W załączeniu przesyłam wymagania.','Czy w przyszłym tygodniu jest wolny termin?','Proszę o dostępne terminy szkolenia.','Chcielibyśmy zwiększyć liczbę stanowisk.','Dziękujemy za przesłaną ofertę.']
function replyTools(){
 return '<div class="replyTools" role="group" aria-label="Narzędzia tekstowe">'+
  iconBtn('replyText:bullets','bullets','Lista punktowana')+
  iconBtn('replyText:numbers','numbers','Lista numerowana')+
  iconBtn('replyText:quote','quotation','Cytat')+
  iconBtn('replyText:smile','smile','Wstaw uśmiech')+'</div>'
}
function editReply(kind){
 const input=field('draft')
 if(!input||input.disabled||input.readOnly)return
 const {value,selectionStart:start,selectionEnd:end}=input
 input.focus()
 if(kind==='smile')input.setRangeText('🙂',start,end,'end')
 else{
  const left=value.slice(0,start).lastIndexOf('\n')+1
  const stop=value.indexOf('\n',end>start?end-1:end)
  const right=stop<0?value.length:stop
  const lines=value.slice(left,right).split('\n')
  const prefix=n=>kind==='quote'?'> ':kind==='numbers'?(n+1)+'. ':'• '
  const remove=lines.every((line,n)=>line.startsWith(prefix(n)))
  const result=lines.map((line,n)=>remove?line.slice(prefix(n).length):prefix(n)+line).join('\n')
  input.setRangeText(result,left,right,'select')
  if(start===end){
   const caret=Math.max(left,start+(result.length-value.slice(left,right).length))
   input.setSelectionRange(caret,caret)
  }
 }
 input.dispatchEvent(new Event('input',{bubbles:true}))
}
function inbox(){
 const folders=folderNames
 const folder=s.view||s.folder
 const visible=mailbox(folder)
 const letters=sentLetters().map((letter,k)=>({letter,k})).filter(({letter})=>inMailbox(letter.sender))
 const info=inboxSnippets
 const i=visible.includes(s.thread)?s.thread:visible[0], person=people[i]
 s.thread=i??0
 const c=conversation(s.thread)
 const side=folders.map((t,j)=>(j===6?'<hr>':'')+btn('folder:'+j,icon(['chat','user','user','clock','user','clock','mail','send','mail','clock','archive','bin'][j])+' '+t+'<span>'+(mailbox(t).length+(j===7?letters.length:0)||'')+'</span>','flat '+(folder===t?'current':''))).join('')
 const size=s.mailSize||12,page=Math.max(0,Math.floor(visible.indexOf(i)/size))
 const list='<div class="pad">'+between(btn('mailSize',size+' / str.','flat small'),iconBtn('findInFolder','search','Szukaj w folderze'),btn('folders',folder+' ▾','flat small'))+'</div>'+(folder==='Wysłane'?letters.map(({letter,k})=>btn('letter:'+k,stack(esc(letter.to),'<b>'+esc(letter.subject)+'</b>',esc(letter.body.slice(0,55))),'item flat full')).join(''):'')+(size<visible.length?between(page?btn('mailPage:'+(page-1),'←'):'','Strona '+(page+1),(page+1)*size<visible.length?btn('mailPage:'+(page+1),'→'):''):'')+visible.slice(page*size,(page+1)*size).map(k=>'<a class="item '+(k===i?'selected':'')+'" href="'+mailURL(k)+'">'+ava(people[k][0])+'<div class="grow"><time>'+people[k][3]+'</time><strong>'+people[k][0]+'</strong><b class="small">'+people[k][2]+'</b><small>'+(info[k]||people[k][1])+'</small>'+tag('Porty')+'<span data-inbox-mark="'+k+'">'+threadBadge(k)+'</span></div></a>').join('')
 const tools=person?'<div class="tools">'+btn('list','←','flat')+(c.folder==='Archiwum'?iconBtn('returnMail','archive','Przywróć rozmowę'):iconBtn('archive','archive','Archiwizuj'))+iconBtn('delay','clock','Odłóż')+iconBtn('trash','bin','Do kosza')+btn('next','→','flat')+btn('quickMenu','Działania','flat small')+threadMarkers(i)+btn('task',s.taskLanguage==='Deutsch'?'Aufgabe':'Zadanie','mobile')+btn('otherActions','Więcej','mobile')+'</div><hr>'+between(heading(person[2]),'<small class="warning">'+folder+'</small>')+'<div class="threadMarkText">'+threadBadge(i)+'</div>':''
 const body=person?
 (c.removedLetter?'':'<details><summary>　'+ava(adam)+'　<strong>Adam Kowalski</strong>　'+(i?mobileText('Wczoraj','Gestern'):mobileText('21 sty, 10:15','21. Jan., 10:15'))+'</summary><p>'+person[2]+'</p>'+btn('deleteLetter',mobileText('Usuń tylko tę wiadomość','Nur diese Nachricht löschen'))+'</details><hr>')+
 row(ava(person[0]),'<div><strong>'+person[0]+'</strong><p>'+esc(contactMail(i))+'</p></div>',spacer,person[3])+
 '<div class="mailtext">Dzień dobry,<br><br>'+(i?info[i]||person[2]:quote)+'<br><br>Pozdrawiam,<br>'+person[0]+'</div>'+
 (i?'':mint('<span class="replyStop">'+icon('clock')+link(3,'Porty')+mobileText(' · Krok 3 zatrzymany po odpowiedzi',' · Schritt 3 nach Antwort gestoppt')+'</span>'))+threadHistory(c)+(c.task&&!c.task.result&&c.folder!=='Czekam na zespół'?btn('wait',mobileText('Czekam na zespół','Warten auf Team')):'')+
 '<div class="box reply stack">'+between(mobileText('↩　Odpowiedź','↩　Antwort'),btn('expand',mobileText('Pełny edytor','Editor öffnen'),'flat small'))+(c.pendingMaterial?tag(esc(c.pendingMaterial)):'')+area('draft',mobileText('Odpowiedź do: ','Antwort an: ')+esc(contactMail(i)),c.draft)+'<div class="tools draftBar">'+(id===1?replyTools():'')+(i?'':btn('newReply',mobileText('Nowa odpowiedź','Neue Antwort'),'flat small')+btn('unknown',mobileText('Brak wyniku','Ergebnis unbekannt'),'flat small'))+btn('send',icon('send')+mobileText(' Wyślij',' Senden'),'primary')+'</div></div>':''
 const thread=person?id===66?mobileConversation(i,c,person,body):'<article class="thread stack" data-thread="'+i+'">'+tools+body+'</article>':'<div class="blank">'+(folder==='Wysłane'&&letters.length?'Wybierz wysłaną wiadomość.':'Brak wiadomości w tym folderze.')+' '+btn('inbox','Pokaż odebrane')+'</div>'
 const context=person?row(ava(i?person[0]:directoryName()),'<div><b>'+esc(i?person[0]:directoryName())+'</b><p>'+(i?recordLink(7,i,person[1]):currentEmployer())+'</p></div>',
  i?recordLink(2,i,'Otwórz kartę ↗'):link(2,'Otwórz kartę ↗','small')):''
 const top=id===66?title(link(1,'← '+(s.taskLanguage==='Deutsch'?'Post':'Poczta')),spacer,btn('task',s.taskLanguage==='Deutsch'?'Aufgabe':'Zadanie','flat')):title('Poczta',select('inboxAccount','',['Wszystkie skrzynki',...mailboxes().map(esc)],esc(s.inboxAccount),'Wybierz skrzynkę'),'<span class="green desk">✓　10:42</span>',spacer,link(14,'✎　Napisz','primary'))
 return top+'<div class="grid inbox '+(listMode?'listMode':taskMode?'taskMode':'')+'"><nav class="side">'+side+'</nav><section class="list flush">'+list+'</section>'+thread+'<aside class="task stack">'+context+(person?'<hr><div class="desk stack">'+(i?esc(contactMail(i)):between('Szansa',link(31,offer)) +between('Opiekun','<b>'+esc(personOwner(0))+'</b>') )+'</div><hr>'+box(taskForm(i))+(c.task?link(32,s.taskLanguage==='Deutsch'?'Zur Aufgabe ↗':'Przejdź do zadania ↗','jobLink'):'')+'<div class="threadExtras">'+threadTools(i,c)+(i?'':extraPanel(1))+'</div>':'')+'</aside></div>'
}
function directoryName(){
 return [s.fields[5]?.firstName,s.fields[5]?.lastName].filter(Boolean).join(' ')||marta
}
function relatedOffer(){
 return link(31,offer+(s.affiliation&&s.affiliation!=='Port'?' · Port (poprzednia firma)':''))
}
function currentEmployer(port='Port'){
 // Free text does not identify a company record.
 return s.affiliation&&s.affiliation!=='Port'?esc(s.affiliation):link(7,port)
}
function card(){
 const files=libraryFiles(),offerFile=files[0]
 const documents='<div class="cardFiles">'+portMaterials.map(index=>{
  const [name,version,access,size,date]=files[index]
  const title=access==='Zespół'?btn('openMaterial:'+index,icon('file')+' '+name,'flat'):esc(name)
  return '<div>'+title+'<small>'+version+' · '+size+' · '+date+(index===1?' · '+(s.retired?'Wycofana':'Archiwum'):'')+'</small></div>'
 }).join('')+'</div>'
 const stageNumber=Math.min(5,stageOrder().indexOf(s.stage)+1)
 const stageMeter='<div class="contactStages" role="progressbar" aria-label="Etap szansy" aria-valuetext="'+esc(s.stage)+'" aria-valuemin="0" aria-valuemax="5" aria-valuenow="'+stageNumber+'">'+
  Array.from({length:5},(_,i)=>'<span class="'+(i<stageNumber?(s.stage==='Przegrane'?'closedLost':'reached'):'')+'"></span>').join('')+'</div>'
 const moved=s.affiliation&&s.affiliation!=='Port'
 const phoneEvent=s.task?event('Telefon · '+esc(s.task.owner),icon('date')+' '+esc(s.task.when)+(s.task.result?'<br>'+esc(s.task.result):''),'10:41',false,'date'):''
 const history=sentLetters().filter(l=>l.to===s.mail).map(l=>event('Wiadomość · '+esc(l.subject),esc(l.body))).join('')+(s.messages||[s.sent]).map((body,i)=>body&&event(s.replyAuthors?.[i]===ewa?'Ewa Lis wysłała odpowiedź':s.replyAuthors?.[i]===adam?'Adam Kowalski wysłał odpowiedź':'Wysłano odpowiedź',esc(body),'10:42',false,'send')).reverse().join('')+phoneEvent+event('Marta Nowak odpowiedziała',quote+'<br>'+link(1,'Otwórz wątek ↗'),'10:38',true,'mail')+event('Kampania: Porty – wykonano krok 2','Wysłano e-mail: „Oferta – Marina Keeper”.','10:15',false,'send')+'<b>Wczoraj, 20 stycznia 2025</b>'+event('Dodano plik',btn('openMaterial:0',offerFile[0],'flat')+' ('+offerFile[3]+')','16:27',false,'file')+event('Notatka sprzedażowa','Marta pozytywnie ocenia ofertę. Potrzebuje potwierdzenia terminu wdrożenia i warunków wsparcia.','15:04',false,'file')+'<b>17 stycznia 2025</b>'+event('Kampania: Porty – wykonano krok 1','Wysłano e-mail powitalny.','11:20',false,'send')
 const details=[['mail','E-mail',s.mail],['phone','Telefon',s.phone],['world','Język',s.language],['pin','Lokalizacja','Polska'],['user','Opiekun',personOwner(0)],['send','Źródło','Polecenie']]
 if(s.fields[5]?.alternate)details.splice(1,0,['mail','Dodatkowy e-mail',s.fields[5].alternate])
 for(const d of s.customDefs||[]){
  const value=s.fields[5]?.['custom_'+d.key]
  if(value)details.push(['label',d.label,value])
 }
 if(s.fields[5]?.street)details.push(['pin','Adres główny',s.fields[5].street])
 const profile=row(ava(directoryName(),'big'),'<div>'+heading(esc(directoryName()))+esc(s.position||'Kierowniczka zakupów')+' · '+esc(s.affiliation||'Port')+'</div>')+
  '<dl>'+details.map(([key,label,value])=>'<dt>'+icon(key)+esc(label)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>'+mergedHistory()+
  (moved?'<hr><div>Firma<br><b>'+currentEmployer()+'</b></div>':
  '<hr>'+row(icon('building'),'<div>Firma<br><b>'+link(7,'Port ↗')+'</b><br><small>Zarządzanie portami i marinami</small></div>')+
  '<dl><dt>'+icon('user')+'Wielkość</dt><dd>51–200 pracowników</dd><dt>'+icon('archive')+'Branża</dt><dd>Usługi portowe</dd></dl>')+
  '<hr>'+row('<b>Tagi</b>',tag('Marina'),tag('PL'),tag('B2B'))+
  '<hr><b>Akcje</b><div class="stack actions">'+link(5,icon('user')+' Edytuj kontakt')+link(34,icon('date')+' Zaplanuj spotkanie')+link(21,icon('send')+' Dodaj do kampanii')+
  (limited()||delegate||s.withdrawn?'':'<a href="'+url(12)+'?contact=0">'+icon('archive')+(s.archived?' Przywracanie kontaktu':' Archiwizacja kontaktu')+'</a>')+'</div>'+
  (moved?'<hr>Poprzednie powiązania<br>'+link(7,'Port ↗'):'<hr><b>Inne kontakty w firmie (2)</b><br><br>'+row(ava('Tomasz Lewandowski'),'Tomasz Lewandowski')+'<br>'+row(ava('Ewa Przybylska'),'Ewa Przybylska'))
 const navigation=tabs([[2,'Przegląd'],[1,'Poczta'],[3,'Kampanie'],[15,'Pliki']]).replace('</div>',btn('contactLog','Historia','flat')+'</div>')
 const timeline=navigation+row('<input class="grow" name="memo" value="'+esc(s.cardMemo||'')+'" placeholder="Dodaj notatkę…" aria-label="Notatka">',btn('note',icon('file')+' Zapisz notatkę'))+
  '<div class="contactHistory">'+s.notes.map((_,n)=>agendaNoteRow(s,n,'Notatka wewnętrzna',false)).join('')+'<h3>21 stycznia 2025</h3>'+history+'<section id="contactLog" tabindex="-1">'+extraPanel(2)+'</section></div>'
 const context=mint('<b>'+icon('date')+' Najbliższe działanie</b><div>'+taskLine()+'</div>'+row(s.task?btn('openJob:0','Otwórz telefon','flat small'):btn('task','Zaplanuj telefon','small'),link(32,'Zobacz zadania','small')))+
  '<hr><b>'+icon('archive')+' Szansa sprzedaży'+(moved?' · Port':'')+'</b>'+heading(link(31,offer,'clean'))+'<h2 class="green">'+primaryValue()+'</h2><p>Etap　　 <b>'+esc(s.stage)+'</b></p>'+stageMeter+'<p>'+icon('user')+' Właściciel　　 '+esc(s.assignedDeals?.primary||adam)+'</p><hr>'+
  '<b>'+icon('send')+' '+link(3,'Kampania · Porty')+'</b><p class="warning">Krok 3 zatrzymany · odpowiedź</p><p>✓　Krok 1: Wysłany (17 stycznia)</p><p>✓　Krok 2: Wysłany (21 stycznia)</p><hr><b>'+icon('file')+' Dokumenty</b>'+documents
 return title(link(5,'←　Kontakty','clean')+' / '+esc(directoryName()),spacer,link(14,icon('mail')+' Napisz','primary'),btn('call',icon('phone')+(s.phone?' Zadzwoń':' Zapisz rozmowę')),btn('task','＋ Zadanie'))+
  '<div class="grid contact"><aside>'+profile+'</aside><section class="stack">'+timeline+'</section><aside class="stack">'+context+'</aside></div>'
}
const campaignTabs=()=>tabs([[20,'Przegląd'],[3,'Odbiorcy'],[22,'Przygotowanie'],[26,'Realizacja'],[37,'Wyniki']]).replace('</div>',btn('campaignLog','Historia','flat campaignLog')+'</div>')
const audience=Array.from({length:200},(_,i)=>{
 const [name,company]=people[i]||['Odbiorca '+(i+1),'Marina '+(i+1)]
 const status=[0,6,16,30,50].includes(i)?'Odpowiedź':i>=80?'Zaplanowano':i===8?'Zwrot':i===4?'Pauza':'Wysłano'
 return {i,name,company,lang:i%2?'DE':'PL',status}
})
// One synthetic ledger for the base cohort. The +20 draft is independent.
function cohort(ignoreBulkPause=false){
 const phase=s.phase??'active'
 const total=phase==='complete'?200:phase==='active'?80:0
 const humans=[0,6,16,30,50]
 const records=audience.map(person=>{
  const i=person.i
  const sent=s.frozenCounts?.[i]??(i<total?1+Number(phase==='complete'?i<150:i<60):0)
  const started=sent>0
  const replies=started&&humans.includes(i)?1+Number(phase==='complete'&&[0,6].includes(i)):0
  const automatic=started&&phase==='complete'&&[12,25,56].includes(i)
  let status=!started?'Zaplanowano':replies?'Odpowiedź':automatic?'Automat':person.status==='Zaplanowano'?'Wysłano':person.status
  if((!ignoreBulkPause&&s.paused?.includes(i))||i===0&&(s.archived||s.personPaused))status='Pauza'
  if((i?s.threads?.[i]:s)?.quick?.[3]||s.outcomes?.[i]?.kind==='Odmowa')status='Odmowa'
  if(s.blockedPeople?.includes(i)||i===0&&(s.stop||s.unsub))status='Sprzeciw'
  return {...person,sent,replies,automatic,status}
 })
 return {phase,total:records.filter(r=>r.sent).length,records}
}
function reportData(narrow=false,sender=''){
 const {phase,records}=cohort()
 const permitted=narrow?records.filter(r=>r.i===0||r.i>=31&&r.i<50):records
 // The inbox fixture has two accounts. Remaining Porty slots are assigned to hello.
 const scope=sender?permitted.filter(r=>(mailIds.includes(r.i)?threadMailbox(r.i):email)===sender):permitted
 const replied=scope.filter(r=>r.replies)
 const started=scope.filter(r=>r.sent).length
 const rate=started?replied.length+' / '+started+' · '+(100*replied.length/started).toLocaleString('pl-PL',{maximumFractionDigits:2})+'%':'Brak podstaw do obliczenia'
 return {phase,scope,started,replied,rate,total:scope.length,letters:scope.reduce((a,r)=>a+r.sent,0),humans:replied.reduce((a,r)=>a+r.replies,0),automatic:scope.filter(r=>r.automatic).length}
}
function recordCampaignEvent(label,detail){
 s.campaignHistory??=[]
 s.campaignHistory.unshift({time:new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'}),actor:s.role,label,detail})
}
function versionOverview(controls,log){
 const data=reportData()
 const batch=additionalBatch()
 const size=s.started?s.startedCount??20:batch.count
 const phase=({draft:'Przygotowanie',approved:'Zatwierdzona',running:'Uruchomiona',active:'W toku',complete:'Zakończona'})[data.phase]
 const state=s.started?'Uruchomiono partię':s.approved&&batch.current?'Zatwierdzona':'Szkic'
 const card=(title,status,stats,action)=>'<section>'+heading(title)+tag(status)+stats+action+'</section>'
 const base=card('Wersja 2',!s.campaign&&data.phase!=='complete'?'Pauza':phase,
  stack(between('Odbiorcy',data.total),between('Rozpoczęto',data.started),between('Odpowiedzieli',data.replied.length)),link(37,'Wyniki'))
 const extra=card('Osobna partia +'+size,state,
  stack(between('Odbiorcy',size),between('Próba',s.started||batch.current?'4/4':'—'),between('Uruchomiono',s.started?size+'/'+size:'0/'+size)),link(25,'Kontrola'))
 const events=s.campaignHistory||[]
 const history=events.length?table('Data|Zdarzenie|Szczegóły',events.map(e=>[esc(e.time),esc(e.label),esc(e.detail)])):'Brak nowych zdarzeń w tej symulacji.'
 return stack(heading('Porównanie wersji'),'<div class="versionCards">'+base+extra+'</div>',
  link(25,'Sprawdź partię','primary'),log,heading('Historia kampanii'),history,
  controls,link(26,'Plan wysyłek'),link(24,'Nadawcy i czas'))
}
function overviewRecipients(){
 const records=cohort().records
 const statuses=['Wszyscy odbiorcy',...new Set(records.map(r=>r.status))]
 const filter=statuses.includes(s.overviewStatus)?s.overviewStatus:statuses[0]
 const rows=records.filter(r=>filter===statuses[0]||r.status===filter)
 const offset=Math.min(s.overviewOffset||0,Math.floor((rows.length-1)/10)*10)
 return stack(select('overviewStatus','Odbiorcy',statuses,filter),
  table('Odbiorca|Status',rows.slice(offset,offset+10).map(r=>[row(ava(r.name),stack(recordLink(2,r.i,r.name),'<small>'+esc(r.company)+'</small>')),tag(r.status)])),
  row(offset?btn('overviewPage:'+(offset-10),'Wstecz'):'',(offset+1)+'–'+Math.min(offset+10,rows.length)+' z '+rows.length,offset+10<rows.length?btn('overviewPage:'+(offset+10),'Dalej'):''))
}
function coldSampleBody(text,lang,profile){
 const footer=requiredFooter('Cold mailing',lang)
 const team=sampleLanguages[lang][4]
 const fallback='Adam Kowalski · '+team
 let body=text.trimEnd()
 if(body.endsWith('\n'+footer))body=body.slice(0,-footer.length).trimEnd()
 for(const signature of [profile.signature,fallback]){
  if(body.endsWith('\n'+signature)){
   body=body.slice(0,-signature.length).trimEnd()
   break
  }
 }
 return [body,profile.signature,footer].join('\n')
}
function baseSamples(){
 return accounts().slice(0,2).flatMap(sender=>['PL','DE'].map(lang=>{
  const profile=identity(sender,lang)
  const copy=lang==='PL'?personalCopy():original('Cold mailing',lang)
  return {sender,lang,address:email,reply:profile.reply,body:coldSampleBody(copy,lang,profile)}
 }))
}
function campaignDecision(){
 if(!s.mail)return 'Brak adresu'
 if(s.stop||s.unsub||s.archived||directHold(s.mail)||s.blockedPeople?.includes(0))return 'Blokada'
 if(s.personPaused||s.paused?.includes(0))return 'Pomiń · pauza'
 if(!s.exception&&s.fields[21]?.skipCampaign)return 'Pomiń w kampanii'
 if(!s.exception)return 'Czeka na decyzję'
 return 'Wyjątek'
}
function applyPeriod(days,saved){
  if(days!==(s.contactDays||14)){
   const before=contactPeriod()
   s.contactDays=days
   if(saved)recordChange('Odstęp kontaktu','Organizacja',before,contactPeriod())
   delete s.fields[21];delete s.qualificationDraft;delete s.previewSignature
   persist()
  }
  if(saved)dialog.close()
  root.querySelector('[data-action=contactPeriod]').textContent='Odstęp kontaktu: '+contactPeriod()
  if(saved)return notice('Zapisano odstęp kontaktu.')
}
function reservationBlock(){
 if(s.stop||s.unsub)return 'Sprzeciw'
 if(s.archived||s.personPaused||s.dePaused)return 'Rezerwacja wstrzymana · sprawdź udziały'
 if(s.withdrawn)return 'Cofnięto uprawnienia'
 if(s.unknown)return 'Nieznany wynik wysyłki'
 if(directHold(s.mail)||s.blockedPeople?.includes(0))return 'Blokada kontaktu'
 if(inactiveAccount(email)||s.replyDown)return 'Przywróć odbiór odpowiedzi'
 if(s.edgeOff||pendingDecisions())return 'Uzgodnij decyzje usługi rezygnacji'
 if(!s.campaign||maintenanceLocked())return 'Pauza kampanii'
 return ''
}
function contactPeriod(){
 const days=s.contactDays||14
 return days+(days===1?' dzień':' dni')
}
function periodImpact(days){
 const next=Number(days)
 if(!Number.isInteger(next)||next<1||next>32767)return 'Sprawdź liczbę dni.'
 const previous=s.contactDays||14
 if(previous===next)return 'Bez zmian · '+contactPeriod()
 const effect=s.stop||s.unsub?'Sprzeciw nadal blokuje kontakt.':s.archived||s.personPaused||s.dePaused?'Pauza osoby pozostaje aktywna.':s.firstAccepted?'Mariny DE nadal wymaga decyzji po przyjęciu pierwszej wiadomości.':s.reserved?'Porty zachowują rezerwację. Mariny DE czeka na ponowną kontrolę.':'Brak rezerwacji pierwszego kontaktu w tej próbie.'
 return 'Zmiana z '+contactPeriod()+' na '+next+(next===1?' dzień. ':' dni. ')+effect
}
function contactRules(preview){
 const decision=campaignDecision()
 const basis=s.fields[21]?.reviewBase
 const reason=outreachReason('Cold mailing',{basis,all:s.rules?.all})
 const status=decision!=='Wyjątek'?decision:reason||(!s.custom?'Brak indywidualnej treści':s.translationHold?'Brak tłumaczenia':'Do kontroli partii')
 const rule=(name,detail,value,glyph)=>['<div class="policyLine">'+icon(glyph)+stack('<b>'+name+'</b>','<small>'+detail+'</small>')+'</div>',value]
 const policy=stack(between(heading('Cold mailing · zasady kontaktu'),link(22,'Edytuj krok')),
  'Zasady obowiązują przed każdą próbą wysyłki.',
  table('Reguła|Działanie',[
   rule('Kwalifikacja kontaktu','Aktywny klient pomijany w pozyskaniu',link(21,'Otwarta szansa → decyzja'),'contacts'),
   rule('Odstęp kontaktu: '+contactPeriod(),'Łącznie dla osobistych adresów',link(3,'Sprawdź rezerwacje'),'clock'),
   rule('Po odpowiedzi człowieka','Monitorowanie odpowiedzi',tag('Zatrzymaj kolejne kroki'),'mail'),
   rule('Sprzeciw','Nie zezwalaj na wyjątek',link(12,'Blokada marketingowa'),'shield'),
   rule('Trwały zwrot','Nie ponawiaj próby','Zablokuj adres','invalid'),
   rule('Odpowiedź automatyczna','Urlop lub nieobecność','Wstrzymaj do oceny','date'),
   rule('Rezygnacja','Wymagana w każdym kroku','STOP i bezpośredni adres','excluded'),
   rule('Subskrypcja','Bez zapisu na newsletter','Nie dotyczy','file'),
   rule('Śledzenie','Zwykły tekst bez piksela','Wyłączone','settings')
  ]),link(24,'Nadawcy i czas'))
 const card=stack(between(heading('Podgląd kontaktu'),tag(decision)),row(ava(directoryName(),'big'),stack(link(2,esc(directoryName())),currentEmployer())),
  row(icon('mail'),esc(s.mail||'Brak adresu')),row(icon('phone'),esc(s.phone||'—')),'<hr>',
  between('Szansa',link(31,offer)),between('Wartość',money(pipelineData()[0].value,pipelineData()[0].unit)),between('Prowadzący','<span>'+adam+'</span>'),between('Kampania',link(20,'Porty')),
  '<hr>',heading('Wynik zasad kontaktu'),'<div id="policyDecision" class="warning">'+esc(status)+'</div>',
  decision==='Czeka na decyzję'?row(icon('shield'),'Otwarta szansa wymaga decyzji i uzasadnienia wyjątku.'):'',
  reason&&decision==='Blokada'?row(icon('shield'),esc(reason)):'',
  between('Odbiór odpowiedzi',tag(failedReplyAddress()||inactiveAccount(email)?'Sprawdź skrzynkę':'Monitorowany')),
  between('Usługa rezygnacji',tag(s.edgeOff?'Niedostępna':pendingDecisions()?'Oczekuje na uzgodnienie':'Dostępna')),
  between('Dopuszczalność',tag(basis?'Sprawdzono':'Do sprawdzenia')),
  between('Treść indywidualna',tag(s.custom?'Przygotowana':'Brak')),
  link(21,'Sprawdź kwalifikację'),'<hr>',s.custom?tag('Wyjątek dla Marty'):'',preview)
 const side=stack(between(heading('Porty'),tag('Cold mailing')),link(20,'Przegląd kampanii'),
  between('Segment',link(8,'Porty')),between('Szansa',relatedOffer()),between('Wartość szansy',money(pipelineData()[0].value,pipelineData()[0].unit)),between('Odbiorcy',link(3,'200 osób')),between('Kroki','3'),row(ava(adam),adam),
  '<hr>',...[22,23,24,25,26,27,28,37].map(n=>link(n,names[n-1],n===23?'current':'')))
 return '<div class="workspace policyDesk"><nav class="side stack">'+side+'</nav>'+grid(policy,card,'module')+'</div>'
}
function qualifiedBase(){
 const reason=outreachReason('Cold mailing',{basis:s.fields[21]?.reviewBase,all:s.rules?.all})
 if(reason||s.translationHold)return 0
 return audience.filter(({i})=>!s.blockedPeople?.includes(i)&&!s.paused?.includes(i)&&(i||s.exception&&s.custom&&!s.personPaused)).length
}
function additionalBatch(){
 // After start, keep the exact sample that was approved. Later edits belong to another draft.
 if(s.started&&s.batchSamples){
  const samples=s.batchSamples
  return {count:s.startedCount??samples.count,samples,current:true,ready:false,
   receiving:!s.replyDown&&samples.letters.every(p=>!inactiveAccount(p.sender)&&!inactiveAccount(p.reply))}
 }
 const count=s.translationOmitted?19:20
 const letters=accounts().slice(0,2).flatMap(sender=>['PL','DE'].map(lang=>{
  const profile=identity(sender,lang)
  const text=original('Cold mailing',lang)
  return {sender,lang,address:email,reply:profile.reply,subject:s.fields[22]?.subject||offer,body:coldSampleBody(text,lang,profile)}
 }))
 const samples={count,letters,choice:s.translationChoice||'',revision:s.copyRevision||1}
 const current=!!s.tested&&JSON.stringify(samples)===JSON.stringify(s.batchSamples)
 const receiving=!s.replyDown&&letters.every(p=>!inactiveAccount(p.sender)&&!inactiveAccount(p.reply))
 const ready=current&&receiving&&!s.translationHold&&!s.withdrawn&&!s.edgeOff&&!s.started
 return {count,samples,current,receiving,ready}
}
function additionalReview(){
 const {count,current,receiving,samples}=additionalBatch()
 const state=s.started?'Partia uruchomiona':s.approved&&current?'Zatwierdzona':'Szkic'
 const status=(ok,yes,no)=>'<span class="batchCheck '+(ok?'good':'pending')+'">'+(ok?'✓ ':'! ')+(ok?yes:no)+'</span>'
 const checks=[
  ['Odbiór odpowiedzi',status(receiving,'OK','Błąd IMAP lub Reply-To')],
  ['Kontrola publiczna',status(!s.edgeOff,'Połączono','Brak połączenia')],
  ['Uprawnienia',status(!s.withdrawn,'Aktywne','Delegacja cofnięta')],
  ['PL / DE · 3 kroki',status(s.started||!s.translationHold,'Gotowe','Brak tłumaczenia')],
  ['Wiadomość testowa',status(current,'Przyjęta · 4/4',s.batchSamples?'Powtórz próbę':'Nie sprawdzono')]
 ]
 const sample=samples.letters[0]
 const details=stack(heading('Szczegóły kampanii'),
  between(row(icon('file'),'Nazwa'),link(20,'Porty')),
  between(row(icon('bullets'),'Etap'),s.started?'Realizacja':'Przygotowanie'),
  between(row(icon('contacts'),'Aktywna wersja'),cohort().total+'/200 · maks. 600 wiadomości'),
  between(row(icon('mail'),'Do kolejki'),'<strong class="batchQueued">'+(s.started?count:0)+'/'+count+' · maks. '+count*3+' wiadomości</strong>'),
  s.started?between(row(icon('send'),'Wysłano · pierwszy krok'),'<strong class="batchSent">0/'+count+'</strong>'):'',
  '<hr>',heading('Odpowiedzialni'),row(ava(adam),stack('<b>'+adam+'</b>','<small>Prowadzący</small>')),
  '<hr>',heading('Skrzynki nadawcze'),...Array.from(new Set(samples.letters.map(p=>p.sender))).map(sender=>row(icon('mail'),esc(sender))),
  receiving?link(24,'Sprawdź nadawców'):link(43,'Odbiór niedostępny · sprawdź IMAP'),
  '<hr>',heading('Firma i sprzedaż'),between('Firma',link(7,'Port')),between('Szansa',relatedOffer()),
  '<hr>',heading('Start kampanii'),
  s.started?tag('Uruchomiono · w kolejce'):s.approved&&current?tag('Zatwierdzono'):tag('Oczekuje na decyzję'),
  s.started?'Zachowano próbkę z momentu zatwierdzenia.':'Zatwierdzenie partii nie uruchamia wysyłki.',
  row(s.started?'':btn('approve','Zatwierdź partię'),btn('start',s.started?'Sprawdź stan partii':'Uruchom partię',s.started?'flat':'primary'),link(26,'Kolejka',s.started?'primary':'')))
 const validation=stack(heading('Podsumowanie zatwierdzenia'),
  metrics([['Odbiorcy',count],['Języki','PL, DE'],['Kroki','3'],['Maksimum',count*3+' listów'],['Próbka',current?'4/4':'0/4']],['contacts','world','bullets','send','mail']),
  s.started?esc(samples.choice||''):s.translationHold?link(22,'Brak tłumaczenia 2B · sprawdź'):esc(s.translationChoice||''),
  heading('Lista gotowości do startu'),'<div class="batchChecks">'+table('Lp.|Kontrola|Stan',checks.map(([name,result],i)=>[i+1,icon(['mail','shield','secure','world','send'][i])+' '+name,result]))+'</div>',
  heading(s.started?'Próbka przy uruchomieniu':'Wysyłka testowa'),
  row('<span>'+esc(sample.address)+' · dwa konta, dwa języki</span>',s.started?tag('Wersja '+samples.revision):btn('sample','Wyślij próbkę'),current?tag('Przyjęta w symulacji'):''),
  current?samples.letters.map((letter,i)=>'<details class="batchLetter"><summary>'+esc(letter.lang+' · '+letter.sender)+'</summary>'+stack(esc(letter.subject),'<pre class="source">'+esc(letter.body)+'</pre>',proofFile(letter,i))+'</details>').join(''):'',
  between(heading(s.started?'Podgląd przy uruchomieniu':'Podgląd · zwykły tekst'),tag('Śledzenie wyłączone'),
   '<select aria-label="Wersja wiadomości" id="letterPreview">'+samples.letters.map((letter,i)=>'<option value="'+i+'">'+esc(letter.lang+' · '+letter.sender)+'</option>').join('')+'</select>'),
  '<div class="batchPreview"><b>Temat · '+esc(sample.subject)+'</b><pre id="liveText" class="source">'+esc(sample.body)+'</pre></div>')
 return title(link(20,'←','clean')+' Kontrola i start · Porty',tag(state),spacer,tag('Symulacja'),btn('menu','Wszystkie widoki')).replace('class="clean"','class="clean" aria-label="Wróć do przeglądu Porty"')+
  grid(validation,details,'module batchDesk')
}
function sampleReady(){
 return !!s.baseTest&&!!s.custom&&s.exception&&!s.translationHold&&!s.personPaused&&
  qualifiedBase()===audience.length&&
  accounts().slice(0,2).every(a=>!inactiveAccount(a))&&JSON.stringify(s.baseSamples)===JSON.stringify(baseSamples())
}
function sampleList(){
 if(!s.baseSamples)return 'Do sprawdzenia'
 return stack(tag(sampleReady()?'Próbka przyjęta · 4/4':'Wymagana nowa próba'),
  ...s.baseSamples.map((p,i)=>'<details><summary>'+esc(p.lang+' · '+p.sender)+'</summary>'+stack('Do: '+esc(p.address),'<pre class="source">'+esc(p.body)+'</pre>',proofFile(p,i))+'</details>'))
}
function baseFlow(){
 const data=reportData()
 const action={draft:btn('baseApprove','Zatwierdź wersję 2'),approved:btn('baseStart','Uruchom wersję 2','primary'),running:btn('baseFirst','Odbierz wyniki 80 uczestników'),active:btn('baseFinish','Odbierz pozostałe wyniki'),complete:tag('Przetworzono 200 uczestników')}[data.phase]
 const {days,schedule,waiting,hours}=weeklyPlan()
 const batches=days.flatMap((day,d)=>{
  const members=waiting.filter(r=>schedule.get(r.i)===d)
  const first=members.map(r=>hours.get(r.i)).sort()[0]
  return first?[[day+' '+(20+d)+' sty · '+first,'Porty',members.length,btn('peekDay:'+d,'v2 · Pokaż','flat')]]:[]
 })
 const issues=cohort().records.filter(r=>['Pauza','Zwrot','Sprzeciw','Automat'].includes(r.status))
 const phase=({draft:'Przygotowanie',approved:'Zatwierdzona',running:'Uruchomiona',active:'W toku',complete:'Zakończona'})[data.phase]
 return stack(between(heading('Porty · wersja 2'),tag(phase),adam),
  '<div class="campaignProgress metrics">'+stack('<b>'+data.started+' / 200</b> rozpoczętych','<progress aria-label="Rozpoczęte udziały" value="'+data.started+'" max="200"></progress>')+stack(link(37,data.rate),'<small>Odpowiedzi ludzi</small>')+'</div>',
  row(...['Przyjęte listy · '+data.letters,'Automaty · '+data.automatic,'Pozostało · '+(200-data.started)].map(t=>'<span>'+t+'</span>')),
  between(heading('Najbliższe wysyłki'),link(26,'Zobacz kolejkę')),
  batches.length?table('Termin|Kampania|Odbiorcy|Wersja',batches.slice(0,3)):'Brak zaplanowanych wysyłek',
  between(heading('Wyjątki · '+issues.length),link(3,'Zobacz odbiorców')),
  issues.length?table('Odbiorca|Firma|Przyczyna',issues.slice(0,3).map(r=>[recordLink(2,r.i,r.name),esc(r.company),tag(r.status)])):'Brak wyjątków',
  heading('Odpowiedzi uczestników'),replyRows(data),
  heading('Symulacja przebiegu'),row(action,data.phase==='active'?btn('freshBase','Nowa próba od zera'):''))

}
function replyRows(data){
 return table('Odbiorca|Firma|Liczba wiadomości|Decyzja',data.replied.map(r=>[
  btn('goReply:'+r.i,r.name,'flat'),r.company,r.replies,esc(s.outcomes?.[r.i]?.kind||'Do oceny')
 ]))
}
function disposition(x){
 if(!x.replies)return x.automatic?tag('Automat · do sprawdzenia'):''
 const decision=s.outcomes?.[x.i]
 return stack(heading('Wynik rozmowy'),decision?box(tag(esc(decision.kind)),esc(decision.reason),
  decision.kind==='Polecenie'?stack(esc(decision.address||''),link(5,'Otwórz kontakty')):'',
  decision.kind==='Odmowa'?'Zakończono tylko udział w Porty. Inne oferty bez zmian.':'',
  decision.kind==='Sprzeciw'?link(12,'Sprawdź blokady marketingowe'):'',
  decision.kind==='Cennik'&&mailIds.includes(x.i)?'<a href="'+mailURL(x.i)+'">Otwórz prośbę o cennik</a>':''):
  stack(select('decision','Działanie',['Telefon','Cennik','Odmowa','Sprzeciw','Polecenie']),input('decisionNote','Powód lub nazwisko'),input('referral','Adres poleconej osoby','','email'),btn('classify:'+x.i,'Zapisz wynik')))
}
function advance(action){
 const {phase}=cohort()
 const next={freshBase:['active','draft'],baseApprove:['draft','approved'],baseStart:['approved','running'],baseFirst:['running','active'],baseFinish:['active','complete']}[action]
 if(phase!==next[0])return
 if(action==='freshBase'){delete s.frozenCounts;delete s.baseSamples;s.baseTest=false;s.outcomes={};s.narrow=false;delete s.reportSender;s.bulk=[];s.page=1}
 else if(!s.campaign||s.broken||s.replyDown||s.edgeOff||s.withdrawn||s.unknown)return notice('Wstrzymano · sprawdź odbiór i uprawnienia.')
 if(['baseApprove','baseStart'].includes(action)&&(s.translationHold||!s.exception||s.stop||s.unsub||s.archived||s.personPaused||!sampleReady()))return notice('Potwierdź wyjątek, kontynuację i próbkę.')
 if(['baseFirst','baseFinish'].includes(action)){
  // Odbiór kolejnej partii wyników nie dopisuje listów wstrzymanym osobom.
  const excluded=new Set([...(s.paused||[]),...(s.blockedPeople||[])])
  if(s.personPaused||s.archived||s.stop||s.unsub)excluded.add(0)
  const previous=cohort().records
  s.frozenCounts=Object.fromEntries(previous.filter(r=>excluded.has(r.i)||r.status==='Odmowa').map(r=>[r.i,r.sent]))
 }
 delete s.checkedBatch;s.phase=next[1];shareState()
 const label={freshBase:'Nowa próba',baseApprove:'Zatwierdzono',baseStart:'Uruchomiono',baseFirst:'Pierwsze wyniki',baseFinish:'Zakończono'}[action]
 recordCampaignEvent(label,'Wersja 2 · '+reportData().started+'/200')
}

function results(){
 const stats=reportData()
 const rows=cohort().records.filter(x=>(x.name+' '+x.company).toLowerCase().includes(s.filter.toLowerCase())&&(!s.status||s.status===x.status||s.status==='Odpowiedź'&&x.replies>0)&&(!s.lang||x.lang===s.lang))
 const totalPages=Math.max(1,Math.ceil(rows.length/15))
 s.page=Math.min(totalPages,Math.max(1,s.page))
 const visible=rows.slice((s.page-1)*15,s.page*15)
 const pager='<nav class="recipientPages" aria-label="Strony odbiorców">'+
  (s.page>1?btn('prev','←').replace('<button','<button aria-label="Poprzednia strona"'):'')+
  '<span class="pageLabel">Strona '+s.page+'</span>'+
  Array.from({length:totalPages},(_,i)=>{
   const page=i+1
   const near=Math.abs(page-s.page)<=1||s.page<4&&page<=5||s.page>totalPages-3&&page>totalPages-5
   if(page===1||page===totalPages||near)return '<button type="button" aria-label="Strona '+page+'" data-action="recipientPage:'+page+'" '+(page===s.page?'aria-current="page"':'')+'>'+page+'</button>'
   return page===(s.page<4?6:s.page+2)||page===2&&s.page>=4?'<span>…</span>':''
  }).join('')+
  (s.page<totalPages?btn('more','→').replace('<button','<button aria-label="Następna strona"'):'')+'</nav>'
 const x=visible.find(x=>x.i===s.person)||visible[0]
 const {days,schedule,hours,active:inPlan}=weeklyPlan()
 const nextSlot=r=>{
  if(!inPlan)return 'Zatrzymano'
  if(r.status==='Wysłano')return 'Krok '+(r.sent+1)+' · po kontroli'
  if(r.status==='Odpowiedź')return 'Po odpowiedzi'
  if(r.status==='Zwrot')return 'Sprawdź adres'
  if(r.status==='Automat')return 'Sprawdź automat'
  if(r.status==='Odmowa'||r.status==='Sprzeciw')return 'Bez kolejnych prób'
  if(r.status!=='Zaplanowano')return 'Zatrzymano'
  const day=schedule.get(r.i)
  return day==null?'Poza planem':days[day]+' '+(20+day)+' sty, '+hours.get(r.i)
 }
 const chosen=visible.filter(r=>s.bulk.includes(r.i)).length
 const picker=check('selectRecipientPage','',chosen>0&&chosen===visible.length,'Zaznacz odbiorców na tej stronie')
 const data=table(picker+'|Odbiorca|Firma|Język|Krok|Stan|Następna akcja',visible.map(r=>[check('bulk'+r.i,'',s.bulk.includes(r.i),'Wybierz odbiorcę: '+r.name+' · '+r.company),btn('person:'+r.i,ava(r.name)+r.name,'flat',r.name+' · '+r.company),r.company,r.lang,r.sent+'/3','<span class="stateDot state-'+(['Wysłano','Odpowiedź','Zaplanowano','Pauza'].indexOf(r.status)+1)+'">'+r.status+'</span>',nextSlot(r)]))
 const detail=!x?'Brak wyników':stack(row(ava(x.name,'big'),stack(heading(x.name),'<small>'+esc(x.company)+'</small>','<small>'+esc(contactMail(x.i))+'</small>'),spacer,x.i?recordLink(2,x.i,'Karta klienta ↗'):link(2,'Karta klienta ↗')),'<hr><h3>Przebieg wysyłki</h3>',!x.sent?stack(tag(x.status),between('Następna akcja',nextSlot(x)),link(26,'Plan wysyłek')):x.i?stack(tag(x.status),between('Następna akcja',nextSlot(x)),x.status==='Zwrot'?link(27,'Sprawdź zwrot'):x.status==='Sprzeciw'?link(12,'Sprawdź blokady'):'',x.i<12?'<a class="primary" href="'+mailURL(x.i)+'">Otwórz rozmowę ↗</a>':x.sent?recordLink(1,x.i,'Otwórz rozmowę ↗'):'',x.i<12?threadHistory(conversation(x.i)):''):'<div class="participantTrail">'+event('Krok 1 — Wysłano','17.01.2025 · 11:20')+event('Krok 2 — Wysłano','21.01.2025 · 10:15')+event('Odpowiedź','10:38<br>„'+quote+'”')+event('Krok 3 — Zatrzymano','Po odpowiedzi')+'</div>','<hr><p>'+icon('file')+' Zwykły tekst</p><p>'+icon('excluded')+' Śledzenie wyłączone</p>',x.i?'':icon('date')+' '+taskLine(),x.i?'':link(1,'Otwórz rozmowę ↗','primary'),disposition(x))
 const versionState=({draft:'Szkic',approved:'Zatwierdzona',complete:'Zakończona'})[stats.phase]
 return title(link(18,'← Kampanie','clean')+' / Porty',tag(versionState||(s.campaign?'Aktywna':'Wstrzymana')),'Cold mailing　 ·　 Adam Kowalski',spacer,versionState?link(20,'Przegląd wersji'):btn('pause',s.campaign?'Ⅱ Wstrzymaj':'Wznów'),link(21,'＋ Nowa partia','primary'))+campaignTabs()+
 '<div class="bar stats"><b>Wersja 2　·　200 odbiorców</b><div>Rozpoczęto　'+stats.started+' / 200<progress value="'+stats.started+'" max="200"></progress></div><span>Odpowiedziało　'+stats.rate+'</span>'+link(25,'Szkic zmian +20　Sprawdź partię →','warning')+'</div>'+
 grid('<div class="tools"><input class="grow" type="search" aria-label="Szukaj odbiorcy" placeholder="Szukaj odbiorcy" name="search" value="'+esc(s.filter)+'">'+select('status','',['Wszystkie stany','Odpowiedź','Zaplanowano','Wysłano','Zwrot','Pauza','Automat','Sprzeciw','Odmowa'],s.status,'Stan odbiorcy')+select('lang','',['PL + DE','PL','DE'],s.lang,'Język odbiorców')+btn('clear','Wyczyść')+'</div>'+(visible.length?data.replaceAll('<tr><td><label><input name="bulk'+x.i+'"','<tr class="selected"><td><label><input name="bulk'+x.i+'"'):'Brak wyników')+between('<span>'+(visible.length?(s.page-1)*15+1+'–'+((s.page-1)*15+visible.length):0)+' z '+rows.length+' · Wybrano '+s.bulk.length+'</span>',row(s.bulk.length?btn('hold','Wstrzymaj wybór'):'',s.bulk.length?btn('resume','Wznów wybór'):'',pager)),detail,'results')
}
function tasks(){
 if(policyPilot)return title('Zadania',spacer,tag('Baza testowa'))+'<section class="stack box" data-call-pilot></section>'
 return workQueue()
}
function show(html){dialog.innerHTML=stack(between('<b>MailLido</b>',btn('close',mobileText('Zamknij ×','Schließen ×'))),html);if(!dialog.open)dialog.showModal()}
let timer
function notice(msg){
 const live=dialog.open&&dialog.querySelector('.newRecord [role=alert],.ruleError,.defError')
 if(live){live.textContent=msg;return}
 clearTimeout(timer);$('body > [role=status]').textContent=msg;timer=setTimeout(()=>$('body > [role=status]').textContent='',3500)}
const field=k=>document.querySelector((dialog.open?'dialog ':'main ')+'[name="'+k+'"]')
const val=k=>field(k)?.value.trim()||''
function render(){
 root.querySelector('[data-key-pilot]')?.disposeKeys?.()
 refreshReminders()
 const oldScreen=id
 const active=document.activeElement
 const listTop=$('.inbox .list')?.scrollTop||0
 const threadTop=$('.thread')?.scrollTop||0,previousThread=$('.thread')?.dataset.thread
 id=routes.indexOf(location.hash.slice(2).split('?')[0])+1||1
 
 const record=Number(new URLSearchParams(location.hash.split('?')[1]).get('person'))
 const denied=delegate&&id!==32&&id!==59||limited()&&![32,59,61,62,63,64,53].includes(id)
 if(!denied&&!limited()&&!delegate&&[32,33].includes(id)&&!s.workspace)s.lastPlan=id
 delete root.dataset.screen
 accountAppearance=undefined
 root.className=darkPalette()?'dark':''
 root.classList.toggle('roomy',s.fields[59]?.density==='Wygodna')
 const auth=id===53||id>=60&&id<=64
 if(s.workspace){root.lang='pl';root.innerHTML=id===64?screen(64):emptyOrg().view();root.dataset.screen=String(id);document.title=names[id-1]+" · MailLido";return}
 root.innerHTML=(delegate&&peerPage())||(auth?'':header())+(denied?'<div class="blank">Brak dostępu · '+link(32,'Moje zadania')+'</div>':replyPerson()?audienceReply(record):[1,2,7].includes(id)&&audience[record]&&record?directoryCard(record):id===1||id===66?inbox():id===2?card():id===3?results():id===32?tasks():screen(id))
 document.title=names[id-1]+' · MailLido F2'
 if(!denied&&!replyPerson()&&id!==45&&id!==28&&id!==11&&s.fields[id])for(const [key,value] of Object.entries(s.fields[id])){
 const el=root.querySelector('[name="'+key+'"]')
 if(el&&el.type==='checkbox')el.checked=value
 else if(el&&el.type!=='password')el.value=value
 }
 if(id===40&&!denied&&$('#integrationEmpty'))filterIntegrations()
 if(id===45&&!denied)limitPreview()
 if(id===28&&!denied&&field('templateSearch'))filterTemplates()
 if(id===22&&!denied&&!dialog.open)displayCopy()
 if(id===21&&!denied&&$('.qualificationReview')){
  const {tab,index}=s.qualificationView||{}
  if(s.qualificationDraft?.mail===s.mail)field('reason').value=s.qualificationDraft.reason
  if(tab)action('qualificationTab',String(tab))
  if(index)action('qualificationRow',String(index))
 }
 if(id===3&&!denied&&field('selectRecipientPage')){
  const toggle=field('selectRecipientPage')
  toggle.indeterminate=!toggle.checked&&!!root.querySelector('.results tbody input:checked')
 }
 if(id===17&&!denied){previewMatch();root.querySelector('.matchItem')?.setAttribute('aria-current','true')}
 if([4,67].includes(id)&&!denied)syncAgendaPicker()
 if(id===30&&!denied){
  enableStageDrag()
  dealSelectionSummary()
  if(s.dealOrder)root.querySelector('[data-action="sortDeals:'+s.dealOrder+'"]')?.closest('th')?.setAttribute('aria-sort',s.dealReverse?'descending':'ascending')
 }
 if(id===32&&!denied)filterCases()
 if(id===55&&!denied){
  if(editingBackup)for(const name of scheduleFields)if(s.backupDraft?.[name]!=null)root.querySelector('[name="'+name+'"]').value=s.backupDraft[name]
  backupProbeStatus()
  backupWeekday()
  // Describe both actions from the displayed row. A verified file can still
  // have a failed restore, or belong to an incomplete transfer.
  for(const archive of root.querySelectorAll('.pairArchive')){
   const table=archive.querySelector('table')
   table.setAttribute('aria-label',archive.getAttribute('aria-label'))
   for(const tr of table.tBodies[0].rows){
    const summary=['Przesłano','Weryfikacja pliku','Próba odtworzenia'].map((title,i)=>
     title+' · '+Array.from(tr.cells[i+2].childNodes,node=>node.textContent.trim()).filter(Boolean).join(' ')
    ).join('. ')
    for(const action of tr.querySelectorAll('button')){
     action.setAttribute('aria-description',summary)
     action.title=summary
    }
   }
  }
 }
 if(id===15&&!denied)filterMaterials()
 if(id===11&&!denied){previewBounds();definitionOrder()}
 if(id===41&&!denied){
  if(policyPilot)connectReadKeys(root.querySelector('[data-key-pilot]'))
  else filterKeys()
 }
 if(id===34&&!denied)previewMeeting()
 if(id===52&&!denied)tlsOptions()
 if(id===47&&!denied)previewDkim()
 if(delegate&&field('peerDraft'))field('peerDraft').dataset.version=String(s.draftVersion??peerState.mail.version)
 if(delegate)root.querySelectorAll('[data-action=role],[data-action=new],[data-action=search],[data-action=notify]').forEach(el=>el.remove())
 if((id===5||id===6)&&!denied){
  const draft=s.directoryDrafts?.[directoryKey()]
  for(const [name,value] of Object.entries(draft||{})){
   const control=root.querySelector('.crmList aside [name="'+name+'"]')
   if(control)control.value=value
  }
  const filters=s.directoryFilters?.[id]||{}
  field('local').value=filters.local||''
  if(id===5)field('directoryLang').value=filters.lang||'Wszystkie'
  else{field('unassigned').checked=!!filters.unassigned;field('openDeals').checked=!!filters.openDeals}
  sortDirectory();applyDirectoryColumns();filterDirectory()
  if(id===6)firmMatch()
 }
 if(id===8&&!denied)filterSegment()
 if(id===58&&!denied){filterResults();recentResults()}
 if(id===14&&!denied)signaturePreview()
 if([44,46].includes(id)&&!denied)syncMailboxChoice()
 if(id===46&&!denied)previewSender()
 if(policyPilot&&!denied&&[9,10].includes(id))connectCsv(root.querySelector("[data-csv-pilot]"),id,url(9),url(10))
 if(policyPilot&&!denied&&[48,59].includes(id))connectOwnership(root.querySelector('[data-owner-pilot]'))
 if(policyPilot&&!denied&&id===32)connectCalls(root.querySelector('[data-call-pilot]'))
 if(policyPilot&&!denied&&id===59)connectPreferences(root.querySelector("[data-profile-pilot]"),applyAccountAppearance)
 if($('#access')){$('#access').hidden=field('owner')?.value!==ewa;$('#access').parentElement.lang=s.taskLanguage==='Deutsch'?'de':'pl'}
 root.lang=agendaDE()?'de':'pl'
 if(agendaDE()){
  document.title='Heute · MailLido F2'
  root.querySelector('.skipNavigation').textContent='Zum Inhalt'
 }
 root.dataset.screen=String(id)
 if(id===39&&!panelOrigin&&root.querySelector('.salesAmount')&&/^[0-6]-(EUR|PLN)$/.test(s.salesAmount)){
  panelOrigin={selector:'.salesAmount',action:'salesAmount:'+s.salesAmount,index:s.salesAmountIndex===1?1:0}
 }
 attachPanelReturn()
 if(id===59&&field('systemTheme'))field('dark').disabled=field('systemTheme').checked
 if(id===63)resetCountdown()
 codeCountdown()
 if(oldScreen===id){
  if($('.inbox .list'))$('.inbox .list').scrollTop=listTop
  if($('.thread')&&$('.thread').dataset.thread===previousThread&&!active?.closest?.('.list'))$('.thread').scrollTop=threadTop
  const key=active?.dataset.action
  if(key)root.querySelector('[data-action="'+key+'"]')?.focus({preventScroll:true})
 }
 persist()
}
// Local contacts are append-only. Sorting, filtering and archiving never change their keys.
function archivedLocal(i){return i>=people.length&&i<people.length+s.contacts.length&&(!s.contacts[i-people.length][0]||s.localArchive?.includes(i-people.length))}
function hiddenPeople(){
 return s.contacts.filter((entry,j)=>!entry[0]||s.localArchive?.includes(j)).length
}
function addressMatches(item,address){
 return !!address&&['to','cc','bcc'].some(k=>String(item?.[k]||'').split(/[;,]/).some(v=>v.trim().toLowerCase()===address.toLowerCase()))
}
function localDependencies(j){
 const [,company,,address]=s.contacts[j],key='local:'+j
 const reasons=[]
 if(!s.unusedLocal?.includes(j))reasons.push('Historia kontaktu')
 if(company&&company!=='—')reasons.push('Firma · '+company)
 if(s.activities?.some(a=>a.localIndex===j))reasons.push('Zadania')
 if(s.manualGroups?.some(g=>g.members.includes(key)))reasons.push('Grupy')
 if(s.frozenMembers?.some(m=>m.key===key))reasons.push('Zatwierdzony skład')
 if(s.personOwners?.[key])reasons.push('Zmiana opiekuna')
 if(address&&s.letters?.some(l=>addressMatches(l,address)))reasons.push('Wysłane wiadomości')
 if(addressMatches(s.fields[14],address))reasons.push('Szkic')
 if(address&&s.unknown&&!s.resolution&&s.attemptTo?.toLowerCase()===address.toLowerCase())reasons.push('Nierozliczona próba')
 if(address&&directHold(address))reasons.push('Blokada adresu')
 return reasons
}
function directoryButton(index,name){
 if(limited()||delegate||s.withdrawn)return '<span class="directoryName">'+esc(name)+'</span>'
 const action=index<s.contacts.length?'openLocal:'+index:'openImported:'+(index-s.contacts.length)
 return btn(action,esc(name),'directoryName flat')
}
function localDirectoryAction(action,key){
 if(![5,58].includes(id)||limited()||delegate||s.withdrawn)return
 if(action==='openImported'||action==='saveImported'){
  const rec=s.importRows?.[Number(key)]
  if(!rec)return
  if(action==='openImported')return show('<div class="stack newRecord" data-imported="'+esc(rec[3])+'">'+
   heading('Kontakt z importu · '+esc(rec[0]))+row(esc(rec[1]),esc(rec[3]),rec[7]?tag('STOP'):'')+
   input('importedPhone','Telefon',rec[2],'tel')+'<small>Po zmianie telefonu kontakt pozostanie w bazie także po cofnięciu importu.</small>'+
   row(btn('close','Anuluj'),btn('saveImported:'+key,'Zapisz zmiany','primary'))+'</div>')
  if(!dialog.open||dialog.querySelector('[data-imported]')?.dataset.imported!==rec[3])return
  if(val('importedPhone')!==rec[2]){
   rec[2]=val('importedPhone')
   rec[4]=true
   notice('Zapisano telefon · '+rec[0])
  }
  dialog.close();return render()
 }
 const index=Number(key),entry=s.contacts[index]
 const label=esc(entry?.[0]||'')
 if(action==='localArchiveList'){
  return show(stack(heading('Archiwum kontaktów'),...(s.localArchive||[]).map(j=>
   row(esc(s.contacts[j][0]),esc(s.contacts[j][3]||s.contacts[j][2]),btn('restoreLocal:'+j,'Przywróć kontakt')))))
 }
 if(!entry?.[0])return
 const archived=archivedLocal(people.length+index)
 if(action==='restoreLocal'){
  if(!dialog.open||!archived)return
  s.localArchive=s.localArchive.filter(j=>j!==index)
  delete s.directoryGroup
  if(s.directoryFilters)delete s.directoryFilters[5]
 }else{
  if(archived)return
  if(action==='openLocal')return show('<div class="stack newRecord" data-local="'+index+'">'+
   heading('Edytuj kontakt · '+label)+input('name','Imię i nazwisko',entry[0])+
   input('newCompany','Firma',entry[1]==='—'?'':entry[1])+input('localRole','Stanowisko',s.localRoles?.[index]||'')+
   input('phone','Telefon',entry[2],'tel')+input('email','E-mail',entry[3],'email')+
   row(btn('close','Anuluj'),btn('updateLocal:'+index,'Zapisz zmiany','primary'))+
   '<small>Archiwizacja ukryje kontakt na liście i w grupach. Możesz go przywrócić. Zatwierdzony skład pozostanie bez zmian.</small>'+
   row(btn('archiveLocal:'+index,'Archiwizuj kontakt'),btn('removeLocal:'+index,'Usuń kontakt'))+'</div>')
  if(!dialog.open||dialog.querySelector('[data-local]')?.dataset.local!==key)return
  if(action==='removeLocal'||action==='confirmLocalRemoval'){
   const reasons=localDependencies(index)
   if(reasons.length)return show(stack(heading('Nie można usunąć · '+label),...reasons.map(esc),
    'Zachowaj historię i skorzystaj z archiwizacji.',btn('openLocal:'+index,'Wróć do kontaktu')))
   if(action==='removeLocal')return show('<div class="stack" data-local="'+index+'" data-removal>'+
    heading('Usunąć kontakt · '+label+'?')+esc(entry[3]||entry[2])+'<p>Tej operacji nie można cofnąć.</p>'+
    row(btn('close','Anuluj'),btn('confirmLocalRemoval:'+index,'Usuń trwale'))+'</div>')
   if(!dialog.querySelector('[data-removal]'))return
   // Leave an empty slot. Other contact keys, assignments and lists must not shift.
   s.contacts[index]=['','','','']
   s.contactSelection=(s.contactSelection||[]).filter(k=>k!=='local:'+index)
   s.unusedLocal=s.unusedLocal.filter(j=>j!==index)
   if(s.localRoles)delete s.localRoles[index]
   s.recentSearch=(s.recentSearch||[]).filter(k=>k!=='2|openLocal:'+index)
   dialog.close();render();notice('Usunięto kontakt');return
  }
  if(action==='updateLocal'){
   if(!contactReady(knownAddresses(entry)))return
   s.unusedLocal=s.unusedLocal?.filter(j=>j!==index)
   entry.splice(0,4,val('name'),val('newCompany')||'—',val('phone'),val('email'))
   s.localRoles??={};s.localRoles[index]=val('localRole')
  }else if(action==='archiveLocal'){
   s.unusedLocal=s.unusedLocal?.filter(j=>j!==index)
   s.localArchive??=[];s.localArchive.push(index)
   s.contactSelection=(s.contactSelection||[]).filter(k=>k!=='local:'+index)
  }else return
 }
 dialog.close();render()
 notice(({archiveLocal:'Przeniesiono do archiwum',restoreLocal:'Przywrócono kontakt',updateLocal:'Zapisano zmiany'})[action]+' · '+entry[0])
}
function directoryIdentity(i){
 if(i<people.length)return 'contact:'+i
 const index=i-people.length
 if(index<s.contacts.length)return 'local:'+index
 return 'import:'+s.importRows[index-s.contacts.length][3].trim().toLowerCase()
}
function personOwner(i){
 return s.personOwners?.[directoryIdentity(i)]||s.importRows?.[i-people.length-s.contacts.length]?.[9]||adam
}
function groupPicker(i,name){
 const key=directoryIdentity(i)
 return '<input type="checkbox" data-contact-key="'+esc(key)+'" aria-label="Wybierz: '+esc(name)+'" '+(s.contactSelection?.includes(key)?'checked':'')+'>'
}
function selectionStatus(){
 const rows=[...root.querySelectorAll('.crmList input[data-contact-key]')]
 const visible=rows.filter(el=>!el.closest('tr').hidden)
 const chosen=rows.filter(el=>el.checked)
 const hidden=chosen.filter(el=>el.closest('tr').hidden).length
 const toggle=$('#chooseVisible')
 toggle.disabled=!visible.length
 toggle.checked=!!visible.length&&visible.every(el=>el.checked)
 toggle.indeterminate=!toggle.checked&&visible.some(el=>el.checked)
 s.contactSelection=chosen.map(el=>el.dataset.contactKey)
 $('#selectedCount').textContent='Wybrano: '+chosen.length+(hidden?' · poza filtrem: '+hidden:'')
 for(const b of root.querySelectorAll('.selectionTools button'))b.disabled=!chosen.length
}
function manualGroups(){
 if(!s.manualGroups?.length)return ''
 const known=new Set([...people,...s.contacts,...(s.importRows||[])].map((_,i)=>archivedLocal(i)?null:directoryIdentity(i)).filter(Boolean))
 return s.manualGroups.map((g,i)=>btn('manualGroup:'+i,esc(g.name)+' ('+g.members.filter(k=>known.has(k)).length+')',s.manualGroup===i?'current':'')).join('')
}
function segmentAddress(i){
 if(i<people.length)return contactMail(i)||''
 const index=i-people.length
 return (index<s.contacts.length?s.contacts[index]:s.importRows?.[index-s.contacts.length])?.[3]||''
}
function filterSegment(){
 const group=s.manualGroups?.[s.manualGroup]
 const members=group?new Set(group.members):null
 const rules=[
  ['country','Kraj',tr=>tr.cells[2].textContent],
  ['language','Język',tr=>tr.cells[3].textContent],
  ['addressFilter','Adres e-mail',tr=>segmentAddress(tr.sectionRowIndex)?'Z adresem':'Bez adresu']
 ].map(([key,label,read])=>({key,label,read,value:val(key)})).filter(r=>r.value!=='Wszystkie')
 const any=val('segmentMode')==='Dowolny warunek'
 const excluded=[]
 root.querySelectorAll('tbody tr').forEach(tr=>{
  const outside=archivedLocal(tr.sectionRowIndex)||!!members&&!members.has(directoryIdentity(tr.sectionRowIndex))
  const misses=rules.filter(r=>r.value!==r.read(tr))
  tr.hidden=outside||!!misses.length&&(!any||misses.length===rules.length)
  if(tr.hidden&&!outside){
   const name=tr.cells[0].querySelector('a,.directoryName')?.textContent
   excluded.push(row(ava(name||'—'),stack(esc(name||'—'),'<small>'+misses.map(r=>r.label+' · '+esc(r.read(tr)||'brak')).join(', ')+'</small>')))
  }
 })
 const rows=[...root.querySelectorAll('tbody tr:not([hidden])')]
 if(!$('#segmentCount'))return
 $('#segmentCount').textContent=(group?group.name+' · ':'')+'Dopasowane kontakty: '+rows.length
 const addresses=rows.filter(tr=>segmentAddress(tr.sectionRowIndex)).length
 const selected=new Set(rows.map(tr=>directoryIdentity(tr.sectionRowIndex)))
 const frozen=s.frozenMembers
 const baseline=frozen?.every(r=>r.key)?new Map(frozen.map(r=>[r.key,r])):null
 const normalized=value=>(value||'').trim().toLowerCase()
 const changes=baseline?rows.flatMap(tr=>{
  const i=tr.sectionRowIndex,old=baseline.get(directoryIdentity(i)),address=segmentAddress(i)
  if(!old||normalized(old.address)===normalized(address))return []
  const name=tr.cells[0].querySelector('a,.directoryName')?.textContent
  return ['<p><b>'+esc(name)+'</b><br>'+esc(old.address||'Bez adresu')+' → '+esc(address||'Bez adresu')+'</p>']
 }):[]
 const counter=(label,value)=>between('<span>'+label+'</span>','<b>'+value+'</b>')
 const differences=baseline?stack(heading('Od zatwierdzenia'),
  counter('Nowe dopasowania',String([...selected].filter(k=>!baseline.has(k)).length)),
  counter('Poza filtrem',String([...baseline.keys()].filter(k=>!selected.has(k)).length)),
  changes.length?'<details class="segmentChanges"><summary>Zmiana adresu: '+changes.length+'</summary>'+changes.join('')+'</details>':'',
  tag('Stały skład: '+frozen.length)):''
 $('#segmentBreakdown').innerHTML=stack(counter('Z adresem e-mail',String(addresses)),counter('Bez adresu',String(rows.length-addresses)),differences,
  counter('Warunki',String(rules.length)),
  rules.length?stack('<strong>'+esc(val('segmentMode'))+'</strong>',...rules.map(r=>between(r.label,esc(r.value)))):'',
  excluded.length?'<details class="segmentExcluded"><summary>Wykluczenia ('+excluded.length+')</summary>'+excluded.join('')+'</details>':'',
  '<small>Dopasowanie nie zastępuje kontroli blokad.</small>')
 $('#segmentSample').innerHTML=rows.length?rows.slice(0,4).map(tr=>{
  const i=tr.sectionRowIndex
  const name=tr.cells[0].querySelector('a,.directoryName')?.textContent
  return row(ava(name),stack(esc(name),'<small>'+esc(segmentAddress(i)||'Bez adresu')+'</small>'))
 }).join(''):'Brak wyników. Zmień kraj lub język.'
}
document.addEventListener('change',e=>{
 if(id===16&&e.target.matches('#pastAll,[data-past-check]')){
  if(e.target.id==='pastAll')for(const el of pastBoxes())el.checked=e.target.checked
  updatePastSelection()
  return
 }
 if(id===49&&e.target.matches('.roleDesk input[type=checkbox]')){
  const matrix=Object.fromEntries([...root.querySelectorAll('.roleDesk input[type=checkbox]')].map(control=>[control.name,control.checked]))
  const preview=root.querySelector('#rolePreview')
  preview.innerHTML=rolePreview(roleRights(matrix))
  preview.classList.toggle('changed',roleRights(matrix).join()!==roleRights().join())
  return
 }
 if(id===1&&e.target.name==='inboxAccount'){
  const account=e.target.value
  s.inboxAccount=mailboxes().includes(account)?account:''
  s.afterSend=null
  listMode=true;taskMode=false;render()
  history.replaceState(history.state,'',mailURL(s.thread))
  field('inboxAccount')?.focus()
  return
 }
 if(id===36&&e.target.name==='rulePeriod'&&!delegate&&!limited()){
  s.rulePeriod=e.target.value
  render();field('rulePeriod')?.focus();return
 }
 if(id===37&&e.target.name==='reportSender'&&!delegate&&!limited()){
  s.reportSender=accounts().includes(e.target.value)?e.target.value:''
  render();field('reportSender')?.focus();return
 }
 if(id===30&&e.target.name==='dealSize'){
  const size=Number(e.target.value)
  if(![10,15,25].includes(size))return
  const key=root.querySelector('.dealList td button.current')?.dataset.action.slice('pickDeal:'.length)
  s.dealSize=size;s.salesOffset=0;s.dealAnchor=key
  render();field('dealSize')?.focus();return
 }
 if(id===30&&e.target.matches('#compareVisible,[data-compare-deal]')){
  const chosen=new Set(s.comparedDeals||[])
  const targets=e.target.id==='compareVisible'?root.querySelectorAll('[data-compare-deal]'):[e.target]
  for(const el of targets){
   el.checked=e.target.checked
   if(el.checked)chosen.add(el.dataset.compareDeal)
   else chosen.delete(el.dataset.compareDeal)
  }
  s.comparedDeals=[...chosen]
  dealSelectionSummary();persist();return
 }
 if(id===5&&e.target.matches('#chooseVisible,[data-contact-key]')){
  if(e.target.id==='chooseVisible')for(const el of root.querySelectorAll('tr:not([hidden]) input[data-contact-key]'))el.checked=e.target.checked
  selectionStatus();persist();return
 }
 if(id===53&&e.target.name==='publicLanguage'){
  const cancelled=!!root.querySelector('[data-cancelled]')
  s.publicLanguage=e.target.value
  persist()
  root.innerHTML=optOutView(cancelled)
  field('publicLanguage').focus()
  return
 }
 if(id===61&&e.target.name==='loginLanguage'){
  const email=field('email').value,password=field('password').value
  s.loginLanguage=e.target.value;persist();render()
  field('email').value=email;field('password').value=password;field('loginLanguage').focus()
  return
 }
 if(id===17&&e.target.name==='match')previewMatch()
 if(id===8&&['country','language','addressFilter','segmentMode'].includes(e.target.name))filterSegment()
 if(id===38&&!s.workspace&&['sender','opsDays','opsOwner'].includes(e.target.name)){
  s.opsOwner=val('opsOwner');s.opsBox=val('sender');s.opsDays=parseInt(val('opsDays'),10);render();field(e.target.name)?.focus()
 }
})
// Retain a row reference across re-renders of a stacked detail panel.
let panelOrigin=null
const detailTargets={
 3:{person:'.results>aside'},
 4:{agendaItem:'.todayDesk>aside'},
 67:{agendaItem:'.nightDesk>aside'},
 6:{firm:'.crmList>aside'},
 11:{pickDefinition:'.definitionDesk>aside'},
 18:{campaignRow:'.campaignDirectory>aside'},
 21:{qualificationRow:'.qualification>aside'},
 28:{libraryPick:'.templates .module>aside'},
 30:{pickDeal:'.dealList>aside'},
 54:{inspectService:'.systemDesk>aside'},
 26:{pickBatch:'.dispatchRows>aside',batch:'.dispatchRows>aside',queueInfo:'.dispatchRows>aside'},
 43:{inspectBox:'.accountDesk .inspector'},
 47:{domainRow:'.domainDesk>aside'},
 50:{auditItem:'.auditDesk>aside'},
 39:{salesAmount:'.salesAmount'},
 52:{pickTls:'.tlsDesk>section:nth-of-type(2)'},
 55:{pickPair:'.backupDesk .stack:has(>.pairSummary)'}
}
function attachPanelReturn(focus=false){
 if(!panelOrigin)return
 const {selector,action,index}=panelOrigin
 const panel=root.querySelector(selector)
 const origin=root.querySelectorAll('[data-action="'+action+'"]')[index]
 root.querySelector('.detailBack')?.remove()
 if(!panel||!origin?.getClientRects().length){
  panelOrigin=null
  return
 }
 const host=panel
 if(!matchMedia('(max-width:760px)').matches){
  if(focus){
   host.tabIndex=-1
   host.focus({preventScroll:true})
   const bounds=host.getBoundingClientRect()
   if(bounds.top>=innerHeight||bounds.bottom<=0)host.scrollIntoView({block:'start'})
  }
  return
 }
 const back=document.createElement('button')
 back.type='button'
 back.className='detailBack'
 back.textContent=agendaDE()&&[4,67].includes(id)?'← Zurück zur Zeile':'← Wróć do wiersza'
 back.addEventListener('click',returnToRecord)
 host.prepend(back)
 if(focus){
  back.focus({preventScroll:true})
  back.scrollIntoView({block:'start',inline:'nearest'})
 }
}
function returnToRecord(){
 if(!panelOrigin)return
 const {action,index}=panelOrigin
 panelOrigin=null
 if(id===39&&action.startsWith('salesAmount:')){
  delete s.salesAmount
  delete s.salesAmountIndex
  persist()
  render()
 }
 root.querySelector('.detailBack')?.remove()
 const origin=root.querySelectorAll('[data-action="'+action+'"]')[index]
 if(!origin?.getClientRects().length)return focusContent()
 origin.focus({preventScroll:true})
 origin.scrollIntoView({block:'center',inline:'nearest'})
}
function reveal(selector){
 const el=$(selector)
 if(!el)return
 el.classList.remove('arrive')
 void el.offsetWidth
 el.classList.add('arrive')
}
let searchTarget=''
function focusSearchTarget(){
 const dest=searchTarget
 searchTarget=''
 if(id!==58||!dest||delegate||limited()||s.workspace)return
 const target=dest==='notify'?root.querySelector('.searchDesk aside h2'):field('local')
 if(!target)return
 if(dest==='notify')target.tabIndex=-1
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'center',inline:'nearest'})
}
function navigate(){
 panelOrigin=null;const previous=id;dialog.close()
 const moveFocus=previous&&document.activeElement!==document.body
 const params=new URLSearchParams(location.hash.split('?')[1])
 const box=params.get('box')
 s.inboxAccount=location.hash.startsWith(url(1))&&box!==null?mailboxes()[Number(box)]||'':''
 taskMode=location.hash===url(66);listMode=false;s.thread=Number(new URLSearchParams(location.hash.split('?')[1]).get('list')||0);if(location.hash===url(1)+'?drafts=1'){s.view='Szkice';listMode=true}else if(location.hash.endsWith('?sent=1')){s.view='Wysłane';listMode=true}else if(location.hash.startsWith(url(1))){if(!mailIds.includes(s.thread))s.thread=0;if(!location.hash.includes('?')||!mailbox(s.view||s.folder).includes(s.thread))s.view=conversation(s.thread).folder};render();reveal(id===1?'.thread':'.networkDesk, .grid, .workspace, .auth, .board');root.tabIndex=-1;if(moveFocus)root.focus({preventScroll:true});window.scrollTo(0,0)
 if(id===62&&s.recovery&&s.usedBackup&&field('code')){
  field('code').setAttribute('aria-invalid','true')
  field('code').focus({preventScroll:true})
 }
 if(previous===14&&id===1)root.querySelector('a[href^="'+url(14)+'?person="]')?.focus()
 if([4,67].includes(id)&&[26,27,43].includes(previous))root.querySelector('tr.chosen [data-action^="agendaItem:"]')?.focus()
 if([1,2,7,14].includes(previous)&&id===3)root.querySelector('.results tr.selected button')?.focus()
 focusSearchTarget()
}
if(!session.blocked)window.onhashchange=navigate
window.addEventListener('pagehide',()=>{
 const thread=$('.inbox>.thread')
 if(id!==1||!thread||!thread.clientHeight||delegate||limited())return
 s.mailScroll={person:s.thread,folder:s.view||s.folder,width:thread.clientWidth,top:thread.scrollTop,list:$('.inbox>.list').scrollTop}
 persist()
})
function recoverMailScroll(){
 const position=s.mailScroll
 if(!position)return
 delete s.mailScroll
 persist()
 const thread=$('.inbox>.thread')
 if(performance.getEntriesByType('navigation')[0]?.type!=='reload'||id!==1||!thread||
    s.thread!==position.person||(s.view||s.folder)!==position.folder||thread.clientWidth!==position.width)return
 thread.scrollTop=position.top
 $('.inbox>.list').scrollTop=position.list
}
let paired
function action(a,k){
 if(['draftDevices','newDrafts','joinDrafts','refreshDrafts','endDrafts','takeDrafts','keepDrafts'].includes(a)){
  if(delegate||team||limited()||s.workspace||![1,66].includes(id)||currentId()!==0)return
  return paired?.action(a)
 }
 if(s.workspace){
  if(id===64&&['register','showPassword','showRepeat'].includes(a))return extra(a,k)
  if(a==='demo'){delete s.workspace;persist();location.hash=url(4);render();return}
  return emptyOrg().action(a,k)
 }
 const creating=a==='saveTask'&&[31,32].includes(id)&&dialog.open&&dialog.querySelector('[data-new-call]')
 const i=creating?Number(creating.dataset.newCall):currentId()
 if(creating&&(id===31&&!offerCallProposal()||limited()||delegate||s.withdrawn||!mailIds.includes(i)||conversation(i).task))return notice('Sprawdź dostęp i aktywne zadania.')
 const c=conversation(i)

 const previousHash=location.hash
 switch(a){
 case 'linkTask':return peerCommand('linkTask',{key:conversation(+k).task?.key})
 case 'peerSend':if(!s.peerDraft?.trim())return notice('Wpisz treść odpowiedzi.');return peerCommand('send',{body:s.peerDraft,version:+field('peerDraft').dataset.version})
 case 'peerMatch':return peerCommand('match',{key:peerState?.records?.[+k]?.key})
 case 'peerWithdraw':return peerCommand('withdraw')
 case 'refreshPeer':delete s.draftVersion;if(team.remote)return render();team.postMessage({kind:'ready'});return
 case 'cancelDefinition':case 'refreshField':delete s.berthDraft;persist();render();return
 case 'newDefinition':
  if(id===11&&!limited()&&!delegate&&!s.withdrawn)newDefinition()
  return
 case 'createDefinition':{
  if(id!==11||!dialog.open||limited()||delegate||s.withdrawn)return
  const label=val('defLabel'),key=val('defKey'),type=val('defType')
  if(!label||label.length>60)return notice('Wpisz etykietę do 60 znaków.')
  if(!/^[a-z][a-z0-9_]{0,39}$/.test(key))return notice('Zacznij od małej litery. Użyj liter a–z, cyfr i podkreślenia.')
  const defs=definitions()
  if(defs.some(([name,k])=>k===key||name.toLocaleLowerCase('pl')===esc(label).toLocaleLowerCase('pl')))return notice('Ta etykieta lub klucz już istnieje.')
  if(!customTypes.includes(type))return
  const options=type==='Tak / Nie'?['Tak','Nie']:type==='Lista wyboru'?val('defChoices').split('\n').map(x=>x.trim()).filter(Boolean):null
  if(options&&(options.length<2||new Set(options.map(x=>x.toLocaleLowerCase('pl'))).size!==options.length))return notice('Wpisz co najmniej dwie różne opcje bez powtórzeń.')
  s.customDefs??=[]
  s.customDefs.push({key,label,type,options})
  s.defIndex=defs.length;delete s.defFilter;delete s.log[11];dialog.close();break
 }
 case 'sortDefinition':
  if(id!==11||!(/^[0-3]$/).test(k))return
  s.defReverse=s.defOrder===+k?!s.defReverse:+k===3
  s.defOrder=+k
  definitionOrder();persist();return
 case 'pickDefinition':s.defIndex=+k;delete s.log[11];break
 case 'renameField':{
  const revision=+root.querySelector('[data-revision]').dataset.revision,name=val('sharedName')
  if(!name)return notice('Podaj nazwę pola.')
  if(delegate)return peerCommand('label',{name,revision})
  if(revision!==(s.sharedField?.revision||0))return notice('Konflikt edycji. Odczytaj aktualną wersję.')
  s.sharedField={name,revision:revision+1}
  if(s.berthDraft)Object.assign(s.berthDraft,s.sharedField)
  shareState();break
 }
 case 'grantSchedule':if(delegate||!team)return;s.shareSchedule=!s.shareSchedule;shareState();break
 case 'grantReport':
  if(delegate||!team||!['all','limited','none'].includes(k))return
  s.reportAccess=k;shareState();break
 case 'grantMail':s.shareMail=!s.shareMail;s.allowReply=false;shareState();break
 case 'grantReply':
  if(!team?.remote||delegate||!s.shareMail||s.lockPeer)return
  s.allowReply=!s.allowReply;shareState();break
 case 'lockPeer':s.lockPeer=!s.lockPeer;s.allowReply=false;shareState();publishTasks();break
 case 'close':return dialog.close()
 case 'profiles':return show(stack(heading('Próba w dwóch profilach'), 'Wyłącznie dane przykładowe. Lokalny serwer Vite przechowuje stan przez 30 minut. Kod daje dostęp do widoku Ewy.',team?.remote?stack(input('peerCode','Kod profilu Ewy',team.invite,'text','readonly'),btn('closeProfiles','Zakończ próbę')):stack(btn('beginProfiles','Nowa próba jako Adam'),input('peerCode','Kod profilu Ewy'),btn('joinProfiles','Dołącz jako Ewa'))))
 case 'beginProfiles':case 'joinProfiles':{
  const code=a==='joinProfiles'?val('peerCode'):''
  if(team||delegate||a==='joinProfiles'&&!code)return notice('Sprawdź kod profilu.')
  return beginProfiles(code).catch(()=>notice('Sprawdź kod i dostępność lokalnego serwera Vite.'))
 }
 case 'closeProfiles':return team?.remote&&team.close()
 case 'agendaLocale':
  if(![4,67].includes(id)||delegate||limited())return
  dialog.close()
  s.agendaDE=!s.agendaDE
  render()
  root.querySelector('header [data-action=menu]')?.focus()
  return
 case 'goPage':{
  if(delegate||limited()||!dialog.open||!dialog.querySelector('.pageShortcuts')||!routes[+k-1])return
  dialog.close()
  location.hash=url(+k)
  return
 }
 case 'pinPage':{
  if(delegate||limited()||!dialog.open||!dialog.querySelector('.pageShortcuts'))return
  const pinned=s.pinnedPages||[]
  s.pinnedPages=pinned.includes(id)?pinned.filter(n=>n!==id):[...pinned,id]
  persist()
  dialog.querySelector('.pageShortcuts').outerHTML=pageShortcuts()
  dialog.querySelector('[data-action=pinPage]').focus()
  return
 }
 case 'menu':if(limited()&&!delegate)return show(stack(link(32,'Moje zadania'),link(59,'Konto'),btn('role','Wróć do widoku Adama')))
 if(delegate)return show(stack(team?.remote?btn('closeProfiles','Opuść próbę'):'',link(32,'Moje zadania'),link(59,'Konto'),link(1,'Rozmowa'),link(11,'Etykiety'),link(49,'Delegacja')));return show(pageShortcuts()+(paired||team?.remote?btn('profiles','Dwa profile przeglądarki'):'')+(team?.remote?'':btn('pair','Otwórz zadania Ewy w drugiej karcie'))+btn('role','Widok: '+s.role)+' '+btn('reset','Resetuj symulację')+([4,67].includes(id)?btn('agendaLocale',agendaDE()?'Agenda · Polski':'Agenda · Deutsch'):'')+'<hr><small>Katalog demonstracyjny · 67 ekranów</small>'+screenFinder())
 case 'pair':{
  const token=shared?room:crypto.randomUUID()
  const address=location.pathname+'?room='+token
  if(!shared){
   try{sessionStorage.setItem('maillido-f2:'+token+':adam',JSON.stringify(s))}
   catch{return notice('Nie udało się zapisać profilu. Nie otwarto drugiej karty.')}
   location.replace(address+location.hash)
  }
  window.open(address+'&view=ewa'+url(32),'_blank','noopener')
  return
 }
 case 'reset':if(delegate)return;paired?.reset();for(const key of Object.keys(s))delete s[key];Object.assign(s,structuredClone(initial));shareState();publishTasks();location.hash=url(1);break
 case 'role':if(team||delegate)return notice('Role są przypisane do osobnych kart.');switchPreviewRole();taskMode=false;location.hash=url(32);break
 case 'new':{
  if(limited()||delegate)return
  const proposed=[1,66].includes(id)?currentId():[2,7].includes(id)?Number(new URLSearchParams(location.hash.split('?')[1]).get('person')):null
  const person=mailIds.includes(proposed)?proposed:null
  const options=mailIds.map(j=>'<option value="'+j+'" '+(person===j?'selected':'')+'>'+esc((j?customer(j):directoryName())+' · '+contactMail(j))+'</option>')
  return show('<div class="stack newRecord">'+heading('Nowe')+
   row(btn('newAddress','Kontakt'),btn('startFirm','Firma'),link(19,'Kampania'),link(34,'Spotkanie'))+
   '<label>Kontakt do wiadomości, szansy lub zadania<select name="newTarget"><option value="">Wybierz osobę</option>'+options.join('')+'</select></label>'+
   row(btn('newAction:mail','Wiadomość'),btn('newAction:deal','Szansa sprzedaży'),btn('newAction:call','Zadanie'))+
   '<p role="alert"></p></div>')
 }
 case 'startFirm':
  if(limited()||delegate)return
  delete s.firmIndex;delete s.fields[6];location.hash=url(6);break
 case 'newAddress':{
  if(limited()||delegate)return
  const index=Number(new URLSearchParams(location.hash.split('?')[1]).get('person'))
  const company=id===7?audience[index]?.company||'':id===1||id===66?currentId()?people[currentId()][1]:s.affiliation||'Port':''
  return show('<div class="stack newRecord">'+heading('Nowy kontakt')+input('name','Imię i nazwisko')+
   input('newCompany','Firma',company)+input('phone','Telefon','','tel')+input('email','E-mail','','email')+
   btn('saveAddress','Dodaj kontakt','primary')+'</div>')
 }
 case 'saveAddress':{
  if(!dialog.open||!field('newCompany')||limited()||delegate)return
  if(s.withdrawn)return show(heading('Delegacja cofnięta · kontakt nie został dodany'))
  if(!contactReady(knownAddresses()))return
  s.unusedLocal??=[];s.unusedLocal.push(s.contacts.length)
  s.contacts.push([val('name'),val('newCompany')||'—',val('phone'),val('email')])
  delete s.directoryGroup
  if(s.directoryFilters)delete s.directoryFilters[5]
  notice('Dodano kontakt · '+val('name'))
  location.hash=url(5);break
 }
 case 'newAction':{
  if(!dialog.open||!field('newTarget')||limited()||delegate)return
  const recipient=val('newTarget')
  const target=Number(recipient)
  if(recipient===''||!mailIds.includes(target)){
   dialog.querySelector('[role=alert]').textContent='Wybierz osobę i sprawdź jej adres.'
   return field('newTarget').focus()
  }
  if(k==='mail'){
   if(s.fields[14]||s.compose||s.attached)return show(stack(heading('Masz otwarty szkic'), 'Zachowano odbiorców i treść. Nie zmieniono adresu.',link(14,'Wróć do szkicu')))
   s.fields[14]={to:contactMail(target),subject:''}
   location.hash=url(14);break
  }
  const actionIndex=k==='deal'?0:1
  quickDialog(target,actionIndex,conversation(target))
  const confirm=dialog.querySelector('[data-action^="quickSave:"]')
  if(confirm)confirm.dataset.action='newCommit:'+target+'-'+actionIndex
  dialog.querySelector('.stack').classList.add('newRecord')
  dialog.querySelector('.stack').insertAdjacentHTML('beforeend','<p role="alert"></p>')
  return
 }
 case 'newCommit':{
  const [target,n]=k.split('-').map(Number)
  if(!dialog.open||!mailIds.includes(target)||![0,1].includes(n)||limited()||delegate)return
  return commitQuick(target,n,conversation(target))
 }
 case 'search':case 'notify':
  searchTarget=a
  if(id===58)return focusSearchTarget()
  location.hash=url(58);break
 case 'findInFolder':{
  if(id!==1||delegate||limited()||s.withdrawn)return notice('Brak dostępu do wyszukiwania.')
  const folder=s.view||s.folder
  const matches=mailbox(folder).map(i=>{
   const [person,company,subject]=people[i]
   return '<a class="folderMatch" href="'+mailURL(i)+'">'+stack('<b>'+esc(person)+' · '+esc(company)+'</b>',esc(subject),'<small>'+esc(contactMail(i))+'</small>')+'</a>'
  })
  show(stack(heading('Rozmowy · '+esc(folder)),esc(s.inboxAccount||'Wszystkie skrzynki'),input('folderQuery','Osoba, firma, temat lub adres','','search','autocomplete="off"'),'<div id="folderCount" aria-live="polite">Wyniki: '+matches.length+'</div><div class="folderMatches">'+matches.join('')+'</div>'))
  field('folderQuery').focus()
  return
 }
 case 'folders':return show($('.side').innerHTML)
 case 'folder':s.afterSend=null;s.view=['Do odpowiedzi','Nieprzypisane','Moje','Czekam na klienta','Czekam na zespół','Odłożone','Odebrane','Wysłane','Szkice','Zaplanowane','Archiwum','Kosz'][+k];s.thread=0;listMode=true;break
 case 'inbox':s.view='Odebrane';s.thread=0;break
 case 'list':listMode=true;taskMode=false;break
 case 'mailSize':s.mailSize=s.mailSize===4?12:4;break
 case 'mailPage':location.hash=mailURL(mailbox(s.view||s.folder)[+k*(s.mailSize||12)]);break
 case 'draftPrice':
  if(!c.priceRequested||c.priceSent||c.pendingMaterial)return
  if(s.retired||s.withdrawn||s.blockedPeople?.includes(i))return notice('Sprawdź dostęp do cennika i kontaktu.')
  c.pendingMaterial='Cennik_v2.pdf'
  c.draft=[c.draft,'W załączeniu przesyłam zamówiony cennik.'].filter(Boolean).join('\n\n')
  break
 case 'checkPrice':
  if(c.priceSent&&c.folder==='Czekam na klienta')c.checkPrice=true
  break
 case 'quickMenu':return show(stack(heading('Szybkie działania'),...quickKinds.map((label,n)=>btn('quickPick:'+n,label+(c.quick?.[n]?' · zapisano':'')))))
 case 'quickPick':return quickDialog(i,+k,c)
 case 'quickSave':return commitQuick(i,+k,c)
 case 'next':{
   const pending=s.afterSend
   s.afterSend=null
   if(pending?.from===i&&mailbox(pending.folder).includes(pending.next)){
    s.view=pending.folder
    location.hash=mailURL(pending.next)
    break
   }
   const ids=mailbox(s.view||s.folder)
   if(ids.length<2)return notice('To jedyna rozmowa w tym folderze.')
   location.hash=mailURL(ids[(ids.indexOf(i)+1)%ids.length]);break
 }
 case 'dismiss':if(!limited())s.letters[k].done=true;break
 case 'letter':{
  const letter=sentLetters()[+k]
  return show(stack(heading(esc(letter.subject)),tag('Wysłane · symulacja'),list(['Od',esc(letter.sender)],['Reply-To',esc(letter.reply||letter.sender)],['Do',esc(letter.to)],['DW',esc(letter.cc||'—')],['UDW',esc(letter.bcc||'—')]),'<p class="messageBody">'+esc(letter.body)+'</p>',esc(letter.signature),letter.attachment?attachmentLink(letter):'',letter.remind?mint(esc(letter.done?'Kontrola zamknięta':letter.remind)):''))
 }
 case 'replyText':return editReply(k)
 case 'expand':return show(stack(heading('Odpowiedź · '+customer(i)),list(['Od',esc(threadMailbox(i))],['Do',esc(contactMail(i))]),c.pendingMaterial?tag(esc(c.pendingMaterial)):'',area('draft','Treść',c.draft),replyTools(),btn('send','Wyślij','primary')))
 case 'agendaDate':
  s.calendarDate=shiftDate(agendaDate,+k)
  s.week=monday(s.calendarDate);delete s.monthPage
  s.plannerMode='day';location.hash=url(33);break
 case 'week':
  s.calendarDate=+k?shiftDate(s.calendarDate||s.week||'2025-01-20',+k):'2025-01-21'
  s.week=monday(s.calendarDate);delete s.monthPage
  render();root.querySelector('[data-action="week:'+k+'"]')?.focus();return
 case 'plannerMonth':case 'monthPage':{
  const cur=s.monthPage||((s.calendarDate||s.week||'2025-01-20').slice(0,8)+'01')
  const target=new Date(cur+'T12:00Z')
  target.setUTCMonth(target.getUTCMonth()+Number(k))
  if(target.getUTCFullYear()<2||target.getUTCFullYear()>9998)return
  s.monthPage=dateKey(target)
  if(s.plannerMode==='month'){
   s.calendarDate=s.monthPage;s.week=monday(s.calendarDate)
  }
  render();root.querySelector('[data-action="'+a+':'+k+'"]')?.focus();return
 }
 case 'calendarDate':
  s.calendarDate=k;s.week=monday(k);delete s.monthPage
  render();root.querySelector('[data-action="calendarDate:'+k+'"]')?.focus();return
 case 'plannerDay':
  s.calendarDate=k;s.week=monday(k);delete s.monthPage;s.plannerMode='day'
  render();root.querySelector('[data-action="plannerMode:day"]')?.focus();return
 case 'plannerMode':
  if(k==='month'&&s.monthPage){
   s.calendarDate=s.monthPage;s.week=monday(s.calendarDate)
  }
  s.plannerMode=k;break
 case 'meet':openMeeting(k);break
 case 'suggestedCall':
  if(id===31){
   if(!offerCallProposal()||!root.querySelector('.offerProposal'))return
   show('<section data-new-call="0">'+heading('Telefon · '+esc(directoryName()))+taskForm()+'</section>')
   field('number').focus();return
  }
  if(id!==33||delegate||limited()||s.withdrawn||s.task||!agendaEntries()[0].call)return
  show(stack(heading('Telefon · '+esc(directoryName())),taskForm()))
  field('number').focus();return
 case 'openJob':delete s.callScope;s.activeJob=+k;location.hash=url(32);break
 case 'step':{
  const activity=s.activities?.[k]
  if(!activity||delegate||limited()&&activity.owner!==ewa)return
  activity.done=!activity.done;break
 }
 case 'localJob':case 'addLocalJob':{
  const person=s.contacts[+k]
  if(id!==32||limited()||delegate||s.withdrawn||!person||archivedLocal(people.length+Number(k)))return
  if(a==='localJob')return show('<div class="stack newRecord" data-job="'+k+'">'+heading('Zadanie · '+esc(person[0]))+
   esc(person[3]||person[2])+input('jobTitle','Co trzeba zrobić?')+select('jobOwner','Wykonawca',team?[adam]:[adam,ewa],adam)+
   (team?'<small>W sesji między profilami dostępne są tylko własne zadania kontaktów.</small>':'')+
   input('jobDate','Data','','date')+input('jobTime','Godzina','10:00','time')+
   '<span role="alert"></span>'+btn('addLocalJob:'+k,'Zapisz zadanie','primary')+'</div>')
  if(!dialog.open||dialog.querySelector('[data-job]')?.dataset.job!==k)return
  if(!val('jobTitle')||!val('jobDate')||!val('jobTime')||![adam,...(team?[]:[ewa])].includes(val('jobOwner')))return notice('Uzupełnij zadanie, wykonawcę i termin.')
  s.activities??=[]
  s.activities.unshift({localIndex:+k,step:val('jobTitle'),owner:val('jobOwner'),date:val('jobDate'),time:val('jobTime')})
  s.callScope=''
  break
 }
 case 'recordNote':
  if(!val('recordMemo'))return notice(agendaDE()?'Notiz eingeben.':'Wpisz treść notatki.')
  appendCaseNote(conversation(+k),val('recordMemo'),true);break
 case 'clearCases':
  for(const name of ['caseSearch','caseOwner','casePriority']){
   delete s[name]
   if(name==='caseSearch')field(name).value=''
   else field(name).selectedIndex=0
  }
  filterCases();persist();field('caseSearch').focus();return
 case 'callScope':
  if(id!==32||limited()||!['mine','assigned','team'].includes(k))return
  s.callScope=k==='team'?'':k
  render();root.querySelector('[data-action="callScope:'+k+'"]')?.focus();return
 case 'newCall':case 'chooseCall':{
  if(id!==32||limited()||delegate||s.withdrawn)return
  const allowed=mailIds.filter(n=>!conversation(n).task)
  if(a==='newCall')return show(stack(
   s.contacts.some((_,j)=>!archivedLocal(people.length+j))?stack(heading('Zadanie dla dodanego kontaktu'),
    ...s.contacts.flatMap(([name,,phone,email],j)=>archivedLocal(people.length+j)?[]:[btn('localJob:'+j,esc(name)+' · '+esc(email||phone))])):'',
   heading('Nowe zadanie · telefon'),
   allowed.length?'Wybierz osobę bez przypisanego telefonu.':'Wszystkie dostępne osoby mają już zadanie.',
   ...allowed.map(n=>btn('chooseCall:'+n,esc(n?people[n][0]:directoryName())+' · '+esc(n?people[n][1]:s.affiliation||'Port')))))
  if(!allowed.includes(+k))return notice('Sprawdź dostęp i aktywne zadania.')
  show('<section data-new-call="'+k+'">'+taskForm(+k).replace('id="access"','id="newCallAccess"')+'</section>')
  field('number').focus()
  return
 }
 case 'job':s.activeJob=+k;break
 case 'threadNote':
   if(!val('threadNote'))return notice('Wpisz notatkę.')
   appendCaseNote(c,val('threadNote'),true);notice('Notatka dodana do rozmowy');break
 case 'returnMail':wakeConversation(c);s.view=c.folder;break
 case 'markLabel':case 'markSave':case 'markStar':{
  if(![1,66].includes(id)||delegate||limited()||s.withdrawn||!mailIds.includes(i)||!inMailbox(threadMailbox(i)))return
  const mark=s.mailMarks?.[i]||{}
  if(a==='markLabel')return show(stack(heading(mobileText('Etykieta rozmowy','Unterhaltung beschriften')),
   esc(people[i][2]),input('threadLabel',mobileText('Moja etykieta','Meine Beschriftung'),mark.label||'','text','maxlength="32"'),
   '<small>'+mobileText('Puste pole usuwa etykietę.','Ein leeres Feld entfernt die Beschriftung.')+'</small>',
   row(btn('close',mobileText('Anuluj','Abbrechen')),btn('markSave:'+i,mobileText('Zapisz etykietę','Speichern'),'primary'))))
  if(a==='markSave'){
   if(!dialog.open||i!==+k||!field('threadLabel'))return
   mark.label=val('threadLabel').trim()
   dialog.close()
  }else mark.star=!mark.star
  s.mailMarks??={}
  if(!mark.star&&!mark.label)delete s.mailMarks[i]
  else s.mailMarks[i]=mark
  persist()
  for(const badge of root.querySelectorAll('.threadMarkText,[data-inbox-mark="'+i+'"]'))badge.innerHTML=threadBadge(i)
  root.querySelector('[data-action=markStar]')?.setAttribute('aria-pressed',String(!!mark.star))
  root.querySelector(a==='markStar'?'[data-action=markStar]':'[data-action=markLabel]')?.focus({preventScroll:true})
  return
 }
 case 'otherActions':return show((id===66?phoneActions():'')+$('.threadExtras').innerHTML)
 case 'task':if([2,35,36].includes(id))return show(taskForm());taskMode=true;break
 case 'focusContact':field('name')?.focus();return
 case 'phoneTab':
  if(id!==66||!['0','1','2'].includes(k))return
  root.querySelectorAll('.phoneTabs button').forEach((el,j)=>{
   el.setAttribute('aria-pressed',String(j===+k));$('#phonePanel'+j).hidden=j!==+k
  })
  return
 case 'discardPhone':case 'closeTask':taskMode=false;break
 case 'cancelTask':
   if(!c.task||c.task.result)return notice('Zadanie nie jest otwarte.')
   c.dismissedCall=true;delete c.task;publishTasks();if(c.folder==='Czekam na zespół')s.view=c.folder='Do odpowiedzi';break
 case 'saveTask':
   if(c.task?.result)return notice('Zadanie nie jest otwarte.')
   if(!callDeadline()||!val('number'))return notice(s.taskLanguage==='Deutsch'?'Termin und Telefonnummer eintragen.':'Uzupełnij termin i numer telefonu.')
   if(id===32&&agendaLevels.includes(val('jobPriority'))&&val('jobPriority')!==agendaPriority(i)){
    recordChange('Priorytet sprawy',customer(i),agendaPriority(i),val('jobPriority'))
    s.agendaPriorities??={}
    s.agendaPriorities[i]=val('jobPriority')
   }
   s.activeJob=i;c.task={key:crypto.randomUUID(),rule:val('owner')===ewa?c.task?.rule:undefined,number:val('number'),when:callDeadline(),owner:val('owner'),note:val('note'),result:c.task?.result}
   if(id===32&&s.callScope&&!scopedCalls(s.callScope).includes(i))delete s.callScope
   publishTasks();taskMode=false;notice((s.taskLanguage==='Deutsch'?'Aufgabe gespeichert · ':'Zadanie zapisane · ')+c.task.owner);break
 case 'result':{
  if(!c.task||c.task.result)return notice('Zadanie nie jest otwarte.')
  const value=val('outcome'),key=c.task.key
  if(!value||value.length>2000)return notice('Opisz wynik rozmowy. Maksymalnie 2000 znaków.')
  if(delegate&&team?.remote){
   if(pendingOutcomes.has(key))return notice('Oczekiwanie na potwierdzenie wyniku.')
   pendingOutcomes.add(key)
   const result=team.postMessage({kind:'result',key,i,value})
   Promise.resolve(result).then(accepted=>{
    if(!accepted)pendingOutcomes.delete(key)
    else if(pendingOutcomes.has(key))notice('Oczekiwanie na potwierdzenie wyniku.')
   })
   return
  }
  c.task.result=value
  if(delegate)team?.postMessage({kind:'result',key,i,value})
  c.folder='Do odpowiedzi';notice('Wynik przekazany Adamowi')
  break
 }
 case 'wait':c.folder=s.view='Czekam na zespół';break
 case 'deleteLetter':s.archiveFolder=0;c.removedLetter=true;c.removedAddress=contactMail(i);s.archivedKey=i+'-1';notice('Wiadomość w lokalnym koszu.');break
 case 'restoreLetter':conversation(+k).removedLetter=false;delete conversation(+k).removedAddress;break
 case 'archPick':s.archivedKey=k;break
 case 'archiveTab':
  s.archiveFolder=+k===1&&!mailIds.some(j=>conversation(j).folder==='Kosz'||conversation(j).removedLetter)?4:+k
  break
 case 'archFilter':s.archiveFolder=+k;break
 case 'pastPick':{
  const keys=pastMarked()
  s.pastPick=+k
  persist();render()
  for(const el of pastBoxes())el.checked=keys.includes(Number(el.dataset.pastCheck))
  updatePastSelection()
  root.querySelector('[data-action="pastPick:'+k+'"]')?.focus({preventScroll:true})
  return
 }
 case 'reviewPast':case 'confirmPast':{
  if(id!==16||delegate||limited()||s.withdrawn)return notice('Przywrócenie wymaga dostępu do skrzynki.')
  const keys=pastMarked()
  if(!keys.length||keys.some(key=>!pastLetters[key]||conversation(pastLetters[key][0]).recovered?.includes(key)))return notice('Sprawdź zaznaczenie.')
  if(a==='reviewPast')return show(stack(heading('Przywrócić zaznaczone listy?'),
   'Każdy list wróci do własnej rozmowy. Foldery i zadania pozostaną bez zmian.',
   ...keys.map(key=>{const [person,day,subject]=pastLetters[key];return between(esc(customer(person))+' · '+day+' sty',esc(subject))}),
   row(btn('close','Anuluj'),btn('confirmPast:'+keys.join('_'),'Przywróć listy ('+keys.length+')','primary'))))
  if(!dialog.open||keys.join('_')!==k)return
  dialog.close()
  keys.forEach(recoverLetter)
  s.archiveFolder=4
  delete s.pastPick
  notice('Przywrócono listy: '+keys.length)
  break
 }
 case 'pastRange':s.pastRange=+k;break
 case 'recoverPast':{
  if(id!==16||delegate||limited()||s.withdrawn||!pastLetters[+k])return notice('Przywrócenie wymaga dostępu do skrzynki.')
  recoverLetter(+k)
  s.archiveFolder=4
  delete s.pastPick
  notice('Przywrócono list w rozmowie. Folder i zadania bez zmian.')
  break
 }
 case 'resetMaterials':s.materialQuery='';field('local').value='';filterMaterials();persist();field('local').focus();return
 case 'folderFiles':{
  const files=libraryFiles()
  const folder=[...new Set(files.map(r=>r[5]).filter(f=>f!=='Kwarantanna'))][+k-1]
  s.materialFolder=+k;s.materialQuery='';s.fileIndex=folder?files.findIndex(r=>r[5]===folder):0
  break
 }
 case 'addMaterial':if(+k===s.fileIndex&&+k>2)approveAttachment(false,+k);break
 case 'openMaterial':dialog.close();location.hash=url(15)
 // fall through
 case 'fileRow':case 'file':
  if(a!=='fileRow'){s.materialQuery='';s.materialFolder=0}
  s.fileIndex=+k;break
 case 'archive':case 'trash':case 'delay':
   s.afterSend=null
   s.archiveFolder=0;c.archivedAddress=contactMail(i);s.archivedKey=i+'-0'
   c.folder=s.view={archive:'Archiwum',trash:'Kosz',delay:'Odłożone'}[a];break
 case 'newReply':if(c.remindAt||c.closedReason){wakeConversation(c);s.view=c.folder}s.changed=true;notice('Nadeszła odpowiedź. Przeczytaj ją przed wysłaniem.');break
 case 'unknown':s.attemptFilter='all';if(s.resolution)return notice('Próba już rozliczona.');s.attemptIndex=0;s.attemptTo??=s.mail;s.attemptSnapshot??={body:s.draft,address:s.mail,material:s.pendingMaterial||'',version:s.sequence||0};s.unknown=true;shareState();location.hash=url(27);break
 case 'send':
   if(inactiveAccount(threadMailbox(i)))return notice('Skrzynka jest nieaktywna.')
   if(dailyLimitReached(threadMailbox(i)))return notice('Wykorzystano dzienny limit skrzynki.')
   if(directHold(contactMail(i)))return notice('Wysyłka zablokowana · sprawdź kartę kontaktu.')
   if(['Kosz','Archiwum'].includes(c.folder))return notice('Przywróć rozmowę przed wysłaniem.')
   if(!i&&(s.unknown||sameResolvedAttempt(c.draft))){s.attemptIndex=0;s.attemptFilter='all';location.hash=url(27);break}
   if(!i&&s.changed){dialog.close();return show((s.messages?.length?'Nowa odpowiedź: '+esc(s.messages.at(-1)):'Marta: Proszę o potwierdzenie godziny.')+btn('ack','Przeczytano'))}
   if(!c.draft.trim()){field('draft').focus();return notice('Wpisz treść odpowiedzi.')}
   if(c.pendingMaterial&&(s.withdrawn||s.blockedPeople?.includes(i)||
     (c.pendingAddress&&contactMail(i)!==c.pendingAddress)||
     (c.pendingMaterial==='Cennik_v2.pdf'?s.retired:!quickDocuments(i).some(item=>item.file===c.pendingMaterial))))return notice('Materiał niedostępny. Sprawdź uprawnienia.')
   if(c.pendingMaterial==='Cennik_v2.pdf'){
    if(s.blockedPeople?.includes(i))return notice('Sprawdź blokadę kontaktu.')
    c.priceSent=c.pendingMaterial
   }
   if(c.pendingMaterial){c.sentMaterial=c.pendingMaterial;delete c.pendingMaterial;delete c.pendingAddress}
   deliver(c,c.draft,adam,threadMailbox(i));if(!i)paired?.changed();shareState();break
 case 'ack':s.changed=false;break
 case 'contactLog':root.querySelector('#contactLog').focus();return
 case 'call':
  show(stack(heading(esc(directoryName())),s.phone?esc(s.phone):'Brak numeru telefonu','Symulacja · bez połączenia',area('memo','Wynik rozmowy',s.callMemo||''),btn('note','Zapisz','primary')))
  field('memo').focus()
  return
 case 'note':if(!val('memo'))return notice('Wpisz notatkę.');appendCaseNote(s,dialog.open?'Rozmowa · '+val('memo'):val('memo'),true);delete s[dialog.open?'callMemo':'cardMemo'];break
 case 'campaignLog':{
  if(limited()||delegate||![3,20,37].includes(id))return
  const history=s.campaignHistory||[]
  return show(stack(heading('Historia kampanii · Porty'),history.length?
   table('Data i godzina|Wykonawca|Zdarzenie|Szczegóły',history.map(entry=>[esc(entry.time),esc(entry.actor||'—'),esc(entry.label),esc(entry.detail)])):
   'Brak nowych zdarzeń w tej symulacji.',link(20,'Przegląd kampanii')))
 }
 case 'pause':if(!s.campaign&&maintenanceLocked())return notice('Zakończ kontrolę aktualizacji przed wznowieniem.');s.openBatch=null;s.queueWeekday=null;s.queuePage=0;if(!s.campaign&&(s.broken||s.replyDown||s.edgeOff||pendingDecisions()||s.unknown||s.withdrawn))return notice('Sprawdź odbiór przed wznowieniem.');s.campaign=!s.campaign;delete s.checkedBatch;recordCampaignEvent(s.campaign?'Wznowiono':'Wstrzymano','Porty');break
 case 'hold':case 'resume':{
   const paused=new Set(s.paused||[])
   const {phase,records}=cohort(true)
   const targets=s.bulk.filter(k=>phase!=='complete'&&['Zaplanowano','Wysłano'].includes(records[k]?.status)&&paused.has(k)===(a==='resume'))
   if(a==='resume'&&(!s.campaign||s.broken||s.replyDown||s.edgeOff||s.withdrawn||s.unknown))return notice('Sprawdź kampanię i odbiór.')
   if(!targets.length)return notice('Brak kwalifikujących się odbiorców. Blokady pozostają aktywne.')
   targets.forEach(k=>a==='hold'?paused.add(k):paused.delete(k))
   s.paused=[...paused]
   recordCampaignEvent(a==='hold'?'Wstrzymano udziały':'Wznowiono udziały','Zmieniono: '+targets.length+' · pominięto: '+(s.bulk.length-targets.length))
   notice((a==='hold'?'Wstrzymano: ':'Wznowiono: ')+targets.length+' · Pominięto: '+(s.bulk.length-targets.length))
   s.bulk=[];break
 }
 case 'campaignRow':s.campaignRow=+k;break
 case 'clearCampaigns':
  delete s.campaignOwner;delete s.campaignQuery;delete s.campaignType;delete s.campaignState
  delete s.campaignRow
  render();field('campaignSearch').focus();return
 case 'filterCampaigns':
  s.campaignOwner=field('campaignOwner').selectedIndex?val('campaignOwner'):''
  s.campaignQuery=val('campaignSearch').trim().toLowerCase()
  s.campaignType=field('campaignType').selectedIndex?val('campaignType'):''
  s.campaignState=field('campaignState').selectedIndex?val('campaignState'):''
  delete s.campaignRow;break
 case 'startBatchCheck':{
  if(id!==26||s.withdrawn||limited()||delegate||s.checkedBatch||queueTab()!=='plan')return
  const {waiting,schedule}=weeklyPlan()
  const ids=waiting.filter(r=>schedule.has(r.i)&&String(1+schedule.get(r.i))+r.lang===k).map(r=>r.i)
  if(!ids.length)return notice('Partia nie jest już dostępna.')
  s.checkStartedAt=Date.now();s.checkedBatch=ids
  if(s.queueHistory)delete s.queueHistory.running
  persist();location.hash=url(26)+'?view=running';return
 }
 case 'endBatchCheck':delete s.checkedBatch;break
 case 'historyFilter':case 'historyReset':case 'historyPage':{
  const view=queueTab()
  if(id!==26||view==='plan'||limited()||delegate)return
  s.queueHistory??={}
  if(a==='historyFilter')s.queueHistory[view]={term:val('historyTerm'),sender:val('historySender')}
  else if(a==='historyReset')delete s.queueHistory[view]
  else s.queueHistory[view]={...s.queueHistory[view],page:+k}
  break
 }
 case 'queueOrder':
  s.queueDescending=!s.queueDescending
  s.queuePage=s.queueInfo!=null&&root.querySelector('[data-action="queueInfo:'+s.queueInfo+'"]')?'selected':0
  break
 case 'pickBatch':
 case 'batch':s.batchKey=k;break
 case 'drill':s.openBatch=k;s.queuePage=0;break
 case 'batches':s.queueTerm='';s.queueWeekday=s.openBatch=null;s.queuePage=0;break
 case 'queueInfo':s.queueInfo=+k;break
 case 'queueNext':s.queuePage=(s.queuePage||0)+1;break
 case 'queuePrev':s.queuePage=Math.max(0,s.queuePage-1);break
 case 'queueSearch':s.queueSender=val('queueSender');s.batchScope=val('batchScope');s.batchKey=null;s.openBatch=null;s.queueTerm=val('queueTerm').trim().toLowerCase();s.queuePage=0;break
 case 'peekDay':delete s.queueSender;s.batchScope='Wszystkie';s.openBatch=null;s.queueTerm='';s.queueWeekday=+k;s.queuePage=0;persist();location.hash=url(26);return
 case 'cancelQualification':delete s.qualificationDraft;render();field('exception').focus();return
 case 'qualificationRow':{
  const area=$('.qualificationReview')
  const index=Number(k)
  const rows=area.querySelectorAll('tbody tr')
  if(!rows[index]||rows[index].hidden)return
  s.qualificationView={tab:s.qualificationView?.tab||0,index}
  persist()
  rows.forEach((tr,i)=>tr.querySelector('button').setAttribute('aria-pressed',String(i===index)))
  $('.qualification .opportunity').hidden=index!==0
  $('.qualification .ruleDetails').hidden=index===0
  if(index){
   const [person,company,result,reason]=rows[index].cells
   const blocked=!!result.querySelector('[data-exclusion="2"]')
   $('.qualification .ruleDetails').innerHTML=stack(heading(esc(person.querySelector('button').textContent)),esc(company.textContent),tag(esc(result.textContent)),heading('Powód'),esc(reason.textContent),blocked?'Sprzeciw wyklucza wysyłkę. Wyjątek dla szansy nie ma zastosowania.':index===6?'Aktywny klient nie otrzyma wiadomości pozyskującej.':'Trwa inna kampania. Kontakt pozostaje poza partią.',blocked?link(12,'Sprawdź blokady'):link(18,'Kampanie'),btn('qualificationReturn','Wróć do decyzji'))
  }
  return
 }
 case 'qualificationReturn':panelOrigin=null;root.querySelector('.detailBack')?.remove();$('.qualificationReview [data-action="qualificationTab:0"]').click();$('.qualificationReview [data-action="qualificationRow:0"]').focus();return
 case 'qualificationTab':{
  if(panelOrigin?.action.startsWith('qualificationRow:')){panelOrigin=null;root.querySelector('.detailBack')?.remove()}
  s.qualificationView={tab:Number(k)}
  const area=$('.qualificationReview')
  area.querySelectorAll('button[data-action^="qualificationTab:"]').forEach((b,i)=>{b.classList.toggle('current',i===+k);b.setAttribute('aria-pressed',String(i===+k))})
  area.querySelectorAll('tbody tr').forEach(r=>r.hidden=k!=='0'&&r.querySelector('[data-exclusion]')?.dataset.exclusion!==k)
  const first=area.querySelector('tbody tr:not([hidden]) button')
  if(first)action('qualificationRow',first.dataset.action.split(':')[1])
  return
 }
 case 'stepQueue':case 'weekQueue':case 'queueDay':
  if(k!=='all'&&!/^[0-4]$/.test(k))return
  if(a==='queueDay'&&k==='all'){
   delete s.queueSender;s.batchScope='Wszystkie';s.queueTerm=''
  }
  s.openBatch=null;s.queueWeekday=k==='all'?null:+k;s.queuePage=0
  if(a!=='queueDay'){
   persist();render()
   root.querySelector('.queueRange button')?.focus({preventScroll:true})
   return
  }
  break
 case 'queuePerson':
  s.person=+k;s.filter=s.status=s.lang='';s.bulk=[];s.page=Math.floor(+k/15)+1;location.hash=url(3);break
 case 'person':s.person=+k;break
 case 'recipientPage':case 'more':case 'prev':{
  if(id!==3)return
  s.page=a==='recipientPage'?Number(k):s.page+(a==='more'?1:-1)
  render()
  root.querySelector('.recipientPages [aria-current]')?.focus({preventScroll:true})
  return
 }
 case 'clear':s.filter=s.lang=s.status='';s.bulk=[];s.page=1;break
 default:return extra(a,k)
 }
 dialog.close()
 if(previousHash!==location.hash)return persist()
 render()
}
document.addEventListener('click',e=>{
 if(e.target.closest('.skipNavigation'))return focusContent()
 const button=e.target.closest('[data-action]'),anchor=e.target.closest('a')
 if(id===58&&!limited()&&!delegate&&!s.withdrawn){
  const key=(button||anchor)?.dataset.resultKey
  if(key){
   s.recentSearch=[key,...(s.recentSearch||[]).filter(item=>item!==key)].slice(0,5)
   persist()
  }
 }
 if(anchor){
 if(id===29&&anchor.matches('.openPipeline')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  delete s.pipelineHidden
  persist()
 }
 if(id===31&&anchor.matches('.newOfferMeeting')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  delete s.editMeeting;delete s.fields[34];delete s.log[34];persist()
 }
 if(id===38&&anchor.matches('.ops a,.workspace>.side a')&&anchor.hash===url(43)){
  const selected=val('sender')
  if(accounts().includes(selected)){
   s.selectedMailbox=selected
   delete s.log[43];delete s.log[45]
   persist()
  }
 }
 if(anchor.matches('.agendaHealth.offline')&&anchor.hash===url(43)){
  const failed=failedReplyAddress()||mailboxes().find(receivingOffline)
  if(failed){s.selectedMailbox=failed;persist()}
 }
 if(anchor.matches('.agendaHealth[data-day-view]')&&s.queueHistory){delete s.queueHistory[anchor.dataset.dayView];persist()}
 if(anchor.matches('.agendaHealth,.queueProblems')&&anchor.hash===url(27)){s.attemptFilter='open';persist()}
 if(anchor.matches('.item,.folderMatch'))s.afterSend=null
 if(anchor.matches('.jobLink')){delete s.callScope;s.activeJob=currentId()}
 if(anchor.matches('.recipientLink')){s.person=currentId();s.page=1;s.status=s.filter=s.lang='';s.bulk=[]}
 dialog.close();if(anchor.hash===location.hash){listMode=false;render()}return}
 if(button){
  const [name,key]=button.dataset.action.split(':')
  if(name==='rowOptions'){
   if(![26,30].includes(id)||!root.contains(button)||dialog.open)return
   const menu=button.nextElementSibling
   if(menu?.tagName!=='TEMPLATE')return
   show('<div class="rowMenu stack"></div>')
   dialog.querySelector('.rowMenu').append(menu.content.cloneNode(true))
   const compare=dialog.querySelector('[data-action^="rowCompare:"]')
   if(compare)compare.textContent=button.closest('tr').querySelector('[data-compare-deal]').checked?'Usuń z porównania':'Dodaj do porównania'
   dialog.querySelector('.rowMenu :is(a,button)')?.focus()
   return
  }
  if(name==='rowInspect'||name==='rowMembers'||name==='rowCompare'){
   if(!dialog.open||!dialog.contains(button)||!button.closest('.rowMenu')||![26,30].includes(id))return
   const source=root.querySelector('[data-action="rowOptions:'+CSS.escape(key)+'"]')?.closest('tr')
   dialog.close()
   if(!source)return
   if(name==='rowCompare'&&id===30){
    source.querySelector('[data-compare-deal]')?.click()
    source.querySelector('.rowOptions')?.focus()
   }else if(name==='rowMembers'&&id===26){
    s.batchKey=key
    action('drill',key)
    root.querySelector('[data-action=batches]')?.focus()
   }else if(name==='rowInspect'){
    source.querySelector(id===30?'[data-action^="pickDeal:"]':'[data-action^="batch:"]')?.click()
   }
   return
  }
  if(id===39&&name==='clearAmount'&&panelOrigin?.action.startsWith('salesAmount:'))return returnToRecord()
  const selector=detailTargets[id]?.[name]
  const source=id===55&&name==='inspectPair'&&dialog.contains(button)&&['CRM','EDGE'].includes(button.dataset.archive)&&backupPairIds().includes(key)?
   {selector:detailTargets[55].pickPair,action:'pairInfo:'+button.dataset.archive+'-'+key,index:0}:null
  const origin=source||(selector&&root.contains(button)&&(name!=='pickBatch'||matchMedia('(max-width:760px)').matches)?
   {selector,action:button.dataset.action,index:[...root.querySelectorAll('[data-action="'+button.dataset.action+'"]')].indexOf(button)}:null)
  if(origin&&id===39&&name==='salesAmount')s.salesAmountIndex=origin.index
  if(origin)panelOrigin=null
  // A refresh replaces these controls. Keep keyboard navigation on the new node.
  const keepFocus=(id===58&&name==='scopeSearch')||
   (id===51&&['edge','test'].includes(name))||
   (id===55&&name==='sortPairs')||
   (id===30&&['sortDeals','findDeals','clearDeals'].includes(name))||
   (id===13&&['mergeCapacity','mergeChoice'].includes(name))||
   (id===26&&name==='pickBatch'&&!origin)
  const focusAction=keepFocus?button.dataset.action:null
  action(name,key)
  if(id===30&&name==='dealPage'){
   const step=button.dataset.step
   const next=root.querySelector('.dealPages [data-step="'+step+'"]:enabled')||root.querySelector('.dealPages button:enabled')
   next?.focus()
  }
  if(focusAction){
   const replacement=root.querySelector('[data-action="'+CSS.escape(focusAction)+'"]')
   replacement?.focus()
   // Rendering the new order recreates the horizontally scrollable table.
   if(name==='sortDeals')replacement?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  if(origin&&(!source||!dialog.open)){
   // A pointer can scan recipients in place. Enter opens the inspector for keyboard users.
   const scanRecipients=id===3&&name==='person'&&e.detail>0&&matchMedia('(min-width:761px)').matches
   panelOrigin=origin
   attachPanelReturn(!scanRecipients)
   if(id===55&&!root.querySelector('.detailBack'))root.querySelector(origin.selector)?.scrollIntoView({block:'nearest'})
  }
  if(name==='saveTlsDomain'&&!dialog.open)root.querySelector('.tlsDesk [name=mode]')?.focus()
  if(name==='person')reveal('.results aside')
  if(name==='task'&&taskMode){reveal('.inbox .task');field('number')?.focus({preventScroll:true})}
  if(name==='discardPhone'||name==='closeTask'||name==='saveTask'&&!taskMode)root.querySelector('[data-action=task]')?.focus()
  if(name==='send'&&!dialog.open)reveal('.messageBody')
  if(name==='job')reveal('.grid aside')
 }
})
document.addEventListener('input',e=>{
 if(e.target.closest('dialog .newRecord'))return
 if(e.target.id==='viewQuery'&&dialog.open)return filterScreens(e.target.value)
 if(e.target.id==='roleFilter'){
  const filter=e.target.value.trim().toLocaleLowerCase('pl')
  const list=e.target.closest('.rolePeople')
  for(const item of list.querySelectorAll('.rolePerson')){
   item.hidden=![...item.querySelectorAll('b,small')].some(part=>part.textContent.toLocaleLowerCase('pl').includes(filter))
  }
  list.querySelector('[role=status]').hidden=!!list.querySelector('.rolePerson:not([hidden])')
  return
 }
 const {name,value,checked}=e.target
 if(s.workspace)return
 if(id===59&&name==='zone')e.target.removeAttribute('aria-invalid')
 if(id===59&&name==='systemTheme')field('dark').disabled=checked
 if(name==='wonUnknown'&&dialog.open&&field('wonValue'))field('wonValue').disabled=e.target.checked
 if(id===57&&!s.updatePlan&&['date','time'].includes(name)){
  s.releaseWindow={date:val('date'),time:val('time')}
  const error=releaseTime(s.releaseWindow.date,s.releaseWindow.time).error
  $('#releaseTimeError').textContent=error||''
  const schedule=root.querySelector('[data-action=scheduleDemo]')
  if(schedule)schedule.disabled=!!(error||maintenanceLocked()||releaseBlock(s.backupKey||'20261228'))
  persist()
 }
 if(id===52&&['mode','tlsSet','tlsPort'].includes(name))tlsOptions()
 if(id===47&&name==='selector')previewDkim()
 if(id===56&&name==='restorePair'&&!dialog.open&&!limited()&&!delegate&&backupPairIds().includes(value)){
  s.backupKey=value
  s.repairGuide=false
  render()
  field('restorePair')?.focus()
  return
 }
 if(id===55&&!dialog.open&&scheduleFields.includes(name)){
  if(!editingBackup||!s.backupDraft)s.backupDraft={}
  editingBackup=true
  s.backupDraft[name]=value
  $('#pendingBackup').hidden=false
  $('#pendingBackup').innerHTML=backupDraftActions()
  persist()
 }
 if(id===55&&name==='frequency')backupWeekday()
 if(id===55&&['storage','backupPath'].includes(name))backupProbeStatus()
 if([60,61,63,64].includes(id)&&e.target.hasAttribute('aria-invalid')){
  if(id===60&&name==='password'){
   const incomplete=val('password').length<12
   root.querySelector('[data-action=register]').disabled=incomplete
   if(incomplete)return
  }
  e.target.removeAttribute('aria-invalid');e.target.removeAttribute('aria-describedby')
  $('#credentialError').textContent=''
 }
 if(id===2&&name==='memo'){
  s[dialog.open?'callMemo':'cardMemo']=value
  persist()
 }
 if([4,67].includes(id)&&name==='callSummary'&&dialog.open){
  const key=dialog.querySelector('[data-action^="agendaResult:"]')?.dataset.action.split(':')[1]
  if(mailIds.includes(Number(key))){
   conversation(Number(key)).callMemo=value
   persist()
  }
  return
 }
 if(id===62&&name==='code'){e.target.removeAttribute('aria-invalid');if(!s.recovery||!s.usedBackup)$('#codeError').textContent=''}
 if(id===63&&name==='email'&&s.requested){s.requested=false;clearTimeout(resetTick);delete s.resetAddress;persist();root.querySelector('[data-action=request]').disabled=false;root.querySelector('.mint')?.remove();root.querySelector('[data-action=request]').textContent='Wyślij link'}
 if(id===22&&!dialog.open&&['langEdit','variant','subject','text'].includes(name)){
  if(name==='langEdit'||name==='variant'){
   s.copyEdition=val('langEdit')+'-'+val('variant')
   displayCopy()
  }else{
   s.copyDrafts??={}
   const draft={subject:field('subject').value,text:field('text').value}
   const saved=savedCopy(copyKey())
   if(draft.subject===saved.subject&&draft.text===saved.text)delete s.copyDrafts[copyKey()]
   else s.copyDrafts[copyKey()]=draft
   $('#liveSubject').textContent=draft.subject
   $('#copyStatus').textContent=copyKey()+' · '+(s.copyDrafts[copyKey()]?'Szkic':copyKey()==='PL-A'?'Wspólny krok':'Poza partią')
  }
  delete s.versionResult
  persist()
 }
 if(id===22&&['langEdit','variant','subject','text','custom','version'].includes(name)){
  root.querySelector('.variantSamples')?.remove()
  delete s.versionResult
 }
 if(id===19&&name==='testSender'){s.testSender=value;delete s.previewSignature}
 if(id===19&&name==='listChoice')field('subscription').checked=subscribed(value)
 if(id===19&&field('subscription')&&['listChoice','second','basis','subscription','offline','all','language','richSample','testSender'].includes(name)){
  delete s.previewSignature
  if(field('richSample'))s.richSample=field('richSample').checked
  s.rules=ruleInputs()
  rememberSubscription()
  s.fields[19]={name:val('name'),owner:val('owner'),language:val('language'),description:val('description')}
  render();field(name)?.focus({preventScroll:true})
 }
 if(['forward','forwardTo'].includes(name)){
  s[name]=value;s.forwarded=false
  document.querySelectorAll('[data-forwarded]').forEach(node=>node.remove())
 }
 if(!team&&!limited()&&[1,66].includes(id)&&!currentId()&&['forward','forwardTo','draft'].includes(name))paired?.changed()
 if(!s.workspace&&id===14&&['sender','locale'].includes(name))signaturePreview()
 if(id===58&&['noticeKind','noticeAge'].includes(name)){s[name]=value;persist();render();field(name)?.focus();return}
 if(id===46&&name==='sampleKind'){s.sampleKind=value;persist()}
 if(id===46&&['sender','locale'].includes(name)){
  const key=val('sender')+'|'+val('locale')
  s.fields[46]=s.signatureDrafts?.[key]||identity(val('sender'),val('locale'))
  delete s.log[46]
  persist();render();field(name)?.focus({preventScroll:true});return
 }
 if(id===46&&['name','reply','signature','identity'].includes(name)){
  const key=val('sender')+'|'+val('locale')
  const draft=Object.fromEntries(['sender','locale','name','reply','signature','identity'].map(k=>[k,field(k).value]))
  s.signatureDrafts??={}
  s.signatureDrafts[key]=draft
  s.fields[46]=draft
  persist()
 }
 if(id===44){
  if(name==='provider'){
   syncMailboxChoice()
   const hosts={'SMTP / IMAP':['smtp.zespol.example','imap.zespol.example',587,'STARTTLS'],Google:['smtp.gmail.com','imap.gmail.com',465,'SSL/TLS'],Microsoft:['smtp.office365.com','outlook.office365.com',587,'STARTTLS']}[value]
   if(hosts)for(const [i,key] of ['SMTP','IMAP','SMTPport','SMTPtls'].entries())field(key).value=hosts[i]
   field('outgoingPassword').value='';field('mailPassword').value=''
   field('IMAPport').value=993;field('IMAPtls').value='SSL/TLS'
  }
  delete s.checkedMailAt
  delete s.mailCheck
  persist()
  root.querySelector('[data-action=activate]')?.remove()
  const check=root.querySelector('[data-mailcheck]')
  if(check)check.textContent='Konfiguracja zmieniona · powtórz test'
  root.querySelector('.protocolResult')?.remove()
 }
 if(name==='peerDraft'){s.peerDraftEdit=(s.peerDraftEdit||0)+1;s.peerDraft=value;s.draftVersion=value?+e.target.dataset.version:undefined}
 if([30,31].includes(id)&&['chance','close'].includes(name)&&!dialog.open){
  const key=root.querySelector('[data-action^="forecast:"]')?.dataset.action.split(':')[1]
  if(key&&(id===30||/^(lead|mail)/.test(key))){
   s.forecastDrafts??={}
   s.forecastDrafts[key]={chance:val('chance'),close:val('close')}
   persist()
  }
 }
 if(id===31&&name==='linkedDealNote'){
  const key=root.querySelector('[data-action^="addLinkedNote:"]')?.dataset.action.split(':')[1]
  if(key){s.linkedDealDrafts??={};s.linkedDealDrafts[key]=value;persist()}
 }
 if(id===31&&name==='opportunityNote'){s.dealNoteDraft=value;persist()}
 if(name==='draft'){
  conversation(currentId()).draft=value
  if(dialog.open)root.querySelector('[name=draft]').value=value
 }
 if(name==='owner'){
  const warning=dialog.open&&dialog.querySelector('#newCallAccess')||$('#access')
  if(warning)warning.hidden=value!==ewa
 }
 if(id===3&&name==='selectRecipientPage'){
  const selection=new Set(s.bulk)
  for(const entry of root.querySelectorAll('.results tbody input[name^=bulk]')){
   const key=Number(entry.name.slice(4))
   if(checked)selection.add(key)
   else selection.delete(key)
  }
  s.bulk=[...selection]
  render();field(name)?.focus({preventScroll:true})
 }
 if(/^bulk[0-9]+$/.test(name)){const i=+name.slice(4);s.bulk=checked?[...s.bulk,i]:s.bulk.filter(n=>n!==i);render();field(name)?.focus({preventScroll:true})}
 if(id===3&&['search','lang','status'].includes(name)){
 s[name==='search'?'filter':name]=e.target.selectedIndex===0?'':value;s.page=1;s.bulk=[]
 const pos=e.target.selectionStart;render();field(name).focus();if(pos!=null)field(name).setSelectionRange(pos,pos)
 }
 persist()
})
// Move focus only. Enter or Space still performs the normal selection,
 // including any confirmation, draft checks and return to the source row.
const rowNavigation={
 4:['[data-action^="agendaItem:"]','tbody'],
 13:['.mergeReview button[aria-pressed]','tr',true],
 26:['.weekPlan [data-action^="queueDay:"]','tr',true],
 30:['[data-action^="pickDeal:"]','tbody'],
 52:['[data-action^="pickTls:"]','tbody'],
 55:['[data-action^="pickPair:"]','tbody'],
 58:['[data-results] tbody td:first-child :is(a,button)','.searchDesk'],
 67:['[data-action^="agendaItem:"]','tbody']
}
function moveRowFocus(e){
 const rule=rowNavigation[id]
 if(!rule||dialog.open||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return false
 const [selector,container,horizontal]=rule
 const fromQuery=id===58&&e.target.matches('.searchDesk [name=local]')&&e.key==='ArrowDown'
 if(!fromQuery&&!e.target.matches(selector))return false
 const group=e.target.closest(container)
 if(!group)return false
 const items=[...group.querySelectorAll(selector)].filter(el=>!el.disabled&&el.getClientRects().length)
 const index=items.indexOf(e.target)
 if(id===58&&(e.key==='Escape'||index===0&&e.key==='ArrowUp')){
  e.preventDefault()
  field('local')?.focus()
  return true
 }
 if(index<0&&!(fromQuery&&items.length))return false
 const target={Home:0,End:items.length-1,[horizontal?'ArrowLeft':'ArrowUp']:index-1,[horizontal?'ArrowRight':'ArrowDown']:index+1}[e.key]
 if(!Number.isInteger(target))return false
 e.preventDefault()
 items[target]?.focus()
 return true
}
document.addEventListener('keydown',e=>{
 if(moveRowFocus(e))return
 if(!dialog.open&&!e.defaultPrevented&&!e.isComposing&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&e.key==='Enter'&&
  (id===26&&e.target.matches('[name=queueTerm]')||id===30&&e.target.matches('[name=salesText]'))){
  e.preventDefault()
  const trigger=id===26?'queueSearch':'findDeals'
  root.querySelector('[data-action="'+trigger+'"]')?.click()
  field(e.target.name)?.focus()
  return
 }
 if(id===66&&!dialog.open&&!e.defaultPrevented&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&e.target.matches('.phoneTabs button')){
  const choices=[...root.querySelectorAll('.phoneTabs button')]
  const at=choices.indexOf(e.target)
  const next={Home:0,End:choices.length-1,ArrowRight:(at+1)%choices.length,ArrowLeft:(at+choices.length-1)%choices.length}[e.key]
  if(Number.isInteger(next)){e.preventDefault();choices[next].click();choices[next].focus();return}
 }
 if(!e.defaultPrevented&&!e.isComposing&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&
  !dialog.open&&!s.workspace&&!delegate&&!limited()&&s.shortcuts!==false&&
  !e.target.closest('input,textarea,select,[contenteditable],[role=textbox]')&&['/','n'].includes(e.key)){
  const trigger=root.querySelector('header [data-action="'+(e.key==='/'?'search':'new')+'"]')
  if(trigger){e.preventDefault();trigger.click();return}
 }
 if(e.key==='Enter'&&!e.isComposing&&!dialog.open&&e.target.matches('.auth input')){
  const submit={60:'register',61:'login',62:'verify',63:'request',64:'register'}[id]
  if(submit){e.preventDefault();root.querySelector('[data-action="'+submit+'"]')?.click();return}
 }
 if(dialog.open&&!e.isComposing&&!e.defaultPrevented&&e.target.closest('.viewFinder')){
  const input=dialog.querySelector('#viewQuery')
  const links=[...dialog.querySelectorAll('#viewResults a:not([hidden])')]
  if(e.key==='Escape'&&input.value){
   e.preventDefault();input.value='';filterScreens('');input.focus();return
  }
  if(e.key==='Enter'&&e.target===input){
   e.preventDefault()
   if(!e.repeat&&links.length===1)links[0].click()
   return
  }
  if(['ArrowDown','ArrowUp'].includes(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault()
   const next=links.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
   if(next<0)input.focus()
   else links[next]?.focus()
   return
  }
 }
 if(e.key==='Escape'&&!e.isComposing&&dialog.open&&dialog.querySelector('[name=folderQuery]')){
  e.preventDefault()
  dialog.close()
  root.querySelector('[data-action=findInFolder]')?.focus({preventScroll:true})
  return
 }
 if(e.key==='Escape'&&!e.isComposing&&!dialog.open&&panelOrigin&&(root.querySelector('.detailBack')?.parentElement||root.querySelector(panelOrigin.selector))?.contains(e.target)){
  e.preventDefault();return returnToRecord()
 }
 if(e.key==='Escape'&&!e.isComposing&&!dialog.open&&replyPerson()){e.preventDefault();location.hash=url(1)+'?person='+replyPerson();return}
 if(e.key==='Escape'&&!dialog.open&&taskMode){taskMode=false;render();root.querySelector('[data-action=task]')?.focus()}})

const types=['Korespondencja','Cold mailing','Marketing','Newsletter']
const plain='Dzień dobry Pani Marto,\n\nczy możemy porozmawiać o obsłudze portu?\n\nAdam Kowalski · Zespół\nJeśli nie chcesz dalszych wiadomości, odpowiedz STOP lub skorzystaj z: https://link.zespol.example/r/demo'
const email='hello@zespol.example'
const save=t=>btn('save',t,'primary')
const list=(...rows)=>table('Pozycja|Szczegóły',rows)
const dateKey=d=>d.toISOString().slice(0,10)
const shiftDate=(value,offset)=>{const d=new Date(value+'T12:00Z');d.setUTCDate(d.getUTCDate()+offset);return dateKey(d)}
function monday(value){
 return shiftDate(value,-((new Date(value+'T12:00Z').getUTCDay()+6)%7))
}
function shortDate(d){
 const format=s.fields[59]?.datePattern
 if(format==='RRRR-MM-DD')return d
 const [year,month,day]=d.split('-')
 return format==='MM/DD/RRRR'?[month,day,year].join('/'):[day,month,year].join('.')
}
const teamMeeting={date:'2025-01-20',time:'10:00',len:'30',key:'team',subject:'Plan tygodnia'}
const meetingFields=['date','time','len','subject','zone','where','description','joinUrl']
function meetingCollision(values){
 const instant=m=>Date.parse(m.date+'T00:00Z')/60000+Number(m.time.slice(0,2))*60+Number(m.time.slice(3,5))
 const start=instant(values),end=start+Number(values.len)
 return [...(s.meetings||[]),teamMeeting].find(m=>m.key!==s.editMeeting&&start<instant(m)+Number(m.len)&&end>instant(m))
}
function previewMeeting(){
 const warning=$('#meetingWarning')
 if(!warning)return
 const date=val('date'),time=val('time'),len=Number(val('len'))
 const match=date&&time&&len>0&&len<=480&&meetingCollision({date,time,len})
 warning.hidden=!match
 warning.textContent=match?'Kolizja: '+match.date+' · '+match.time+' · '+match.subject+'. Zmień godzinę.':''
}
function meetingEditor(){
 const m=s.meetings?.find(x=>x.key===s.editMeeting)
 const extra=m?.extraGuest??false
 const left=stack(input('subject','Tytuł spotkania *','Prezentacja Marina Keeper'),
  '<div class="dateLine">'+input('date','Data *','2025-01-24','date')+input('time','Godzina *','12:30','time')+input('len','Czas (min)','30','number','min="1" max="480"')+'</div>',
  '<div class="warning" id="meetingWarning" aria-live="polite" hidden></div>',
  select('zone','Strefa czasowa',['Europe/Warsaw']),
  input('where','Lokalizacja'),input('joinUrl','Link spotkania online','','url'),
  heading('Powiązane z'),row(link(7,'Firma: Port'),link(31,'Szansa: '+offer)),
  area('description','Opis spotkania',''))
 const guest=m?.guest||{name:directoryName(),address:s.mail}
 const guests=[[guest.name,guest.address],[adam,email],[ewa,'ewa@zespol.example']]
 const changed=m&&guest.address.toLowerCase()!==s.mail.toLowerCase()
 const right=stack(between(heading('Uczestnicy <span id="guestTotal">('+(extra?3:2)+')</span>'),check('extraGuest','Dodaj Ewę Lis',extra)),
  ...guests.map(([name,addr],k)=>'<div class="guest" '+(k===2&&!extra?'hidden':'')+'>'+ava(name)+stack('<b>'+esc(name)+'</b>','<small>'+esc(addr)+'</small>')+spacer+
   stack(tag(esc(m?.answers?.[k]||'Brak odpowiedzi')),m?.invited?row(btn('accept:'+k,'Akceptacja','small','Akceptacja · '+name+' · '+addr),btn('decline:'+k,'Odmowa','small','Odmowa · '+name+' · '+addr)):'')+'</div>'),
  changed?'<div class="warning guestChange">Adres kontaktu zmienił się. '+(s.mail?check('replaceGuest','Zapisz nową wersję z adresem '+esc(s.mail)):'Uzupełnij adres kontaktu przed zaproszeniem.')+'</div>':'',
  heading('Powiadomienie o aktualizacji'),'<p>Zapis zmienia termin w kalendarzu. Zaproszenia wyślij osobno.</p>',
  m?stack(heading('Status zaproszeń · v'+m.revision),m.invited?'Wysłano · symulacja':'Nie wysłano',m.previousInvite?btn('staleInvite','Symuluj zgodę na v'+m.previousInvite):'',m.late?tag('Pominięto spóźnioną zgodę'):'',m.snoozed?tag('Alert odłożony do '+esc(m.snoozed)):btn('snoozeMeeting','Odłóż alert o 10 minut'),btn('cancelEvent','Odwołaj spotkanie')):'',
  s.log[34]?mint(esc(s.log[34])):'',row(save('Zapisz termin'),btn('ics','Pobierz ICS'),btn('invite','Wyślij zaproszenia')))
 return title('Spotkanie i zaproszenia',spacer,tag('Symulacja'),btn('menu','Wszystkie widoki'))+row(link(33,'Wróć do kalendarza'),' / Spotkanie',link(42,m&&[0,1].some(k=>s['busy'+k])?'Sprawdź konflikty':'Kalendarze zewnętrzne'))+grid(left,right,'meeting')
}
function cleanMeeting(){
 return s.fields[34]&&!field('replaceGuest')?.checked&&field('extraGuest').checked===!!s.fields[34].extraGuest&&meetingFields.every(k=>field(k).value===(s.fields[34][k]??''))
}
function openMeeting(key){
 const item=(s.meetings||[]).find(m=>m.key===key)
 s.editMeeting=item?.key
 s.fields[34]=item?{...item}:{date:key,time:'11:00',len:'30',subject:'Prezentacja Marina Keeper',zone:'Europe/Warsaw',where:''}
 delete s.log[34]
 location.hash=url(34)
}
function monthPicker(day){
 const first=s.monthPage||day.slice(0,8)+'01'
 const start=monday(first)
 const title=new Intl.DateTimeFormat('pl-PL',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(first+'T12:00Z'))
 const names=['Pn','Wt','Śr','Cz','Pt','So','Nd']
 const dates=Array.from({length:42},(_,i)=>shiftDate(start,i))
 while(dates.length>28&&dates.at(-7).slice(0,7)!==first.slice(0,7))dates.splice(-7)
 const marks=new Set()
 for(const meeting of [teamMeeting,...(s.meetings||[])]){
  marks.add(meeting.date)
  const [hours,minutes]=meeting.time.split(':').map(Number)
  if(hours*60+minutes+Number(meeting.len)>1440)marks.add(shiftDate(meeting.date,1))
 }
 const arrow=(delta,label)=>'<button type="button" class="flat" data-action="monthPage:'+delta+'" aria-label="'+label+'">'+(delta<0?'‹':'›')+'</button>'
 const cells=dates.map(date=>{
  const selected=date===day,marked=marks.has(date)
  return '<button type="button" class="flat'+(date.slice(0,7)===first.slice(0,7)?'':' otherMonth')+(marked?' marked':'')+'" aria-pressed="'+selected+'" data-action="calendarDate:'+date+'" aria-label="'+shortDate(date)+(marked?' · spotkanie':'')+'">'+Number(date.slice(8))+'</button>'
 })
 return '<div class="monthPicker">'+between(arrow(-1,'Poprzedni miesiąc'),'<b aria-live="polite">'+title+'</b>',arrow(1,'Następny miesiąc'))+
  '<div class="monthCells">'+names.map(n=>'<small>'+n+'</small>').join('')+cells.join('')+'</div></div>'
}
function calendarFile(m,cancelled=false){
 const escapeIcs=x=>String(x||'').replace(/[\\,;]/g,'\\$&').replace(/\r\n?|\n/g,'\\n')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MailLido//F2//PL','BEGIN:VEVENT',
  'UID:'+m.key+'@zespol.example','SEQUENCE:'+(m.revision-1),
  'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',
  'DTSTART;TZID=Europe/Warsaw:'+m.date.replaceAll('-','')+'T'+m.time.replace(':','')+'00',
  'DURATION:PT'+Number(m.len)+'M','SUMMARY:'+escapeIcs(m.subject)]
 if(cancelled)lines.push('STATUS:CANCELLED')
 else{
  lines.push('LOCATION:'+escapeIcs(m.where),'DESCRIPTION:'+escapeIcs(m.description))
  if(m.joinUrl)lines.push('URL:'+m.joinUrl)
 }
 lines.push('END:VEVENT','END:VCALENDAR','')
 const encoder=new TextEncoder()
 const folded=lines.map(line=>{
  let bytes=0,text=''
  for(const char of line){
   const size=encoder.encode(char).length
   if(bytes+size>75){text+='\r\n ';bytes=1}
   text+=char;bytes+=size
  }
  return text
 })
 const el=document.createElement('a')
 el.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(folded.join('\r\n'))
 el.download=cancelled?'odwolanie.ics':'spotkanie.ics'
 el.click()
}
function cancelledCalendarItems(){
 const removed=s.cancelledMeetings||[]
 if(!removed.length)return ''
 return stack(heading('Odwołane terminy'),...removed.map(m=>box(shortDate(m.date)+' · '+esc(m.time)+' · v'+m.revision,
  btn('cancelledFile:'+m.key,'Pobierz odwołanie ICS'),
  m.late?tag('Pominięto spóźnioną zgodę · termin odwołany'):btn('lateCancelled:'+m.key,'Symuluj zgodę na v'+m.previousInvite))))
}
function monthGrid(first,selected,events,label){
 const start=monday(first)
 const cells=Array.from({length:42},(_,i)=>shiftDate(start,i)).map(day=>{
  if(day.slice(0,7)!==first.slice(0,7))return '<td class="outside"></td>'
  const open=btn('plannerDay:'+day,Number(day.slice(8)),'flat').replace('<button','<button aria-label="Otwórz dzień '+shortDate(day)+'"')
  return '<td data-date="'+day+'" class="'+(day===selected?'selectedDate':'')+'">'+open+
   events.filter(e=>e.date===day).map(label).join('')+'</td>'
 })
 const weeks=[]
 while(cells.length)weeks.push('<tr>'+cells.splice(0,7).join('')+'</tr>')
 return '<div class="scroll"><table class="monthPlan"><thead><tr>'+
  ['Pon','Wt','Śr','Czw','Pt','Sob','Nd'].map(name=>'<th scope="col">'+name+'</th>').join('')+
  '</tr></thead><tbody>'+weeks.filter(w=>w.includes('data-date')).join('')+'</tbody></table></div>'
}
function calendar(){
 const start=s.week||'2025-01-20'
 const days=Array.from({length:7},(_,i)=>shiftDate(start,i))
 const selected=days.includes(s.calendarDate)?s.calendarDate:start
 const mode=s.plannerMode||'week'
 const month=mode==='month',first=selected.slice(0,8)+'01'
 const inRange=date=>month?date.slice(0,7)===first.slice(0,7):mode==='day'?date===selected:days.includes(date)
 const spans=[teamMeeting,...(s.meetings||[])].flatMap(m=>{
  const [h,min]=m.time.split(':').map(Number)
  const remaining=1440-h*60-min
  return +m.len<=remaining?[m]:[{...m,len:remaining},{...m,date:shiftDate(m.date,1),time:'00:00',len:+m.len-remaining,subject:'Kontynuacja · '+m.subject}]
 }).filter(m=>inRange(m.date)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 const items=spans.filter((m,i)=>spans.findIndex(e=>e.key===m.key)===i)
 const taskEvents=jobList().flatMap(k=>{
  const job=conversation(k).task
  const match=job.when.match(/(?:^|\s)(\d{1,2}\.\d{1,2}\.\d{4}|\d{4}-\d{2}-\d{2})[T ]([01]?\d|2[0-3]):([0-5]\d)$/)
  if(!match||job.result||agendaDeadline(match[1])==='Do ustalenia')return []
  const date=match[1].split('.').reverse().map(v=>v.padStart(2,'0')).join('-')
  const time=match[2].padStart(2,'0')+':'+match[3]
  return inRange(date)?[{date,time,k}]:[]
 })
 const steps=visibleCompanySteps().filter(({a})=>!a.done&&inRange(a.date))
  .map(({a})=>({date:a.date,time:a.time,companyStep:a}))
 const stepLink=e=>link(e.companyStep.localIndex==null?7:32,(e.companyStep.localIndex==null?'Port':esc(s.contacts[e.companyStep.localIndex][0]))+' · '+esc(e.companyStep.step)+'<br>'+esc(e.companyStep.owner),'meeting companyStep')
 const suggested=!delegate&&!limited()&&!s.withdrawn&&!s.task&&inRange('2025-01-24')&&agendaEntries()[0].call
 const suggestions=suggested?[{date:'2025-01-24',time:'12:30',suggested:true}]:[]
 const proposedCall=()=>btn('suggestedCall','12:30 · Telefon<br>'+esc(directoryName())+'<br>Propozycja','meeting phone proposedCall').replace('<button','<button title="Proponowany wykonawca · '+esc(ewa)+'"')
 const events=[...spans,...taskEvents,...steps,...suggestions].sort((a,b)=>a.time.localeCompare(b.time))
 const hours=Array.from(new Set([...Array.from({length:10},(_,i)=>i+8),...events.map(e=>parseInt(e.time))])).sort((a,b)=>a-b)
 const switcher=[['day','Dzień'],['week','Tydzień'],['month','Miesiąc'],['list','Lista']].map(([key,label])=>btn('plannerMode:'+key,label,mode===key?'current':'flat').replace('<button','<button aria-pressed="'+(mode===key)+'"'))
 const step=mode==='day'?1:7
 const jump=sign=>btn('week:'+(step*sign),sign<0?'‹':'›','periodStep').replace('<button','<button aria-label="'+(sign<0?'Poprzedni':'Następny')+(step===1?' dzień':' tydzień')+'"')
 const range=new Intl.DateTimeFormat('pl-PL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
 const numericRange=['RRRR-MM-DD','MM/DD/RRRR'].includes(s.fields[59]?.datePattern)
 const dates=mode==='day'?shortDate(selected):'Tydzień '+(numericRange?
  shortDate(start)+' – '+shortDate(days[6]):
  range.formatRange(new Date(start+'T12:00Z'),new Date(days[6]+'T12:00Z')))
 const header=month?between(heading(new Intl.DateTimeFormat('pl-PL',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(first+'T12:00Z'))),
  row(btn('plannerMonth:-1','← Miesiąc'),btn('week:0','Dzisiaj'),btn('plannerMonth:1','Miesiąc →'),...switcher)):between(row(jump(-1),jump(1),heading('<span aria-live="polite">'+dates+'</span>')),row(btn('week:0','Dzisiaj'),...switcher))
 const agenda=events.slice().sort((a,b)=>(a.date+a.time.padStart(5,'0')).localeCompare(b.date+b.time.padStart(5,'0')))
 const phoneLabel=k=>esc(k?customer(k):directoryName())+' · '+esc(conversation(k).task.owner)
 const flat=stack(btn('meet:'+selected,'＋ Spotkanie · '+shortDate(selected)),...agenda.map(e=>row(shortDate(e.date),e.suggested?'':esc(e.time),e.suggested?proposedCall():e.companyStep?stepLink(e):e.key==='team'?esc(e.subject):e.key?btn('meet:'+e.key,esc(e.subject)):btn('openJob:'+e.k,'Telefon · '+phoneLabel(e.k)))),agenda.length?'':'Brak terminów')
 const dayNames=['Pon','Wt','Śr','Czw','Pt','Sob','Nd']
 const shortMonth=new Intl.DateTimeFormat('pl-PL',{month:'short',timeZone:'UTC'})
 const cols=days.map((d,i)=>'<th class="'+(d===selected?'selectedDate':'')+'">'+btn('meet:'+d,'<span class="plannerDay">'+dayNames[i]+'</span> '+d.slice(8)+'<span class="plannerMonth"> '+shortMonth.format(new Date(d+'T12:00Z'))+'</span> ＋','flat small')+'</th>').join('')
 const eventLabel=e=>e.suggested?proposedCall():e.companyStep?stack(esc(e.time),stepLink(e)):e.key==='team'?mint(e.time+' · '+e.subject):e.key?
   btn('meet:'+e.key,esc(e.time+' · '+e.subject)+'<br>'+esc(e.len)+' min','meeting'):
   btn('openJob:'+e.k,esc(e.time)+' · Telefon<br>'+phoneLabel(e.k),'meeting phone')
 const body=month?'':hours.map(h=>'<tr><th scope="row">'+String(h).padStart(2,'0')+':00</th>'+days.map(d=>{
  const cells=events.filter(e=>e.date===d&&parseInt(e.time)===h).map(eventLabel)
  return '<td>'+cells.join('')+'</td>'
 }).join('')+'</tr>').join('')
 const current=items.find(m=>m.date===selected)
 const detail=m=>m.key==='team'?
  stack(mint(heading(m.subject)+'<div>'+shortDate(m.date)+' · '+m.time+'</div>'),
   row(icon('contacts'),'Spotkanie zespołu'),row(icon('clock'),m.len+' min · Europe/Warsaw')):
  box(btn('meet:'+m.key,esc(m.subject),'flat'),shortDate(m.date)+' · '+esc(m.time),esc(m.where),
   m.invited?'Zaproszono · symulacja':'Bez zaproszeń',m.snoozed?tag('Alert odłożony do '+esc(m.snoozed)):'')
 const others=items.filter(m=>m!==current)
 const empty=mode==='day'||mode==='list'?'Brak spotkań. Użyj przycisku „＋ Spotkanie”, aby dodać termin.':'Kliknij datę w tabeli, aby dodać termin.'
 return '<div class="planner"><aside class="stack">'+monthPicker(selected)+
  (current?heading('Szczegóły spotkania')+detail(current)+'<hr>':'')+
  heading(month?'Mój miesiąc':mode==='day'?'Mój dzień':'Mój tydzień')+
  row(tag('Spotkania: '+items.length),tag('Telefony: '+taskEvents.length),steps.length?tag('Działania firmy: '+steps.length):'')+
  btn('meet:'+selected,'＋ Spotkanie','primary')+
  (others.length?heading(current?'Pozostałe terminy':'Terminy')+others.map(detail).join(''):current?'':'<p>'+empty+'</p>')+
  '<hr>'+link(32,'Przejdź do zadań')+cancelledCalendarItems()+'</aside><section class="stack">'+header+
  (month?monthGrid(first,selected,events,eventLabel):mode==='week'?'<div class="scroll"><table><thead><tr><th>Godzina</th>'+cols+'</tr></thead><tbody>'+body+'</tbody></table></div>':flat)+'</section></div>'
}

function capacity(snapshot=sharedCapacity()){
 const {daily,manual,available,allocation,day}=snapshot
 return stack(heading('Obciążenie · '+email),list(
 ['Porty',allocation[0]],['Mariny DE',allocation[1]],['Łącznie kampanie',available],
 ['Ręczne',manual],['Pozostało ręcznych',Math.max(0,daily-manual-available)],
 ['Doba',day+' sty 2025 · Europe/Warsaw · 00:00–24:00']),
 delegate?'':row(btn('priority','Zmień pierwszeństwo'),input('manual','Ręczne przed startem',manual,'number'),btn('replan','Przelicz plan'),s.nextDay?'':btn('advanceDay','Przejdź do następnej doby')),delegate?'':link(45,'Zmień limit i rezerwę'))
}
function optOutMode(){
 const params=new URLSearchParams(location.hash.split('?').slice(1).join('?'))
 if(params.getAll('scope').length>1||params.has('scope')&&params.get('scope')!=='office')return 'invalid'
 if(params.getAll('state').length>1||params.has('state')&&params.get('state')!=='unavailable')return 'invalid'
 return params.has('state')?'unavailable':'ready'
}
// Error messages use the same locales and wording as the isolated recipient service.
const publicErrors={
 "pl": [
  "Nieprawidłowy link",
  "Otwórz link z najnowszej wiadomości.",
  "Nie udało się potwierdzić decyzji",
  "Spróbuj ponownie"
 ],
 "en": [
  "Link unavailable",
  "Use the link in your most recent message.",
  "Could not confirm your choice",
  "Try again"
 ],
 "de": [
  "Link ungültig",
  "Öffnen Sie den Link in der neuesten Nachricht.",
  "Bestätigung fehlgeschlagen",
  "Erneut versuchen"
 ],
 "ru": [
  "Ссылка недоступна",
  "Откройте ссылку из последнего письма.",
  "Не удалось подтвердить выбор",
  "Повторить"
 ],
 "tr": [
  "Bağlantı geçersiz",
  "Son mesajınızdaki bağlantıyı açın.",
  "Seçiminiz doğrulanamadı",
  "Tekrar deneyin"
 ],
 "lt": [
  "Nuoroda negalioja",
  "Atidarykite nuorodą naujausiame laiške.",
  "Nepavyko patvirtinti pasirinkimo",
  "Bandyti dar kartą"
 ],
 "lv": [
  "Saite nav derīga",
  "Atveriet saiti jaunākajā vēstulē.",
  "Izvēli neizdevās apstiprināt",
  "Mēģināt vēlreiz"
 ],
 "it": [
  "Link non valido",
  "Apri il link nel messaggio più recente.",
  "Conferma non riuscita",
  "Riprova"
 ],
 "fr": [
  "Lien indisponible",
  "Ouvrez le lien du dernier message reçu.",
  "Confirmation impossible",
  "Réessayer"
 ],
 "es": [
  "Enlace no disponible",
  "Abre el enlace del último mensaje.",
  "No se pudo confirmar tu elección",
  "Reintentar"
 ],
 "uk": [
  "Посилання недоступне",
  "Відкрийте посилання з останнього листа.",
  "Не вдалося підтвердити вибір",
  "Повторити"
 ],
 "nl": [
  "Ongeldige link",
  "Open de link in het nieuwste bericht.",
  "Bevestiging mislukt",
  "Opnieuw proberen"
 ],
 "cs": [
  "Neplatný odkaz",
  "Otevřete odkaz z nejnovější zprávy.",
  "Volbu nelze potvrdit",
  "Zkusit znovu"
 ],
 "sk": [
  "Neplatný odkaz",
  "Otvorte odkaz z najnovšej správy.",
  "Voľbu sa nepodarilo potvrdiť",
  "Skúsiť znova"
 ],
 "pt": [
  "Link indisponível",
  "Abra o link da mensagem mais recente.",
  "Não foi possível confirmar a escolha",
  "Tentar novamente"
 ]
}
function optOutView(cancelled=false){
 const labels={
  Polski:['pl','Czy chcesz zrezygnować z kolejnych wiadomości?','Potwierdź rezygnację','Anuluj','Rezygnacja zapisana','Nie wprowadzono zmian','Możesz zamknąć stronę.'],
  Deutsch:['de','Möchten Sie keine weiteren Nachrichten erhalten?','Abmeldung bestätigen','Abbrechen','Abmeldung bestätigt','Keine Änderungen vorgenommen','Sie können diese Seite schließen.'],
  English:['en','Do you want to stop receiving these messages?','Confirm unsubscribe','Cancel','You have unsubscribed','No changes made','You can close this page.'],
  Русский:["ru","Отписаться от рассылки?","Подтвердить отписку","Отмена","Вы отписались от рассылки","Изменений нет","Эту вкладку можно закрыть."],
  Türkçe:["tr","E-posta listesinden ayrılmak istiyor musunuz?","Aboneliği iptal et","Vazgeç","Aboneliğiniz iptal edildi","Değişiklik yapılmadı","Bu sekmeyi kapatabilirsiniz."],
  Lietuvių:["lt","Atsisakyti laiškų?","Patvirtinti atsisakymą","Atšaukti","Prenumerata atšaukta","Pakeitimų nėra","Galite uždaryti šį skirtuką."],
  Latviešu:["lv","Atteikties no vēstulēm?","Apstiprināt atteikšanos","Atcelt","Atteikšanās saglabāta","Izmaiņas nav veiktas","Varat aizvērt šo cilni."],
  Italiano:["it","Annullare l’iscrizione?","Conferma la cancellazione","Annulla","Iscrizione annullata","Nessuna modifica","Puoi chiudere questa scheda."],
  Français:["fr","Se désabonner des messages ?","Confirmer le désabonnement","Annuler","Désabonnement enregistré","Aucune modification","Vous pouvez fermer cet onglet."],
  Español:["es","¿Cancelar la suscripción?","Confirmar la baja","Cancelar","Suscripción cancelada","No se han realizado cambios","Puedes cerrar esta pestaña."],
  Українська:["uk","Відписатися від розсилки?","Підтвердити відписку","Скасувати","Ви відписалися від розсилки","Змін немає","Можете закрити цю вкладку."],
  Nederlands:["nl","Afmelden voor berichten?","Afmelding bevestigen","Annuleren","Afmelding opgeslagen","Geen wijzigingen","U kunt dit tabblad sluiten."],
  Čeština:["cs","Odhlásit odběr zpráv?","Potvrdit odhlášení","Zrušit","Odběr byl odhlášen","Žádné změny","Tuto kartu můžete zavřít."],
  Slovenčina:["sk","Odhlásiť odber správ?","Potvrdiť odhlásenie","Zrušiť","Odber bol odhlásený","Žiadne zmeny","Túto kartu môžete zavrieť."],
  Português:["pt","Cancelar a subscrição?","Confirmar cancelamento","Voltar","Subscrição cancelada","Sem alterações","Pode fechar este separador."]
 }
 const [lang,question,confirm,cancel,success,unchanged,end]=labels[s.publicLanguage]||labels.Polski
 const done=sharedOptOut()?s.officeStopped:s.unsub
 const selector=select('publicLanguage','',Object.keys(labels),s.publicLanguage,'Język / Sprache / Language')
 const mode=optOutMode()
 const [invalid,hint,unavailable,retry]=publicErrors[lang]
 const message=mode==='invalid'?invalid:mode==='unavailable'?unavailable:done?success:cancelled?unchanged:question
 const actions=mode==='invalid'?'<p>'+esc(hint)+'</p>':mode==='unavailable'?btn('checkOptOut',esc(retry),'primary'):
  done||cancelled?'<p>'+esc(end)+'</p>':row(btn('unsubscribe',confirm,'primary'),btn('cancel',cancel))
 return '<section class="auth stack optOut" lang="'+lang+'"'+(cancelled?' data-cancelled':'')+'>'+
  '<div class="publicBar">'+productMark()+selector+'</div>'+
  '<h1>'+esc(message)+'</h1>'+actions+'</section>'
}
function sharedOptOut(){
 return new URLSearchParams(location.hash.split('?')[1]).get('scope')==='office'
}
function outreachReason(kind,d){
 if(d.all||s.absoluteHolds?.[0])return 'Zakaz całej wysyłki'
 if(s.archived)return 'Kontakt w archiwum'
 if(kind==='Korespondencja')return ''
 if(s.stop||s.unsub||s.mail.toLowerCase()==='biuro@port.example'||(s.officeStopped&&s.mail.toLowerCase()==='biuro@marina.example'))return 'Sprzeciw'
 if(s.edgeOff||d.offline)return 'Kontrola publiczna niedostępna'
 if(!d.basis)return 'Niepotwierdzona dopuszczalność'
 if(kind==='Newsletter'&&!d.subscription)return 'Brak zapisu na listę '+(d.list||'A')
 return ''
}
function subscriptionKey(list){
 return JSON.stringify([s.mail.trim().toLowerCase(),list||'A'])
}
function subscribed(list){
 return !!s.mail&&s.mailingLists?.[subscriptionKey(list)]===true
}
function rememberSubscription(){
 if(!s.mail)return
 s.mailingLists??={}
 s.mailingLists[subscriptionKey(s.rules.list)]=s.rules.subscription
}
function ruleInputs(){
 const list=val('listChoice')||'A'
 return {list,second:!!field('second')?.checked,basis:field('basis').checked,offline:field('offline').checked,all:field('all').checked,subscription:field('subscription').checked}
}
// These translations are sample messages only. A campaign step still needs its own copy.
const sampleLanguages={
 PL:['Dzień dobry,','czy możemy porozmawiać o obsłudze portu?','Przesyłam uzgodniony dokument.','Informacje zespołu','Zespół','Jeśli nie chcesz dalszych wiadomości, odpowiedz STOP lub skorzystaj z:','Zrezygnuj','Plan spotkania','Zakres wdrożenia','Harmonogram prac'],
 EN:['Hello,','could we discuss marina operations?','Please find the agreed document attached.','Team news','Team','Reply STOP or visit','Unsubscribe','Meeting agenda','Implementation scope','Work schedule'],
 DE:['Guten Tag,','sprechen wir über den Hafen?','Anbei das vereinbarte Dokument.','Informationen des Teams','Team','Antworten Sie mit STOP oder besuchen Sie','Abmelden','Tagesordnung','Umfang der Umsetzung','Zeitplan'],
 TR:['Merhaba,','marina işletmesi hakkında konuşabilir miyiz?','Kararlaştırdığımız belgeyi gönderiyorum.','Ekipten haberler','Ekip','STOP yazarak yanıtlayın veya bu bağlantıyı açın:','Abonelikten çık','Toplantı gündemi','Uygulama kapsamı','Çalışma takvimi'],
 RU:['Здравствуйте!','Можем ли мы обсудить работу марины?','Отправляю согласованный документ.','Новости команды','Команда','Ответьте STOP или перейдите по ссылке:','Отписаться','Повестка встречи','Объём внедрения','График работ'],
 LT:['Laba diena,','ar galėtume aptarti prieplaukos veiklą?','Siunčiu sutartą dokumentą.','Komandos naujienos','Komanda','Atsakykite STOP arba atidarykite nuorodą:','Atsisakyti prenumeratos','Susitikimo darbotvarkė','Diegimo apimtis','Darbų grafikas'],
 LV:['Labdien!','Vai varam pārrunāt jahtu ostas darbību?','Nosūtu saskaņoto dokumentu.','Komandas jaunumi','Komanda','Atbildiet ar STOP vai atveriet saiti:','Atteikties no abonementa','Tikšanās darba kārtība','Ieviešanas apjoms','Darbu grafiks'],
 IT:['Buongiorno,','possiamo parlare della gestione del porto turistico?','Invio il documento concordato.','Novità dal team','Team','Rispondi STOP o visita','Annulla iscrizione','Ordine del giorno','Ambito di attuazione','Calendario dei lavori'],
 FR:['Bonjour,','pouvons-nous parler de la gestion du port de plaisance ?','Je vous envoie le document convenu.','Actualités de l’équipe','Équipe','Répondez STOP ou consultez','Se désabonner','Ordre du jour','Périmètre du déploiement','Calendrier des travaux'],
 ES:['Buenos días,','¿podemos hablar de la gestión del puerto deportivo?','Le envío el documento acordado.','Noticias del equipo','Equipo','Responda STOP o visite','Cancelar suscripción','Orden del día','Alcance de la implementación','Calendario de trabajo'],
 UK:['Добрий день!','Чи можемо обговорити управління мариною?','Надсилаю узгоджений документ.','Новини команди','Команда','Надішліть STOP у відповідь або перейдіть за посиланням:','Відписатися','Порядок денний','Обсяг впровадження','Графік робіт'],
 NL:['Goedendag,','kunnen we het beheer van de jachthaven bespreken?','Hierbij het afgesproken document.','Teamnieuws','Team','Antwoord met STOP of ga naar','Afmelden','Agenda','Omvang van de implementatie','Werkplanning'],
 CS:['Dobrý den,','můžeme probrat správu přístavu?','Posílám dohodnutý dokument.','Novinky týmu','Tým','Odpovězte STOP nebo použijte odkaz:','Odhlásit odběr','Program schůzky','Rozsah zavedení','Harmonogram prací'],
 SK:['Dobrý deň,','môžeme prebrať správu prístavu?','Posielam dohodnutý dokument.','Novinky tímu','Tím','Odpovedzte STOP alebo použite odkaz:','Odhlásiť odber','Program stretnutia','Rozsah zavedenia','Harmonogram prác'],
 PT:['Bom dia,','podemos falar sobre a gestão da marina?','Envio o documento acordado.','Notícias da equipa','Equipa','Responda STOP ou consulte','Cancelar subscrição','Ordem de trabalhos','Âmbito da implementação','Calendário de trabalho']
}
function original(kind,lang='PL'){
 const [greeting,question,letter,news,team]=sampleLanguages[lang]
 if(kind==='Korespondencja')return letter
 if(kind==='Cold mailing'&&lang==='PL')return s.text||plain
 const body=kind==='Cold mailing'?greeting+'\n'+question:news
 return body+'\nAdam Kowalski · '+team+'\n'+requiredFooter(kind,lang)
}
function richKind(kind){return kind==='Marketing'||kind==='Newsletter'}
function batchBody(kind,lang='PL',sender=email){
 const profile=identity(sender,lang)
 if(kind==='Cold mailing')return coldSampleBody(original(kind,lang),lang,profile)
 const [, ,letter,news]=sampleLanguages[lang]
 if(kind==='Korespondencja')return letter+'\n'+profile.signature
 return [news,profile.signature,requiredFooter(kind,lang)].join('\n')
}
function formattedSample(lang='PL',sender=email){
 const [,,,news,,,cancel]=sampleLanguages[lang]
 return '<html><body><p>'+esc(news)+'</p><p>'+esc(identity(sender,lang).signature).replaceAll('\n','<br>')+
  '<br><a href="https://link.zespol.example/r/demo">'+esc(cancel)+'</a></p></body></html>'
}
function previewBatch(){
 const input=ruleInputs()
 const [title,scope,schedule]=sampleLanguages[val('language')].slice(7)
 const document=s.kind==='Korespondencja'&&input.second?[title,'1. '+scope,'2. '+schedule].join('\n'):undefined
 const sender=val('testSender')||email,lang=val('language')
 const reply=identity(sender,lang).reply
 const html=richKind(s.kind)&&field('richSample')?.checked?formattedSample(lang,sender):undefined
 return {kind:s.kind,policy:input,document,html,lang,body:batchBody(s.kind,lang,sender),address:s.mail,sender,reply:reply===sender?undefined:reply}
}
// Local fixture only. Each EML represents exactly one accepted envelope.
function proofFile(proof,index){
 const encode=text=>{
  const bytes=new TextEncoder().encode(text.replace(/\r?\n/g,'\r\n'))
  let binary=''
  for(const byte of bytes)binary+=String.fromCharCode(byte)
  return btoa(binary).match(/.{1,76}/g)?.join('\r\n')||''
 }
 const part=['Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',encode(proof.body)]
 const boundary='MailLido-document-'+(index+1)
 const content=proof.html?['Content-Type: multipart/alternative; boundary="'+boundary+'"','',
  '--'+boundary,...part,'--'+boundary,'Content-Type: text/html; charset=UTF-8',
  'Content-Transfer-Encoding: base64','',encode(proof.html),'--'+boundary+'--']:proof.document?['Content-Type: multipart/mixed; boundary="'+boundary+'"','',
  '--'+boundary,...part,'--'+boundary,'Content-Type: text/plain; charset=UTF-8',
  'Content-Disposition: attachment; filename="Ustalenia.txt"','Content-Transfer-Encoding: base64','',
  encode(proof.document),'--'+boundary+'--']:part
 // Fold at Unicode code point boundaries and keep each encoded word below 75 bytes.
 const subject=proof.subject?Array.from(proof.subject.matchAll(/.{1,10}/gu),m=> '=?UTF-8?B?'+encode(m[0])+'?=').join('\r\n '):'MailLido '+proof.lang
 const raw=['From: '+(proof.sender||email),'To: '+proof.address,
  ...(proof.reply&&!/[\r\n]/.test(proof.reply)?['Reply-To: '+proof.reply]:[]),
  'Date: '+(proof.date||'Tue, 21 Jan 2025 10:42:00 +0100'),
  'Message-ID: <proof-'+(index+1)+'@zespol.example>','Subject: '+subject,
  'MIME-Version: 1.0',...content,''].join('\r\n')
 return '<a download="proba-'+(index+1)+'.eml" href="data:message/rfc822;charset=utf-8,'+encodeURIComponent(raw)+'">Pobierz EML</a>'
}
function coldPreview(){
 if(s.kind!=='Cold mailing'||!s.rules||!s.fields[19]?.language||s.withdrawn||limited()||delegate)return null
 const lang=s.fields[19].language,sender=s.testSender||email
 const reply=identity(sender,lang).reply
 const policy={...s.rules,subscription:subscribed(s.rules.list)}
 return {kind:s.kind,policy,lang,body:batchBody(s.kind,lang,sender),address:s.mail,sender,reply:reply===sender?undefined:reply}
}
function coldReview(n){
 const batch=coldPreview()
 const back=link(19,'Wróć do ustawień próby')
 if(!batch||JSON.stringify(batch)!==s.coldReview)return box(heading('Próba wymaga ponownego przeglądu'),back)
 const next=(screen,label)=>'<a class="primary" href="'+url(screen)+'?sample=cold">'+label+'</a>'
 const index=(s.proofs||[]).findIndex(p=>p.signature===s.coldReview)
 const reason=outreachReason(batch.kind,batch.policy)
 const sample=stack(heading('Pierwszy kontakt · '+esc(batch.lang)),
  list(['Od',esc(batch.sender)],['Do',esc(batch.address)],['Format','text/plain · bez śledzenia']),
  '<pre class="source">'+esc(batch.body)+'</pre>')
 const decision=stack(heading('Zasady kontaktu'),list(['Dopuszczalność',batch.policy.basis?'Potwierdzona':'Brak potwierdzenia'],
  ['Lista '+esc(batch.policy.list),batch.policy.subscription?'Aktywny zapis':'Brak zapisu'],
  ['Po sprzeciwie','Zatrzymaj kolejne kroki i marketing']),
  reason?'<div class="warning">'+esc(reason)+'</div>':tag('Dopuszczony do dalszej kontroli'))
 const accepted=index>=0
 const actions=n===22?next(23,'Sprawdź zasady kontaktu'):n===23?next(25,'Kontrola i start'):
  stack(heading('Odbiornik lokalny · '+Number(accepted)),accepted?row(proofFile(s.proofs[index],index),link(17,'Sprawdź odpowiedź')):'',
   reason?'Kolejny krok zablokowany · '+esc(reason):accepted?'Przyjęto pierwszy list · bez ponowienia':
   s.previewSignature===s.coldReview?btn('launchCold','Uruchom próbę','primary'):btn('approveCold','Zatwierdź próbę','primary'))
 return '<div class="coldReview">'+grid(sample,stack(heading('Cold mailing · próba jednej osoby'),n===22?'':decision,actions,back),'module')+'</div>'
}
function controlBatch(action,batch=previewBatch()){
 const reason=outreachReason(s.kind,batch.policy)
 const signature=JSON.stringify(batch)
 if(!accounts().includes(batch.sender)||inactiveAccount(batch.sender))return notice('Skrzynka jest nieaktywna.')
 if(batch.reply&&(!accounts().includes(batch.reply)||inactiveAccount(batch.reply)))return notice('Sprawdź połączony adres Reply-To.')
 if(reason||!batch.address)return notice(reason||'Brak adresu')
 if([batch.address,batch.sender].some(value=>/[\r\n]/.test(value)))return notice('Sprawdź adresy.')
 if(action==='signBatch'){
  s.previewSignature=signature
  notice('Zatwierdzono · zero prób')
 }else{
  if(signature!==s.previewSignature)return notice('Dane zmienione · zatwierdź ponownie')
  s.proofs??=[]
  if(s.proofs.some(p=>p.signature===signature||!p.sender&&batch.sender===email&&p.signature===JSON.stringify({...batch,sender:undefined})))return notice('Ta próba jest już zapisana')
  const addresses=new Set([batch.address])
  if(batch.kind==='Korespondencja'&&batch.policy.second)addresses.add('biuro@marina.example')
  for(const address of addresses)s.proofs.push({...batch,address,signature,date:new Date().toUTCString()})
  notice('Dodano do lokalnego odbiornika')
 }
}

function controls(){
 const d={...s.rules,subscription:subscribed(s.rules?.list)}
 const kind=s.kind
 const reason=outreachReason(kind,d)
 const body=batchBody(kind,s.fields[19]?.language,s.testSender)
 const rich=richKind(kind)&&s.richSample
 return stack(heading('Kontrola kontaktu · '+esc(directoryName())),select('testSender','Skrzynka próbna',accounts(),s.testSender),row(
  check('basis','Potwierdzona dopuszczalność',d.basis),
  select('listChoice','Lista',['A','B'],d.list),check('subscription','Aktywny zapis na wybraną listę',d.subscription)+(kind==='Newsletter'?'<small class="listAddress">'+esc(s.mail||'Brak adresu')+'</small>':''),
  check('offline','Brak usługi publicznej',d.offline),
  check('all','Zakaz całej wysyłki',d.all),kind==='Korespondencja'?check('second','Dwie firmy · drugi adres biuro@marina.example · załącz Ustalenia.txt',d.second):''),
  richKind(kind)?check('richSample','Dodaj wersję HTML obok tekstu',rich):'',btn('rules','Sprawdź odbiorcę'),
  reason?'<p class="warning">'+reason+'</p>':mint('Dopuszczony do dalszej kontroli'),
  heading('Oryginał próbny · '+kind),'<pre class="source">'+(kind==='Korespondencja'&&d.second?'multipart/mixed · Ustalenia.txt\n':'')+'Content-Type: text/plain; charset=UTF-8\n\n'+esc(body)+'</pre>',
  rich?stack(heading('Wersja HTML · kod'),'<pre class="source">'+esc(formattedSample(s.fields[19]?.language,s.testSender))+'</pre>'):'',
  row(btn('signBatch','Zatwierdź próbę'),btn('runBatch','Uruchom próbę','primary')),
  kind==='Cold mailing'&&!reason&&!s.withdrawn?btn('reviewCold','Sprawdź treść i zasady przed próbą'):'',
  heading('Odbiornik lokalny · '+(s.proofs||[]).length),
  ...(s.proofs||[]).map((p,i)=>'<details><summary>'+esc(p.kind+' · '+p.lang+' · '+p.address)+'</summary><pre class="source">To: '+esc(p.address)+'\nContent-Type: text/plain; charset=UTF-8\n\n'+esc(p.body)+'</pre>'+(p.document?'<details class="proofAttachment"><summary>Załącznik: Ustalenia.txt</summary><pre>'+esc(p.document)+'</pre></details>':'')+proofFile(p,i)+'</details>'))
}
function copyKey(){return s.copyEdition||'PL-A'}
function savedCopy(key){
 if(key==='PL-A')return {subject:s.fields[22]?.subject||offer,text:s.text||plain}
 return s.copyAlternatives?.[key]||{subject:key.startsWith('DE')?'Einführung von Marina Keeper':offer,
  text:key.startsWith('DE')?original('Cold mailing','DE'):s.text||plain}
}
function hasExit(text){
 return /(?:^|[^\p{L}\p{N}_])STOP(?![\p{L}\p{N}_])/u.test(text)&&/(?:^|[\s(<])https:\/\/link\.zespol\.example\/r\/demo(?=[.,!;:)>]?(?:\s|$))/.test(text)
}
function centralGreeting(body){
 return body.replace(/^Dzień dobry Pani Marto,?/,'Dzień dobry,')
}
function refreshEnvelope(){
 const picker=$('#sampleRecipient')
 if(!picker||!field('text'))return
 const central=picker.value==='office',override=!central&&copyKey()==='PL-A'&&!!s.custom
 const text=field('text').value
 $('#liveTo').textContent=central?'biuro@marina.example':s.mail
 $('#liveText').textContent=central?centralGreeting(text):override?personalCopy():text
 $('#sampleSource').textContent=override?'Zapisany wyjątek dla Marty':central?'Wersja dla centrali':'Treść z edytora'
}
function displayCopy(){
 if(!field('text')||!$('#liveText'))return
 const key=copyKey(),[language,variant]=key.split('-')
 const copy=s.copyDrafts?.[key]||savedCopy(key)
 field('langEdit').value=language
 field('variant').value=variant
 field('subject').value=copy.subject
 field('text').value=copy.text
 $('#liveSubject').textContent=copy.subject
 refreshEnvelope()
 $('#copyStatus').textContent=key+' · '+(s.copyDrafts?.[key]?'Szkic':key==='PL-A'?'Wspólny krok':s.copyAlternatives?.[key]?'Zapisano osobno · poza partią':'Propozycja · poza partią')
}
function invalidateContent(){
 if(id===22)delete s.versionResult
 s.tested=s.approved=s.baseTest=false
 delete s.previewSignature
}
function personalCopy(){
 const body=s.custom||s.text||plain
 return hasExit(body)?body:body+'\n\n'+plain.split('\n').at(-1)
}
function variantSamples(){
 if(s.version!=='PL'||!s.versionResult||s.translationHold)return ''
 const subject=s.fields[22]?.subject||offer
 const shared=s.text||plain
 const links=plain.split('\n').at(-1)
 const samples=[['Marta','marta@port.example',personalCopy()],['Centrala','biuro@marina.example',centralGreeting(shared)]]
 if(unresolved(subject)||samples.some(([, ,body])=>unresolved(body)))return ''
 return '<section class="variantSamples">'+samples.map(([label,address,copy],i)=>{
  const body=hasExit(copy)?copy:copy+'\n'+links
  return box(heading(label+' · 2B'),esc(subject),'<pre>'+esc(body)+'</pre>',proofFile({subject,address,body,lang:'PL'},i))
 }).join('')+'</section>'
}
function unresolved(text){return /\{\{|\}\}|\$\{|\[\[|\]\]/.test(text)}
function contentVersions(){
 const source=(title,text)=>stack(heading(title),'<pre class="source">'+esc(text)+'</pre>')
 return stack(
  s.translationHold?row(btn('fallback','Użyj pełnej wersji PL'),btn('omit','Pomiń tego odbiorcę')):'',
  s.translationChoice?tag(esc(s.translationChoice)):'',
  source('Wysłana kopia · przed zmianami',plain),
  source('Wspólny krok · v'+(s.copyRevision||1),s.text||plain),
  source('Marta · następna wersja',personalCopy()),
  s.template?stack(source('Szablon · v'+s.template.version,s.template.body),btn('adopt','Zastosuj do wspólnego kroku')):link(28,'Edytuj szablon zespołu'))
}
function canIncludeHookContact(){
 const key=apiKeys()[0]
 return key.owner===s.role&&key.read&&keyState(key)==='Aktywny'&&!s.withdrawn&&!limited()&&!delegate
}
function filterIntegrations(){
 const query=(s.integrationSearch||'').trim().toLocaleLowerCase('pl')
 const entries=[...root.querySelectorAll('.integrationOption')]
 for(const row of entries)row.hidden=!row.textContent.toLocaleLowerCase('pl').includes(query)
 $('#integrationEmpty').hidden=entries.some(row=>!row.hidden)
}
function integrationDesk(intro){
 const event={id:'demo-1',event:'opportunity.created',opportunity:{id:'demo-sale',title:offer,amount:12000,currency:'EUR',stage:'Oferta'}}
 const attempts=s.webhookAttempts||[]
 const allowed=canIncludeHookContact()
 const blocked=s.hookContact&&!allowed
 if(s.hookContact&&allowed)event.contact={id:'demo-contact',email:'kontakt@test.example'}
 const scope=stack(heading('Zakres zdarzenia'),blocked?'Odebrano dostęp do kontaktów. Ponowienie zablokowane.':event.contact?'Kontakt testowy · odczyt przez CRM':'Tylko dane szansy',
  !attempts.length&&(allowed||s.hookContact)?btn('hookContact',s.hookContact?'Usuń pola kontaktu':'Dodaj kontakt testowy'):'',link(41,'Sprawdź zakres klucza CRM'))
 const state=s.webhook?'Dostarczono':attempts.length?'Błąd 502':'Brak prób'
 const action=s.webhook?'Sprawdź powtórzenie':attempts.length?'Ponów zdarzenie':'Wyślij syntetyczne zdarzenie'
 const option=(glyph,label,description,status,target)=>'<div class="integrationOption'+(glyph==='send'?' selected':'')+'">'+
  icon(glyph)+stack(target?link(target,label):'<b>'+label+'</b>','<small>'+description+'</small>')+(status?tag(status):'')+'</div>'
 const side=stack(input('integrationSearch','',s.integrationSearch||'','search','aria-label="Szukaj integracji" placeholder="Szukaj integracji…"'),
  option('secure','Klucze API','Dostęp do danych i operacji','',41),
  option('send','Webhooki','Powiadomienia o zdarzeniach',s.webhookPaused?'Pauza':'Aktywny'),
  option('settings','n8n','Automatyzacje i integracje','Wyłączone'),
  option('database','MCP','Dostęp do narzędzi','Wyłączone'),
  option('chat','Klasyfikacja','Rozpoznawanie odpowiedzi','Ręczna'),
  option('shield','Weryfikacja adresów','Kontrola jakości listy','Wyłączona'),
  option('date','Google Calendar','Terminy i dostępność',s.service0?'Brak dostępu':'',42),
  option('date','Microsoft 365','Kalendarz i spotkania',s.service1?'Wygasła':'',42),
  '<small id="integrationEmpty" hidden>Brak pasujących integracji.</small>',link(50,'Dziennik zmian'))
 const meta=table('Zdarzenie|Kierunek|Metoda|Format|Stan',[[event.event,'Wychodzący','POST','application/json',tag(s.webhookPaused?'Pauza':'Aktywny')]])
 const keys=table('Pole|Opis',[['id','Stały identyfikator zdarzenia'],['event','Rodzaj zdarzenia'],['opportunity.id','Identyfikator szansy'],['title','Nazwa szansy'],['amount','Wartość'],['currency','Waluta'],['stage','Etap początkowy'],...(event.contact?[['contact.id','Identyfikator kontaktu'],['contact.email','Adres testowy']]:[])])
 const payload=stack(heading('Treść testowa'),blocked?'Podgląd niedostępny':'<pre class="hookBody">'+esc(JSON.stringify(event,null,2))+'</pre>',blocked?'':btn('test',action,'primary'),'Symulacja lokalna. Żądanie nie opuszcza przeglądarki.')
 const stamp=at=>at?new Date(at).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'}):'—'
 const history=table('Próba|Data i godzina|ID|Kod|Wynik',attempts.map((item,i)=>[i+1,stamp(item.at),event.id,item.code,item.result]))
 const latest=attempts.at(-1)
 const status=stack(heading('Ostatni wynik'),latest?row(icon(latest.code===200?'check':'caution'),esc(latest.result)+' ('+latest.code+')'):tag(state),
  latest?stamp(latest.at):'Brak zarejestrowanych prób.',latest?'Czas w Warszawie':'')
 const body=stack(between(heading('Webhook · nowa szansa'),btn('pauseHook',s.webhookPaused?'Wznów webhook':'Wstrzymaj webhook')),meta,
  grid(stack(scope,heading('Przekazywane pola'),keys),payload,'hookData'),
  '<div class="hookHistory">'+status+stack(between(heading('Historia prób dostarczenia'),tag(state)),history)+'</div>',serviceQueue())
 return intro+'<div class="workspace integrationDesk"><nav class="side stack">'+side+'</nav><section class="stack">'+body+'</section></div>'
}
function serviceQueue(){
 const rows=['Google','Microsoft Graph','AI'].map((name,k)=>{
  const down=s['service'+k],pending=s['pendingService'+k]
  return [name,down?['Cofnięto dostęp','Subskrypcja wygasła','Wyłączono'][k]:'Dostępny',pending?'1 oczekujące':'0 oczekujących',s['successService'+k]||0,row(btn('service:'+k,down?'Przywróć '+name:'Odłącz '+name),pending?btn('retryService:'+k,'Ponów operację'):'')]
 })
 return stack(heading('Stan dostawców'),table('Dostawca|Stan|Kolejka|Ukończone|Akcja',rows),tag('Zdarzenia webhooka: '+Number(!!s.webhook)))
}
function bundleSummary(){
 const order=s.recipe?.order||'Telefon → Szansa'
 const phone=order!=='Tylko szansa',deal=order!=='Tylko telefon'
 const lines={Telefon:s.task?'Zadanie już istnieje':'Nowy telefon według formularza',Szansa:s.withdrawn?'Brak prawa tworzenia szans':s.quick?.[0]?'Szansa już istnieje':'Nowa szansa'}
 const steps=(order.startsWith('Szansa')?['Szansa','Telefon']:['Telefon','Szansa']).filter(x=>x==='Telefon'?phone:deal)
 const pending=deal&&!s.withdrawn&&!s.quick?.[0]
 const canCall=phone&&!s.task
 return box(heading('Podgląd zestawu'),...steps.map(k=>between(k,lines[k])),pending?input('bundleDeal','Nazwa szansy'):'',pending?input('bundleDate','Termin szansy','','date'):'',canCall||pending?btn('applyBundle',s.withdrawn&&deal?'Zatwierdź tylko telefon':'Zatwierdź pozostałe działania','primary'):'Brak czynności do wykonania',btn('cancelBundle','Zamknij podgląd'))
}
function recordRestriction(action,person=0){
 const entry={action,person,address:contactMail(person),name:person?customer(person):directoryName(),
  company:person?people[person][1]:s.affiliation||'Port',when:new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})}
 s.restrictionEvents??=[]
 s.restrictionEvents.unshift(entry)
}
function restrictionHistory(current){
 if(current.person===undefined)return ''
 const entries=(s.restrictionEvents||[]).filter(r=>r.person===current.person)
 if(!entries.length)return ''
 return '<div class="restrictionHistory">'+heading('Historia zmian')+entries.map(r=>event(
  esc(r.action),esc([r.name,r.address,r.company].filter(Boolean).join(' · ')),esc(r.when)
 )).join('')+'</div>'
}
function restrictionRecords(){
 const rows=[{key:'office',address:'biuro@port.example',company:'Port',reason:'Sprzeciw',source:'Adres ogólny'}]
 if(s.officeStopped)rows.push({key:'marina',address:'biuro@marina.example',company:'Marina',reason:s.officePending?'Sprzeciw · oczekuje':'Sprzeciw · wcześniejszy list',source:'Adres ogólny'})
 if(s.stop||s.unsub||s.rules?.all||s.blockedPeople?.includes(0))rows.push({
  key:'person',address:s.mail,name:directoryName(),company:s.affiliation||'Port',reason:s.pending?'STOP · oczekuje':s.stop||s.unsub?'STOP':'Blokada kontaktu',
  scope:s.rules?.all||s.absoluteHolds?.[0]?'Wszystkie':'Marketing',source:s.unsub?'Rezygnacja':s.merged?'Import':'Kontakt',person:0})
 for(const i of new Set(s.blockedPeople||[])){
  if(!i)continue
  rows.push({key:'person-'+i,address:contactMail(i),name:audience[i].name,company:audience[i].company,reason:'STOP',scope:s.absoluteHolds?.[i]?'Wszystkie':'Marketing',source:mergedPair(i)?'Import':'Kontakt',person:i})
 }
 for(const i of mergePeople){
  const pair=mergedPair(i)
  if(pair)rows.push({key:'merge-'+i,address:pair.records[1].address,name:customer(i),company:people[i][1],reason:'Import po scaleniu',source:'Import',person:i})
 }
 for(const [name,company,,address,,,,blocked] of s.importRows||[]){
  if(blocked)rows.push({key:'csv-'+encodeURIComponent(address),address,name,company,reason:'STOP',source:'Import'})
 }
 if(s.archived)rows.push({key:'archive',address:s.mail,name:directoryName(),company:s.affiliation||'Port',reason:'Archiwum',source:'Kontakt',scope:'Wszystkie',person:0})
 return rows
}
function filteredBlocks(){
 const filters=s.restrictionFilters||{}
 const term=(filters.term||'').trim().toLocaleLowerCase('pl')
 return restrictionRecords().filter(r=>(!term||[r.address,r.company,r.name].some(v=>v?.toLocaleLowerCase('pl').includes(term)))&&
  (!filters.reason||filters.reason==='Dowolny'||r.reason.startsWith(filters.reason))&&
  (!filters.origin||filters.origin==='Dowolne'||filters.origin===r.source)&&
  (!filters.scope||filters.scope==='Dowolny'||filters.scope===(r.scope||'Marketing'))&&
  (!filters.state||filters.state==='Wszystkie'||(filters.state==='Archiwum')===(r.key==='archive')))
 }
const personalArchive=()=>id===12&&location.hash===url(12)+'?contact=0'&&!limited()&&!delegate&&!s.withdrawn
function restrictionDesk(){
 const filters=s.restrictionFilters||{}
 const filtered=filteredBlocks()
 const current=filtered.find(r=>r.key===s.restrictionKey)||filtered[0]
 const controls=row(input('blockTerm','Adres, kontakt lub firma',filters.term||''),select('blockReason','Powód',['Dowolny','Sprzeciw','STOP','Blokada kontaktu','Import po scaleniu','Archiwum'],filters.reason),select('blockOrigin','Źródło',['Dowolne','Adres ogólny','Kontakt','Import','Rezygnacja'],filters.origin),select('blockScope','Zakres',['Dowolny','Marketing','Wszystkie'],filters.scope),select('blockState','Stan',['Wszystkie','Blokada','Archiwum'],filters.state),btn('filterBlocks','Filtruj'),btn('clearBlocks','Wyczyść'))
 const lastChange=r=>r.person===undefined?null:s.restrictionEvents?.find(e=>e.person===r.person&&
  (r.key==='archive'?e.action==='Archiwizacja kontaktu':/^(Sprzeciw|Rezygnacja|Scalenie|Potwierdzono synchronizację)/.test(e.action)))
 const rows=filtered.map(r=>[btn('pickBlock:'+r.key,esc(r.address||'Brak adresu'),r===current?'current':'flat'),r.name?row(ava(r.name),esc(r.name)):'—',esc(r.company||'—'),esc(r.reason),r.source,r.scope||'Marketing',esc(lastChange(r)?.when||'—'),r.key==='archive'?'Archiwum':tag('Blokada')])
 const detail=current?stack(heading(icon(current.key==='archive'?'file':'excluded')+esc(current.address||current.name)),tag(current.key==='archive'?'Archiwum':'Blokada'),
  '<dl class="restrictionFacts">'+[['Źródło',current.source],['Powód',current.reason],['Zakres',current.scope||'Marketing'],['Firma',current.company||'—'],['Ostatni wpis',lastChange(current)?.when||'Brak daty']].map(([label,value])=>'<dt>'+label+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>',
  current.source==='Adres ogólny'?stack(box(heading('Zakres ochrony'),'Sprzeciw adresu ogólnego nie blokuje osobistych adresów pracowników.'),heading('Powiązane dane'),current.key==='office'?link(7,'Port · karta firmy'):esc(current.company),tag('Bez przypisania do osoby')):current.person!==undefined&&people[current.person]?recordLink(2,current.person,current.name):esc(current.name),
  current.source==='Import'?link(10,'Sprawdź import'):'',restrictionHistory(current)):'Brak pozycji do podglądu'
 const links=stack('<a href="'+url(53)+'?scope=office">Stary link · biuro@marina.example</a>','Przywrócenie z archiwum nie wznawia wysyłki.',link(13,'Zobacz duplikaty'))
 return [stack(controls,'<div class="blockTable">'+(rows.length?table('Adres e-mail|Kontakt|Firma|Powód|Źródło|Zakres|Ostatni wpis|Stan',rows):'Brak wyników dla tych filtrów')+'</div>','<small aria-live="polite">Widoczne: '+rows.length+'</small>'),stack('<div class="blockPreview">'+detail+'</div>',links)]
}
function participation(paused,action){
 if(s.archived)return 'Archiwum'
 const blocked=s.stop||s.unsub
 const state=blocked?'Sprzeciw':paused?'Pauza':'Bez pauzy kontaktu'
 return paused?stack(state,btn(action,action==='resumeDE'?'Wznów udział Mariny DE':'Wznów udział Porty')):state
}
function extraPanel(n){
 switch(n){
 case 1:return stack(!team&&paired?row(btn('draftDevices',mobileText('Szkice na drugim urządzeniu','Entwürfe auf dem zweiten Gerät')),'<small data-draft-status></small>'):'',heading(mobileText('Kontrola odpowiedzi','Antwort prüfen')),row(btn('machine',mobileText('Automat','Automatisch')),btn('human',mobileText('Odpowiedź człowieka','Persönliche Antwort'))),s.incoming||'',heading(mobileText('Przekazanie','Weiterleitung')),input('forwardTo',mobileText('Adres docelowy','Empfängeradresse'),s.forwardTo||'','email'),area('forward',mobileText('Osobny szkic','Separater Entwurf'),s.forward||''),s.blockedFile?btn('unblockFile',mobileText('Odłącz plik','Datei entfernen')):btn('blockFile',mobileText('Dołącz Plan.pdf','Plan.pdf anhängen')),s.blockedFile?mobileText('Kwarantanna · wysyłka zablokowana','Quarantäne · Versand gesperrt'):'',btn('forwardMail',mobileText('Przekaż','Weiterleiten')),s.forwarded?'<span data-forwarded>'+mobileText('Przekazano w symulacji','In der Simulation weitergeleitet')+'</span>':'',btn('bundle',esc(s.recipe?.label||mobileText('Telefon i szansa','Anruf und Verkaufschance'))),s.bundlePreview?bundleSummary():'',s.bundleBlocked?'Brak prawa tworzenia szans. Wybierz osobno telefon.':'')
 case 5:return stack(heading('Adresaci w firmie Port'),...annaAddresses.map((mail,k)=>row('Anna Nowak · '+(k===0?'Zakupy · Port':k===1?'Biuro · Port':'Biuro · Marina'),btn('choose:'+k,'Napisz do '+mail))),heading('Przynależność Marty'),esc(s.affiliation||'Port'),s.employerChanged?'Kampania wstrzymana · sprawdź pracodawcę':'')
 case 8:return stack(heading(esc(s.manualGroups?.[s.manualGroup]?.name||'Zapisana grupa')),s.lastRemovedManual?'Grupa usunięta · '+esc(s.lastRemovedManual):'',tag('Kontakty: '+(people.length+s.contacts.length+(s.importRows||[]).length-hiddenPeople())+' w bazie'),tag('Zatwierdzony skład: '+(s.frozen??'—')),s.frozenMembers?'<details><summary>Stały skład</summary>'+s.frozenMembers.map(n=>'<p>'+esc(n.name)+' · '+esc(n.address||'Bez adresu')+'</p>').join('')+'</details>':s.removedGroup&&s.manualGroup==null?'':btn('freeze','Zatwierdź skład'),s.removedGroup&&s.manualGroup==null?'Grupa usunięta':btn('removeGroup','Usuń grupę'))
 case 9:return stack(heading('Wklej tabelę · CSV lub TSV'),area('paste','Pierwszy wiersz zawiera nazwy kolumn',s.paste||''),row(input('companyHeader','Kolumna firmy',s.sourceMap?.company||'Firma'),input('addressHeader','Kolumna adresu',s.sourceMap?.address||'E-mail')),btn('pasteTable','Sprawdź nagłówki'),s.pasteResult?esc(s.pasteResult):'',s.pasteBatch?stack(table('Firma|Adres',s.pasteBatch.map(r=>[esc(r.company),esc(r.address)])),btn('draftBatch','Przenieś do szkicu kampanii')):'')

 case 15:return stack(heading('Wersje oferty'),btn('oldFile','Dołącz v1 do szkicu'),btn('retire','Wycofaj v1'),s.retired?'Wersja 1 wycofana':'Wersja 1 dostępna')
 case 22:return stack(heading('Treść indywidualna · Marta'),area('custom','Wyjątek dla kontaktu',s.custom||''),btn('custom','Zapisz wyjątek'),s.custom?box('Nadpisanie aktywne',esc(s.custom)):'',heading('Kontrola wariantu 2B'),select('version','Język kroku',['PL','DE','IT'],s.version),btn('variantCheck','Sprawdź wariant'),esc(s.versionResult||''),variantSamples(),contentVersions())
 case 44:return stack(heading('Połączenie próbne'),s.mailCheck?'<div class="protocolResult">'+['SMTP','IMAP'].map(key=>{
  const ok=s.mailCheck.includes(key+' OK')
  return row(icon(ok?'check':'caution'),'<b>'+key+'</b>',ok?'Połączono':key==='SMTP'?'Sprawdź nazwę hosta i port':'Sprawdź host, port 993 i SSL/TLS')
 }).join('')+'</div>':'','<p data-mailcheck>'+esc(s.mailCheck?s.checkedMailAt+' · '+s.mailCheck:'Brak bieżącego testu')+'</p>',s.mailCheck==='SMTP OK · IMAP OK'?btn('activate','Aktywuj po teście'):'', 'Przykładowy sprawny host: imap.demo.example')
 case 11:return sharedField(s.sharedField||{name:'Liczba miejsc',revision:0})
 case 49:return stack(team&&!delegate?stack(heading('Skrzynka · Ewa'),btn('grantSchedule',s.shareSchedule?'Odbierz podgląd obciążenia i odbioru':'Udostępnij obciążenie i stan odbioru'),heading('Raport Porty · Ewa'),tag(({all:'Pełny zakres',limited:'Do 20 udziałów'})[s.reportAccess]||'Brak dostępu'),row(btn('grantReport:all','Udostępnij raport'),btn('grantReport:limited','Ogranicz do 20 udziałów'),btn('grantReport:none','Odbierz raport'))):'',heading('Rozmowa z Martą'),btn('grantMail',s.shareMail?'Odbierz dostęp do rozmowy':'Udostępnij rozmowę Ewie'),team?.remote&&s.shareMail&&!s.lockPeer?btn('grantReply',s.allowReply?'Odbierz prawo odpowiedzi':'Zezwól na odpowiedź w symulacji'):'',heading('Delegacja Adama'),btn('withdraw','Odbierz eksport i tworzenie szans'),s.withdrawn?'Delegacja cofnięta':'Dostępna')

 case 19:{
  const batch=s.campaignDrafts?.[s.editCampaign]?.batch
  return batch?stack(heading('Partia z importu · '+batch.length),tag('Próby wysyłki: 0'),table('Firma|Adres',batch.map(r=>[esc(r.company),esc(r.address)])),link(9,'Wróć do mapowania')):controls()
 }
 case 24:return stack(capacity(),heading('Dni wolne · najbliższe okno'),row(select('region','Region',['PL','DE'],s.region),input('year','Rok',s.year||2025,'number'),btn('holiday','Wyłącz poniedziałek w regionie'),btn('holidayCheck','Sprawdź okno')),s.holiday?btn('restoreMonday','Przywróć poniedziałek · '+s.holiday):'',esc(s.windowResult||''))
 case 26:return stack(heading('Rezerwacja · '+marta),reservationBlock()||(s.reserved?stack('Porty · Mariny DE czeka '+contactPeriod(),table('Seria|Skrzynka|Osobisty adres|Stan',[['Porty',email,esc(s.mail),s.firstAccepted?'Przyjęto':'Rezerwacja'],['Mariny DE','biuro@zespol.example','mn@port.example',s.firstAccepted?'Wymaga decyzji':'Czeka']]),s.firstAccepted?link(21,'Oceń wyjątek'):btn('acceptFirst','Potwierdź przyjęcie pierwszej')):btn('reserveContact','Zarezerwuj kontakt')),link(24,'Obciążenie kont'))
 case 35:case 36:return stack(heading('Reguła · odpowiedź zainteresowana'),s.rulePaused?'Wstrzymana':'Dostępna',row(btn('toggleRule',s.rulePaused?'Wznów regułę':'Wstrzymaj regułę'),btn('applyRule','Przetwórz odpowiedź')),ruleCount())
 case 37:{
  const stats=campaignReportScope()
  return stack(heading('Odpowiedzi · zakres raportu'),btn('scope',s.narrow?'Wszystkie udziały':'Ogranicz do 20 udziałów'),stats.rate,metrics([['Przyjęte listy',stats.letters],['Ludzkie wiadomości',stats.humans],['Uczestnicy',stats.replied.length],['Automaty',stats.automatic]]),stats.replied.length?replyRows(stats):'Brak odpowiedzi ludzi w tym zakresie')
 }
 case 40:return serviceQueue()

 case 45:return stack(heading('Pierwsze pobranie'),between('Do odpowiedzi',inboxWork(selectedMailbox())),tag('Pobrane: '+(s.mailHistory?.[selectedMailbox()]||0)+' / 1200'),s.mailHistory?.[selectedMailbox()]===1200?'Pobieranie zakończone':btn('fetchHistory','Pobierz kolejną partię'),...people.slice(0,(s.mailHistory?.[selectedMailbox()]||0)/300).map(([name,,subject],k)=>btn('pastLetter:'+k,esc(name+' · '+subject))),link(1,'Otwórz pocztę'))
 case 51:return stack(heading('Synchronizacja decyzji'),btn('edge',s.edgeOff?'Połącz ponownie':'Odłącz synchronizację'),s.edgeOff?'Synchronizacja zatrzymana':'Połączono',pendingDecisions()?'Oczekujące decyzje: '+pendingDecisions():'Potwierdzone decyzje: '+Number(s.confirmedDecisions||0))
 case 12:return stack(heading(esc(directoryName())),esc(s.affiliation||'Port'),esc(s.mail),link(2,'Karta kontaktu'),btn('archivePerson',s.archived?'Przywróć kontakt':'Archiwizuj kontakt'),s.archived?'Kontakt w archiwum':s.personPaused?'Udział wstrzymany':'Kontakt aktywny',
 table('Kampania|Stan udziału',[
 ['Porty',participation(s.personPaused,'resumePerson')],
 ['Mariny DE',participation(s.dePaused,'resumeDE')]]))
 case 2:return stack(heading('Historia spoza systemu'),area('external','Treść wpisu',''),btn('external','Zarejestruj list'),...(s.external||[]).map((v,k)=>box(esc(v.body),v.matched?'Dopasowano do poczty':btn('match:'+k,'Potwierdź dopasowanie'))))
 default:return ''
 }
}

function recordLink(n,k,label){
 return '<a href="'+url(n)+'?person='+k+'">'+esc(label)+'</a>'
}
function replyPerson(){
 if(id!==14)return 0
 const key=Number(new URLSearchParams(location.hash.split('?')[1]).get('person'))
 return key>=12&&audience[key]?key:0
}
function audienceReply(k){
 const r=cohort().records[k],draft=conversation(k).answer||{}
 const back=recordLink(1,k,'← Wróć do wątku')
 const reason=replyRestriction(r,draft.sender||email)
 return title(back,spacer,tag('Symulacja'))+grid(stack(
  heading('Odpowiedź · '+esc(r.name)),row(select('sender','Skrzynka',accounts(),draft.sender),select('locale','Język podpisu',Object.keys(sampleLanguages),draft.locale||r.lang)),
  '<p id="selectedIdentity"></p>',input('to','Do',contactMail(k),'email','readonly'),
  input('subject','Temat',draft.subject??('Re: '+r.company)),area('body','Zwykły tekst',draft.body||''),
  between(tag('Korespondencja · bez śledzenia'),btn('answerRecord:'+k,'Wyślij','primary')),
  '<p id="replyRestriction" role="alert">'+esc(reason)+'</p>'),
  stack(heading('Adresat'),recordLink(2,k,r.name),recordLink(7,k,r.company),esc(contactMail(k)),tag(r.status),
  heading('Historia tego adresu'),...sentLetters().filter(l=>l.person===k).map(l=>event(esc(l.subject),esc(l.body))),link(3,'Wróć do odbiorców')),'audienceReplyDesk')
}
function replyRestriction(r,sender){
 if(!r.sent||['Sprzeciw','Odmowa','Zwrot'].includes(r.status))return 'Wstrzymano odpowiedź. Sprawdź stan odbiorcy.'
 if(inactiveAccount(sender)||!accounts().includes(sender))return 'Skrzynka jest nieaktywna.'
 return ''
}
function directoryCard(k){
 const r=cohort().records[k]
 const person=id===2
 if(id===1)return title(link(3,'← Odbiorcy')+' / Porty',spacer,tag('Symulacja'))+
 grid(stack(heading('Korespondencja · '+r.name),r.sent?Array.from({length:r.sent},(_,i)=>event('Wysłane · krok '+(i+1),r.lang==='DE'?(i?'Darf ich noch einmal nachfragen?':'Guten Tag, wer ist bei '+esc(r.company)+' für den Hafenbetrieb zuständig?'):i?'Wracam do pytania o obsługę mariny. Czy możemy porozmawiać?':'Dzień dobry, kto w firmie '+esc(r.company)+' odpowiada za obsługę mariny?')).join(''):'Brak wysłanych wiadomości',
 r.replies?tag('Odpowiedzi: '+r.replies):'',r.automatic?tag('Odpowiedź automatyczna'):'',
 ...sentLetters().filter(l=>l.person===k).map(l=>event(esc(l.subject),esc(l.body))),
 k>=12&&r.sent?recordLink(14,k,conversation(k).answer?'Wróć do szkicu':'Pełny edytor'):''),
 stack(heading('Powiązania'),recordLink(2,k,r.name),recordLink(7,k,r.company),tag(r.status),heading('Notatki wewnętrzne'),...conversation(k).notes.map(esc),link(3,'Wróć do odbiorców')))

 return title(link(3,'← Odbiorcy')+' / '+(person?r.name:r.company),spacer,tag('Symulacja'))+
 grid(stack(heading(person?'Karta kontaktu':'Karta firmy'),list(['Kontakt',recordLink(2,k,r.name)],...(person?[['Adres e-mail',esc(contactMail(k))],['Opiekun',esc(personOwner(k))]]:k<people.length?[['Domena',esc(directoryDomain(k))]]:[]),['Firma',recordLink(7,k,r.company)],['Język',r.lang],['Kampania','Porty'],['Stan',r.status]),person&&mergedPair(k)?esc(mergedPair(k).records[mergedPair(k).choice].role):'',person?mergedHistory(k):'',heading('Historia'),...(conversation(k).notes||[]).map(esc),
  k<12?'<a href="'+mailURL(k)+'">Otwórz wątek</a>':r.sent?recordLink(1,k,'Otwórz wątek'):'Brak powiązanej rozmowy'),
  stack(heading('Notatka wewnętrzna'),area('recordMemo','Treść',''),btn('recordNote:'+k,'Zapisz notatkę','primary'),link(3,'Wróć do odbiorców')))
}
function portStaff(){
 const staff=[['Tomasz Lewandowski','Dyrektor operacyjny','tomasz@port.example','—']]
 if((s.affiliation||'Port')==='Port')staff.unshift([link(2,esc(directoryName())),esc(s.position||'Kierowniczka zakupów'),esc(s.mail||'—'),esc(s.phone||'—')])
 return staff
}
const portMaterials=[0,3,1]
function companyMaterials(){
 const files=libraryFiles()
 return '<section class="companyMaterials">'+between(heading('Pliki ('+portMaterials.length+')'),link(15,'Biblioteka materiałów'))+
  table('Nazwa|Rozmiar|Aktualizacja|Dostęp',portMaterials.map(i=>{
   const [name,,access,size,date]=files[i]
   return [btn('openMaterial:'+i,icon('archive')+' '+name,'flat'),size,date,access]
  }))+'</section>'
}
function companyOverview(){
 const staff=portStaff(),steps=companySteps()
 const chances=pipelineData().filter(r=>r.i===0)
 const rows=chances.map(r=>{
  const forecast=forecastFor(r)
  return [dealLabel(r),money(r.value,r.unit),tag(r.stage),forecast.chance===''?'—':forecast.chance+'%',forecast.close?shortDate(forecast.close):'—']
 })
 return stack(tabs([[7,'Przegląd'],[5,'Kontakty'],[30,'Sprzedaż'],[18,'Kampanie'],[15,'Pliki']]),
  heading('Pracownicy ('+staff.length+')'),'<div class="portStaff">'+table('Osoba|Stanowisko|E-mail|Telefon',staff)+'</div>',
  heading('Szanse sprzedaży ('+rows.length+')'),'<div class="portDeals">'+table('Nazwa|Wartość|Etap|Prawdopodobieństwo|Zamknięcie',rows)+'</div>',
  steps?stack(heading('Następne działania'),steps):'',
  '<section class="companyEvents">'+heading('Aktywności (ostatnie)')+stack(...(s.portHistory||[]).map(a=>event(esc(a.kind),esc([a.contact,a.memo,a.result,a.actor].filter(Boolean).join(' · ')),esc(a.time||''))),
  event('Odpowiedź Marty',link(1,'Prośba o telefon'),'10:38'),
  event('Krok 2',link(3,'Porty'),'10:15'),
  event('Oferta',btn('openMaterial:0','Oferta_Port_v2.pdf','flat'),'20 sty'))+'</section>')
}
function firmPanel(){
 return stack(row(ava('Port','big'),stack(heading('Port'),'port.example')),tag('Centrala'),list(['Branża','Porty'],['Pracownicy','51–200'],['Adres','ul. Portowa 12, Gdańsk'],['Telefon',phone],['Ogólny e-mail','biuro@port.example'],['Opiekun',adam],['Zespół',ewa]),row(tag('Porty'),tag('B2B')),link(6,'Wszystkie firmy'))
}
function metrics(items,icons=[]){
 return '<div class="metrics">'+items.map(([label,value],i)=>'<div>'+(icons[i]?icon(icons[i]):'')+'<small>'+label+'</small><strong>'+value+'</strong></div>').join('')+'</div>'
}
function campaignReportScope(){
 return reportData(s.narrow,accounts().includes(s.reportSender)?s.reportSender:'')
}
function report(){
 const stats=campaignReportScope()
 const count=stats.started
 const milestones=stats.phase==='complete'?[5,15,32,51,74,80,150,200]:[5,15,32,51,74,80]
 const data=milestones.map(limit=>stats.scope.filter(r=>r.sent&&r.i<limit).length)
 const interval=[1,2,5,10,20,50,100].find(n=>5*n>=count)||Math.ceil(count/5)
 const ceiling=5*interval
 const points=data.map((v,i)=>[100*i/(data.length-1),100-v/ceiling*100])
 const chart='<div class="trend" role="img" aria-label="Przyjęte pierwsze wiadomości, narastająco: '+data.join(', ')+'">'+
  '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+
  '<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" vector-effect="non-scaling-stroke" stroke="var(--accent)" stroke-width="2.5" fill="none"/></svg>'+
  [0,1,2,3,4,5].map(t=>'<span class="trendTick" style="bottom:'+20*t+'%">'+t*interval+'</span>').join('')+
  points.map(([left,top],i)=>'<span class="trendPoint" style="left:'+left+'%;top:'+top+'%"><b>'+data[i]+'</b></span><span class="trendDate" style="left:'+left+'%">'+(16+i)+' I</span>').join('')+'</div>'
 const steps=['Pierwszy kontakt','Oferta','Przypomnienie'].map((name,i)=>[
  i+1,name,stats.scope.filter(r=>r.sent>i).length,[count+' rozpoczętych','Po 4 dniach','Po odpowiedzi zatrzymany'][i]
 ])
 const columns=['Język','Grupa','Rozpoczęto','Przyjęte listy','Odpowiadający','Odpowiedzi ludzi','Automaty']
 const summary=rows=>[rows.length,rows.filter(r=>r.sent).length,rows.reduce((n,r)=>n+r.sent,0),
  rows.filter(r=>r.replies).length,rows.reduce((n,r)=>n+r.replies,0),rows.filter(r=>r.automatic).length]
 const languages=[...new Set(stats.scope.map(r=>r.lang))].sort().map(lang=>[lang,...summary(stats.scope.filter(r=>r.lang===lang))])
 const grouped=[...languages,['Razem',...summary(stats.scope)]]
 const csv=[columns,...grouped].map(row=>row.join(';')).join('\r\n')
 const download='<a download="porty-jezyki.csv" href="data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+csv)+'">'+icon('file')+' Eksportuj CSV</a>'
 return stack(campaignTabs(),between(heading('Porty · wyniki'),row(select('reportSender','Skrzynka nadawcza',['Wszystkie skrzynki',...accounts().map(esc)],esc(s.reportSender)),download)),metrics([['Rozpoczęto',count+' / '+stats.total],['Odpowiedzi ludzi',stats.rate],['Otwarcia','Nie mierzono'],['Kliknięcia','Nie mierzono']]),heading('Uczestnicy z przyjętą wiadomością · narastająco'),count?chart:'Bez prób',heading('Wyniki kroków sekwencji'),table('Krok|Treść|Przyjęte listy|Stan',steps),
  '<div class="reportLanguages">'+heading('Wyniki według języka')+table(columns.join('|'),grouped)+'</div>')
}
function accounts(){
 return [...new Set([email,'biuro@zespol.example',...(s.connected||[])])]
}
function identity(address,language){
 return s.identities?.[address+'|'+language]||{sender:address,locale:language,signature:'Adam Kowalski · '+(sampleLanguages[language]||sampleLanguages.PL)[4],reply:address,name:'Zespół',identity:'Zespół'}
}
function syncMailboxChoice(){
 const control=field(id===44?'provider':'sender')
 root.querySelectorAll('[data-action^="pickProvider:"],[data-action^="pickIdentity:"]').forEach((el,i)=>{
  el.setAttribute('aria-pressed',String(i===control.selectedIndex))
 })
}
function requiredFooter(kind,lang){
 if(kind==='Korespondencja')return ''
 const address='https://link.zespol.example/r/demo'
 const [stop,cancel]=(sampleLanguages[lang]||sampleLanguages.PL).slice(5)
 return (kind==='Cold mailing'?stop:cancel+':')+' '+address
}
function previewSender(){
 const indicator=$('#identityDraft')
 if(indicator)indicator.hidden=!s.signatureDrafts?.[val('sender')+'|'+val('locale')]
 for(const key of ['sender','name','reply','locale','identity']){
  const node=document.getElementById('sample-'+key)
  if(node)node.textContent=val(key)||'—'
 }
 $('#signature').textContent=field('signature').value
 const footer=$('#sample-footer')
 footer.textContent=requiredFooter(val('sampleKind'),val('locale'))
 footer.hidden=!footer.textContent
}
function signaturePreview(){
 const panel=$('#selectedIdentity')
 if(!panel)return
 const from=identity(val('sender'),val('locale')||'PL')
 const sender=from.name+' · Reply-To: '+from.reply
 const signature=panel.querySelector('#composeSignature')
 if(!signature){panel.textContent=sender+' · '+from.signature;return}
 panel.querySelector('#composeFrom').textContent=sender+' · Podpis'
 signature.textContent=from.signature
}
function mailboxes(){
 return [...new Set([...accounts(),...(s.inactiveAddresses||[])])]
}
function selectedMailbox(){
 return mailboxes().includes(s.selectedMailbox)?s.selectedMailbox:email
}
function inactiveAccount(address){
 return address===email?!!s.broken:(s.inactiveAddresses||[]).includes(address)
}
function failedReplyAddress(){
 return s.replyDown?(s.replyFailureAddress||s.routeReply):null
}
function receivingOffline(address){
 return inactiveAccount(address)||address===failedReplyAddress()
}
function lastMailboxSuccess(address){
 return s.lastCheck?.[address]||mailboxSamples[address]||'—'
}
function accountLimits(address){
 return (address===email?s.fields[45]:s.otherLimits?.[address])||{limit:50,reserve:10,hour:10}
}
function mailboxAddress(){
 const value=val('address').toLowerCase()
 if(!field('address').validity.valid||!/^\S+@[^@\s]+\.[^@\s]+$/.test(value))return ''
 return mailboxes().find(a=>a.toLowerCase()===value)||value
}
function mailboxConfig(){
 return Object.fromEntries(['mailboxName','SMTP','IMAP','SMTPport','IMAPport','SMTPtls','IMAPtls','address','provider','SMTPuser','IMAPuser'].map(k=>[k,val(k)]))
}
function limitPreview(){
 const panel=$('#capacityPreview')
 if(!panel)return
 const daily=Number(val('limit')),held=Number(val('reserve')),hour=Number(val('hour'))
 panel.textContent=[daily,held,hour].every(Number.isInteger)&&daily>0&&held>=0&&held<daily&&hour>0&&hour<=daily&&val('reserve')?
  'Dla kampanii do '+(daily-held)+' dziennie · do '+Math.min(daily-held,hour)+' na godzinę przed pozostałymi ograniczeniami.':'Sprawdź limit dzienny, rezerwę i limit godzinowy.'
}
function mailboxSettings(n){
 const selected=selectedMailbox(),bad=inactiveAccount(selected),limits=accountLimits(selected)
 const down=receivingOffline(selected)
 const last=address=>s.mailTests?.[address]||s.lastCheck?.[address]||((s.inactiveAddresses||[]).includes(address)?'Brak testu':mailboxSamples[address]||'—')
 const caption=n===45?title('<small>'+icon('settings')+' '+link(43,'Ustawienia / Skrzynki')+' / '+esc(selected)+'</small>'+esc(names[n-1]),spacer,tag('Symulacja'),btn('menu','Wszystkie widoki')):title(names[n-1],link(43,'Ustawienia / Skrzynki'),spacer,tag('Symulacja'),btn('menu','Wszystkie widoki'))
 const page=body=>caption+'<div class="workspace"><nav class="side stack">'+panels(n).side+'</nav><section class="accountDesk stack">'+body+'</section></div>'
 const log=s.log[n]?mint(esc(s.log[n])):''
 const providers=['SMTP / IMAP','Google','Microsoft']
 if(n===44)return page(stack(
  '<div class="providerRow">'+'<div class="methodPicker">'+providers.map((name,i)=>btn('pickProvider:'+i,name,'flat')).join('')+'</div>'+select('provider','Metoda',providers)+'<small>Symulacja połączenia · bez danych logowania</small></div>',
  heading('Podstawowe informacje'),'<div class="protocols">'+input('mailboxName','Nazwa skrzynki','Zespół')+input('address','Adres e-mail',email,'email')+'</div>',
  protocols(),row(btn('test',s.mailCheck?'Ponów test':'Testuj połączenie'),extraPanel(44)),
  row(link(43,'Anuluj'),spacer,btn('inactive','Zapisz jako nieaktywną'))))
 const lastTest=s.mailTests?.[selected]
 const state=bad?'Nieaktywna':down?'Błąd Reply-To':'Połączona'
 const statusBadge=(label,problem)=>problem?'<span class="tag mailProblem">'+esc(label)+'</span>':tag(label)
 const repair=bad?btn('repairMailbox','Popraw ustawienia'):''
 const count=s.mailHistory?.[selected]||0
 const attempts=s.boxAttempts?.[selected]||[]
 const batches=s.historyBatches?.[selected]||[]
 const batchLog=batches.length?'<details class="syncBatches"><summary>Partie historii ('+batches.length+')</summary>'+batches.map(({start,end,at})=>between(start+'–'+end,savedDate(at)+' · '+localClock(at,'Europe/Warsaw').slice(-5)+' · Warszawa')).join('')+'</details>':''
 const details=(...items)=>stack(...items.map(([a,b])=>between(a,b)))
 const checks=stack(heading('Ostatnia próba synchronizacji'),details(['Ostatnia kontrola',esc(last(selected))],['Ostatni sukces',esc(lastMailboxSuccess(selected))],['Pobrane wiadomości',count+' / 1200'],['Stan',statusBadge(state,down)]),
  attempts.length?'<details class="boxChecks"><summary>Historia kontroli ('+attempts.length+')</summary>'+attempts.map(t=>between(esc(t.at),esc(t.result))).join('')+'</details>':'')
 const check=btn('test',n===43?'Ponów test':'Sprawdź odbiór')
 const shared=selected===email&&!s.lockPeer
 const access=[shared&&s.shareSchedule?'Stan odbioru i obciążenie':'',shared&&s.shareMail?'Wątek Marty · '+(s.allowReply?'odczyt i odpowiedź':'odczyt'):''].filter(Boolean)
 if(n===45)return caption+grid(stack(
  row(ava(s.boxNames?.[selected]||identity(selected,'PL').name),stack(heading(esc(selected)),'<small>'+esc(s.boxNames?.[selected]||identity(selected,'PL').name)+' · '+esc(lastMailboxSuccess(selected))+'</small>'),spacer,statusBadge(state,down),check,repair),
  '<div class="syncDates">'+between(row(icon('archive'),'Import historii'),'Od 01.01.2024')+between(row(icon('date'),'Tryb aktywny'),'Od 01.03.2024')+'</div>',
  '<div class="syncStatus">'+row(icon('clock'),'Status synchronizacji')+stack(
   between(down?'Pobieranie wstrzymane':count===1200?'Import zakończony':count?'Trwa import historii':'Historia do pobrania',Math.floor(count/12)+'%'),
   '<progress aria-label="Pobieranie historii" max="1200" value="'+count+'"></progress>',
   '<small>'+count+' z 1200 wiadomości · historia bez automatyzacji</small>')+'</div>',
  table('Folder|Synchronizacja|Stan|Uwagi',[[row(icon('archive'),'Wysłane'),'Tylko odczyt',bad?'Nieaktywna':'Tylko odczyt','Historia bez wysyłki'],[row(icon('mail'),'Reply-To'),esc(identity(selected,'PL').reply),statusBadge(down?'Nieaktualny':'Monitorowany',down),down?'Sprawdź połączenie':'Odbiór odpowiedzi']]),batchLog,
  heading('Limity wysyłki'),'<div class="limitFields">'+input('limit','Dzienny limit',limits.limit,'number')+input('reserve','Rezerwa dzienna',limits.reserve,'number')+input('hour','Na godzinę',limits.hour,'number')+save('Zapisz limity')+'</div>',
  '<p id="capacityPreview" aria-live="polite"></p>',log,'<hr>',extraPanel(45)),stack(
  heading('Uprawnieni użytkownicy'),row(ava(adam),adam,spacer,tag('Zarządzanie')),row(ava(ewa),ewa,spacer,'<span class="syncAccess">'+esc(access.join(' · ')||'Bez dostępu')+'</span>'),link(49,'Zmień uprawnienia'),checks,
  heading('Naprawa synchronizacji'),'<ol class="syncHelp"><li>Sprawdź ustawienia IMAP i dostęp do skrzynki.</li><li>Zweryfikuj odbiór Reply-To pod adresem '+esc(identity(selected,'PL').reply)+'.</li><li>Sprawdź odbiór bez wysyłania listu. Po udanej kontroli pobierz historię. Archiwalne listy nie uruchamiają automatyzacji.</li></ol>',link(43,'Wróć do skrzynek')),'module limitsDesk')
 const rows=mailboxes().map((address,i)=>{
  const off=inactiveAccount(address),failed=receivingOffline(address)
  const l=accountLimits(address)
  return [row(ava(s.boxNames?.[address]||address),btn('inspectBox:'+i,esc(s.boxNames?.[address]||address)+(s.boxNames?.[address]?'<small>'+esc(address)+'</small>':''),address===selected?'current':'flat')),
  off?statusBadge('Nieaktywna',true):tag('OK')+'<small>SMTP · wysyłka</small>',failed?statusBadge('Błąd',true):tag('OK')+'<small>IMAP · odbiór</small>',esc(last(address)),
  '<progress aria-label="Rezerwa dzienna · '+esc(address)+'" value="'+Number(l.reserve)+'" max="'+Number(l.limit)+'"></progress><small>'+esc(l.reserve)+' / '+esc(l.limit)+' dziennie</small>',
  failed?statusBadge('Tak',true):'Nie',off?statusBadge('Tak',true):'Nie',btn('boxLimits:'+i,'Limity','flat')]
 })
 return page(stack(between('<div class="mailboxHeading">'+heading('Skrzynki pocztowe')+'<small>Konta do korespondencji, CRM i kampanii.</small></div>',row(btn('boxSummary',icon('pulse')+' Diagnostyka zbiorcza'),link(44,icon('plus')+' Dodaj skrzynkę','primary'))),
  table('Konto|SMTP|IMAP|Ostatnia próba|Rezerwa / limit|Wstrzymana|Nieaktywna|Akcje',rows),
  grid(stack(between(heading('Diagnostyka · '+esc(selected)),check),
   ...[['Stan',state],['Wysyłka SMTP',bad?'Nieaktywna':'OK'],['Odbiór IMAP',down?'Błąd':'OK'],['Ostatni test',esc(lastTest||'Brak ponownego testu')]].map(([label,result])=>between(label,statusBadge(result,['Nieaktywna','Błąd Reply-To','Błąd'].includes(result)))),
   row(repair,link(45,'Synchronizacja i limity'),btn('sample','Wyślij próbkę')),
   '<div class="mailboxBudget">'+heading('Limity wiadomości')+between('Dziennie',esc(limits.limit))+between('Rezerwa na odpowiedzi',esc(limits.reserve))+between('Maksimum dla kampanii',Math.max(0,Number(limits.limit)-Number(limits.reserve)))+between('Na godzinę',esc(limits.hour))+'</div>'),
   stack(checks,mailHealth(),log,link(46,'Nadawca i podpis'),link(47,'Sprawdź domenę')),'inspector')))
}
function mailHealth(){
 const address=failedReplyAddress()||s.routeReply||selectedMailbox()
 return stack(heading('Odbiór odpowiedzi'),esc(address||email),address&&(address===failedReplyAddress()||address===s.routeReply)&&address!==email?stack(
  s.replyDown?'<span class="tag mailProblem">Synchronizacja przerwana</span>':tag('Odbiór działa'),
  btn('replyFailure',s.replyDown?'Przywróć synchronizację':'Symuluj utratę odbioru'),
  s.replyDown?btn('replyWaiting','Dodaj odpowiedź Marty do zaległości'):'',
  s.replyWaiting?'Oczekujące odpowiedzi: 1':s.replyProcessed?'Odebrano · Marta · zatrzymano następny krok':''):link(46,'Wybierz osobny Reply-To'))
}
function protocols(){
 return '<div class="protocols">'+['SMTP','IMAP'].map((x,i)=>box(heading(x+(i?' · odbieranie':' · wysyłanie')),input(x,'Host',x.toLowerCase()+'.zespol.example'),row(input(x+'port','Port',i?993:587,'number'),select(x+'tls','TLS',['STARTTLS','SSL/TLS'],i?'SSL/TLS':'STARTTLS')),input(x+'user','Nazwa użytkownika',email),input(i?'mailPassword':'outgoingPassword','Hasło testowe','','password'))).join('')+'</div>'
}

function localClock(ms,zone){
 const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(ms)
 const p=Object.fromEntries(parts.map(x=>[x.type,x.value]))
 return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute
}
function clockInstants(local,zone){
 const guess=Date.parse(local+'Z')
 if(!Number.isFinite(guess))return []
 const offsets=new Set([-1,1].map(d=>{
  const time=guess+d*86400000
  return Date.parse(localClock(time,zone)+'Z')-time
 }))
 return Array.from(offsets,x=>guess-x).filter(x=>localClock(x,zone)===local).sort((a,b)=>a-b)
}
function scheduleOne(){
 const zone=val('zone'),local=val('localSlot')
 if(zone==='Wstrzymaj'||!local)return notice('Wybierz strefę oraz godzinę odbiorcy.')
 const matches=clockInstants(local,zone)
 if(!matches.length)return notice('Godzina nie istnieje po zmianie czasu.')
 const choice=val('fold')
 if(matches.length>1&&choice==='Wybierz')return notice('Godzina występuje dwa razy. Wybierz wystąpienie.')
 const ms=choice==='Drugie'?matches.at(-1):matches[0]
 s.fields[24]={...s.fields[24],zone,localSlot:local,fold:choice}
 s.recipientSlot={ms,zone};render()
}
function slotPanel(){
 return stack(heading('Kontrola czasu · pojedynczy termin'),input('localSlot','Czas odbiorcy','2026-10-25T02:30','datetime-local'),select('fold','Wystąpienie godziny',['Wybierz','Pierwsze','Drugie']),btn('slot','Sprawdź i zapisz termin'))
}
function savedSlot(){
 const t=s.recipientSlot,operator=operatorZone()
 return t?'<div class="savedSlot">'+mint(stack('Jeden termin · '+new Date(t.ms).toISOString(),esc(t.zone)+' · '+localClock(t.ms,t.zone),'Operator · '+esc(operator)+' · '+localClock(t.ms,operator)))+'</div>':'Nie wybrano terminu'
}
function senderSchedule(){
 const rows=accounts().map((address,n)=>{
  const limits=accountLimits(address),reply=identity(address,'PL').reply
  const down=receivingOffline(address)||receivingOffline(reply)
  const name=s.boxNames?.[address]||address
  const status=down?'<span class="warning">Błąd odbioru</span>':tag('Połączona')
  return [row(ava(name),btn('boxLimits:'+n,esc(name)+(name!==address?'<small>'+esc(address)+'</small>':''),'flat')),
   esc(limits.limit),esc(limits.reserve),esc(reply),stack(status,'<small>'+esc(lastMailboxSuccess(address))+'</small>'),down?0:campaignRoom(address,manualUsage(address))]
 })
 return stack(between(heading('Nadawcy ('+rows.length+')'),link(44,'＋ Dodaj skrzynkę')),
  table('Konto|Limit dzienny|Rezerwa|Reply-To|Synchronizacja|Maksimum',rows),
  between(link(45,'Synchronizacja i limity'),link(46,'Nadawca i podpis'),link(43,'Sprawdź odbiór')),
  '<div class="senderWindow">'+list(['Dni wysyłki','Poniedziałek – piątek'],['Okno godzinowe','09:00–16:00'],['Strefa','Strefa odbiorcy'],['Wykluczenie',s.holiday?esc(s.holiday)+' · poniedziałek':'Brak wykluczeń regionalnych'])+'</div>')
}
function weeklyForecast(){
 const plan=weeklyPlan()
 const totals=[0,0]
 const rows=plan.days.map((day,index)=>{
  const list=plan.waiting.filter(r=>plan.schedule.get(r.i)===index)
  const pl=list.filter(r=>r.lang==='PL').length,de=list.length-pl
  totals[0]+=pl;totals[1]+=de
  return [day+' '+(20+index)+' sty',pl,de,list.length]
 })
 rows.push(['Razem',...totals,plan.schedule.size])
 const held=plan.waiting.length-plan.schedule.size
 return '<div class="weekForecast">'+stack(heading('Prognoza harmonogramu · Porty'),
  table('Dzień|PL|DE|Razem',rows),
  held?'<div class="warning">'+icon('clock')+' Poza planem · '+held+'</div>':tag('Wszyscy oczekujący w planie'),
  link(26,'Sprawdź kolejkę →'))+'</div>'
}
function directoryColumns(settings=s.directoryColumns?.[id]){
 const labels=id===5?['Kontakt','Firma','Kraj','Język','Opiekun','Następny krok']:['Nazwa','Domena','Kraj','Osoby','Ostatni kontakt','Opiekun']
 const order=[...new Set([0,...(settings?.order||[]),1,2,3,4,5])].filter(i=>Number.isInteger(i)&&i>=0&&i<labels.length)
 const hidden=order.filter(i=>i&&settings?.hidden?.includes(i))
 return {labels,order,hidden}
}
function applyDirectoryColumns(){
 const {order,hidden}=directoryColumns()
 for(const tr of root.querySelectorAll('.crmList>section table tr')){
  const cells=[...tr.cells]
  order.forEach(i=>{
   const cell=cells[i]
   cell.dataset.column=i
   cell.hidden=hidden.includes(i)
   tr.append(cell)
  })
 }
}
function editColumns(action,key){
 const {labels,order,hidden}=directoryColumns()
 if(action==='viewColumns'){
  show('<section class="viewManager" data-columns>'+stack(heading('Układ kolumn'),labels[0]+' pozostaje na początku.',
   ...order.slice(1).map(i=>'<div class="row" data-column-row="'+i+'">'+check('column'+i,labels[i],!hidden.includes(i))+spacer+
   ['Up','Down'].map((direction,j)=>btn('column'+direction+':'+i,j?'↓':'↑').replace('<button','<button aria-label="'+labels[i]+(j?' niżej':' wyżej')+'"')).join('')+'</div>'),
   row(btn('viewManager','Anuluj'),btn('columnReset','Domyślny układ'),btn('columnApply','Zastosuj','primary')))+'</section>')
  field('column'+order[1]).focus()
  return
 }
 const list=dialog.querySelector('[data-columns]')
 if(!list||!dialog.open)return
 const rows=[...list.querySelectorAll('[data-column-row]')]
 if(action==='columnApply'||action==='columnReset'){
  const indices=rows.map(r=>Number(r.dataset.columnRow))
  s.directoryColumns??={}
  s.directoryColumns[id]=action==='columnReset'?null:{order:[0,...indices],hidden:indices.filter(i=>!field('column'+i).checked)}
  dialog.close()
  render()
  root.querySelector('[data-action=viewManager]')?.focus()
  return
 }
 const pos=rows.findIndex(r=>r.dataset.columnRow===key)
 const up=action==='columnUp'
 const other=rows[pos+(up?-1:1)]
 if(pos<0||!other)return
 if(up)other.before(rows[pos])
 else other.after(rows[pos])
 rows[pos].querySelector('[data-action="'+action+':'+key+'"]').focus()
}
function savedDirectoryView(action,key){
 if(![5,6].includes(id)||delegate||limited()||s.workspace)return
 if(action==='viewColumns'||action.startsWith('column'))return editColumns(action,key)
 const views=s.directoryViews?.[id]||[]
 const index=Number(key),entry=views[index]
 const active=()=>({columns:structuredClone(s.directoryColumns?.[id]||null),filters:{...s.directoryFilters?.[id]},group:id===5?s.directoryGroup||'':'',order:s.directoryOrder?.[id]||0})
 const describe=({filters,group,order,columns})=>esc([columns&&'Własny układ kolumn',filters.local,group,filters.lang!=='Wszystkie'&&filters.lang,
  filters.openDeals&&'Z otwartą szansą',filters.unassigned&&'Bez pracowników',
  order===1?'A–Z':order===-1?'Z–A':'Kolejność domyślna'].filter(Boolean).join(' · '))
 const open=()=>{
  const listing=views.map((view,i)=>({view,i})).sort((a,b)=>Number(!!b.view.pinned)-Number(!!a.view.pinned))
  show('<section class="viewManager">'+stack(heading(id===5?'Moje widoki kontaktów':'Moje widoki firm'),
   btn('viewColumns','Kolumny i kolejność'),'Zapisujesz filtry, sortowanie i układ kolumn. Zaznaczenie wierszy i edytowany formularz pozostają osobno.',
   row(input('viewName','Nazwa widoku','','text','maxlength="60"'),btn('viewAdd','Zapisz bieżący widok','primary')),
   '<small>'+describe(active())+'</small>','<div role="alert"></div>',
   ...listing.map(({view,i})=>box(row(btn('viewLoad:'+i,esc(view.name),'flat'),view.pinned?tag('Przypięty'):''),
    '<small>'+describe(view)+'</small>',row(btn('viewPin:'+i,view.pinned?'Odepnij':'Przypnij'),btn('viewEdit:'+i,'Zmień'),btn('viewCopy:'+i,'Kopiuj'),btn('viewRemove:'+i,'Usuń')))))+'</section>')
 }
 const saveViews=()=>{
  s.directoryViews??={}
  s.directoryViews[id]=views
  if(!persist()){
   dialog.close()
   return
  }
  open()
  field('viewName').focus()
 }
 if(action==='viewManager'){open();field('viewName').focus();return}
 if(!dialog.open||!dialog.querySelector('.viewManager')||action!=='viewAdd'&&!entry)return
 const fail=msg=>{dialog.querySelector('.viewManager [role=alert]').textContent=msg;field('viewName')?.focus()}
 if(action==='viewPin'){entry.pinned=!entry.pinned;return saveViews()}
 if(action==='viewEdit'||action==='viewCopy'){
  const copy=action==='viewCopy'
  return show('<section class="viewManager">'+stack(heading(copy?'Kopia widoku':'Zmień widok'),
   input('viewName','Nazwa widoku',entry.name+(copy?' · kopia':''),'text','maxlength="60"'),
   '<small>'+describe(entry)+'</small>',copy?'':check('replaceFilters','Zastąp filtry, sortowanie i kolumny bieżącymi'),
   '<div role="alert"></div>',row(btn('viewManager','Anuluj'),btn((copy?'viewDuplicate:':'viewChange:')+index,'Zapisz','primary')))+'</section>')
 }
 if(['viewAdd','viewChange','viewDuplicate'].includes(action)){
  const name=val('viewName')
  if(!name||name.length>60)return fail('Podaj nazwę do 60 znaków.')
  if(views.some((v,i)=>(action!=='viewChange'||i!==index)&&v.name.toLocaleLowerCase('pl')===name.toLocaleLowerCase('pl')))return fail('Widok o takiej nazwie już istnieje.')
  if(action==='viewChange')views[index]={...entry,...(field('replaceFilters')?.checked?active():{}),name}
  else views.push({...(action==='viewAdd'?active():structuredClone(entry)),name,pinned:false})
  return saveViews()
 }
 if(action==='viewRemove')return show('<section class="viewManager">'+stack(heading('Usunąć widok „'+esc(entry.name)+'”?'),
  'Rekordy i bieżące filtry pozostaną bez zmian.',row(btn('viewManager','Anuluj'),btn('viewDelete:'+index,'Usuń widok')))+'</section>')
 if(action==='viewDelete'){views.splice(index,1);return saveViews()}
 if(action==='viewLoad'&&id===5&&s.contactSelection?.length){
  return show('<section class="viewManager">'+stack(heading('Zmienić widok?'),
   'Odznaczysz '+s.contactSelection.length+' wierszy. Grupy i kontakty pozostaną bez zmian.',
   '<div role="alert"></div>',row(btn('viewManager','Anuluj'),btn('viewApply:'+index,'Odznacz i otwórz','primary')))+'</section>')
 }
 if(action==='viewLoad'||action==='viewApply'){
  if(entry.group&&!s.manualGroups?.some(g=>g.name===entry.group))return fail('Grupa już nie istnieje. Zmień filtry widoku.')
  if(id===5){s.contactSelection=[];s.directoryGroup=entry.group}
  s.directoryFilters??={}
  s.directoryOrder??={}
  s.directoryFilters[id]={...entry.filters}
  s.directoryOrder[id]=entry.order
  s.directoryColumns??={}
  s.directoryColumns[id]=structuredClone(entry.columns||null)
  dialog.close()
  render()
  root.querySelector('[data-action=viewManager]')?.focus()
 }
}
function directoryLayout(bar,rows,editor){
 return '<div class="grid module crmList">'+bar+'<section class="stack">'+rows+'</section><aside class="stack">'+editor+'</aside></div>'
}
function companyDirectory(){
 const items=[...people.map(x=>x[1]),...s.companies]
 const firmRows=items.map((name,i)=>{
  const details=s.firmDetails?.['company:'+name]||{}
  const co=i<people.length?recordLink(7,i,name):btn('firm:'+i,esc(name),'flat')
  return [row(ava(name),co),'<span class="firmDomain">'+esc(details.domain||(i<people.length?directoryDomain(i):'—'))+'</span>',esc(details.country||(i<people.length?i%2?'DE':'PL':'—')),i<people.length?(i?1:portStaff().length):0,i<people.length?people[i][3]:'—',row(ava(details.firmOwner||adam),esc(details.firmOwner||adam))]
 })
 const chosen=items[s.firmIndex],details=chosen?s.firmDetails?.['company:'+chosen]:null
 const form=stack(heading(details?'Dane firmy':'Nowa firma'),'<div id="firmMatch" aria-live="polite"></div>',input('company','Nazwa firmy *',details?chosen:''),row(input('phone','Telefon',details?.phone),select('firmOwner','Opiekun',[adam,ewa],details?.firmOwner)),row(input('domain','Domena',details?.domain),select('country','Kraj',['PL','DE','GB','CY','TR','IT','FR','LT','LV'],details?.country)),input('general','E-mail ogólny',details?.general,'email'),input('address','Adres pocztowy',details?.address),heading('Dodatkowe informacje'),input('sector','Branża',details?.sector),area('companyMemo','Notatka',details?.companyMemo||''),row(btn('clearFirm','Anuluj'),save(details?'Zapisz zmiany':'Zapisz firmę (bez osób)')),
  details&&!limited()&&!delegate&&!s.withdrawn?btn('archiveFirm','Archiwizuj firmę'):'')
 return directoryLayout(title('Firmy','<input class="grow" name="local" type="search" aria-label="Szukaj firmy" placeholder="Szukaj firmy, domeny, e-maila lub telefonu">',check('unassigned','Bez pracowników'),check('openDeals','Z otwartą szansą'),'<span id="directoryCount" aria-live="polite"></span>',(s.firmArchive?.length?btn('firmArchive','Archiwum firm ('+s.firmArchive.length+')'):''),btn('viewManager','Widoki'),btn('newFirm','＋ Nowa firma','primary')),table('Nazwa|Domena|Kraj|Osoby|Ostatni kontakt|Opiekun',firmRows),form)
}
const annaAddresses=['zakupy@port.example','anna@port.example','anna@marina.example']
function copyRecipients(cc='',bcc=''){
 return JSON.stringify([cc,bcc].map(line=>line.split(/[;,]/).map(v=>v.trim().toLowerCase()).filter(Boolean).sort()))
}
function materialRecipientsAllowed(n,to,cc='',bcc=''){
 if(![0,1,3].includes(n))return true
 // The demonstration has explicit Port addresses. A matching domain is insufficient.
 const allowed=new Set([annaAddresses[0],annaAddresses[1],'biuro@port.example'])
 if(!s.employerChanged&&s.mail.toLowerCase()==='marta@port.example')allowed.add('marta@port.example')
 if(s.employerChanged)allowed.delete(s.mail.toLowerCase())
 const addresses=[to,cc,bcc].flatMap(value=>value.split(/[;,]/)).map(v=>v.trim().toLowerCase()).filter(Boolean)
 return !!to.trim()&&addresses.every(address=>allowed.has(address))
}
function approveAttachment(old,n=Number(old)){
 if(s.withdrawn||limited()||libraryFiles()[n]?.[2]!=='Zespół')return notice('Materiał niedostępny.')
 const {to,cc,bcc}=s.fields[14]||{}
 if(!materialRecipientsAllowed(n,to??s.mail,cc,bcc))return notice('Oferta Portu wymaga potwierdzonych adresów tej firmy. Sprawdź Do, DW i UDW.')
 s.materialIndex=n
 s.fileCopies=copyRecipients(cc,bcc)
 s.fileFor=to??s.mail
 s.fileEmployer=s.affiliation||'Port'
 s.fileStale=false;s.attached=true;s.oldFile=old
 location.hash=url(14)
}
function recipientPanel(){
 const columns=(card,...history)=>stack(...card)+'<div class="stack letterHistory">'+history.join('')+'</div>'
 const address=(s.fields[14]?.to??s.mail).trim().toLowerCase()
 const index=annaAddresses.indexOf(address)
 if(index>=0)return columns([heading('Anna Nowak'),tag(index===2?'Marina':'Port'),esc(address)],heading('Historia tego adresu'),
  ...sentLetters().filter(l=>l.to.toLowerCase()===address).map(l=>event(esc(l.subject),esc(l.body))),
  index===0?event('Zakupy dla Portu','Wniosek o cennik'):index===1?event('Biuro Portu','Odbiór dokumentów'):'Brak wcześniejszych wiadomości')
 if(address!==s.mail.toLowerCase())return stack(heading('Adresaci'),esc(address),'Brak jednoznacznego powiązania z kartą.')
 return columns([row(ava(directoryName(),'big'),stack(heading(esc(directoryName())),currentEmployer())),
  row(icon('mail'),esc(s.mail)),row(icon('phone'),esc(s.phone)),'<hr>',heading('Firma'),currentEmployer(),'<hr>',
  heading('Szansa sprzedaży'),relatedOffer(),tag(esc(s.stage)),'<hr>',link(2,'Karta klienta'),link(1,'Otwórz wątek')],
  heading('Ostatni kontakt'),...sentLetters().filter(l=>l.to.toLowerCase()===address).slice(0,3).map(l=>event('Wiadomość wysłana',esc(l.subject),'',false,'mail')),
  ...s.notes.slice(0,3).map(note=>event('Notatka wewnętrzna',esc(note),'',false,'file')),
  s.task?event('Zadanie',esc(s.task.note||'Telefon do Marty'),esc(s.task.when||''),false,'phone'):'',
  event('Odpowiedź Marty',quote,'10:38',false,'mail'),event('Krok 2',offer,'10:15',false,'mail'))
}
function directoryKey(){return id===5?'marta':'firm:'+(s.firmIndex??'new')}
function sortDirectory(){
 const table=root.querySelector('.crmList>section table')
 const head=table.querySelector('th')
 const direction=s.directoryOrder?.[id]||0
 head.setAttribute('aria-sort',direction===1?'ascending':direction===-1?'descending':'none')
 const label=id===5?'Kontakt':'Nazwa'
 const button=head.querySelector('button')
 const content=label+(direction===1?' ↑':direction===-1?' ↓':' ↕')
 if(button)button.textContent=content
 else head.innerHTML=btn('sortDirectory',content,'flat')
 const body=table.querySelector('tbody')
 const rows=[...body.rows]
 rows.forEach((tr,i)=>{
  tr.dataset.source??=String(i)
  tr.dataset.label??=(tr.cells[0].querySelector('a,button,.directoryName')||tr.cells[0].querySelector('.row')).textContent.trim()
 })
 rows.sort((a,b)=>direction*a.dataset.label.localeCompare(b.dataset.label,'pl',{numeric:true})||+a.dataset.source-Number(b.dataset.source))
 body.append(...rows)
}
function filterDirectory(){
 const query=val('local').toLocaleLowerCase('pl')
 const emptyOnly=id===6&&field('unassigned').checked
 const openOnly=id===6&&field('openDeals').checked
 const companies=openOnly?new Set(pipelineData().filter(r=>!forecastFor(r).closed).map(r=>r.i)):null
 const lang=id===5?val('directoryLang'):'Wszystkie'
 const group=id===5?s.manualGroups?.find(g=>g.name===s.directoryGroup):null
 const members=group?new Set(group.members):null
 const rows=root.querySelectorAll('.crmList>section tbody tr')
 const digits=query.replace(/[^0-9]/g,'')
 const phoneQuery=digits.length>=3&&/^[+()0-9 .-]+$/.test(query)
 const added=id===5?[...s.contacts,...(s.importRows||[])]:[]
 let count=0
 rows.forEach(tr=>{
  const i=Number(tr.dataset.source)
  const addedContact=added[i-people.length]
  const extra=id===5?(i===0?[s.mail,s.fields[5]?.alternate].join(' '):i<people.length?contactMail(i):[addedContact?.[3],s.localRoles?.[i-people.length]].join(' ')):''
  const detail=id!==6?null:i===0?{general:'biuro@port.example',phone}:s.firmDetails?.['company:'+s.companies[i-people.length]]
  const number=id===6?detail?.phone:i===0?s.phone:addedContact?.[2]
  const matches=[tr.textContent,extra,detail?.general,number].join(' ').toLocaleLowerCase('pl').includes(query)||
   (phoneQuery&&String(number||'').replace(/[^0-9]/g,'').includes(digits))
  const filterValue=tr.querySelector('[data-column="3"]').textContent
  tr.hidden=(id===5?archivedLocal(i):s.firmArchive?.includes(i-people.length))||!matches||(members&&!members.has(directoryIdentity(i)))||(openOnly&&!companies.has(i))||(emptyOnly&&filterValue!=='0')||(lang!=='Wszystkie'&&filterValue!==lang)
  if(!tr.hidden)count++
 })
 if(id===5){
  selectionStatus()
  const editor=root.querySelector('.crmList aside')
  editor.hidden=!!root.querySelector('tr[data-source="0"]')?.hidden
  editor.style.display=editor.hidden?'none':''
 }
 $('#directoryCount').textContent=count?'Widoczne: '+count+' z '+(rows.length-(id===5?hiddenPeople():s.firmArchive?.length||0)):'Brak wyników · zmień filtry'
}
function firmMatch(){
 const norm=x=>(x||'').trim().toLowerCase().replace(/^www\./,'').replace(/\.$/,'')
 const company=val('company').toLowerCase(),domain=norm(val('domain')),mail=val('general').toLowerCase()
 const items=[...people.map(p=>p[1]),...s.companies]
 const matches=new Map()
 items.forEach((name,i)=>{
  if(i===s.firmIndex||s.firmArchive?.includes(i-people.length))return
  const details=s.firmDetails?.['company:'+name]
  const known=i<people.length?directoryDomain(i):details?.domain
  const shared=i===0?'biuro@port.example':details?.general
  const reasons=[]
  if(company&&company===name.toLowerCase())reasons.push('nazwa')
  if(domain&&domain===norm(known))reasons.push('domena')
  if(mail&&mail===shared?.trim().toLowerCase())reasons.push('adres ogólny')
  if(reasons.length)matches.set(i,reasons)
 })
 root.querySelectorAll('.crmList>section tbody tr').forEach(tr=>tr.classList.toggle('firmCandidate',matches.has(Number(tr.dataset.source))))
 const links=[...matches].map(([i,reasons])=>{
  const link=i<people.length?recordLink(7,i,esc(items[i])):btn('firm:'+i,esc(items[i]),'flat')
  return '<div>'+link+' · '+reasons.join(', ')+'</div>'
 })
 $('#firmMatch').innerHTML=links.length?'<div class="warning"><b>Podobna firma już istnieje</b>'+links.join('')+'</div>':''
}
function directory(crm){
 const groups=s.manualGroups||[]
 const active=groups.findIndex(g=>g.name===s.directoryGroup)
 const known=new Set([...people,...s.contacts,...(s.importRows||[])].map((_,i)=>archivedLocal(i)?null:directoryIdentity(i)).filter(Boolean))
 const filters='<div class="contactGroups" role="group" aria-label="Grupy kontaktów">Grupy '+[null,...groups].map((g,index)=>{
  const count=g?g.members.filter(k=>known.has(k)).length:known.size
  const label=g?esc(g.name):'Wszystkie'
  return btn('directoryGroup:'+(index-1),label+' ('+count+')','flat').replace('<button','<button aria-pressed="'+(active===index-1)+'"')
 }).join('')+link(8,'Grupy i segmenty')+(s.imported||s.undone?link(10,'Historia importu'):'')+(s.localArchive?.length?btn('localArchiveList','Archiwum kontaktów ('+s.localArchive.length+')'):'')+'</div>'
 const selection='<div class="row selectionTools"><label><input id="chooseVisible" type="checkbox"> Widoczne</label><span id="selectedCount" aria-live="polite"></span>'+btn('selectionGroup','＋ Dodaj do grupy')+(limited()||delegate||s.withdrawn?'':btn('selectionOwner',icon('user')+' Zmień opiekuna'))+btn('selectionClear','Odznacz')+'</div>'
 const right=stack(between(heading('Edytuj kontakt'),link(2,'Karta osoby')),
  row(input('firstName','Imię','Marta'),input('lastName','Nazwisko','Nowak')),
  input('affiliation','Pracodawca',s.affiliation||'Port'),
  row(input('position','Stanowisko',s.position||'Kierowniczka zakupów'),select('language','Język',['Polski','Niemiecki','Angielski'],s.language)),
  input('phone','Telefon',s.phone),
  '<div class="directoryEmails">'+input('mail','E-mail',s.mail,'email')+'<span aria-label="Adres główny" role="img" title="Adres główny">★</span>'+
  input('alternate','Dodatkowy e-mail','','email')+'<button type="button" class="flat" data-action="primaryAddress" title="Ustaw jako główny" aria-label="Ustaw dodatkowy adres jako główny">☆</button></div>',
  input('street','Adres (główny)'),...(s.customDefs||[]).map(customEditor),heading('Powiązania'),row('Firma',currentEmployer()),row('Szansa',link(31,offer+' · '+primaryValue())),
  ...((s.employmentLog||[]).map(esc)),row(btn('resetDirectory','Anuluj'),save('Zapisz zmiany')))
 return directoryLayout(title('Kontakty i edycja osoby',spacer,btn('viewManager','Moje widoki'),btn('newAddress','＋ Dodaj kontakt','primary'),btn('menu','Wszystkie widoki')),stack(between(filters,row(link(9,'Import'),link(10,'Eksport'),link(13,'Duplikaty'))),row(input('local','Szukaj kontaktu'),select('directoryLang','Język listy',['Wszystkie','PL','DE','EN']),'<span id="directoryCount" aria-live="polite"></span>',link(6,'Firmy'),link(11,'Pola'),link(12,'Blokady i wykluczenia')),selection,crm,extraPanel(5)),right)
}
// Historical incoming mail is separate from changes in the current inbox.
const pastLetters=[
 [0,14,'Re: Wdrożenie Marina Keeper – kolejny krok','Dziękuję za aktualizację harmonogramu wdrożenia. Proponuję rozmowę we wtorek o 11:00, aby omówić zakres prac, dostęp do środowiska testowego i plan szkoleń dla zespołu. Czy ten termin Państwu odpowiada?'],
 [6,13,'Oferta rozszerzenia licencji','Czy rozszerzenie obejmie też pracowników sezonowych?'],
 [0,10,'Re: Materiały Wdrożenia','Przesyłam uwagi do programu warsztatów. Proszę uwzględnić zespół recepcji.'],
 [4,9,'Harmonogram wdrożenia – poprawki','Przesyłam poprawione terminy spotkań z zespołem.'],
 [0,8,'Spotkanie w sprawie Marina Keeper','Proszę o propozycję terminu prezentacji dla pracowników portu.'],
 [2,7,'Dostęp do środowiska testowego','Czy można już zalogować się na konta testowe?'],
 [0,3,'Re: Wdrożenie Marina Keeper – start','Możemy rozpocząć po zakończeniu inwentaryzacji.'],
 [5,2,'Plan szkolenia','Będą dwie grupy. Czy możemy zarezerwować oba terminy?']
]
function pastLetter(key){
 const [i,day,subject,text]=pastLetters[key]
 return stack(heading(esc(subject)),row(icon('mail'),'Wiadomość z lokalnego kosza'),'<hr>',row(ava(customer(i)),stack('<b>'+esc(customer(i))+'</b>',esc(i?contactMail(i):'marta@port.example')),spacer,day+' sty'),
  '<div class="mailtext">Dzień dobry,<br><br>'+esc(text)+'<br><br>Pozdrawiam,<br>'+esc(customer(i))+'</div>')
}
const pastBoxes=()=>[...root.querySelectorAll('input[data-past-check]')]
const pastMarked=()=>pastBoxes().filter(el=>el.checked).map(el=>Number(el.dataset.pastCheck))
function updatePastSelection(){
 const all=root.querySelector('#pastAll')
 if(!all)return
 const count=pastMarked().length
 all.checked=!!count&&count===pastBoxes().length
 all.indeterminate=!!count&&!all.checked
 const recover=root.querySelector('[data-action=reviewPast]')
 recover.hidden=!count
 recover.textContent='Przywróć zaznaczone ('+count+')'
}
function recoverLetter(key){
 const thread=conversation(pastLetters[key][0])
 thread.recovered??=[]
 if(!thread.recovered.includes(key))thread.recovered.push(key)
}
function archiveView(){
 const folders=['Bieżące','Kosz','Archiwum','Odłożone']
 const items=mailIds.flatMap(i=>{
  const c=conversation(i)
  return [...(folders.slice(1).includes(c.folder)?[{i,folder:c.folder}]:[]),...(c.removedLetter?[{i,folder:'Kosz',single:true}]:[])]
 })
 const past=limited()||delegate?[]:pastLetters.map((_,key)=>key).filter(key=>!conversation(pastLetters[key][0]).recovered?.includes(key))
 const active=s.archiveFolder??(items.length||!past.length?0:4)
 const visible=items.filter(x=>!active||x.folder===folders[active])
 const selected=visible.find(x=>s.archivedKey===x.i+'-'+Number(!!x.single))||visible[0]
 const nav=stack(heading('Foldery poczty'),...folders.map((label,j)=>btn('archFilter:'+j,icon(['mail','bin','archive','clock'][j])+' '+label+' · '+items.filter(x=>!j||x.folder===label).length,j===active?'current':'flat')),btn('archFilter:4','Starsze w koszu · '+past.length,active===4?'current':'flat'),heading('Poczta'),link(1,'Odebrane'),link(17,'Do powiązania'))
 let rows=visible.length?stack(...visible.map(x=>btn('archPick:'+x.i+'-'+Number(!!x.single),row(ava(customer(x.i)),stack(heading(customer(x.i)),people[x.i][2],tag(x.single?'Pojedynczy list':x.folder))),x===selected?'current full':'flat full'))):'Nie ma odłożonych ani usuniętych rozmów.'
 let message=stack(heading('Przywracanie wiadomości'),'Wybierz folder i rozmowę. Przywrócenie pojedynczego listu nie przenosi całego wątku.')
 let action=stack(heading('Po przywróceniu'),'Zadania i notatki pozostają przypisane.',link(1,'Otwórz pocztę'))
 if(active===4&&past.length){
  const range=s.pastRange===7?7:30
  const matching=past.filter(k=>15-pastLetters[k][1]<=range)
  const key=matching.includes(s.pastPick)?s.pastPick:matching[0]
  const [i,day]=pastLetters[key]||[]
  const selectable=matching.length&&!s.withdrawn
  rows=stack(between(row(selectable?'<input type="checkbox" id="pastAll" aria-label="Zaznacz wszystkie widoczne listy">':'',...[30,7].map(n=>btn('pastRange:'+n,n+' dni',n===range?'current':'flat'))),tag(matching.length+' w koszu')),selectable?'<button type="button" class="primary full" data-action="reviewPast" hidden>Przywróć zaznaczone</button>':'',...matching.map(k=>{
   const [person,date,subject,body]=pastLetters[k]
   const preview=btn('pastPick:'+k,row(ava(customer(person)),stack(between('<b>'+esc(customer(person))+'</b>',date+' sty'),'<strong>'+esc(subject)+'</strong>','<small>'+esc(body)+'</small>')),k===key?'current full pastMail':'flat full pastMail')
   return '<div class="pastRow">'+(selectable?'<input type="checkbox" data-past-check="'+k+'" aria-label="Zaznacz list · '+esc(subject)+'">':'')+preview+'</div>'
  }))
  if(!matching.length){
   message=stack(heading('Brak listów w tym okresie'),btn('pastRange:30','Pokaż ostatnie 30 dni'))
  }else{
  message=pastLetter(key)
  action=stack(heading('Odzyskiwanie wiadomości'),'<div class="pastInfo">'+row(icon('clock'),'Odebrano '+day+' stycznia 2025')+'<small>Zakres do 14 stycznia 2025 · '+range+' dni</small></div>',
   limited()||s.withdrawn||delegate?'Brak prawa do przywracania':btn('recoverPast:'+key,'Przywróć','primary full'),
   '<p class="archiveHint">Przywrócenie dotyczy tylko tej instalacji. Oryginał u dostawcy bez zmian.</p>',heading('Powiązania CRM'),
   '<div class="pastLinks">'+row(icon('user'),stack('Kontakt',recordLink(2,i,i?customer(i):directoryName())))+row(icon('building'),stack('Firma',i?recordLink(7,i,people[i][1]):currentEmployer()))+'</div>',
   i?'':relatedOffer(),heading('Zadania i notatki'),link(32,'Zadania'),tag('Notatki: '+conversation(i).notes.length),'<a href="'+url(1)+'?list='+i+'">Otwórz pocztę</a>',
   !items.length?'<small>Nie ma odłożonych ani usuniętych rozmów z bieżącej sesji.</small>':'')
  }
 }
 if(selected){
  const {i,single,folder}=selected,c=conversation(i),[name,company,subject,time]=people[i]
  const address=(single?c.removedAddress:c.archivedAddress)??contactMail(i)
  const sender=single?adam:name
  const body=single?esc(subject):'Dzień dobry,<br><br>'+esc(i?inboxSnippets[i]||subject:quote)+'<br><br>Pozdrawiam,<br>'+esc(name)
  message=stack(heading(esc(subject)),tag(single?'Pojedynczy list':folder),'<hr>',
   row(ava(sender),stack('<b>'+esc(sender)+'</b>',esc(address||'Bez adresu')),spacer,single?(i?'Wczoraj':'21 sty, 10:15'):time),
   '<div class="mailtext">'+body+'</div>',single?'':threadHistory(c))
  action=stack(heading('Odzyskiwanie wiadomości'),box(single?'Pojedynczy list wróci do wątku. Folder rozmowy pozostanie bez zmian.':'Rozmowa wróci do folderu Do odpowiedzi.',
   btn((single?'restoreLetter:':'restore:')+i,'Przywróć','primary full')),
   '<p class="archiveHint">Oryginał u dostawcy bez zmian · symulacja</p>',heading('Powiązania CRM'),
   list(['Kontakt',recordLink(2,i,i?name:directoryName())],['Firma',i?recordLink(7,i,company):currentEmployer()]),
   heading('Zadania i notatki'),link(32,'Zadania'),tag('Notatki: '+c.notes.length))
 }
 return title('Kosz i archiwum','<nav class="archiveTabs">'+link(1,'Skrzynka odbiorcza')+'<a href="'+url(1)+'?sent=1">Wysłane</a><a href="'+url(1)+'?drafts=1">Wersje robocze</a>'+[1,2].map(j=>btn('archiveTab:'+j,folders[j],active===j||j===1&&active===4?'current':'flat')).join('')+'</nav>',spacer,btn('menu','Wszystkie widoki'))+'<div class="archiveGrid module">'+[nav,rows,message,action].map(x=>'<section class="stack">'+x+'</section>').join('')+'</div>'
}
function filterMaterials(){
 const rows=[...root.querySelectorAll('.fileRows tbody tr')]
 const term=val('local').toLocaleLowerCase('pl')
 for(const tr of rows)tr.hidden=!tr.textContent.toLocaleLowerCase('pl').includes(term)
 const count=rows.filter(tr=>!tr.hidden).length
 const state=$('#fileCount')
 if(!state)return
 state.textContent=count?'Widoczne: '+count+' z '+rows.length:'Brak materiałów dla tego wyszukiwania.'
 const hidden=!rows.some(tr=>!tr.hidden&&tr.querySelector('.current'))
 root.querySelector('.fileDetails').hidden=hidden
 root.querySelector('.fileVersions').hidden=hidden
 root.querySelector('.pickFile').hidden=!hidden
}
function libraryFiles(){
 return [
  ['Oferta_Port_v2.pdf','2 · PL','Zespół','2,1 MB','21.01.25','Oferty'],
  ['Oferta_Port_v1.pdf','1 · PL',s.retired?'Wycofana':'Zespół','1,9 MB','14.01.25','Oferty'],
  ['Plan.pdf','1 · DE','Kwarantanna','2 MB','21.01.25','Kwarantanna'],
  ['Oferta_Port_EN_v2.pdf','2 · EN','Zespół','2,1 MB','21.01.25','Oferty','Port proposal','Marina setup, data import and staff training.'],
  ['Oferta_MarinaKeeper.pdf','1 · PL','Zespół','2,8 MB','18.01.25','Oferty','Oferta Marina Keeper','Rezerwacje miejsc i rozliczenia armatorów.'],
  ['Wdrozenie_MarinaKeeper.pdf','1 · PL','Zespół','3,4 MB','11.01.25','Materiały produktowe','Plan wdrożenia','Inwentaryzacja, przeniesienie danych i uruchomienie.'],
  ['Cennik_MarinaKeeper_2025.pdf','1 · PL','Zespół','1,2 MB','08.01.25','Cenniki','Cennik na 2025 rok','Cena zależy od liczby obsługiwanych stanowisk.'],
  ['Prezentacja_MarinaKeeper.pdf','1 · PL','Zespół','5,8 MB','07.01.25','Prezentacje','Dzień w marinie','Od rezerwacji miejsca do rozliczenia postoju.'],
  ['Case_Studie_Porty.pdf','1 · PL','Zespół','2,6 MB','20.12.24','Case studies','Obsługa portu','Przekazanie dyżuru między bosmanami.'],
  ['Umowa_Wdrozenie_wzor.pdf','1 · PL','Tylko wybrani','1,7 MB','15.12.24','Umowy i wzory'],
  ['Oferta_Porty_EN.pdf','1 · EN','Zespół','2,3 MB','10.12.24','Oferty','Marina services','Berth allocation and seasonal reservations.']
 ]
}
function materialIndex(record){
 return record.materialIndex??Number(!!record.oldFile)
}
function attachmentLink(record){
 const n=materialIndex(record),file=libraryFiles()[n]
 return file?btn('openMaterial:'+n,file[0],'flat'):'Materiał niedostępny'
}
function filesPage(){
 const materials=libraryFiles()
 const i=s.fileIndex||0
 const file=materials[i]
 const folders=['Wszystkie materiały',...new Set(materials.map(r=>r[5]).filter(f=>f!=='Kwarantanna'))]
 const order=[1,0,3,4,5,6,7,8,9,10,2]
 const group=s.materialFolder||0
 const entries=n=>order.filter(k=>n===0?k!==2:materials[k][5]===folders[n])
 const listed=i===2?[2]:entries(group)
 const left=stack(heading('Biblioteka materiałów'),...folders.map((name,n)=>btn('folderFiles:'+n,between('<span>'+icon('archive')+' '+name+'</span>','<span>'+entries(n).length+'</span>'),i!==2&&group===n?'current':'flat')),
  '<hr>',heading('Szybki dostęp'),btn('file:0','Aktualna oferta'),btn('file:1','Wersja archiwalna'),btn('file:2','Kwarantanna'),link(14,'Wróć do szkicu'),link(1,'Poczta'))
 const available=file[2]==='Zespół'
 const related=portMaterials.includes(i)
 const meta=stack(heading('Szczegóły pliku'),...['Nazwa','Wersja i język','Rozmiar','Zaktualizowano'].map((label,index)=>between('<span>'+label+'</span>','<b>'+file[[0,1,3,4][index]]+'</b>')))
 const crm=related?stack(heading('Powiązania CRM'),between('Firma',link(7,'Port')),between('Kontakt',link(2,marta)),between('Szansa',link(31,offer))):''
 const middle=stack(row(heading(i===2?'Kwarantanna':folders[group]),input('local','Szukaj w materiałach',s.materialQuery||''),btn('resetMaterials','Wyczyść')),
  '<small id="fileCount" aria-live="polite"></small>','<div class="fileRows">'+table('Nazwa|Wersja|Rozmiar|Dostęp|Aktualizacja',listed.map(n=>{
   const [name,version,rights,size,date]=materials[n]
   return [btn('fileRow:'+n,'<small aria-hidden="true">PDF</small> '+esc(name).replaceAll('_','_<wbr>'),n===i?'current':'flat'),version,size,rights,date]
  }))+'</div>','<div class="fileVersions"><div class="materialMeta">'+meta+crm+'</div>'+(i<2?stack(extraPanel(15),panels(15).main):'')+'</div>')
 const preview=available?'<article class="offerSheet">'+between('<strong>MailLido</strong>',tag(file[1]))+
  (i<2?heading('Oferta dla firmy Port')+'<p>Wdrożenie Marina Keeper · '+(i?'14':'21')+' stycznia</p><hr>'+
  '<b>Zakres wdrożenia</b><ul><li>Konfiguracja miejsc i jednostek</li><li>Import danych armatorów</li>'+
  (i?'':'<li>Szkolenie zespołu mariny</li>')+'</ul>'+mint(between('Wdrożenie Marina Keeper','12 000 EUR')):heading(file[6])+'<p>'+file[7]+'</p>')+
  '<small>Podgląd przykładowy · '+file[0]+'</small></article>':''
 const detail=stack(between(heading(file[0]),tag(file[2])),row(file[1],file[3],file[4]),preview,
  available?stack(heading('Dostęp i uprawnienia'),row(ava(adam),adam,spacer,'Właściciel'),row(ava(ewa),ewa,spacer,'Edycja'),
   i===0?btn('attach','Dołącz wersję 2','primary'):i===1?btn('useOld','Dołącz wersję 1'):btn('addMaterial:'+i,'Dołącz wybraną wersję','primary')):'<p class="warning">Podgląd i dołączenie niedostępne</p>',
  (available||i===1)?stack(heading('Wysłane kopie'),...(s.letters||[]).flatMap((l,n)=>l.attachment&&materialIndex(l)===i?[btn('letter:'+n,esc(l.subject))]:[])):'')
 const right='<div class="fileDetails">'+detail+'</div><p class="pickFile" hidden>Wybierz materiał z listy.</p>'
 return title('Materiały',spacer,link(14,'Nowa wiadomość'),btn('menu','Wszystkie widoki'))+triple(left,middle,right)
}
function campaignEntries(stats=reportData()){
 const samples=['Mariny DE','Rozmowy po targach','Wdrożenia','Biuletyn zimowy','Porty Bałtyku','Spotkania','Prezentacje','Biuletyn jesienny','Przeglądy','Rezerwacje','Serwis','Wydarzenia','Zaproszenia','Kontakt PL']
 const entries=[
  {name:'Porty',state:!s.campaign?'Pauza':({draft:'Szkic',approved:'Zatwierdzona',complete:'Zakończona'})[stats.phase]||'Aktywna',owner:adam,kind:'Cold mailing',sent:stats.started,total:stats.total,replies:stats.replied.length},
  ...(s.campaignDrafts||[]).map((d,i)=>({...d,edit:i,state:'Szkic',sent:0,total:d.batch?.length||0,replies:0})),
  ...samples.map((name,i)=>({name,kind:types[i%4],owner:i%2?adam:ewa,state:i<5?'Szkic':'Zakończona',sent:i<5?0:20+i,total:20+i,replies:i<5?0:i-4}))
 ]
 return entries
}
function campaignDirectory(){
 const stats=reportData()
 const entries=campaignEntries(stats)
 let current=entries[s.campaignRow]||entries[0]
 const {schedule,hours,days}=weeklyPlan()
 const nextId=schedule.keys().next().value
 const next=nextId===undefined?'—':days[schedule.get(nextId)]+' '+hours.get(nextId)
 const controls=row(input('campaignSearch','Szukaj kampanii',s.campaignQuery),select('campaignType','Rodzaj',['Wszystkie',...types],s.campaignType),select('campaignOwner','Właściciel',['Wszyscy',...new Set(entries.map(c=>c.owner||adam))].map(esc),esc(s.campaignOwner)),select('campaignState','Stan',['Wszystkie','Aktywna','Pauza','Szkic','Zakończona','Zatwierdzona'],s.campaignState),btn('filterCampaigns','Filtruj'),(s.campaignOwner||s.campaignState||s.campaignQuery||s.campaignType)?btn('clearCampaigns','Wyczyść'):'')
 const matches=entries.filter(c=>(!s.campaignOwner||(c.owner||adam)===s.campaignOwner)&&
  (!s.campaignQuery||c.name.toLowerCase().includes(s.campaignQuery))&&
  (!s.campaignType||s.campaignType===c.kind)&&(!s.campaignState||s.campaignState===c.state))
 const first=matches[0]
 if(!matches.includes(current))current=first
 const data=matches.map((c,index)=>{
  const ratio=c.total?Math.round(c.sent*100/c.total)+'%':'—'
  const progress='<span class="campaignVolume"><progress aria-label="Rozpoczęto" value="'+c.sent+'" max="'+(c.total||1)+'"></progress><span>'+ratio+'</span></span><small>'+c.sent+'/'+c.total+'</small>'
  return [index+1,btn(c.edit===undefined?'campaignRow:'+entries.indexOf(c):'editCampaign:'+c.edit,esc(c.name),c===current?'current':'flat'),row(icon('send'),c.kind),row(ava(c.owner||adam),esc(c.owner||adam)),tag(c.state),progress,c.sent?c.replies+' / '+c.sent:'—',c===entries[0]?link(26,next):'—']
 })
 const primary=current===entries[0]
 const person=primary?stats.scope.find(r=>r.i===0):null
 const panel=!first?'Brak wyników':stack(between(heading(esc(current.name)),tag(current.state)),
  row(icon('send'),current.kind,ava(current.owner||adam),esc(current.owner||adam)),
  metrics([['Odbiorcy',current.total],...(primary?[['Wysłane',stats.letters]]:[]),['Rozpoczęto',current.sent],['Odpowiedzi',current.replies]]),
  '<progress aria-label="Postęp kampanii" value="'+current.sent+'" max="'+(current.total||1)+'"></progress>',
  primary?stack(heading('Najważniejsze informacje'),row(icon('contacts'),'Odbiorcy',spacer,link(3,stats.total+' odbiorców')),
   row(icon('date'),'Następna partia',spacer,link(26,next)),row(icon('send'),'Odpowiedzi',spacer,stats.rate),
   heading('Powiązania'),person?stack(row(icon('user'),stack(recordLink(2,0,person.name),esc(s.mail)),spacer,esc(s.phone)),
    row(icon('building'),currentEmployer()),row(icon('file'),link(30,offer),spacer,tag(primaryValue()))):'',
   between(heading('Odpowiedzi odbiorców'),link(37,'Raport')),
   ...stats.replied.slice(0,3).map(r=>row(ava(r.name),stack(recordLink(2,r.i,r.name),esc(r.company)),spacer,'Odpowiedzi · '+r.replies)),
   stats.replied.length?'':'Brak odpowiedzi',row(link(20,'Przegląd kampanii'),btn('pause',s.campaign?'Wstrzymaj':'Wznów')),panels(18).detail):current.edit!==undefined?stack(esc(current.description),btn('openDraft:'+current.edit,'Otwórz szkic')):'Przykład z katalogu demonstracyjnego')
 return title('Kampanie',link(26,'Kolejka'),link(28,'Szablony'),spacer,btn('freshCampaign','＋ Nowa kampania','primary'),btn('menu','Wszystkie widoki'))+
 grid(stack(controls,data.length?table('#|Nazwa kampanii|Typ|Właściciel|Status|Postęp|Odpowiedzi|Następna partia',data):'Brak kampanii dla tych filtrów.'),panel,'module campaignDirectory')
}
function weeklyPlan(priority=s.priority){
 const daily=Number(s.fields[45]?.limit??50),reserve=Number(s.fields[45]?.reserve??10)
 const limit=campaignRoom(email,s.manual||0)
 const hourly=Number(accountLimits(email).hour||10),hours=new Map()
 const stopped=!s.campaign||s.broken||s.replyDown||s.edgeOff||s.unknown||s.withdrawn
 const {records,phase}=cohort()
 const waiting=records.filter(r=>r.status==='Zaplanowano')
 const active=!stopped&&['running','active'].includes(phase)
 const limitPorty=priority?Math.max(0,limit-25):Math.min(25,limit)
 const schedule=new Map()
 const days=['Pon','Wt','Śr','Czw','Pt']
 // Preserve slots outside the affected region, including their hourly positions.
 const regional=waiting.filter(r=>r.lang===s.holiday)
 let planned=0,regionalIndex=0
 const slots=days.map((day,d)=>{
  const budget=d===(s.nextDay?1:0)?limit:campaignRoom(email)
  const room=priority?Math.max(0,budget-25):Math.min(25,budget)
  const batch=[]
  if(active&&!(s.nextDay&&d===0))for(let index=0;index<room;index++){
   let r=waiting[planned++]
   if(s.holiday&&(!r||r.lang===s.holiday)){
    if(!d)continue
    r=regional[regionalIndex++]
   }
   if(!r)continue
   batch.push(r)
   schedule.set(r.i,d)
   const position=(priority?Math.min(25,budget):0)+index
   hours.set(r.i,String(9+Math.floor(position/hourly)).padStart(2,'0')+':00')
  }
  const past=s.nextDay&&d===0
  const start=batch.length?hours.get(batch[0].i):'—'
  const finish=batch.length?hours.get(batch.at(-1).i):''
  const range=finish&&finish!==start?start+'–'+finish:start
  const description=day+' '+(20+d)+' sty · '+(past?'Doba zamknięta':batch.length?'Porty · '+batch.length+' · '+range:'Brak zaplanowanych wysyłek')
  return btn('queueDay:'+d,'<b class="planHours">'+range+'</b><br>Porty · '+batch.length+'<progress aria-label="Porty · '+day+' '+(20+d)+' sty" value="'+batch.length+'" max="'+(budget||1)+'"></progress>',s.queueWeekday===d?'primary':'flat')
   .replace('<button','<button aria-pressed="'+(s.queueWeekday===d)+'" aria-description="'+description+'" title="'+description+'"')
 })
 return {daily,reserve,limit,active,waiting,limitPorty,schedule,hours,days,slots}
}
const queueGroups={plan:'Plan',running:'W toku',sent:'Wysłane',skipped:'Pominięte'}
const dailyViews={today:'Plan dnia',held:'Wstrzymane w tygodniu'}
function operatorZone(){
 let zone=s.fields[59]?.zone?.trim()||'Europe/Warsaw'
 try{new Intl.DateTimeFormat('pl',{timeZone:zone})}catch{zone='Europe/Warsaw'}
 return zone
}
function agendaQueue(plan){
 const zone=operatorZone()
 const today=new Map(),held=new Set()
 const slots=new Map()
 for(const {i} of plan.waiting){
  if(!plan.schedule.has(i)){held.add(i);continue}
  const day=plan.schedule.get(i)
  const hour=Number(plan.hours.get(i).slice(0,2))
  const key=day*100+hour
  // The January demonstration week is scheduled in Warsaw (CET).
  if(!slots.has(key))slots.set(key,localClock(Date.UTC(2025,0,20+day,hour-1),zone))
  const stamp=slots.get(key)
  if(stamp.slice(0,10)===agendaDate)today.set(i,stamp)
 }
 return {today,held,zone}
}
function queueTab(){
 const view=new URLSearchParams(location.hash.split('?')[1]).get('view')
 return Object.hasOwn(queueGroups,view)||Object.hasOwn(dailyViews,view)?view:'plan'
}
function runningChecks(){
 const plan=weeklyPlan()
 return plan.waiting.filter(r=>s.checkedBatch?.includes(r.i)&&plan.schedule.has(r.i))
}
function dispatchHistory(view){
 if(s.withdrawn)return box(heading('Historia niedostępna'),'Sprawdź uprawnienia do kolejki.')
 const day=Object.hasOwn(dailyViews,view)?agendaQueue(weeklyPlan()):null
 const running=view==='running'?runningChecks():[]
 const query=s.queueHistory?.[view]||{}
 const term=(query.term||'').toLocaleLowerCase('pl')
 const sender=query.sender||'Wszystkie skrzynki'
 const records=cohort().records
 const matches=(address,text)=>(
  (sender==='Wszystkie skrzynki'||address===sender)&&
  (!term||(address+' '+text).toLocaleLowerCase('pl').includes(term)))
 const entries=[]
 if(view==='sent')sentLetters().forEach((letter,index)=>{
  if(!matches(letter.sender,letter.to+' '+letter.subject))return
  entries.push({recipient:letter.to,source:letter.sender,step:'Ręczna',result:'Wysłano',
   title:letter.subject,stamp:letter.acceptedAt?localClock(letter.acceptedAt,'Europe/Warsaw'):'Brak czasu',
   action:btn('letter:'+index,'Zobacz kopię')})
 })
 for(const r of records){
  const source=r.sent&&mailIds.includes(r.i)?threadMailbox(r.i):email
  const recipient=r.i?contactMail(r.i):'marta@port.example'
  if(!matches(source,[r.name,r.company,recipient,'Porty',r.status].join(' ')))continue
  const action=btn('queuePerson:'+r.i,'Otwórz udział')
  if(day&&(view==='today'?day.today.has(r.i):day.held.has(r.i))){
   entries.push({recipient,source:email,stamp:day.today.get(r.i)?.replace('T',' ')||'Bez terminu',step:'Krok 1',
    result:view==='today'?'W planie':'Wstrzymano',title:'Porty · '+r.name,action})
  }
  if(view==='running'&&running.some(item=>item.i===r.i))entries.push({
   recipient,source,stamp:localClock(s.checkStartedAt,'Europe/Warsaw'),step:'Krok 1',result:'Weryfikacja przed nadaniem',title:'Porty · '+r.name,action})
  if(view==='sent')for(let step=1;step<=r.sent;step++){
   entries.push({recipient,source,step:'Krok '+step,result:'Przyjęto',title:'Porty · '+r.name,action})
  }
  if(view==='skipped'&&followupStopped(r)){
   entries.push({recipient,source,step:'Dalsza wysyłka',result:r.status,title:'Porty · '+r.name,action})
  }
 }
 if(day)entries.sort((a,b)=>a.stamp.localeCompare(b.stamp))
 const pages=Math.max(1,Math.ceil(entries.length/15))
 const page=Math.min(pages,Math.max(1,query.page||1))
 const rows=entries.slice((page-1)*15,page*15).map(entry=>[
  esc(entry.stamp||'Brak czasu'),esc(entry.title),esc(entry.source),esc(entry.recipient),entry.step,tag(entry.result),entry.action])
 const controls=row(select('historySender','Skrzynka',['Wszystkie skrzynki',...accounts().map(esc)],esc(sender)),
  input('historyTerm','Odbiorca lub kampania',query.term||''),btn('historyFilter','Filtruj'),btn('historyReset','Wyczyść'))
 const empty=view==='running'&&!running.length?'Brak potwierdzonych prób w toku. Nierozliczone próby znajdziesz w problemach.':'Brak wyników dla tych filtrów.'
 const pager=row(page>1?btn('historyPage:'+(page-1),'Poprzednia'):'',tag('Strona '+page+' z '+pages),page<pages?btn('historyPage:'+(page+1),'Następna'):'')
 const info=day?view==='today'?'Plan na '+shortDate(agendaDate)+' · '+esc(day.zone):'Odbiorcy bez miejsca w planie 20–26 stycznia. Sprawdź limity i przyczyny pauzy.':view==='sent'?'Każdy przyjęty krok to osobny list. Dla starszych wpisów kampanii nie zachowano godziny ani kopii treści.':
  view==='skipped'?'Powód zatrzymania kolejnych kroków. Wcześniejsze przyjęte listy pozostają w historii.':
  'Planowane partie i próby z nieznanym wynikiem są rozliczane oddzielnie.'
 return '<section class="queueHistory">'+stack(between(heading((dailyViews[view]||queueGroups[view])+' · '+entries.length),tag('Symulacja')),controls,info,
  view==='running'&&s.checkedBatch?row(tag('Próba bez wysyłki'),btn('endBatchCheck','Zakończ kontrolę')):'',
  rows.length?table((day?'Planowany termin':view==='sent'?'Przyjęto · Warszawa':'Czas zdarzenia')+'|Kampania lub temat|Skrzynka|Odbiorca|Krok|Wynik|Szczegóły',rows)+pager:empty,
  row(link(27,'Problemy · wynik nieznany')))+'</section>'
}
const followupStopped=r=>['Sprzeciw','Odmowa','Zwrot'].includes(r.status)
function openAttemptCount(){
 return people.slice(0,12).filter((_,i)=>!(i?s.reviewed?.[i]:s.resolution)).length
}
function queueCounters(){
 if(s.withdrawn)return {}
 const {records}=cohort()
 return {
  sent:records.reduce((n,r)=>n+(r.sent||0),sentLetters().length),
  skipped:records.filter(followupStopped).length,
  running:s.checkedBatch?runningChecks().length:0,
  problems:openAttemptCount()
 }
}
function rowOptions(key,label,content){
 // Keep the original table selection and editor untouched while inspecting another row.
 const button='<button type="button" class="flat rowOptions" aria-label="'+esc(label)+'" title="'+esc(label)+'" aria-haspopup="dialog" data-action="rowOptions:'+key+'">'+
  '<svg viewBox="0 0 18 6" aria-hidden="true" fill="currentColor"><circle cx="3" cy="3" r="1.5"/><circle cx="9" cy="3" r="1.5"/><circle cx="15" cy="3" r="1.5"/></svg></button>'
 return button+'<template>'+content+'</template>'
}
function queueView(){
 const view=queueTab()
 const totals=queueCounters()
 const tab=(key,label,target)=>'<a href="'+target+'" aria-label="'+label+'" class="'+(key===view?'active ': '')+(key==='problems'?'queueProblems':'')+'"'+(key===view?' aria-current="page"':'')+
  (key in totals?' aria-description="Łącznie przed filtrowaniem: '+totals[key]+'"':'')+'>'+label+
  (key in totals?'<span class="queueCount" title="Łącznie przed filtrowaniem">'+totals[key]+'</span>':'')+'</a>'
 const selected=s.queueWeekday
 const step=(delta,label)=>{
  const next=selected==null?(delta>0?0:4):selected+delta
  return btn('stepQueue:'+next,delta<0?'‹':'›').replace('<button','<button aria-label="'+label+'"'+(next<0||next>4?' disabled':''))
 }
 const period=view==='plan'?'<div class="queueRange">'+btn('weekQueue:all',icon('date')+(selected==null?'20–26 sty 2025':(20+selected)+' sty 2025')).replace('<button','<button title="Pokaż cały tydzień"')+step(-1,'Poprzedni dzień roboczy')+step(1,'Następny dzień roboczy')+'</div>':''
 const nav='<div class="queueTitle">'+title('Kolejka wysyłek',spacer,btn('pause',s.campaign?'Wstrzymaj':'Wznów'),btn('menu','Wszystkie widoki'))+'<div class="queuePath">'+link(18,'Kampanie')+' / Kolejka</div></div>'+'<div class="tabs queueTabs">'+Object.entries(queueGroups).map(([key,title])=>
  tab(key,title,url(26)+(key==='plan'?'':'?view='+key))).join('')+
  tab('problems','Problemy',url(27))+spacer+link(3,'Odbiorcy')+link(24,'Nadawcy i czas')+(view==='plan'&&!s.started?link(25,'Szkic +'+(s.translationOmitted?19:20)+' · sprawdź partię'):'')+period+'</div>'
 if(view!=='plan')return nav+dispatchHistory(view)
 const {daily,reserve,limit,active,waiting,limitPorty,schedule,hours,days,slots}=weeklyPlan()
 const batchScope=s.batchScope||'Wszystkie'
 const sender=accounts().includes(s.queueSender)?s.queueSender:'Wszystkie skrzynki'
 const assigned=sender==='Wszystkie skrzynki'||sender===email
 const fits=d=>assigned&&(batchScope==='Wszystkie'||(batchScope==='W planie'?d>=0:d<0))
 const filtered=waiting.filter(r=>fits(schedule.get(r.i)??-1)&&(!s.openBatch||s.openBatch===(1+(schedule.get(r.i)??-1))+r.lang)&&(s.queueWeekday==null||schedule.get(r.i)===s.queueWeekday)&&(!s.queueTerm||('Porty '+r.name+' '+r.company+' '+r.lang+' '+email+' '+contactMail(r.i)).toLowerCase().includes(s.queueTerm)))
 // Sort the complete result before paging. Unscheduled recipients stay last.
 const compareTime=(a,b)=>{
  const left=schedule.get(a.i),right=schedule.get(b.i)
  if(left==null||right==null)return Number(left==null)-Number(right==null)
  return (left-right||hours.get(a.i).localeCompare(hours.get(b.i)))*(s.queueDescending?-1:1)
 }
 filtered.sort(compareTime)
 if(s.queuePage==='selected')s.queuePage=Math.floor(Math.max(0,filtered.findIndex(r=>r.i===s.queueInfo))/12)
 s.queuePage=Math.min(s.queuePage||0,Math.max(0,Math.ceil(filtered.length/12)-1))
 const offset=s.queuePage*12
 const shown=filtered.slice(offset,offset+12)
 const when=r=>schedule.has(r.i)?days[schedule.get(r.i)]+' '+(20+schedule.get(r.i))+' sty, '+hours.get(r.i):'Oczekuje'
 const current=shown.find(r=>r.i===s.queueInfo)||shown[0]
 const rows=shown.map(r=>{
  const details=btn('queueInfo:'+r.i,'Szczegóły',r===current?'current':'flat')
   .replace('<button','<button aria-pressed="'+(r===current)+'" aria-label="Szczegóły · '+esc(contactMail(r.i))+'"')
  return [when(r),btn('queuePerson:'+r.i,esc(r.name)+'<small class="queuedAddress">'+esc(contactMail(r.i))+'</small>','flat'),email,r.lang,tag(schedule.has(r.i)?'W planie':'Oczekuje'),details]
 })
 const batches=[]
 for(const d of [0,1,2,3,4,-1])for(const region of ['PL','DE']){
  const members=waiting.filter(r=>(schedule.get(r.i)??-1)===d&&r.lang===region)
  if(fits(d)&&members.length)batches.push({key:(d+1)+region,region,members,d})
 }
 const batch=batches.find(b=>b.key===s.batchKey)||batches[0]
 batches.sort((a,b)=>compareTime(a.members[0],b.members[0]))
 const order=btn('queueOrder','Termin wysyłki '+(s.queueDescending?'↓':'↑'),'flat')
 const reason=s.withdrawn?'Cofnięto uprawnienia':s.broken?'Brak odbioru IMAP':s.replyDown?'Brak odbioru Reply-To':s.edgeOff?'Usługa rezygnacji niedostępna':s.unknown?'Nieznany wynik wysyłki':!s.campaign?'Pauza kampanii':!active?'Kampania nieaktywna':'Limit tygodnia'
 const counts='<div class="queueLegend"><span>W planie: '+schedule.size+'</span> · <span data-held="'+(waiting.length>schedule.size)+'">Wstrzymane: '+(waiting.length-schedule.size)+'</span></div>'
 const inspecting=s.queueWeekday!=null||!!s.queueTerm||!!s.openBatch
 const batchMenu=b=>rowOptions(b.key,'Opcje partii Porty · '+b.region+' · '+when(b.members[0]),
  stack(heading('Porty · '+b.region),between('Odbiorcy',b.members.length),between('Termin',when(b.members[0])),
   between('Skrzynka',esc(email)),b.d<0?'<p class="warning">'+esc(reason)+'</p>':'',
   btn('rowInspect:'+b.key,'Szczegóły partii'),btn('rowMembers:'+b.key,'Pokaż odbiorców','primary'),link(24,'Zasady nadawców')))
 const batchRows=batches.map(b=>['<input type="radio" name="queueChoice" data-action="pickBatch:'+b.key+'" value="'+b.key+'" aria-label="Wybierz partię Porty '+b.region+' · '+esc(when(b.members[0]))+'" '+(b===batch?'checked':'')+'>'+when(b.members[0]),btn('batch:'+b.key,'Porty · '+b.region,b===batch?'current':'flat').replace('<button','<button aria-pressed="'+(b===batch)+'"'),email,b.members.length,'<span class="batchState" data-held="'+(b.d<0)+'">'+(b.d<0?'Wstrzymano':'Zaplanowano')+'</span>',b.d<0?reason:s.holiday===b.region&&b.d===1?'Dzień wolny':'—',batchMenu(b)])
 const emptySender=stack(heading(esc(sender)),'Brak partii dla tej skrzynki.',link(24,'Zasady nadawców'))
 const overview=()=>{
  if(!batch)return 'Brak partii w wybranym stanie'
  const held=batch.d<0
  const lines=[
   ['mail','Skrzynka',email],['contacts','Odbiorcy',batch.members.length],
   ['date','Planowany termin',when(batch.members[0])],['clock','Ostatni termin',when(batch.members.at(-1))],
   ['send','Na godzinę',accountLimits(email).hour||10],['world','Czas','Europe/Warsaw']
  ]
  const facts='<dl class="batchFacts">'+lines.map(([symbol,label,value])=>'<div><dt>'+icon(symbol)+label+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'
  const hourly=new Map()
  if(!held)for(const person of batch.members){
   const hour=hours.get(person.i)
   hourly.set(hour,(hourly.get(hour)||0)+1)
  }
  const distribution='<div class="batchHours">'+heading(icon('clock')+' Plan godzinowy')+
   '<ul>'+[...hourly].map(([hour,count])=>'<li><time>'+esc(hour)+'</time><strong>'+count+'</strong></li>').join('')+'</ul></div>'
  const explanation='<div class="batchHold">'+heading(icon('caution')+' Przyczyna wstrzymania')+
   '<strong>'+esc(reason)+'</strong><p>'+(active?'Sprawdź godziny, dni wolne oraz przydział miejsc.':'Sprawdź stan kampanii i odbiór przed wznowieniem.')+'</p></div>'
  const check=!held&&!s.withdrawn?(s.checkedBatch?'<a href="'+url(26)+'?view=running">Otwórz kontrolę w toku</a>':btn('startBatchCheck:'+batch.key,icon('check')+' Symuluj kontrolę partii')):''
  return stack(between(heading('Porty · '+batch.region),tag(held?'Wstrzymano':'Zaplanowano')),facts,held?explanation:distribution,
   '<div class="batchActions">'+btn('drill:'+batch.key,icon('contacts')+' Pokaż odbiorców','primary')+link(24,icon('settings')+' Zmień zasady')+check+'</div>')
 }
 const timedTable=(heads,items)=>table(order+'|'+heads,items).replace('<th>','<th aria-sort="'+(s.queueDescending?'descending':'ascending')+'">')
 const directory=inspecting?stack(row(btn('batches','← Partie'),heading('Odbiorcy · '+filtered.length)),rows.length?timedTable('Odbiorca|Skrzynka|Język|Status|Podgląd',rows):'Brak nowych udziałów',row(offset?btn('queuePrev','← Wstecz'):'',link(3,'Wszyscy odbiorcy'),offset+12<filtered.length?btn('queueNext','Dalej →'):'')):batchRows.length?timedTable('Kampania|Skrzynka|Odbiorcy|Status|Przyczyna|',batchRows):'Brak oczekujących partii'
 const dayHeads=[...days,'Sob','Niedz'].map((day,d)=>'<span class="planDay">'+day+'.</span> <span class="planDate">'+(d+20)+' sty</span>')
 const plan='<div class="weekPlan">'+table(['Skrzynka',...dayHeads],accounts().map((a,i)=>[
  icon('mail')+esc(a).replace('@','@<wbr>'),...(i?days.map(()=> '—'):slots),'—','—'
 ]))+'</div>'
 const {allocation,available,day}=sharedCapacity(s.queueWeekday??undefined)
 const meters=allocation.map((count,i)=>'<div class="dispatchMeter">'+between(esc(i?'Mariny DE':'Porty'),'<strong>'+count+' / '+available+'</strong>')+'<progress aria-label="'+(i?'Mariny DE':'Porty')+'" value="'+count+'" max="'+(available||1)+'"></progress></div>')
 const currentDay=s.nextDay?1:0
 const mailboxLoad=accounts().map((a,i)=>{
  const today=campaignRoom(a,day===20+currentDay?manualUsage(a):0)
  const total=campaignRoom(a,manualUsage(a))+(days.length-currentDay-1)*campaignRoom(a)
  const planned=a===email?schedule.size:0
  const label='Porty · '+a+' · '+(20+currentDay)+'–24 sty'
  const capacity='<div class="weekCapacity"><span>'+esc(a)+'</span><small>Na kampanie: '+(day<20+currentDay?'dzień minął':today)+' · '+esc(accountLimits(a).hour||10)+'/h</small>'+
   '<small class="weeklyUsage">Porty · '+(20+currentDay)+'–24 sty · '+planned+' / '+total+(total?' ('+Math.round(100*planned/total)+'%)':'')+'</small>'+
   (total?'<progress aria-label="'+esc(label)+'" value="'+planned+'" max="'+total+'"></progress>':'<small>Brak dostępnych miejsc</small>')+'</div>'
  return row(icon('mail'),capacity,spacer,inactiveAccount(a)?'<b class="restoreWarning">Pauza</b>':tag(i?'Bez planu':active?'Aktywna':'Pauza'))
 })
 const side=stack(heading('Skrzynki nadawcze'),...mailboxLoad,between(heading('Podział miejsc · '+day+' sty'),link(24,'Zasady nadawców')),...(day<20+currentDay?['Doba zamknięta · brak nowych przydziałów']:meters))
 const alternate=inspecting&&current&&active?weeklyPlan(!s.priority):null
 const comparison=alternate?box(heading('Wpływ pierwszeństwa'),list(['Teraz',s.priority?'Mariny DE':'Porty'],['Po zmianie',alternate.schedule.has(current.i)?days[alternate.schedule.get(current.i)]+' '+(20+alternate.schedule.get(current.i))+' sty, '+alternate.hours.get(current.i):'Poza planem tygodnia']),link(24,'Zmień pierwszeństwo')):''
 return nav+
 grid(side,stack(between(heading('Plan wysyłek – tydzień 20–26 sty 2025'),row(counts,tag('Europe/Warsaw'))),plan,s.replyDown?'Pauza · Reply-To':s.replyProcessed?'Marta · odpowiedź · zatrzymano krok 2':'',s.started?mint(between('Nowa partia · '+(s.startedCount??20)+' odbiorców · '+(active?'Oczekuje na nadanie':'Wstrzymana'),link(25,'Zobacz zatwierdzoną próbkę'))):''),'dispatch')+
 grid(stack(row(heading((inspecting?'Wyniki ('+filtered.length:'Kolejka wysyłek ('+batches.length)+')'),spacer,select('queueSender','', ['Wszystkie skrzynki',...accounts().map(esc)],esc(sender),'Skrzynka nadawcza'),select('batchScope','',['Wszystkie','W planie','Wstrzymane'],batchScope,'Stan partii'),input('queueTerm',icon('search'),s.queueTerm||'','search','aria-label="Szukaj" placeholder="Szukaj kampanii, odbiorców…"'),btn('queueSearch','Filtruj'),btn('queueDay:all','Wszystkie')),directory),!assigned?emptySender:stack(!inspecting?overview():current?box(heading(current.name),list(['Adresat',esc(contactMail(current.i))],['Firma',esc(current.company)],['Kampania','Porty'],['Skrzynka',email],['Termin',when(current)],['Region',current.lang]),recordLink(2,current.i,'Karta klienta')):'',comparison,heading('Planowany limit'),list(['Dziennie',daily],['Rezerwa',reserve],['Na kampanie',limit],['Porty',active?limitPorty:0],['W planie na tydzień',schedule.size+' / '+waiting.length]),link(27,'Problemy · wynik nieznany'),extraPanel(26)),'dispatchRows')
}
function revokeDelegation(actor=s.role){
 delete s.recentSearch
 if(s.withdrawn)return
 const before=s.exportJob?'Eksport · '+s.exportJob.scope+' · '+s.exportJob.state:'Brak zlecenia eksportu'
 const after=s.exportJob?'Eksport · Zablokowany':'Bez wstrzymanych eksportów'
 recordChange('Cofnięcie delegacji',adam,before,after,'Cofnięto',actor)
 s.withdrawn=true;s.approved=false
 if(s.exportJob)s.exportJob={state:'Zablokowany',scope:s.exportJob.scope}
}
function exportRowsFor(scope){
 const ledger=importLedger()
 return scope==='Błędy'?ledger.errors:scope==='Duplikaty'?ledger.rows.filter(r=>r.duplicate):scope==='Wszystkie wiersze'?ledger.rows:ledger.valid
}
function matchThread(){
 const messages=[
  [marta,'10:38',quote],
  [adam,'10:15','Przesyłam ofertę wdrożenia dla Portu. W załączeniu wycena i harmonogram.'],
  [marta,'20 sty','Proszę o przesłanie wyceny po naszej rozmowie.'],
  [adam,'17 sty','Dziękuję za rozmowę. Przygotuję propozycję wdrożenia.']
 ]
 const list=stack(heading('Wątek (4 wiadomości)'),...messages.map(([name,time,text],i)=>
  btn('readMatch:'+i,row(ava(name),'<span class="grow"><time>'+time+'</time><b>'+name+'</b><small>Re: '+offer+'</small><small>'+text+'</small></span>'),'matchItem flat full')),
  link(1,'Otwórz rozmowę'),link(16,'Kosz i archiwum'))
 const older=messages.slice(1).map(([name,time,text],i)=>
  '<article tabindex="-1" id="matchMail'+(i+1)+'">'+stack(row('<b>'+name+'</b>',spacer,time),'<p>Dzień dobry,</p>',text,'Pozdrawiam,<br>'+name,i===0?link(15,'Oferta_Port_v2.pdf · 2,1 MB'):'')+'</article>').join('')
 const body=stack(heading('Re: '+offer+' – kolejne kroki'),row(tag('Odpowiedź przychodząca'),tag('Adres pomocniczy')),
  '<article tabindex="-1" id="matchMail0">'+row(ava(marta),stack('<b>'+marta+'</b> · mn@port.example','do mnie'),spacer,'10:38')+
  '<div class="mailtext">Dzień dobry,<br><br>'+quote+'<br><br>Pozdrawiam,<br>Marta Nowak<br>Port<br>mn@port.example</div></article>',
  '<details open id="matchEarlier"><summary>Poprzednia korespondencja (3)</summary>'+older+'</details>')
 return {list,body}
}
function previewMatch(){
 const summary=$('#matchSummary')
 if(!summary)return
 const primary=val('match')===marta
 root.querySelectorAll('[data-action^="pickMatch:"]').forEach((el,i)=>{
  const selected=i===(primary?0:1)
  el.classList.toggle('current',selected);el.classList.toggle('flat',!selected)
  el.setAttribute('aria-pressed',String(selected))
 })
 summary.innerHTML=primary?stack(heading('Kontekst i kampanie'),row('Firma',currentEmployer()),row('Szansa',relatedOffer()),row('Kampania',link(20,'Porty')),'<hr>',heading('Wstrzymano kroki zależne'),row('Krok 3 · Przypomnienie',tag('Pauza po odpowiedzi'))):
  '<div class="warning">Inna firma. Historia Portu i szansa Marty pozostają osobno.</div>'
}
const mergePeople=[0,1,2,3,4,5,6,8]
function mergePerson(){
 const lines=new URLSearchParams(location.hash.split('?')[1]).getAll('line')
 if(!lines.length)return 0
 return lines.length===1?mergePeople[importLedger().duplicates.map(String).indexOf(lines[0])]:undefined
}
function mergedPair(person){
 return person?s.pairMerges?.[person]:s.mergedData
}
function mergeSources(person){
 if(person){
  const line=importLedger().duplicates[mergePeople.indexOf(person)]
  return [
   {address:contactMail(person),role:'Opiekun klienta',source:'Poczta',group:'Porty',berths:120},
   {address:'test'+line+'@port.example',role:'Kontakt handlowy',source:'Import',group:'Mariny',berths:125}
  ]
 }
 return [
  {address:s.mail,alternate:s.fields[5]?.alternate,street:s.fields[5]?.street,role:s.position||'Kierowniczka zakupów',source:'Poczta',group:'Porty',berths:120},
  {address:'mn@port.example',role:'Kontakt handlowy',source:'Import',group:'Mariny',berths:125}
 ]
}
function mergeOnHold(person){
 return person?!!s.heldAttempts?.[person]&&!s.reviewed?.[person]:!!s.unknown
}
function mergeIdentity(person){
 const [original,company]=people[person]
 return {
  name:person?original:directoryName(),firm:person?company:s.affiliation||company,
  phoneValue:person?'—':s.phone||'—',restricted:!!(s.blockedPeople?.includes(person)||!person&&(s.stop||s.unsub))
 }
}
function mergePreview(){
 const person=mergePerson(),data=mergedPair(person),merged=!!data
 const [original,company]=people[person]
 const {name,firm,phoneValue,restricted}=data?.identity||mergeIdentity(person)
 const alias=original[0]+'. '+original.split(' ').slice(1).join(' ')
 const records=data?.records||mergeSources(person)
 const [a,b]=records
 const addressCount=new Set([a.address,a.alternate,b.address].filter(Boolean).map(value=>value.trim().toLowerCase())).size
 const revision=s.sharedField?.revision||0
 const choice=data?.choice??s.mergeChoices?.[person]??0
 const capacity=data?.capacity??s.mergeCapacity?.[person]??0
 const chosen=records[choice]
 const label=data?.fieldLabel||s.sharedField?.name||'Liczba miejsc'
 const talks=conversation(person)
 const allBlocked=!!(s.absoluteHolds?.[person]||!person&&s.rules?.all)
 const liveRestriction=allBlocked?'Zakaz całej wysyłki':!person&&s.unsub?
  (s.pending?'Rezygnacja · oczekuje na synchronizację':'Rezygnacja z wiadomości'):
  merged?'Blokada marketingowa · scalenie':restricted?'Sprzeciw':''
 const opportunities=pipelineData().filter(r=>r.i===person&&!['Wygrane','Przegrane'].includes(r.stage))
 const memberships=(s.manualGroups||[]).flatMap((g,index)=>g.members.includes(directoryIdentity(person))?[btn('mergedGroup:'+index,esc(g.name),'flat')]:[])
 const links='<div class="mergeRelations">'+heading('Zachowane powiązania')+
  between(row(icon('building'),'Firma'),person?recordLink(7,person,company):currentEmployer())+
  (memberships.length?between('Grupy ręczne',row(...memberships)):'')+
  between(row(icon('mail'),'Wątek'),'<a href="'+mailURL(person)+'">'+esc(people[person][2])+'</a>')+
  (talks.task?between('Telefon',btn('agendaJob:'+person,esc(talks.task.when),'flat')):'')+
  opportunities.map(deal=>between(esc(deal.stage),row(dealLabel(deal),money(deal.value,deal.unit)))).join('')+'</div>'
 const outcome=(value,selected)=>selected?'<span class="mergeOutcome" data-result="profile">'+retained(value)+'<small>W profilu</small></span>':'<span class="mergeOutcome" data-result="history">'+value+'<small>W historii</small></span>'
 const conflictIcon=icon('caution')
 const role=(r,i)=>merged?outcome(esc(r.role),choice===i):btn('mergeChoice:'+i,esc(r.role)+conflictIcon,choice===i?'current':'flat').replace('<button','<button aria-label="'+esc(r.role+' · '+r.source)+'" aria-pressed="'+(choice===i)+'"')
 const source=(value,i)=>row(ava(value),stack(esc(value)+' ('+(i?'B':'A')+')','<small>'+esc(records[i].source)+'</small>'))
 const retained=value=>'<span class="mergeKept">'+icon('check')+'<span>'+value+'</span></span>'
 const berth=(r,i)=>merged?outcome(r.berths,capacity===i):btn('mergeCapacity:'+i,r.berths+conflictIcon,capacity===i?'current':'flat')
  .replace('<button','<button aria-label="'+esc(label)+' · '+r.berths+' · '+esc(r.source)+'" aria-pressed="'+(capacity===i)+'"')
 const compare=table(['Pole',source(name,0),source(alias,1)],[
  [icon('user')+'Imię i nazwisko',retained(esc(name)),alias],
  [icon('building')+'Firma',firm?retained(esc(firm)):'—',company],
  [icon('file')+'Stanowisko',role(a,0),role(b,1)],
  [icon('mail')+'E-mail',a.address?retained(esc(a.address)):'—',retained(esc(b.address))],
  [icon('phone')+'Telefon',phoneValue==='—'?'—':retained(esc(phoneValue)),'—'],
  ...(a.alternate?[[icon('mail')+'Dodatkowy e-mail',esc(a.alternate),'—']]:[]),
  [icon('pin')+'Adres',a.street?retained(esc(a.street)):'—','—'],
  [icon('user')+'Grupa',retained(tag(a.group)),retained(tag(b.group))],
  [icon('pin')+esc(label),berth(a,0),berth(b,1)],
  [icon('archive')+'Źródło',a.source,b.source],
  [icon('bell')+'Ograniczenia',restricted?'Sprzeciw':'Brak zapisu','<b class="restoreWarning">Blokada marketingowa</b>']
 ])
 const confirmation=merged?stack(tag('Scalono · blokady zachowane'),s.imported&&!person?link(21,'Sprawdź kwalifikację po scaleniu'):'',person?recordLink(2,person,'Pokaż kontakt'):link(2,'Pokaż kontakt'),link(12,'Sprawdź blokady')):
  mergeOnHold(person)?'<div class="mergeActions"><span role="alert">Scalanie wstrzymane · nieznany wynik #P-'+(1042-person)+'</span>'+btn('reviewHeld','Sprawdź próbę','primary')+'</div>':
  '<div class="mergeActions">'+check('confirm','Potwierdzam zgodność osoby')+link(10,'Anuluj')+btn('merge','Scal wpisy','primary')+'</div>'
 return [
  '<div class="mergeReview stack" data-person="'+person+'" data-field-version="'+revision+'">'+heading('Porównanie rekordów — '+esc(name))+'<small>'+(merged?'Stanowisko i wartość pola zapisane w profilu oznaczono znakiem wyboru. ':'Wybierz stanowisko i wartość pola. ')+(addressCount===1?'Jeden adres':addressCount===2?'Oba adresy':'Wszystkie adresy')+' i ograniczenia pozostaną w historii.</small>'+compare+
  (merged?'':'<p id="mergeConflict" role="alert"></p>'+btn('reviewMerge','Odśwież porównanie','flat'))+'</div>',
  stack(heading(merged?'Po scaleniu':'Scalony profil · podgląd'),'<small>'+(merged?'Stan zapisany w chwili scalenia.':'Tak będzie wyglądał profil po scaleniu rekordów.')+'</small>',row(ava(name,'big'),stack('<h2>'+esc(name)+'</h2>',esc(firm)),spacer,tag(merged?'Scalono':'Podgląd')),
   between(row(icon('phone'),'Telefon'),'<span>'+esc(phoneValue)+'</span>'),between(row(icon('user'),'Stanowisko'),'<span>'+esc(chosen.role)+'</span>'),
   ...records.map(r=>row(icon('mail'),esc(r.address||'—'),tag(r.source))),
   a.alternate?row(esc(a.alternate),tag('Dodatkowy')):'',a.street?row(icon('pin'),esc(a.street)):'',
   row(tag(a.group),tag(b.group),spacer,'<strong data-capacity>'+esc(label)+' · '+records[capacity].berths+'</strong>'),links,
   '<details><summary>Zachowane wartości</summary>'+stack(...records.map(r=>esc(r.role)+' · '+esc(label)+' '+r.berths))+'</details>',
   '<div class="warning">'+(liveRestriction?'<strong data-current-restriction>Obecnie · '+liveRestriction+'</strong><br>':'')+'Blokada marketingowa pozostaje aktywna. Scalenie nie wznawia wysyłki.</div>'),confirmation
 ]
}
function mergedHistory(person=0){
 const snapshot=mergedPair(person),records=snapshot?.records
 if(!records)return ''
 return '<details class="mergeHistory"><summary>Dane po scaleniu</summary>'+
  (snapshot.fieldLabel&&snapshot.fieldLabel!==(s.sharedField?.name||'Liczba miejsc')?
   '<small>Nazwa przy scaleniu: '+esc(snapshot.fieldLabel)+' · teraz: '+esc(s.sharedField?.name||'Liczba miejsc')+'</small>':'')+
  (snapshot.identity?'<p data-merge-identity>'+esc(snapshot.identity.name)+' · '+esc(snapshot.identity.firm)+' · '+esc(snapshot.identity.phoneValue)+'</p>':'')+
  '<p data-merged-capacity>'+esc(snapshot.fieldLabel||'Liczba miejsc')+' · '+records[snapshot.capacity??0].berths+' · '+esc(records[snapshot.capacity??0].source)+'</p>'+
  records.map(r=>box(esc(r.source),esc(r.address||'—'),esc(r.alternate),esc(r.street),esc(r.role),esc(r.group),esc(snapshot.fieldLabel||s.sharedField?.name||'Liczba miejsc')+' · '+r.berths)).join('')+
  link(12,'Blokady marketingowe')+'</details>'
}
const importColumns=['Imię','Firma','E-mail','Język','Kraj','Telefon']
function importSource(line,email){
 return ['Kontakt '+line,'Marina '+line,email,s.correctedLang?.[line]||(line===38?'DE?':'PL'),'PL','+48 000 000 '+String(line).padStart(3,'0')]
}
function mappedContact({line,email}){
 const source=importSource(line,email)
 const columns=s.mapping?.columns||importColumns
 const read=target=>source[columns.indexOf(target)]||''
 return [read('Imię')||email,read('Firma')||'—',read('Telefon'),email,false,read('Język'),'',
  false,read('Kraj'),s.mapping?.owner||adam]
}
function pastedRows(text){
 // The header determines one separator. Ignore separators inside quoted fields.
 const lines=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n+$/,'')
 const candidates=['\t',';',',']
 const seen=new Set()
 let quoted=false
 for(const char of lines){
  if(char==='"')quoted=!quoted
  if(!quoted&&char==='\n')break
  if(!quoted&&candidates.includes(char))seen.add(char)
 }
 const sep=candidates.find(v=>seen.has(v))||';'
 const out=[]
 let row=[],value='',closed=false
 quoted=false
 for(let i=0;i<=lines.length;i++){
  const char=lines[i]??'\n'
  if(quoted){
   if(char!=='"')value+=char
   else if(lines[i+1]==='"'){value+='"';i++}
   else{quoted=false;closed=true}
  }else if(char===sep||char==='\n'){
   row.push(value.trim());value='';closed=false
   if(char==='\n'){out.push(row);row=[]}
  }else if(char==='"'&&!closed&&!value.trim()){
   value='';quoted=true
  }else if(closed||char==='"'){
   if(char.trim())return null
  }else value+=char
 }
 return quoted?null:out
}
function mappingToolbar(){
 const presets=s.mappingPresets||[]
 const options=presets.map((entry,i)=>'<option value="'+i+'" '+(entry.name===s.mappingPreset?'selected':'')+'>'+esc(entry.name)+'</option>').join('')
 return '<div class="mappingBar">'+row(icon('file'),stack('<b>mariny.xlsx</b>','<small>próbka 220 wierszy</small>'))+
  btn('goPaste','Wklej tabelę')+'<label>Zapisany schemat<select name="mappingPreset"><option value="">Wybierz schemat</option>'+options+'</select></label>'+
  btn('storeMapping','Zapisz schemat')+btn('deleteMapping',icon('bin'),'flat').replace('<button','<button aria-label="Usuń wybrany schemat" '+(s.mappingPreset?'':'disabled'))+'</div>'
}
function refreshMappingToolbar(){
 const bar=root.querySelector('.mappingBar')
 if(!bar)return
 bar.outerHTML=mappingToolbar()
 field('mappingPreset')?.focus()
 persist()
}
function mappingIssue(columns){
 const mapped=columns.filter(x=>x!=='Pomiń')
 if(new Set(mapped).size!==mapped.length)return 'Popraw powtórzone pola.'
 if(columns[2]!=='E-mail')return 'Przypisz adres źródłowy do pola E-mail.'
 if(columns.some((x,i)=>x!=='Pomiń'&&x!==importColumns[i]&&!(i<2&&['Imię','Firma'].includes(x))))return 'Sprawdź zgodność typów kolumn.'
 return ''
}
function importLedger(){
 const errors=[12,38,89],duplicates=[102,112,117,127,148,174,197,208]
 const rows=Array.from({length:220},(_,i)=>{
  const line=i+1
  const corrected=s.corrections?.[line]
  const problem=errors.includes(line)&&!corrected&&(line!==38||!s.mapping||s.mapping.columns.includes('Język'))
  const email=corrected??({102:'mn@port.example',12:'port@',38:'kontakt38@port.example',89:''})[line]??('test'+line+'@port.example')
  return {line,email,problem,duplicate:duplicates.includes(line)}
 })
 return {rows,errors:rows.filter(r=>r.problem),valid:rows.filter(r=>!r.problem&&!r.duplicate),duplicates}
}
function recordTransfer(type,result){
 s.importEvents??=[]
 s.importEvents.unshift([type==='Eksport'?'mariny.csv':'mariny.xlsx',type,result,Date.now()])
}
function importReview(){
 const ledger=importLedger()
 const {errors,valid,duplicates}=ledger
 const changed=(s.importRows||[]).filter(r=>r[4])
 const count=s.imported?s.importRows.length:valid.length
 const totals=(...rows)=>'<dl>'+rows.map(([name,total,kind])=>'<div><dt>'+icon(kind)+name+'</dt><dd>'+total+'</dd></div>').join('')+'</dl>'
 const protection=changed.length?'<div class="protectedRows">'+heading(icon('shield')+' Chronione zmiany · '+changed.length)+
  '<p>Cofnięcie zachowuje cały kontakt z późniejszą zmianą.</p>'+
  changed.map(r=>'<div class="protectedRow">'+ava(r[0])+stack('<b>'+esc(r[0])+'</b>','<small>'+esc(r[3])+'</small>','<small>'+esc([r[2],r[6],r[7]?'STOP':''].filter(Boolean).join(' · '))+'</small>')+'</div>').join('')+'</div>':''
 const counts=metrics([['Wiersze',220],['Duplikaty',duplicates.length],['Błędy',errors.length],['Kandydaci',count]],['database','copies','caution','user'])
 const issues=table('Wiersz|Wartość|Problem|Zalecenie',errors.map(r=>[r.line,esc(r.email||'—'),r.line===38?'Język DE?':'Adres',s.imported||s.undone?'Pominięto':btn('correct:'+r.line,'Popraw')]))
 const actions=s.undone?stack(tag('Partia cofnięta'),esc(s.log[10]),s.undoConflict?'Zachowano późniejsze zmiany kontaktu':'',protection):
 stack(heading(icon(s.imported?'copies':'file')+(s.imported?' Cofnij import':' Zastosuj import')),s.imported?'Zapisano '+count+' wpisów':'Brak zapisów',
 '<div class="importSummary">'+heading(s.imported?'Podgląd cofnięcia':'Podgląd zapisu')+
 (s.imported?totals(['Do cofnięcia',count-changed.length,'contacts'],['Z późniejszą zmianą',changed.length,'shield'],['Łącznie zapisano',count,'database']):
 totals(['Do zapisania',count,'contacts'],['Duplikaty',duplicates.length,'copies'],['Błędy',errors.length,'caution']))+'</div>',
 s.imported?protection:'Pominięte zostaną błędy i duplikaty.',check('confirm','Potwierdzam zakres'),btn('import',s.imported?'Cofnij bezpieczne zmiany':'Zastosuj '+count+' wpisów','primary'))
 const range=s.transferRange||'Cała historia'
 const cutoff=Date.now()-({'24 godziny':1,'7 dni':7,'30 dni':30}[range]||0)*86400000
 const log=[...(s.importEvents||[]),['mariny.xlsx','Import','Rozpoczęto',null]]
  .filter(([,type,,at])=>(!s.opFilter||s.opFilter==='Wszystkie'||type===s.opFilter)&&(range==='Cała historia'||at&&at>=cutoff))
 const transferDate=at=>at?'<time datetime="'+new Date(at).toISOString()+'">'+new Date(at).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})+'</time>':'—'
 const history=stack(heading('Historia importów i eksportów'),
  '<div class="transferFilters">'+select('opFilter','Operacje',['Wszystkie','Import','Eksport'],s.opFilter)+select('transferRange','Okres',['Cała historia','24 godziny','7 dni','30 dni'],range)+btn('filterLog','Pokaż')+'</div>',
  log.length?table('Plik|Typ|Wynik|Data',log.map(([file,type,result,at])=>['<span class="transferFile">'+icon('file')+esc(file)+'</span>',esc(type),esc(result),transferDate(at)])):'Brak operacji w tym okresie.',link(9,'Mapowanie kolumn'))
 const tabs=row(...['Problemy i korekty','Podgląd danych ('+ledger.rows.length+')','Duplikaty ('+duplicates.length+')'].map((name,i)=>btn('importTab:'+i,name,i===(s.importTab||0)?'current':'flat')))
 const page=s.dataPage||0
 const preview=table('Wiersz|Kontakt i firma|Adres|Wynik',ledger.rows.slice(page*12,page*12+12).map(r=>{
  const [name,company,phone,address,,lang,,,country,owner]=mappedContact(r)
  return [r.line,stack(esc(name),esc(company),'<small>'+esc([country,lang,owner].filter(Boolean).join(' · '))+'</small>'),
   stack(esc(address||'—'),esc(phone)),r.problem?'Błąd':r.duplicate?'Duplikat':s.corrections?.[r.line]?'Poprawiono':'Poprawny']
 }))
 const center=stack(between(row(icon('file'),stack(heading('mariny.xlsx'),'<small>Import kontaktów · '+esc(s.mapping?.owner||adam)+'</small>')),tag(s.undone?'Cofnięto':s.imported?'Zastosowano':'Weryfikacja')),counts,tabs,
 s.importTab===1?stack(preview,row(page?btn('dataPrev','Wstecz'):'','Strona '+(page+1)+' z 19',page<18?btn('dataNext','Dalej'):'')):
 s.importTab===2?stack(table('Wiersz|Adres',ledger.rows.filter(r=>r.duplicate).map(r=>[r.line,'<a href="'+url(13)+'?line='+r.line+'">'+(r.line===s.duplicateRow?tag(esc(r.email)):esc(r.email))+'</a>'])),'<a href="'+url(13)+(s.duplicateRow?'?line='+s.duplicateRow:'')+'">Porównaj duplikaty</a>'):stack(heading('Wiersze z problemami ('+errors.length+')'),errors.length?issues:tag('Brak błędów')),
 '<hr>',row(stack(heading('Eksport problemów'),'Popraw plik i porównaj wiersze.',btn('exportErrors','Eksportuj problemy')),stack(heading('Zakres eksportu (CSV)'),select('scope','Zakres',['Błędy','Kandydaci','Wszystkie wiersze','Duplikaty']),btn('downloadRows','Pobierz CSV','primary'),btn('planExport','Zaplanuj eksport'),s.exportJob?box(heading(s.exportJob.scope+' · '+s.exportJob.state),s.exportJob.state==='Zaplanowany'?btn('prepareExport','Przygotuj plik'):s.exportJob.state==='Gotowy'?btn('fetchExport','Pobierz gotowy plik'):'Cofnięto delegację. Plik niedostępny.') :'')),
 heading('Informacje o pliku'),s.mapping?box('Opiekun · '+esc(s.mapping.owner),s.mapping.empty?'Tylko puste pola':'Wszystkie przypisane pola',esc(s.mapping.columns.join(' · '))):'',list(['Zakres','Kontakty'],['Źródło','Porty'],['Przetworzono',(s.processed||0)+' / 220']),!s.imported&&!s.undone&&s.processed!==220?btn('process','Przetwórz 50 wierszy'):'')
 const side=stack(actions,s.imported?stack(heading('Chroń późniejsze zmiany'),select('importPerson','Wiersz',s.importRows.map(r=>r[0])),input('importPhone','Nowy telefon'),input('importNote','Rozmowa'),check('importBlock','Sprzeciw'),btn('changeImported','Zapisz zmianę kontaktu')):'',link(21,'Sprawdź kwalifikację'))
 return title('Kontrola importu i eksport',link(9,'Mapowanie'),spacer,btn('menu','Wszystkie widoki'))+
 '<div class="grid importDesk"><section>'+history+'</section><section>'+center+'</section><aside>'+side+'</aside></div>'
}
const agendaLevels=['Wysoki','Średni','Niski']
function agendaPriority(i){
 const task=conversation(i).task
 return s.agendaPriorities?.[i]||(task||!i?'Średni':i<=2?'Wysoki':i>=9?'Niski':'Średni')
}
function agendaSelection(){
 return [...root.querySelectorAll('input[data-agenda]:checked')].map(el=>Number(el.dataset.agenda))
}
function agendaSelectionLabel(count){
 return (agendaDE()?'Ausgewählt: ':'Zaznaczono: ')+count
}
function syncAgendaPicker(){
 const picker=root.querySelector('#agendaAll')
 if(!picker)return
 const total=root.querySelectorAll('input[data-agenda]').length
 const count=agendaSelection().length
 picker.disabled=!total
 picker.checked=!!total&&count===total
 picker.indeterminate=!!count&&count<total
}
function clearAgendaSelection(){
 if(!agendaSelection().length)return true
 if(!confirm(agendaDE()?'Beim Wechsel wird die Auswahl aufgehoben. Fortfahren?':'Zmiana widoku wyczyści zaznaczenie spraw. Kontynuować?'))return false
 delete s.agendaSelection
 return true
}
const agendaDate='2025-01-21'
function agendaMeetings(){
 return [teamMeeting,...(s.meetings||[])].filter(m=>m.date>=agendaDate)
  .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
}
function upcomingMeetings(){
 const links=agendaMeetings().slice(0,3).map(m=>btn('meet:'+m.key,row(icon('date'),'<time>'+shortDate(m.date)+' · '+esc(m.time)+'</time>',esc(m.subject)),'flat full'))
 return '<div class="nextMeetings">'+stack(heading(agendaText('Najbliższe spotkania')),...(links.length?links:[agendaText('Brak zaplanowanych spotkań.')]),link(33,agendaText('Otwórz kalendarz')))+'</div>'
}
function agendaDayKey(when){
 const local=when.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/)
 const iso=when.match(/\b(\d{4})-(\d{2})-(\d{2})(?=T|\b)/)
 if(!local&&!iso)return ''
 const [year,month,day]=local?[local[3],local[2],local[1]]:iso.slice(1)
 const date=[year,month.padStart(2,'0'),day.padStart(2,'0')].join('-')
 const value=new Date(date+'T00:00:00Z')
 return Number.isFinite(value.getTime())&&value.toISOString().slice(0,10)===date?date:''
}
function agendaTimeKey(entry){
 const when=entry.when||''
 if(!entry.task&&entry.call)return '2025-01-24T12:30'
 if(entry.group==='Odłożone'&&conversation(entry.i).remindAt)return new Date(conversation(entry.i).remindAt).toISOString()
 const day=agendaDayKey(when)
 const clock=when.match(/(?:^|[T\s])([01]?\d|2[0-3]):([0-5]\d)\b/)
 if(!day&&(entry.task||!clock))return '~'
 return (day||agendaDate)+'T'+(clock?clock[1].padStart(2,'0')+':'+clock[2]:'23:59')
}
function agendaByTime(a,b){
 const left=agendaTimeKey(a),right=agendaTimeKey(b)
 return left===right?a.i-b.i:left<right?-1:1
}
function agendaDeadline(when){
 const date=agendaDayKey(when)
 if(!date)return 'Do ustalenia'
 return date===agendaDate?'Dzisiaj':date<agendaDate?'Zaległe':'Nadchodzące'
}
let reminderTimer
function wakeConversation(c){
 if(c.remindAt||c.closedReason)c.reopened=true
 delete c.remindAt
 delete c.closedReason
 c.folder='Do odpowiedzi'
}
function refreshReminders(){
 clearTimeout(reminderTimer)
 if(delegate||limited()||s.workspace)return
 let next=Infinity
 let alerts=0
 for(const [index,letter] of sentLetters().entries()){
  if(letter.done||!letter.remind||!letter.dueAt||letter.alertAt)continue
  if(letter.dueAt>Date.now()){next=Math.min(next,letter.dueAt);continue}
  letter.alertAt=letter.dueAt
  alerts++
  const due=root.querySelector('[data-action="due:'+index+'"]')
  if(due)due.outerHTML=tag('Alert · brak odpowiedzi')
 }
 if(alerts)persist()
 for(const c of [s,...Object.values(s.threads||{})]){
  if(c.folder!=='Odłożone'){delete c.remindAt;continue}
  if(!c.remindAt)continue
  if(c.remindAt<=Date.now())wakeConversation(c)
  else next=Math.min(next,c.remindAt)
 }
 if(Number.isFinite(next))reminderTimer=setTimeout(()=>{
  if(next>Date.now())return refreshReminders()
  const before=sentLetters().filter(l=>l.alertAt).length
  refreshReminders()
  persist()
  const due=sentLetters().filter(l=>l.alertAt).length>before
  if(!dialog.open&&[1,4,67,66].includes(id)&&!document.activeElement?.matches('input,textarea,select'))render()
  notice(due?'Brak odpowiedzi. Sprawdź przypomnienie w zadaniach.':'Sprawdź wiadomości do odpowiedzi.')
 },Math.min(2147483647,Math.max(1,next-Date.now())))
}
function agendaEntries(){
 return mailIds.map(i=>{
  const [originalName,originalCompany,subject,time]=people[i],c=conversation(i)
  const name=i?originalName:directoryName(),company=i?originalCompany:s.affiliation||originalCompany
  const task=c.task
  const proposed=!i&&!task&&!c.dismissedCall&&!c.reopened&&!c.remindAt&&!c.closedReason&&!c.agendaOwner
  const owner=task?.owner||c.agendaOwner||(!i?ewa:c.folder==='Nieprzypisane'||i>=9?'':i%2?adam:ewa)
  const group=!task&&c.closedReason&&c.folder==='Archiwum'?'Wykonane':!task&&c.remindAt&&c.folder==='Odłożone'?'Odłożone':task?.result?'Wykonane':task?agendaDeadline(task.when||''):proposed?'Nadchodzące':c.reopened||!i?'Do odpowiedzi':i>=9?'Bez terminu':i<=2?'Zaległe':'Do odpowiedzi'
  const priority=agendaPriority(i)
  return {i,name,company,priority,call:!!task||proposed,subject:task||proposed?callTitle(i):subject,when:task?.when||(c.remindAt?new Date(c.remindAt).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'}):proposed?'Pt, 12:30':i>=9?'—':time),owner,group,task}
 })
}
const agendaTeam=entries=>[...new Set([adam,ewa,...entries.map(x=>x.owner).filter(Boolean)])]
function agendaAssignment(x,dark){
 const owner='<td>'+(x.owner?'<div class="row agendaAssignee" title="'+esc(x.owner)+'">'+ava(x.owner,x.owner===ewa?'assigneeGreen':'assigneeSlate')+'<span>'+esc(x.owner)+'</span></div>':'—')+'</td>'
 const when='<td title="'+esc(agendaText(x.group))+'">'+esc(agendaTime(x.when))+'</td>'
 return dark?owner+when:when+owner
}
function agendaTime(value){
 return agendaDE()?String(value).replace(/^Pt, /,'Fr., '):value
}
function daily(){
 const t=agendaText,de=agendaDE()
 const dark=id===67
 const filter=s.daily||'Zespół'
 const entries=agendaEntries()
 const team=agendaTeam(entries)
 if(filter!=='Zespół'||!team.includes(s.dailyOwner))delete s.dailyOwner
 const scoped=entries.filter(x=>filter==='Zespół'?(!s.dailyOwner||x.owner===s.dailyOwner):(filter==='Moje'?x.owner===s.role:!x.owner))
 const ownerPicker=filter==='Zespół'?agendaSelect('dailyOwner','Zespół',['Wszystkie osoby',...team.map(esc)],esc(s.dailyOwner||''),'Osoba w zespole'):''
 const matchesGroup=x=>!s.dailyGroup||x.group===s.dailyGroup||s.dailyGroup==='Bez terminu'&&x.group==='Do ustalenia'
 if(s.dailyGroup&&s.dailyGroup!=='Bez terminu'&&!scoped.some(matchesGroup))delete s.dailyGroup
 const work=s.agendaType
 const levels=agendaLevels
 const visible=scoped.filter(x=>(!s.priorityFilter||s.priorityFilter==='Wszystkie'||s.priorityFilter===x.priority)&&matchesGroup(x)&&
  (!work||work==='Wszystkie'||(work==='Telefony'?x.call:!x.call)))
 if(s.agendaSort==='Termin')visible.sort(agendaByTime)
 if(s.agendaSort==='Firma')visible.sort((a,b)=>a.company.localeCompare(b.company,'pl'))
 if(s.agendaSort==='Priorytet')visible.sort((a,b)=>levels.indexOf(a.priority)-levels.indexOf(b.priority))
 const current=visible.find(x=>x.i===s.agendaId)||visible[0]
 const chosen=visible.filter(x=>s.agendaSelection?.includes(x.i))
 const groupRows=group=>visible.filter(x=>x.group===group)
 const order=['Zaległe','Do odpowiedzi','Dzisiaj','Nadchodzące','Do ustalenia','Bez terminu','Odłożone','Wykonane']
 const lines=order.map(group=>{
  const batch=groupRows(group)
  const title=dark&&!s.dailyGroup?'':'<tr class="group"><th colspan="'+(dark?5:4)+'">'+t(group)+' · '+batch.length+'</th></tr>'
  return batch.length?title+batch.map(x=>'<tr data-agenda-group="'+group+'" data-overdue="'+(group==='Zaległe')+'" class="'+(x===current?'chosen':'')+'"><td><div class="agendaSubject"><input type="checkbox" data-agenda="'+x.i+'" aria-label="'+(de?'Vorgang auswählen':'Zaznacz sprawę')+' · '+esc(x.name)+'" '+(chosen.includes(x)?'checked':'')+'>'+btn('agendaItem:'+x.i,icon(x.call?'phone':'mail')+esc(de&&(x.call)?callTitle(x.i,true):x.subject),'flat').replace('<button','<button aria-pressed="'+(x===current)+'" aria-description="'+esc(t(group)+' · '+x.name)+'"')+'</div></td><td>'+(dark&&x.name?'<span class="agendaPortrait" aria-hidden="true">'+ava(x.name)+'</span><b class="agendaName">'+esc(x.name)+'</b>':'')+'<span class="agendaCompany">'+esc(x.company)+'</span></td>'+agendaAssignment(x,dark)+(dark?'<td><span class="rank rank'+levels.indexOf(x.priority)+'">'+t(x.priority)+'</span></td>':'')+'</tr>').join(''):''
 }).join('')
 const groups=['Wszystkie',...new Set(scoped.map(x=>x.group))]
 if(!groups.includes('Bez terminu'))groups.push('Bez terminu')
 const free=entries.filter(x=>!x.owner).length
 const plan=weeklyPlan()
 const {today,held}=agendaQueue(plan)
 const addresses=mailboxes()
 const offline=addresses.filter(receivingOffline)
 const online=addresses.length-offline.length
 const problem=failedReplyAddress()||offline[0]
 const problems=openAttemptCount()
 const success=problem?lastMailboxSuccess(problem):''
 const last=!problem?'':success==='—'?(de?' · noch kein Empfang':' · brak udanego odbioru'):(de?' · zuletzt erfolgreich ':' · ostatni sukces ')+esc(success)
 const stamp=dark?'<time class="agendaDate" datetime="'+agendaDate+'">'+(de?'Dienstag, 21. Januar 2025':'wtorek, 21 stycznia 2025')+'</time>':''
 const dispatchLink=(key,label,count)=>'<a class="agendaHealth" data-day-view="'+key+'" href="'+url(26)+'?view='+key+'">'+label+' · '+count+'</a>'
 const health=[link(43,icon('mail')+' '+t('Skrzynki')+' '+online+'/'+addresses.length+last,'agendaHealth'+(online<addresses.length?' offline':'')),
  ...(s.withdrawn?[]:[dispatchLink('today',icon('clock')+' Plan',today.size),
   dispatchLink('sent',de?'Angenommen gesamt':'Przyjęte łącznie',reportData().letters+sentLetters().length),
   dispatchLink('held',de?'Wartend':'Wstrzymane',held.size),
   link(27,icon('bell')+' '+t('Problemy')+' '+problems,'agendaHealth')])]
 const dates=row(...[-1,0,1].map(delta=>btn('agendaDate:'+delta,delta?delta<0?'‹':'›':t('Dzisiaj'),'small').replace('<button','<button aria-label="'+t('Kalendarz')+' · '+(de?['gestern','heute','morgen']:['wczoraj','dzisiaj','jutro'])[delta+1]+'"')))
 const scopes=['Moje','Nieprzypisane','Zespół'].map(key=>btn('daily:'+key,t(key)+(key==='Nieprzypisane'?' ('+free+')':''),key===filter?'current':'flat').replace('<button','<button aria-pressed="'+(key===filter)+'"'))
 const groupPicker=agendaSelect('dailyGroup','Pokaż',groups,s.dailyGroup||'Wszystkie')
 const menu=btn('menu',t('Wszystkie widoki'))
 const head=dark?title(t('Dzisiaj'),stamp,spacer,'<div class="agendaScopes">'+row(...scopes)+'</div>',ownerPicker,dates):title(t('Dzisiaj'),...scopes,spacer,ownerPicker,...health,menu)
 const controls='<div class="agendaControls">'+row(groupPicker,agendaSelect('agendaType','Rodzaj',['Wszystkie','Telefony','Wiadomości'],work),agendaSelect('priorityFilter','Priorytet',['Wszystkie',...levels],s.priorityFilter),agendaSelect('agendaSort','Sortuj w grupie',['Kolejność spraw','Firma','Priorytet','Termin'],s.agendaSort),spacer,tag((de?'Sichtbar: ':'Widoczne: ')+visible.length))+'</div>'
 const bulk='<div class="agendaBulk" '+(chosen.length?'':'hidden')+'>'+row('<b aria-live="polite">'+agendaSelectionLabel(chosen.length)+'</b>',btn('agendaBatch',t('Zmień priorytet')),btn('clearAgenda',t('Wyczyść')))+'</div>'
 const undated=entries.filter(x=>x.group==='Bez terminu'||x.group==='Do ustalenia')
 const emptyMine=filter==='Moje'&&!scoped.some(x=>['Zaległe','Dzisiaj','Do odpowiedzi'].includes(x.group))
 const next=scoped.filter(x=>x.group==='Nadchodzące').sort(agendaByTime)[0]
 const shortcuts=filter==='Moje'?row(emptyMine?(de?'Heute keine Rückstände.':'Brak własnych zaległości na dziś.')+(next?(de?' Nächster Termin · ':' Kolejny termin · ')+esc(agendaTime(next.when)):''):'',btn('agendaUndated',t('Bez terminu')+' ('+undated.length+')','small'),link(32,t('Wszystkie zadania'))):''
 const left=controls+shortcuts+bulk+'<div class="scroll"><table><thead><tr><th><input type="checkbox" id="agendaAll" aria-label="'+(de?'Alle sichtbaren Vorgänge auswählen':'Zaznacz wszystkie widoczne sprawy')+'"> '+t('Zadanie / Wątek')+'</th><th>'+t(dark?'Kontakt / Firma':'Firma')+'</th>'+(dark?'<th>'+t('Właściciel')+'</th><th>Termin</th>':'<th>Termin</th><th>'+t('Przypisane')+'</th>')+(dark?'<th>'+t('Priorytet')+'</th>':'')+'</tr></thead><tbody>'+lines+'</tbody></table></div>'
 const deals=pipelineData().filter(r=>!salesStages.slice(4).includes(r.stage))
 const totals=['EUR','PLN'].map(unit=>{
  const value=dealSum(deals,unit).replace('Nieznane (',de?'Unbekannt (':'Nieznane (')
  return btn('agendaAmount:'+unit,esc(value),'flat agendaAmount').replace('<button','<button aria-label="'+esc((de?'Offene Verkaufschancen':'Otwarte szanse')+' · '+value)+'"')
 })
 const summary=stack(heading(t('Agenda zespołu')),
  row(icon('date'),link(32,t('Otwarte zadania')),spacer,tag(entries.filter(x=>x.task&&!x.task.result).length)),
  row(icon('mail'),link(1,t('Do odpowiedzi')),spacer,tag(mailbox('Do odpowiedzi').length)),
  row(icon('date'),link(33,de?'Im Kalender':'W kalendarzu'),spacer,tag(agendaMeetings().length)),
  row(icon('archive'),link(29,t('Szanse aktywne')),spacer,tag(deals.length)),
  row(icon('wallet'),t('Wartość szans'),spacer,stack(...totals)),
  '<hr>',heading(t('Zespół')+' ('+team.length+')'),...team.map(name=>{
   const owned=entries.filter(x=>x.owner===name)
   return row(ava(name,name===ewa?'assigneeGreen':'assigneeSlate'),stack(btn('agendaPerson:'+team.indexOf(name),esc(name),'flat').replace('<button','<button aria-pressed="'+(s.dailyOwner===name)+'"'),'<small>'+t('Otwarte zadania')+' · '+owned.filter(x=>x.task&&!x.task.result).length+'</small>'),spacer,tag(owned.length))
  }),'<hr>',upcomingMeetings(),'<hr>',row(icon('user'),t('Sprawy'),spacer,tag(entries.length)),...health,menu)
 const nav=row(link(32,t('Zadania')+' ('+jobList().length+')'),link(33,t('Spotkania')+' ('+agendaMeetings().length+')'),link(1,t('Wiadomości')+' ('+mailbox('Do odpowiedzi').length+')'),link(29,t('Szanse')+' ('+deals.length+')'))
 let detail=t('Brak spraw w tym widoku')
 if(current){
  const {i,name,company,subject,when,owner,task}=current,c=conversation(i)
  const thread='<a href="'+mailURL(i)+'">'+t('Otwórz wątek')+' ↗</a>'
  const person=i?recordLink(2,i,name):link(2,esc(name))
  const companyLink=i?recordLink(7,i,company):currentEmployer()
  const phone=task?.number||(!i?s.phone:'')
  const proposed=!task&&current.call
  const status=t(task?.result?'Wykonane':task?'Do wykonania':proposed?'Propozycja':current.group)
  const facts=[['user','Kontakt',person],['building','Firma',companyLink],['mail','E-mail',contactMail(i)?'<a class="agendaAddress" href="'+mailURL(i)+'">'+esc(contactMail(i))+'</a>':'—'],['phone','Telefon',phone?btn('contactCall:'+i,esc(phone),'flat agendaNumber'):'—']]
  const opportunity=!i&&deals.find(r=>r.key==='primary')
  const former=s.affiliation&&s.affiliation!=='Port'
  const value=opportunity&&opportunity.value!=null?' · <span class="agendaValue">'+money(opportunity.value,opportunity.unit)+'</span>':''
  const offerLink=link(31,offer+(former?' · '+t('Port (poprzednia firma)'):'')+value)
  if(dark){
   facts.push(['user','Właściciel',esc(owner||t('Nieprzypisane'))])
   if(!i)facts.push(['archive','Powiązane',offerLink])
   facts.push(['archive','Kategoria',t(task||proposed?'Telefon':'Wiadomość')],['date','Status',status])
  }
  if(!dark&&!i){
   if(!former)facts.splice(3,0,['archive','Branża',t('Usługi portowe')])
   facts.push(['wallet','Szansa',offerLink])
  }
  const contact='<dl class="agendaContact">'+facts.map(([key,label,value])=>'<div><dt>'+icon(key)+t(label)+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'
  const rank=btn('rank:'+i,t('Priorytet')+' · '+t(current.priority),'rank rank'+levels.indexOf(current.priority))
  const finish=task&&!task.result&&task.owner===s.role&&!s.withdrawn?btn('finishCall:'+i,icon('check')+(de?' Als erledigt markieren':' Oznacz jako wykonane')):''
  const manage=!task&&!s.withdrawn?btn('manageCase:'+i,t('Obsłuż sprawę'),'small'):''
  const actionIcon=key=>dark?'':icon(key)
  const actions='<div class="agendaActions">'+row(!owner?btn('takeAgenda:'+i,t('Przejmij'),'primary'):'',phone?btn('agendaCall:'+i,actionIcon('phone')+t('Zadzwoń'),'primary'):'','<a href="'+mailURL(i)+'">'+actionIcon('mail')+t('Odpowiedz')+'</a>',i?'':link(34,actionIcon('date')+t('Zaplanuj spotkanie')),task?btn('agendaJob:'+i,t('Otwórz zadanie'),'primary'):dark&&!i?'':manage,dark?'':finish)+'</div>'
  const description=task?esc(task.note||''):i?esc(people[i][2]):quote
  const responses=c.messages||[c.sent].filter(Boolean)
  const related=row(person,companyLink,i?'':relatedOffer())
  const planBox=stack(list([t('Przypisane'),esc(owner||t('Nieprzypisane'))],[t('Termin'),esc(agendaTime(when))],[t('Stan'),status]),link(32,t('Zadania')),link(33,t('Kalendarz')))
  const incoming='<article class="agendaMessage">'+ava(name)+'<div>'+row('<strong>'+esc(name)+'</strong>',contactMail(i)?'<span>&lt;'+esc(contactMail(i))+'&gt;</span>':'',spacer,'<time>'+esc(people[i][3])+'</time>')+
   '<strong>'+esc(people[i][2])+'</strong>'+(i?'':'<p>'+quote+'</p>')+'</div></article>'
  const history=stack(incoming,threadHistory(c),thread)
  const noteList='<div class="agendaNotes">'+stack(
  (dark?between(heading(icon('file')+t('Notatki')+' ('+c.notes.length+')'),btn('focusDailyNote','＋','flat').replace('<button','<button aria-label="'+(de?'Neue Notiz zum Vorgang':'Nowa notatka w sprawie')+'" ')):heading(t('Notatki')+' ('+c.notes.length+')')),...c.notes.map((_,n)=>agendaNoteRow(c,n,t('Notatka wewnętrzna'),de)),
  row(input('agendaNote',t('Notatka wewnętrzna'),s.dailyDrafts?.[i]||''),btn('agendaNote:'+i,t('Dodaj notatkę'))))+'</div>'
  const sections=[['thread',t('Wątek')+' ('+(1+responses.length)+')',history],['plan',t('Plan działania'),planBox],['details',t('Szczegóły'),list([t('Rodzaj'),t(task||proposed?'Telefon':'Wiadomość')],[t('Priorytet'),t(current.priority)],[t('Grupa'),t(current.group)])],['links',t('Powiązania'),related],['notes',t('Notatki'),'']]
  const selectedPanel=s.agendaView?.person===i?s.agendaView.key:'thread'
  const buttons=sections.map(([key,label])=>btn('agendaPanel:'+key,label,key===selectedPanel?'current':'flat').replace('<button','<button aria-pressed="'+(key===selectedPanel)+'"'))
  const tabs='<div class="agendaPanels">'+row(...buttons)+sections.map(([key,,body])=>'<div data-agenda-panel="'+key+'" '+(key===selectedPanel?'':'hidden')+'>'+(key==='notes'&&selectedPanel==='notes'?noteList:body)+'</div>').join('')+'</div>'
  const context=dark&&proposed&&opportunity&&!former?'<span class="agendaOffer">'+esc(offer)+'</span>':''
  const subjectLine='<h2 class="agendaHeadline">'+icon(task||proposed?'phone':'mail')+'<span>'+esc(de&&(task||proposed)?callTitle(i,true):subject)+context+'</span></h2>' 
  const timeLine=row(tag(esc(agendaTime(when))),tag(status),rank)
  const ordered=order.flatMap(groupRows)
  const position=ordered.indexOf(current)
  const navigate=(step,label)=>'<button type="button" class="flat" data-action="agendaMove:'+step+'" aria-label="'+label+'" '+(ordered[position+step]?'':'disabled')+'>'+(step<0?'↑':'↓')+'</button>'
  const steps='<div class="agendaNavigation">'+row('<small class="agendaPosition" aria-live="polite">'+(position+1)+' / '+ordered.length+'</small>',navigate(-1,t('Poprzednia sprawa')),navigate(1,t('Następna sprawa')))+'</div>'
  const identity=row(ava(owner||name),stack('<strong>'+esc(owner||t('Nieprzypisane'))+'</strong>',owner?'<small>'+esc(owner===ewa?'ewa@zespol.example':owner===adam?'adam@zespol.example':'')+'</small>':''),spacer,link(33,icon('date')+' '+t('Kalendarz')),steps)
  const toolbar='<div class="agendaNavigation">'+row(finish||tag(status),!i?manage:'',spacer,steps)+'</div>'
  detail=stack(dark?toolbar+subjectLine:identity,dark?row(rank,link(33,icon('date')+' '+esc(agendaTime(when))).replace('<a ','<a aria-label="'+t('Kalendarz')+' · '+esc(agendaTime(when))+'" ')):subjectLine,...(dark?[]:[timeLine]),
  dark?contact:description,dark?'<div class="agendaDescription">'+heading(icon('file')+t('Opis'))+'<div>'+description+threadHistory(c)+'</div></div>':contact,
  dark?row(thread,link(32,t('Plan działania'))):tabs,
  actions,c.closedReason&&c.folder==='Archiwum'?mint((de?'Geschlossen · ':'Zamknięto · ')+esc(c.closedReason)):'',
  dark||selectedPanel!=='notes'?noteList:'',task?.result?mint(esc(task.result)):'')
 }
 return head+(dark?'<div class="grid nightDesk"><section>'+summary+'</section><section>'+nav+left+'</section><aside>'+detail+'</aside></div>':grid(left,detail,'agenda todayDesk'))
}
function stageHistory(key){
 const changes=s.stageChanges?.[key]||[]
 return changes.length?stack(heading('Historia etapów'),...changes.map(change=>event(esc(change.from)+' → '+esc(change.to),esc(change.reason||change.actor),esc(change.time)))):''
}
function changeStage(key,next,reason='',win=null){
 const deal=pipelineData().find(d=>d.key===key)
 if(!deal||key==='second'||!salesStages.includes(next)||next===deal.stage)return false
 if(next==='Wygrane'&&!win){
  show(stack(heading('Potwierdź wygraną'),esc(deal.name),input('wonDate','Data wygranej',localClock(Date.now(),'Europe/Warsaw').slice(0,10),'date'),
   input('wonValue','Końcowa wartość · '+deal.unit,deal.value??'','number','min="0" max="999999999" step="0.01"'),
   check('wonUnknown','Końcowa wartość nieznana'),'<p role="alert"></p>',btn('confirmWin:'+key,'Zatwierdź wygraną','primary')))
  field('wonDate').focus()
  return false
 }
 if(win){
  s.wins??={}
  s.wins[key]=win
  reason=shortDate(win.date)+' · '+money(win.value,deal.unit)+' · '+s.role
 }
 if(next==='Przegrane'&&!reason){
  show(stack(heading('Zamknij jako przegraną'),esc(deal.name),money(deal.value,deal.unit),
   input('lostReason','Powód utraty','','text','maxlength="200" required'),'<p role="alert"></p>',btn('confirmLoss:'+key,'Zatwierdź utratę','primary')))
  field('lostReason').focus()
  return false
 }
 if(s.forecastDrafts&&salesStages.slice(4).includes(next))delete s.forecastDrafts[key]
 if(!win&&s.wins)delete s.wins[key]
 s.stageChanges??={}
 s.stageChanges[key]??=[]
 s.stageChanges[key].unshift({from:deal.stage,to:next,reason,actor:s.role,time:new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})})
 if(key==='primary')s.stage=next
 else {s.dealSteps??={};s.dealSteps[key]=next}
 s.dealKey=key
 recordChange('Etap szansy',deal.name,deal.stage,next)
 return true
}
function resendBlock(){
 if(limited()||delegate||s.withdrawn)return 'Brak prawa do przekazania oferty.'
 if(s.archived||s.stop||s.unsub||s.rules?.all||s.blockedPeople?.includes(0))return 'Wysyłka zablokowana · sprawdź kartę kontaktu.'
 if(inactiveAccount(email))return 'Skrzynka jest nieaktywna.'
 if(s.employerChanged||!materialRecipientsAllowed(0,s.mail))return 'Oferta Portu wymaga potwierdzonego adresu tej firmy.'
 return ''
}
function opportunityMeetings(){
 // The meeting editor binds these records to the EUR offer. Team events live separately.
 return [...(s.meetings||[])].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
}
function upcomingOfferActivities(){
 const meeting=opportunityMeetings().find(m=>m.date>=agendaDate)
 const items=[]
 if(meeting)items.push({at:meeting.date+'T'+meeting.time,meeting})
 if(s.task&&!s.task.result&&!s.employerChanged){
  items.push({at:agendaTimeKey({task:s.task,when:s.task.when}),call:s.task})
 }
 return items.sort((a,b)=>a.at===b.at?0:a.at<b.at?-1:1)
}
function boardActivity({meeting,call}){
 const action=meeting?'meet:'+meeting.key:'openJob:0'
 const label=meeting?meeting.subject+' · '+shortDate(meeting.date)+' '+meeting.time:
  callTitle()+' · '+call.when+' · '+call.owner
 return btn(action,row(icon(meeting?'date':'phone'),'<span>'+esc(label)+'</span>'),'flat boardMeeting')
}
function meetingEntry(m){
 const status=m.invited?'Zaproszono · '+esc(m.answers?.[0]||'Brak odpowiedzi'):'Bez zaproszeń'
 return event('Spotkanie · '+esc(m.subject),
  stack(shortDate(m.date)+' · '+esc(m.time)+' · '+esc(m.len)+' min',status,btn('meet:'+m.key,'Otwórz termin','flat small')),
  'v'+m.revision,false,'date')
}
function dealActivity(){
 const filter=s.dealActivity||'Wszystkie'
 const filters=['Wszystkie','E-maile','Rozmowy','Notatki','Spotkania']
 const matches=kind=>filter==='Wszystkie'||filter===kind
 const events=[]
 if(matches('Notatki'))for(const note of s.dealNotes||[])events.push(event('Notatka · '+esc(note.author),esc(note.text),esc(note.time),false,'file'))
 if(matches('Spotkania')){
  events.push(...opportunityMeetings().map(meetingEntry))
  for(const item of s.cancelledMeetings||[])events.push(event('Odwołano · '+esc(item.subject),
   shortDate(item.date)+' · '+esc(item.time),'v'+item.revision,false,'excluded'))
 }
 if(matches('Rozmowy')&&s.task&&!s.employerChanged)events.push(event(esc(callTitle()),taskLine()+btn('openJob:0','Otwórz zadanie','flat'),'',false,'phone'))
 if(matches('E-maile')){
  events.push(event('Odpowiedź · Marta Nowak',quote,'10:38',false,'mail'),event('Przesłano ofertę',link(1,'Wątek Marty'),'10:15',false,'send'))
 }
 return '<div class="dealActivity">'+row(...[0,1,2,4,3].map(i=>btn('dealActivity:'+i,(i?icon(['','mail','phone','file','date'][i])+' ':'')+filters[i],filters[i]===filter?'current':'flat').replace('<button','<button aria-pressed="'+(filters[i]===filter)+'"')))+
  (events.join('')||'<p>Brak aktywności tego rodzaju.</p>')+
  (filter==='Notatki'?stack(area('opportunityNote','Notatka wewnętrzna',s.dealNoteDraft||''),btn('saveDealNote','Dodaj notatkę')):'')+'</div>'
}
function linkedDealPage(params){
 const ids=params.getAll('deal')
 const deal=ids.length===1&&!params.has('offer')&&pipelineData().find(r=>r.key===ids[0]&&/^(lead|mail)/.test(r.key))
 if(!deal||s.withdrawn)return box(heading('Szansa niedostępna'),link(29,'Lejek sprzedaży'))
 const {key,i,name,owner,unit,stage,value}=deal
 const forecast=forecastFor(deal)
 const edit=s.forecastDrafts?.[key]||forecast
 const person=dealContactName(deal)
 const former=!i&&s.employerChanged
 const steps=stageOrder()
 const current=steps.indexOf(stage)
 const phases=steps.slice(0,4).concat(forecast.closed?stage:'Zamknięcie')
 const progress='<div class="pipeline">'+phases.map((label,j)=>'<span class="'+(label===stage?'now':j<current?'past':'')+'">'+esc(label)+'</span>').join('')+'</div>'
 const details=stack(heading('Podstawowe informacje'),
  list(['Firma',i?recordLink(7,i,people[i][1]):link(7,'Port')],
   [former?'Dawny kontakt':'Kontakt',i?recordLink(2,i,person):link(2,esc(person))],
   ...(former?[]:[['E-mail',esc(contactMail(i))]]),['Opiekun',esc(owner)],['Etap',stage],['Wartość',money(value,unit)]),
  mailIds.includes(i)?'<a href="'+mailURL(i)+'">Wątek kontaktu</a>':'')
 const history=stack(heading('Przebieg szansy'),stageHistory(key)||'Nie zmieniano etapu tej szansy.',
  heading('Notatki wewnętrzne'),...(s.linkedDealNotes?.[key]||[]).map(note=>event(esc(note.author),esc(note.text),esc(note.time))),
  area('linkedDealNote','Nowa notatka',s.linkedDealDrafts?.[key]||''),btn('addLinkedNote:'+key,'Dodaj notatkę'))
 const plan=stack(heading('Etap szansy'),select('stage','Etap',steps,stage),btn('moveDeal:'+key,'Zapisz etap','primary'),
  heading(forecast.closed?'Wynik':'Prognoza'),
  forecast.closed?list(['Etap',stage],['Szansa',forecast.chance+'%'],['Wartość',money(value,unit)]):
   stack(input('chance','Szansa (%)',edit.chance,'number','min="0" max="100" step="1"'),input('close','Planowane zamknięcie',edit.close,'date'),row(btn('forecast:'+key,'Zapisz prognozę'),btn('resetForecast:'+key,'Anuluj zmiany'))),
  btn('editDeal:'+key,'Pokaż na liście'),link(29,'Lejek sprzedaży'))
 return title('Sprzedaż / '+esc(name),tag(money(value,unit)),spacer,tag('Symulacja'),btn('menu','Wszystkie widoki'))+progress+triple(details,history,plan)
}
function offerCallProposal(){
 if(s.employerChanged||s.task||s.withdrawn||limited()||delegate||salesStages.slice(4).includes(s.stage))return
 const entry=agendaEntries().find(item=>item.i===0)
 return entry?.call?entry:undefined
}
function offerParticipants(){
 const owner=s.assignedDeals?.primary||adam
 const member=name=>{
  const roles=[]
  if(name===owner)roles.push('Opiekun szansy')
  if(!s.employerChanged&&s.task?.owner===name&&!s.task.result)roles.push('Telefon')
  return '<li>'+ava(name,name===ewa?'offerMember':'offerLead')+
   '<div><b>'+esc(name)+'</b><small>'+esc(roles.join(' · ')||'Zespół')+'</small></div></li>'
 }
 const person=s.employerChanged?'':'<li>'+ava(directoryName())+
  '<div>'+link(2,esc(directoryName()))+'<small>Kontakt · Port</small></div></li>'
 return '<ul class="offerPeople">'+member(owner)+person+member(owner===adam?ewa:adam)+'</ul>'
}
function dealPage(){
 const params=new URLSearchParams(location.hash.split('?')[1])
 if(params.has('deal'))return linkedDealPage(params)
 const phases=[...stageOrder().slice(0,4),'Zamknięcie']
 if(location.hash.endsWith('?offer=pln'))return title('Sprzedaż / Druga oferta · Port',tag('8 000 PLN'),spacer,link(29,'Lejek sprzedaży'))+grid(stack(heading('Historia szansy'),...(s.dealHistory||[]).map(esc),link(31,offer)),stack(heading('Druga oferta · Port'),between('Opiekun',esc(s.assignedDeals?.second||ewa)),tag(s.otherLost?'Przegrane':'Oferta'),link(7,'Port'),input('loss','Powód utraty'),btn('otherDeal',s.otherLost?'Otwórz ponownie':'Zamknij jako przegraną')))
 const head=title('<small>Szansa sprzedaży</small>Sprzedaż / '+offer,'<div class="dealValue"><small>Wartość</small><b>'+primaryValue()+'</b></div>',spacer,salesStages.slice(4).includes(s.stage)?btn('reopenPrimary','Otwórz ponownie szansę w EUR'):btn('won','Oznacz jako wygraną')+btn('lost','Oznacz jako przegraną'),btn('menu','Wszystkie widoki'))
 const step=['Wygrane','Przegrane'].includes(s.stage)?4:phases.indexOf(s.stage)
 const progress='<div class="pipeline offerSteps"><b>Etap oferty</b>'+phases.map((x,i)=>'<span '+(i===step?'aria-current="step" ':'')+'class="'+(i===step?'now':i<step?'past':'')+'">'+(i<step?'✓ ':'')+(i===4&&step===4?s.stage:x)+'</span>').join('')+'</div>'
 const left=stack(heading('Podstawowe informacje'),
  list([icon('building')+' Firma',link(7,'Port')],
   [icon('user')+(s.employerChanged?' Dawny kontakt':' Kontakt główny'),link(2,esc(directoryName()))],
   ...(s.employerChanged?[]:[[icon('mail')+' E-mail',esc(s.mail)],[icon('phone')+' Telefon',esc(s.phone)]]),
   [icon('archive')+' Produkt',offer],[icon('wallet')+' Wartość',primaryValue()],
   [icon('user')+' Opiekun',btn('assignPrimary',esc(s.assignedDeals?.primary||adam)+' ▾','full')],
   [icon('info')+' Źródło',s.mainSource==='Mariny DE'?'Mariny DE':link(20,'Porty')]),
  heading(icon('contacts')+' Uczestnicy ('+(s.employerChanged?2:3)+')'),offerParticipants())
 const middle=stack(heading('Aktywności sprzedażowe'),dealActivity(),stageHistory('primary'),heading('Materiały'),btn('openMaterial:0','Oferta_Port_v2.pdf','flat'),resendBlock()?'<div class="warning">'+resendBlock()+'</div>':btn('resendOffer','Prześlij ponownie tę ofertę'),tag('Wersja 2 · kopie: '+(s.copies||1)),check('supported','Powiąż również Mariny DE',s.supported),select('mainSource','Źródło główne',['Porty','Mariny DE'],s.mainSource),btn('support','Zapisz źródła'))
 const upcoming=upcomingOfferActivities().map(({meeting})=>meeting?
  box(between(icon('date')+' '+esc(meeting.subject),btn('meet:'+meeting.key,'Edytuj','small')),shortDate(meeting.date)+' · '+esc(meeting.time),meeting.invited?'Zaproszono':'Bez zaproszeń'):
  box(taskLine(),btn('openJob:0','Otwórz zadanie telefonu','flat')))
 const proposed=offerCallProposal()
 const right=stack(heading('Najbliższa aktywność'),...upcoming,
  proposed?'<div class="offerProposal">'+stack(row(icon('phone'),'<b>'+esc(proposed.subject)+'</b>',tag('Propozycja')),
   row(icon('date'),esc(proposed.when)),row(icon('user'),esc(proposed.owner)),btn('suggestedCall','Zaplanuj telefon','small'))+'</div>':
  s.employerChanged?'Kontakt zmienił firmę. Sprawdź dane Portu.':!s.task||s.task.result?taskLine():'',
  row(link(32,'Zadania'),link(34,'Zaplanuj spotkanie','newOfferMeeting')),row(link(1,'E-mail'),link(33,'Spotkania')),s.log[31]?mint(esc(s.log[31])):'',heading('Druga oferta · Port'),tag('8 000 PLN'),s.otherLost?esc(s.otherLost):'Otwarta',input('loss','Powód utraty'),btn('otherDeal',s.otherLost?'Otwórz ponownie':'Zamknij jako przegraną'),...(s.dealHistory||[]).map(esc))
 return head+progress+triple(left,middle,right)
}
function triple(a,b,c){return '<div class="triple module">'+[a,b,c].map(x=>'<section class="stack">'+x+'</section>').join('')+'</div>'}
function logRule(kind,result){
 s.ruleEvents??=[]
 const at=Date.now()
 s.ruleEvents.unshift({kind,result,at,operator:s.role,assigned:s.task?.owner,deadline:s.task?.when,person:directoryName(),employer:s.affiliation||'Port',when:new Date(at).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})})
 s.ruleEvents.length=Math.min(100,s.ruleEvents.length)
 persist()
}
function ruleBlock(){
 if(s.rulePaused)return 'Reguła wstrzymana'
 if(s.archived)return 'Kontakt w archiwum'
 if(!s.task&&!s.phone.trim())return 'Brak numeru telefonu'
 if(s.task?.result)return 'Poprzednie zadanie jest zakończone'
 return ''
}
function ruleSummary(){
 const blocked=ruleBlock()
 if(s.rejected)return 'Odrzucono propozycję'
 if(s.ruleApplied)return s.task?.key===s.ruleTaskKey?'Odpowiedź już przetworzona':'Zadanie nie jest już powiązane'
 if(blocked)return blocked
 return s.task?'Istniejące zadanie · pominięto':'Propozycja telefonu dla Ewy'
}
function ruleCount(){
 if(!s.ruleApplied)return 'Jeszcze nie wykonano'
 if(!s.task||s.ruleTaskKey&&s.ruleTaskKey!==s.task.key)return 'Powiązane zadania: 0'
 return s.task.rule==='pending'?'Propozycja powiązania dla Ewy':'Powiązane zadania: 1'
}
function decisionDesk(intro){
 const periods=['Cała historia','24 godziny','7 dni','30 dni']
 const period=periods.includes(s.rulePeriod)?s.rulePeriod:periods[0]
 const days=[0,1,7,30][periods.indexOf(period)]
 const now=Date.now()
 const events=(s.ruleEvents||[]).filter(e=>!days||Number.isFinite(e.at)&&e.at>=now-days*86400000&&e.at<=now)
 const mode=s.ruleHistory||'all'
 const history=kind=>{
  const rows=events.filter(e=>e.kind===kind)
  if(mode!=='all'&&mode!==kind)return ''
  return stack(heading((kind==='error'?'Ostatnie błędy wykonania':'Ostatnie wykonania')+' ('+rows.length+')'),
   rows.length?table('Czas|Reguła|Kontakt / firma|Wynik',rows.map(e=>[esc(e.when),'Zleć telefon',esc(e.person||marta)+' · '+esc(e.employer||'Port'),'<details class="ruleSnapshot"><summary>'+esc(e.result)+'</summary>'+list(['Decyzja',esc(e.operator||'—')],['Wykonawca zadania',esc(e.assigned||'—')],['Termin',esc(e.deadline||'—')])+'</details>'])):'Brak wpisów')
 }
 const pending=!s.ruleApplied&&!s.rejected
 const name=directoryName(),company=s.affiliation||'Port'
 const queue=stack(heading('Kolejka do zatwierdzenia'),
  pending?table('Propozycja|Kontakt / firma|Reguła|Stan',[[row(icon('phone'),'Zleć telefon'),link(2,esc(name)+' · '+esc(company)),'Zainteresowanie',tag(ruleBlock()?'Wstrzymano':'Oczekuje')]]):'Brak oczekujących propozycji',
  extraPanel(36),row(btn('simulate','Symuluj regułę'),link(35,'Reguły automatyzacji')),s.log[36]?mint(esc(s.log[36])):'')
 const proposal=stack(heading(icon('phone')+' Propozycja dla Ewy'),row(ava(name),link(2,esc(name)),currentEmployer(),tag('Porty')),
  table('Pole|Wartość obecna|Wartość proponowana',[
   ['Telefon',esc(s.phone),'Bez zmian'],['Zadanie',s.task?esc(callTitle()):'Brak',s.task?'Powiąż istniejące':'Zleć telefon'],
   ['Opiekun zadania',esc(s.task?.owner||'—'),esc(s.task?.owner||ewa)]]),
  pending&&ruleBlock()?'<div class="warning">'+esc(ruleBlock())+'</div>':pending?'<div class="ruleEffect">'+icon('shield')+(s.task?' Istniejące zadanie zachowa termin i opiekuna. Nie powstanie drugi telefon.':' Zatwierdzenie doda zadanie w planie Ewy. Numer telefonu pozostanie bez zmian.')+'</div>':'',taskLine(),s.rejected?'Odrzucono propozycję':s.ruleApplied?link(32,'Przejdź do zadań'):
   row(btn('reject','Odrzuć propozycję'),s.task?link(32,'Powiąż istniejące zadanie'):btn('task','Przygotuj zadanie'),s.rulePaused?'<button disabled>Zatwierdź i wykonaj</button>':btn('approveRule','Zatwierdź i wykonaj','primary')))
 const tabs=[['all','Wszystkie'],['pending','Do zatwierdzenia ('+Number(pending)+')'],['ok','Wykonania ('+events.filter(e=>e.kind==='ok').length+')'],['error','Błędy ('+events.filter(e=>e.kind==='error').length+')']]
 const controls=tabs.map(([key,label])=>btn('ruleHistory:'+key,label,mode===key?'current':'flat').replace('<button','<button aria-pressed="'+(mode===key)+'"'))
 const work=mode==='all'||mode==='pending'
 return intro+'<nav class="ruleViews">'+row(...controls,link(35,'Reguły automatyzacji'),select('rulePeriod','Historia wykonań',periods,period))+'</nav>'+
  '<div class="decisionDesk'+(work?'':' journalOnly')+'">'+(work?queue+proposal:'')+history('ok')+history('error')+'</div>'
}
const ruleTriggers=['Potwierdzono zainteresowanie','Zapis na listę','Brak odpowiedzi','Zmiana etapu']
const draftActions=['Zleć telefon','Zaproponuj przypomnienie','Powiadom opiekuna']
function ruleDrafts(){
 return s.ruleDrafts??[
  {name:'Seria powitalna Marina Keeper',trigger:ruleTriggers[1],action:draftActions[2]},
  {name:'Reaktywacja nieaktywnych kontaktów',trigger:ruleTriggers[2],action:draftActions[1]}]
}
function editAutomation(index){
 const draft=s.ruleEdits?.[index]??(index==='new'?{}:ruleDrafts()[index])
 if(!draft)return
 show(stack(heading(index==='new'?'Nowa automatyzacja':'Edytuj wersję roboczą'),
  input('automationName','Nazwa automatyzacji',draft.name,'text','maxlength="80"'),
  select('automationTrigger','Wyzwalacz',ruleTriggers,draft.trigger),
  select('automationAction','Akcja',draftActions,draft.action),
  'Wersja robocza nie wykonuje akcji.','<div class="ruleError" role="alert"></div>',row(btn('saveAutomation:'+index,'Zapisz wersję roboczą','primary'),btn('discardAutomation:'+index,'Porzuć zmiany'))))
}
function automation(){
 const head=title('<small>Narzędzia / Automatyzacje</small>Automatyzacje',spacer,btn('newAutomation:new','+ Nowa automatyzacja','primary'),btn('menu','Wszystkie widoki'))
 const events=s.ruleEvents||[],drafts=ruleDrafts()
 const left=stack(row(btn('ruleTab:live',(s.rulePaused?'Wstrzymane':'Aktywne')+' (1)',s.showRuleDrafts?'flat':'current'),btn('ruleTab:drafts','Wersje robocze ('+drafts.length+')',s.showRuleDrafts?'current':'flat')),
  '<div class="ruleSearch"><input type="search" aria-label="Szukaj automatyzacji" placeholder="Szukaj automatyzacji…">'+select('triggerFilter','',['Wszystkie wyzwalacze',...ruleTriggers],null,'Filtr wyzwalaczy')+'</div>',
  '<div class="ruleList">'+table('Automatyzacja|Wyzwalacz|Uruchomienia',s.showRuleDrafts?drafts.map((d,i)=>[btn('newAutomation:'+i,esc(d.name),'flat')+'<small>'+esc(d.action)+'</small>',esc(d.trigger),'–']):[[stack('<b>Telefon po odpowiedzi</b>',tag(s.rulePaused?'Wstrzymana':'Dostępna')),icon('mail')+' Potwierdzono zainteresowanie',events.filter(e=>e.kind==='ok').length]])+'<p aria-live="polite" hidden>Brak pasujących automatyzacji</p></div>',
  panels(35).main,heading('Ostatnia decyzja'),events.length?event(esc(events[0].result),esc(events[0].person)+' · '+esc(events[0].employer),esc(events[0].when)):'Brak decyzji')
 const middle=stack(heading('Kiedy potwierdzono zainteresowanie'),row(tag(s.rulePaused?'Wstrzymana':'Aktywna'),link(36,'Decyzje i wykonania')),
  ...[['send','Kiedy','Potwierdzono zainteresowanie'],['label','Jeśli','Kampania Porty'],['date','Utwórz zadanie','Zleć telefon · '+ewa],['check','Sprawdź istniejące','Sprawdź istniejące zadanie']].map(([key,k,v])=>box(icon(key),heading(k),v)),
  heading('Przykładowy wynik'),row(icon('user'),esc(directoryName()),currentEmployer()))
 const right=stack(heading('Ustawienia'),extraPanel(35),heading('Kontrola przed wykonaniem'),list(['Kontakt',esc(directoryName())],['Firma',currentEmployer()],['Wynik',esc(ruleSummary())]),btn('simulate','Symuluj regułę','primary'),s.log[35]?mint(esc(s.log[35])):'',heading('Propozycja dla Ewy'),taskLine(),s.rejected?'Odrzucono propozycję':s.ruleApplied?link(32,'Przejdź do zadań'):row(s.task?link(32,'Powiąż istniejące zadanie'):btn('task','Przygotuj zadanie'),btn('reject','Odrzuć propozycję')))
 return head+triple(left,middle,right)
}
document.addEventListener('input',e=>{
 if(id===35&&dialog.open&&['automationName','automationTrigger','automationAction'].includes(e.target.name)){
  const save=dialog.querySelector('[data-action^="saveAutomation:"]')
  if(!save)return
  const index=save.dataset.action.split(':')[1]
  s.ruleEdits??={}
  s.ruleEdits[index]={name:field('automationName').value,trigger:val('automationTrigger'),action:val('automationAction')}
  dialog.querySelector('.ruleError').textContent=''
  persist()
  return
 }
 if(!e.target.closest('.ruleSearch'))return
 const q=root.querySelector('.ruleSearch input').value.trim().toLocaleLowerCase('pl')
 const filter=root.querySelector('.ruleSearch select')
 const list=root.querySelector('.ruleList')
 for(const tr of list.querySelectorAll('tbody tr')){
  tr.hidden=!tr.cells[0].textContent.toLocaleLowerCase('pl').includes(q)||(filter.selectedIndex>0&&tr.cells[1].textContent.trim()!==filter.value)
 }
 list.querySelector('[aria-live]').hidden=!!list.querySelector('tbody tr:not([hidden])')
})
const historicalPair=key=>['20261227','20261226','20261225'].includes(key)
function transferredPair(key){
 return historicalPair(key)||!!s.pairSent?.[key]
}
function pairChecks(key){
 const trial=s.pairChecks?.[key]
 if(!trial||!transferredPair(key))return null
 const decisions=reconcileDecisions(key)
 const removed=trial.expected.filter(x=>!trial.removed.includes(x))
 const unknown=trial.attempts.filter(x=>x.state==='unknown')
 return {removed,unknown,ok:!!decisions?.equal&&!removed.length&&!unknown.length}
}
function releaseBlock(key){
 if(s.badRelease)return 'Niezgodne wersje usług.'
 if(historicalPair(key))return 'Para archiwalna. Przygotuj bieżącą kopię obu usług przed aktualizacją.'
 if(!pairChecks(key)?.ok)return 'Wymagana pełna próba odtworzenia przesłanej pary.'
 if(s.spaceCheck?.key!==key)return 'Brak potwierdzenia wolnego miejsca.'
 if(s.spaceCheck.free<s.spaceCheck.required)return 'Brakuje '+(s.spaceCheck.required-s.spaceCheck.free)+' GB na aktualizację.'
 if(s.releaseFault)return 'Wstrzymano · '+s.releaseFault
 if(s.unknown||s.edgeOff||pendingDecisions()||s.withdrawn)return 'Sprawdź połączenie, uprawnienia i nierozliczone operacje.'
 return ''
}
function serviceTitle(label){
 return title(icon('settings')+link(54,'Ustawienia')+' / '+label,spacer,tag('Symulacja'),btn('menu','Wszystkie widoki'))
}
function releaseTime(date,time){
 if(!date||!time)return {error:'Wybierz datę i godzinę.'}
 const instants=clockInstants(date+'T'+time,'Europe/Warsaw')
 if(!instants.length)return {error:'Ta godzina nie istnieje po zmianie czasu. Wybierz inną.'}
 if(instants.length>1)return {error:'Ta godzina występuje dwa razy. Wybierz jednoznaczną godzinę.'}
 return instants[0]<=Date.now()?{error:'Wybierz przyszły termin.'}:{ms:instants[0]}
}
const maintenanceLocked=()=>s.maintenance&&!['checked','restored'].includes(s.maintenance.state)
function maintenanceLog(key){
 const run=s.maintenance
 if(!run)return ''
 const same=run.key===key
 const active=maintenanceLocked()
 const next=run.state==='paused'?row(btn('stageRelease','Sprawdź po zmianie bazy'),btn('failRelease','Symuluj awarię po zmianie bazy')):
  run.state==='failed'?btn('undoRelease','Wycofaj obie usługi w symulacji'):
  run.state==='reverted'?btn('verifyRollback','Sprawdź decyzje i stare linki'):''
 return box(heading('Próba lokalna · '+esc(run.key)),
  ...run.log.map((line,i)=>row(tag(i+1),esc(line))),
  !active?link(26,'Przejdź do kolejki'):!same?'Wybierz pierwotną parę kopii.':next,
  active?'Kolejka zablokowana do zakończenia kontroli.':'Wznowienie wymaga osobnej decyzji w kolejce.')
}
function releaseDesk(){
 const key=s.backupKey||'20261228'
 const item=(symbol,label,...body)=>box(row(icon(symbol),heading(label)),...body)
 const blocked=releaseBlock(key)||(maintenanceLocked()?'Trwa próba lokalna.':'')
 const plan=s.updatePlan
 const capacity=s.spaceCheck?.key===key?s.spaceCheck:null
 const versions=[['1.0','Pierwsze stabilne wydanie','2025-01-15'],['0.9','Ulepszenia działania i poprawki','2024-12-10'],['0.8','Nowe opcje w kampaniach','2024-11-05']]
 const source=stack(item('archive','GitHub Releases','Przykładowe wydania obu usług. Przed aktualizacją sprawdź ich zgodność.',
  s.badRelease?btn('retryRelease','Sprawdź zgodną parę'):btn('badRelease','Sprawdź niezgodne wydanie')),
  box(icon('database'),table('Usługa|Wersja|Dostępna',[['Prywatny CRM','1.0','1.1'],['Usługa rezygnacji','1.0',s.badRelease?'0.9':'1.1']])),
  item('clock','Historia aktualizacji',...versions.map(([v,label,date])=>row(tag(v),stack(label,'<small>'+date+'</small>')))))
 const marker=(ok,label)=>'<div class="releaseCheck" data-ready="'+ok+'"><span aria-hidden="true">'+(ok?icon('check'):'')+'</span><b>'+label+'</b></div>'
 const compatible=!s.badRelease
 const checks=stack(item('chat','Zmiany w wydaniu 1.1',
   mint(row(icon('check'),stack('<b>Lepsza synchronizacja</b>','Szybsze uzgadnianie danych między usługami.'))+
   row(icon('check'),stack('<b>Większa kontrola rezygnacji</b>','Dokładniejsze rozliczanie decyzji odbiorców.')))),
  item('file','Lista kontrolna przed aktualizacją',marker(!s.releaseFault,'Integralność pakietu'),
   s.releaseFault?'<p class="restoreWarning">'+esc(s.releaseFault)+'</p>':'',
   '<details><summary>Pochodzenie i zgodność linków</summary>'+stack(
    'Próbka wydania GitHub · bez pobierania plików. CRM 1.1 → usługa rezygnacji 1.1 → kontrola starych linków.',
    btn('releaseFault:source','Symuluj nieznane źródło'),btn('releaseFault:link','Symuluj niedziałający stary link'),
    btn('releaseFault:clear','Przywróć zgodną próbkę'))+'</details>',
   marker(compatible,'Zgodność wersji'),
   s.badRelease?'<p role="alert">Wersje niezgodne · aktualizacja wstrzymana. Wybierz usługę rezygnacji 1.1 dla CRM 1.1.</p>':'Obie usługi w wersji 1.1',
   marker(!!pairChecks(key)?.ok,'Kopie obu usług · '+esc(key)),trialResult(key),link(56,'Sprawdź kopie'),
   marker(!!capacity&&capacity.free>=capacity.required,'Wolne miejsce'),link(54,'Sprawdź stan systemu'),
   capacity?'Próba · wolne '+capacity.free+' GB · wymagane '+capacity.required+' GB':'',
   row(btn('checkSpace','Sprawdź miejsce w symulacji'),btn('largeRelease','Symuluj większy pakiet','flat'))))
 const window=plan||s.releaseWindow||{date:shiftDate(localClock(Date.now(),'Europe/Warsaw').slice(0,10),1),time:'02:00'}
 const queueState=!s.campaign?'wstrzymana':s.broken||s.replyDown||s.edgeOff||s.unknown||pendingDecisions()||s.withdrawn?'zablokowana':'aktywna'
 const pauseText=maintenanceLocked()?'Pauza trwa do zakończenia kontroli.':plan?
  (blocked||plan.key!==key?'Plan wstrzymany · bez zmiany kolejki.':plan.ms<=Date.now()?'Termin minął bez zmiany kolejki.':'Zaplanowano pauzę. Kolejka bez zmian do rozpoczęcia próby.'):
  'Wybór terminu nie zmienia stanu kolejki.'
 const locked=plan?'disabled':''
 const invalid=releaseTime(window.date,window.time).error
 const service=stack(item('date','Okno serwisowe',plan?'Aby zmienić termin, usuń plan próbny. Strefa Europe/Warsaw.':'Wybierz termin aktualizacji obu usług w strefie Europe/Warsaw.',
  row(input('date','Data',window.date,'date',locked),input('time','Godzina',window.time,'time',locked)),
  '<p id="releaseTimeError" aria-live="polite" class="restoreWarning">'+esc(plan?'':invalid||'')+'</p>'),
  item('clock','Kolejka wysyłek',mint(row(icon('clock'),'<span data-release-queue>Bieżący stan · '+queueState+'</span>')+pauseText)),
  item('shield','Plan wycofania','Powrót obu usług do 1.0 z wcześniej przygotowanej pary kopii. Przed wznowieniem uzgodnij usunięcia, rezygnacje i nierozliczone wysyłki.'),
  '<button class="primary full" data-action="scheduleDemo" '+(blocked||plan||invalid?'disabled':'')+' aria-describedby="releaseGate">'+icon('date')+' Zaplanuj aktualizację</button>',
  '<p id="releaseGate">'+(blocked||'Symulacja · bez instalacji lub zatrzymania usług.')+'</p>',
  plan?box(heading('Plan próbny · '+esc(plan.key)),esc(plan.date+' · '+plan.time+' · Europe/Warsaw'),
   blocked||plan.key!==key?'Plan wstrzymany · ponownie sprawdź parę.':plan.ms<=Date.now()?'Termin minął · bez wykonania':
   stack('Bez wykonania · kolejka bez zmian',btn('beginRelease','Przećwicz aktualizację teraz')),
   btn('cancelDemo','Usuń plan próbny')):'',maintenanceLog(key))
 return '<div class="releaseDesk">'+source+checks+service+'</div>'
}
function decisionTrial(key,loss){
 // Local fixture: replace the newest event with an older one without changing the count.
 const expected=['E-101','E-102','E-103']
 const recovered=loss?['E-100','E-101','E-102']:[...expected]
 return {key,expected,recovered}
}
function reconcileDecisions(key){
 const trial=s.restoreTrials?.[key]
 if(!trial||trial.key!==key)return null
 const {expected,recovered}=trial
 const missing=expected.filter(x=>!recovered.includes(x))
 const extra=recovered.filter(x=>!expected.includes(x))
 const equal=!missing.length&&!extra.length&&new Set(recovered).size===recovered.length
 return {expected,recovered,missing,extra,equal}
}
function trialResult(key){
 if(key==='20261228')return '<span class="restoreWarning">36 brakujących usunięć</span><small class="trialTime" title="Godzina kontroli">09:21</small>'
 const result=reconcileDecisions(key)
 if(!result)return 'Nie sprawdzono'
 const check=pairChecks(key)
 const stamp=Number.isFinite(s.pairChecks?.[key]?.checkedAt)?'<small class="trialTime">'+savedDate(s.pairChecks[key].checkedAt)+' · '+localClock(s.pairChecks[key].checkedAt,'Europe/Warsaw').slice(-5)+'</small>':''
 if(check?.ok)return tag('Próba zgodna · izolacja')+stamp
 if(check)return '<span class="restoreWarning">Rozbieżności · usunięcia: '+check.removed.length+' · próby: '+check.unknown.length+'</span>'+stamp
 return result.equal?tag('Decyzje zgodne · pauza'):'<span class="restoreWarning">Brak decyzji · pauza</span>'
}
function trialDetails(key){
 const result=reconcileDecisions(key)
 const controls=row(btn('trialDecision:loss','Symuluj utratę nowszej decyzji'),btn('trialDecision:full','Sprawdź pełny dziennik','primary'))
 if(!result)return box(heading('Brak wyniku próby dla tej pary'),'Nie można wznowić wysyłki bez uzgodnienia dzienników.',controls,link(55,'Wybierz inną parę'))
 const {expected,recovered,missing,extra,equal}=result
 const checked=pairChecks(key)
 const checks=equal&&(historicalPair(key)||key.startsWith('DEMO-'))?box(heading('Kontrola pary · izolacja'),
  !transferredPair(key)?'Najpierw prześlij obie kopie.':stack(
   row(btn('pairCheck:loss','Symuluj rozbieżności'),btn('pairCheck:clean','Porównaj zgodne kopie')),
   checked?stack('Brakujące usunięcia: '+checked.removed.length,'Nierozliczone próby: '+checked.unknown.length,
    checked.ok?tag('Próba zgodna · izolacja'):stack('Porównaj wpisy z dziennikiem źródłowym. Nie ponawiaj wysyłek.',
    'Uzupełnij usunięcia: '+esc(checked.removed.join(', '))+'. Sprawdź u dostawcy próby: '+esc(checked.unknown.map(item=>item.id).join(', '))+'. Powtórz kontrolę w izolacji.'),
    historicalPair(key)?'Archiwum · do aktualizacji potrzebna jest bieżąca para.':'',link(57,'Sprawdź wydania')):'')):''
 const rows=[...new Set([...expected,...recovered])].map(code=>[esc(code),expected.includes(code)?'Tak':'Nie',recovered.includes(code)?'Tak':'Nie',missing.includes(code)?'Brak':extra.includes(code)?'Poza zakresem':'Zgodna'])
 return stack(heading('Porównanie decyzji w izolacji · '+esc(key)),
  'Oczekiwano: '+expected.length+' · odczytano: '+recovered.length,
  table('ID zdarzenia|Dziennik źródłowy|Odtworzono|Wynik',rows),
  checked?.ok?mint('Identyfikatory decyzji zgodne. Usunięcia i próby wysyłki zgodne.'):equal?mint('Identyfikatory decyzji zgodne. Nadal sprawdź usunięcia i nierozliczone wysyłki.'):
   '<p class="warning">Brak decyzji: '+esc(missing.join(', '))+'. Sprawdź nowszy dziennik i uzgodnij identyfikatory przed wznowieniem.</p>',
  controls,checks,'Porównanie decyzji obejmuje tylko rezygnacje. Wysyłka pozostaje wyłączona.',link(55,'Wróć do pary kopii'))
}
let editingBackup=false
const scheduleFields=['frequency','backupDay','time','retention','storage','backupPath']
function backupWeekday(){
 const day=field('backupDay')
 if(!day)return
 day.disabled=field('frequency').value!=='Co tydzień'
 day.closest('label').hidden=day.disabled
}
const remoteCopies={
 S3:['s3.example','Kontrola certyfikatu TLS','Certyfikat niezgodny z nazwą hosta'],
 'S3 zgodny':['obiekty.example','Kontrola certyfikatu TLS','Certyfikat niezgodny z nazwą hosta'],
 SFTP:['archiwum.example','Porównanie odcisku klucza hosta','Niezgodny odcisk klucza hosta'],
 FTPS:['pliki.example','Kontrola certyfikatu FTPS','Nieprawidłowy certyfikat FTPS']
}
function verifiedRemote(storage,path){
 const probe=s.backupProbe
 return !remoteCopies[storage]||!!(probe?.ok&&probe.storage===storage&&probe.path===path)
}
function backupFolders(storage){
 const saved=s.fields[55]
 const previous=(s.createdPairs||[]).map(key=>s.pairFolders?.[key]).filter(item=>item?.storage===storage)
 return [...new Set([saved?.storage===storage?saved.backupPath:null,...previous.map(item=>item.path),'/backup/maillido'].filter(Boolean))]
}
function backupProbeStatus(){
 const target=$('#backupProbe')
 if(!target)return
 const remote=remoteCopies[val('storage')]
 const description=$('#backupEndpoint')
 description.hidden=!remote
 description.textContent=remote?remote[0]+' · '+remote[1]+' · symulacja':''
 const result=s.backupProbe
 const match=result&&result.storage===val('storage')&&result.path===val('backupPath')
 target.textContent=!match?'Cel niesprawdzony':result.error|| (result.ok?'Symulacja · zapis, odczyt i usunięcie próbki poprawne':'Symulacja · zapis i odczyt poprawne. Nie usunięto próbki.')
 target.className=match&&result.ok?'mint':match?'warning':''
}
function pairTransfer(key,core){
 const demo=key.startsWith('DEMO-')
 const stamp=demo?s.pairDates?.[key]||'Próba lokalna':key.slice(6)+'.'+key.slice(4,6)+'.'+key.slice(0,4)
 const created=demo?stamp:stamp+' 02:00'
 const sent=demo?(core?s.crmSent?.[key]:null)||s.pairSent?.[key]||(s.crmSent?.[key]?'Błąd transferu':'Oczekuje'):stamp+(core?' 02:06':' 02:04')
 const received=!demo||!!s.pairSent?.[key]||(core&&!!s.crmSent?.[key])
 const verification=received?tag('✓ Poprawna'):'<span class="localOnly">Tylko lokalnie</span>'
 return {created,sent,verification}
}
const backupPairIds=()=>[...(s.createdPairs||[]),'20261228','20261227','20261226','20261225']
function backupDraftActions(){
 return (editingBackup?'Niezapisane ustawienia':btn('restoreSchedule','Przywróć szkic'))+
  btn('discardSchedule',editingBackup?'Cofnij zmiany':'Usuń szkic','flat')
}
function backupDesk(){
 const pairs=backupPairIds()
 const key=s.backupKey||pairs[0]
 if(s.oldestPairFirst)pairs.reverse()
 const tableTime=value=>esc(value).replace(/^(\d{2}\.\d{2}\.\d{4}) (\d{2}:\d{2})$/,'$1, $2')
 const archive=(prefix,description,size)=>{
  const core=prefix==='CRM'
  const note=core?'Poczta, konta, kontakty, firmy i kampanie.':'Tylko losowe identyfikatory i zdarzenia. Bez danych CRM.<br>Oddzielna usługa rezygnacji. Bazy nie wymieniają danych kontaktowych.'
  return '<section class="pairArchive" aria-label="'+description+'">'+heading(icon(core?'database':'shield')+description)+'<small>'+note+'</small>'+
   table(btn('sortPairs:'+prefix,'Utworzono '+(s.oldestPairFirst?'↑':'↓'),'flat')+'|Rozmiar|Przesłano|Weryfikacja|Próba odtworzenia|',pairs.map(k=>{
    const {created,sent,verification}=pairTransfer(k,core)
    const details='<button class="flat pairInfo" data-action="pairInfo:'+prefix+'-'+k+'" aria-label="Szczegóły '+prefix+'-'+k+'">⋮</button>'
    const caption='<b>'+tableTime(created)+'</b>'+(k.startsWith('DEMO-')?'<small class="pairNumber">'+esc(k)+'</small>':'')
    const label=esc(created+' · '+prefix+'-'+k)
    return [btn('pickPair:'+k,caption,k===key?'current':'flat').replace('<button','<button aria-label="'+label+'" aria-pressed="'+(k===key)+'"'),size,tableTime(sent),verification,trialResult(k),details]
   })).replace('<th>','<th aria-sort="'+(s.oldestPairFirst?'ascending':'descending')+'">')+'</section>'
 }
 const verified=Object.keys(s.pairSent||{}).at(-1)||'20261228'
 const transfer=verified.startsWith('DEMO-')?s.pairSent[verified]:'28.12.2026 02:06'
 const summary=(prefix,label,size)=>{
  const {created,sent,verification}=pairTransfer(key,prefix==='CRM')
  return stack(heading(label),'<small>'+prefix+'-'+key+'</small>',between('Utworzono',esc(created)),between('Rozmiar',size),between('Przesłano',esc(sent)),between('Weryfikacja',verification))
 }
 const pending='<div id="pendingBackup" class="warning" '+(s.backupDraft?'':'hidden')+'>'+backupDraftActions()+'</div>'
 const folder='<div class="backupFolder">'+input('backupPath','Ścieżka kopii','/backup/maillido')+iconBtn('backupFolders','folder','Wybierz katalog kopii')+'</div>'
 const settings=stack(heading('Harmonogram kopii zapasowych'),pending,select('frequency','Częstotliwość',['Codziennie','Co tydzień']),select('backupDay','Dzień tygodnia',['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela']),input('time','Godzina uruchomienia','02:00','time'),heading('Przechowywanie'),input('retention','Okres przechowywania kopii (dni)','90','number'),heading('Miejsce docelowe'),select('storage','Typ magazynu',['Lokalny NAS','Drugi magazyn NAS',...Object.keys(remoteCopies)]),'<small id="backupEndpoint" hidden></small>',folder,'<div class="probeRow">'+btn('testStorage','Testuj cel')+'<small id="backupProbe" aria-live="polite"></small></div>',mint(row(icon('secure'),stack('<b>Szyfrowanie kopii · symulacja</b>','Klucz odzyskiwania przechowuj oddzielnie.'))),'<div class="pairCommands">'+btn('save','Zapisz harmonogram')+btn('makePair','Wykonaj kopię próbnie','primary')+'</div>',s.log[55]?tag(esc(s.log[55])):'',link(54,'Stan systemu'))
 return grid(settings,stack(archive('CRM','Kopie prywatnego CRM','5 GB'),archive('EDGE','Kopie usługi rezygnacji','2 MB'),box(between(heading(icon('database')+' Szczegóły wybranej pary · '+esc(key.startsWith('DEMO-')?key:pairTransfer(key,true).created.split(' ')[0])),'<small>Ostatni pełny transfer · '+esc(verified)+' · '+esc(transfer)+'</small>'),key.startsWith('DEMO-')&&!s.pairSent?.[key]?row(btn('transferPair',s.crmSent?.[key]?'Ponów transfer usługi rezygnacji':'Symuluj transfer pary'),s.crmSent?.[key]?'':btn('partialTransfer','Symuluj błąd transferu usługi rezygnacji')):'','<div class="pairSummary">'+summary('CRM','Kopia prywatnego CRM','5 GB')+summary('EDGE','Kopia usługi rezygnacji','2 MB')+stack(heading(icon('shield')+' Próba odtworzenia'),trialResult(key),esc(s.pairDest?.[key]||'Magazyn NAS'),key==='20261228'?'<div>28 rezygnacji do uzgodnienia · 7 prób bez wyniku</div>':historicalPair(key)?'Para archiwalna':'')+link(56,icon('shield')+'Sprawdź parę kopii','primary')+'</div>')),'backupDesk')
}
function pairEvent(key,level,message){
 const time=new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})
 s.pairEvents??={}
 s.pairEvents[key]??=[]
 s.pairEvents[key].push({time,level,message})
}
function restoreDesk(){
 const key=s.backupKey||'20261228',known=key==='20261228',trial=reconcileDecisions(key)
 const stages=[
  ['Izolacja środowiska','Uruchomiono odizolowane środowisko.','09:12'],
  ['Prywatny CRM','Odtworzono prywatny CRM.','09:14'],
  ['Usługa rezygnacji – tylko losowe ID','Odtworzono usługę bez danych adresowych.','09:17'],
  ['Kontrola spójności','Porównanie dzienników i wyników operacji.','09:21'],
  ['Decyzja operatora','Zablokowano wznowienie kolejki.','—']
 ]
 const checked=pairChecks(key),stamp=s.pairChecks?.[key]?.checkedAt
 const discrepancy=known||checked&&!checked.ok||trial&&!trial.equal
 const stepClass=known?'recorded':checked?.ok?'verified':checked?'recorded':trial&&!trial.equal?'mismatch':'pending'
 const checksDone=['Izolacja aktywna','Porównano dane próbne CRM','Porównano rezygnacje',
  checked?.ok?'Zgodne dane próbne':'Brakujące usunięcia: '+(checked?.removed.length||0)+' · nierozliczone próby: '+(checked?.unknown.length||0),'Wysyłka wyłączona']
 const steps=stages.map(([name,detail,time],i)=>{
  const progress=checked?checksDone[i]:trial&&i===3?(trial.equal?'Decyzje zgodne · kontrola częściowa':'Brak decyzji'):i===4?'Zablokowano':'Oczekuje'
  const at=i===3&&Number.isFinite(stamp)?localClock(stamp,'Europe/Warsaw').slice(-5):''
  return event(name,known?detail:progress,known?time:at,discrepancy&&i===3)
 })
 const picker='<select name="restorePair" aria-label="Wybrana para do odtworzenia">'+backupPairIds().map(k=>'<option value="'+esc(k)+'" '+(key===k?'selected':'')+'>CRM-'+esc(k)+' ↔ EDGE-'+esc(k)+'</option>').join('')+'</select>'
 const source=stack(heading('Wybrana para do odtworzenia'),picker,
  '<dl class="restoreMeta">'+[['Środowisko (CRM)','CRM-'+key],['Środowisko (EDGE)','EDGE-'+key],['Tryb odtwarzania','Weryfikacja spójności (izolacja)'],['Połączenia zewnętrzne','Wyłączone'],['Utworzono',esc(pairTransfer(key,true).created)],['Status','Kolejka wstrzymana']].map(([label,value])=>'<dt>'+label+'</dt><dd>'+value+'</dd>').join('')+'</dl>',
  '<div class="restoreSteps '+stepClass+'">'+steps.join('')+'</div>',row('<button disabled>Wznów kolejkę</button>','<small>Kolejka pozostaje wyłączona.</small>',link(55,'Zmień parę')))
 const warn=t=>'<span class="restoreWarning">'+t+'</span>'
 const checks=table('Obszar|Oczekiwano|Odczytano|Wynik',[
  ['Dziennik usunięć',2314,2278,'<span class="restoreFailure">Brakuje 36 usunięć</span>'],
  ['Dziennik rezygnacji',2842,2842,warn('28 decyzji do uzgodnienia')],
  ['Próby wysyłki (otwarte)',0,7,warn('Nieznane')],
  ['Liczba mapowań ID w CRM',2842,2842,tag('✓ Zgodna liczba')],
  ['Integralność obu plików','OK','OK',tag('✓ Zgodność')]
 ])
 const entries=known?[
  ['09:12:03','Info','Rozpoczęto odtwarzanie CRM-'+key+' ↔ EDGE-'+key],
  ['09:14:08','Info','Uruchomiono prywatny CRM w izolacji.'],
  ['09:17:21','Info','Włączono usługę rezygnacji bez adresów.'],
  ['09:21:36',warn('Błąd'),'36 brakujących usunięć. Kolejka zablokowana.'],
  ['09:21:37',warn('Uwaga'),'28 rezygnacji do uzgodnienia mimo równej liczby wpisów.'],
  ['09:21:38',warn('Uwaga'),'7 prób bez potwierdzenia wyniku.']
 ]:(s.pairEvents?.[key]||[]).map(entry=>[esc(entry.time),entry.level==='Info'?'Info':warn(esc(entry.level)),esc(entry.message)])
 const filtered=s.restoreIssuesOnly?entries.filter(entry=>entry[1]!=='Info'):entries
 const log=!filtered.length?'<p>Brak rozbieżności w dzienniku tej pary.</p>':table('Czas|Poziom|Zdarzenie',filtered.map(([time,level,event])=>[time,level==='Info'?'<span class="infoLevel">Info</span>':level,event]))
 const logTitle=between(heading('Dziennik odtwarzania · izolacja'),btn('restoreIssues',s.restoreIssuesOnly?'Pokaż wszystkie ('+entries.length+')':'Tylko rozbieżności ('+entries.filter(entry=>entry[1]!=='Info').length+')','flat'))
 const results=known?stack('<small>Porównanie dzienników obu usług w środowisku izolowanym.</small>',checks,row(box(heading('Lista kontrolna'),'✓ Izolacja aktywna','✓ Prywatny CRM odtworzony','✓ Usługa rezygnacji bez adresów','✓ Kolejka wstrzymana','✓ Połączenia zewnętrzne wyłączone'),box(heading(icon('caution')+' 28 rezygnacji do uzgodnienia'),'Porównaj decyzje po identyfikatorach.','<a href="'+url(27)+'?restore=20261228">7 nieznanych wyników wysyłki</a>',btn('repairGuide',s.repairGuide?'Ukryj plan naprawy':'Pokaż plan naprawy','primary'))),s.repairGuide?mint('Porównaj dziennik usunięć z nowszą kopią, uzupełnij 36 braków i uzgodnij 28 decyzji po ID. Sprawdź 7 prób u dostawcy bez ponawiania. Powtórz kontrolę w izolacji.'):'' ,logTitle,log):trialDetails(key)+(entries.length?'<section class="pairHistory">'+stack(logTitle,log)+'</section>':'')
 return grid(source,stack(between(heading('Weryfikacja odtwarzania · CRM-'+key+' ↔ EDGE-'+key),tag(icon('secure')+' Izolacja')),results),'backupDesk restoreDesk')

}
const salesStages=['Kontakt','Rozmowa','Oferta','Negocjacje','Wygrane','Przegrane']
function stageOrder(){
 const order=s.pipelineOrder
 return Array.isArray(order)&&order.length===4&&salesStages.slice(0,4).every(name=>order.includes(name))?[...order,...salesStages.slice(4)]:salesStages
}
function enableStageDrag(){
 const stages=root.querySelectorAll('.stageSetting[draggable=true]')
 let source
 const clear=()=>stages.forEach(el=>el.classList.remove('dropTarget'))
 for(const el of stages){
  el.ondragstart=e=>{
   source=el
   e.dataTransfer.effectAllowed='move'
   e.dataTransfer.setData('text/plain',el.querySelector('.stageLabel').textContent)
  }
  el.ondragover=e=>{
   if(!source||source===el)return
   e.preventDefault()
   clear()
   el.classList.add('dropTarget')
  }
  el.ondragleave=e=>{if(!el.contains(e.relatedTarget))el.classList.remove('dropTarget')}
  el.ondragend=()=>{source=null;clear()}
  el.ondrop=e=>{
   if(!source||source===el||id!==30||limited()||delegate||s.withdrawn)return
   e.preventDefault()
   clear()
   const order=stageOrder().slice(0,4)
   const from=order.indexOf(salesStages[+source.dataset.stage])
   const to=order.indexOf(salesStages[+el.dataset.stage])
   source=null
   if(from<0||to<0)return
   order.splice(to,0,order.splice(from,1)[0])
   orderStages(order)
  }
 }
}
function stageSettings(data){
 const editable=!limited()&&!delegate&&!s.withdrawn
 const rows=stageOrder().map(stage=>{
  const i=salesStages.indexOf(stage)
  const count=data.filter(d=>d.stage===stage).length
  const filter=btn('stageScope:'+i,count,'flat stageCount').replace('<button','<button aria-label="Filtruj etap '+esc(stage)+' · '+count+'" aria-pressed="'+(s.salesFilter===stage)+'"')
  const handle=editable&&i<4?' draggable="true"><span class="stageGrip" aria-hidden="true">⠿</span>':'>'
  return '<div class="stageSetting" data-stage="'+i+'"'+handle+'<span class="stageLabel stage'+i+'">'+stage+'</span>'+
   (i>=4?tag(i===4?'Zamykający · 100%':'Zamykający · 0%'):'')+
   filter+'</div>'
 })
 return '<div class="stageSettings">'+rows.join('')+'</div>'+(limited()||delegate||s.withdrawn?'':btn('orderStages','Zmień kolejność etapów','flat'))
}
function orderStages(order){
 const items=order.map((stage,i)=>between('<span class="stageLabel stage'+salesStages.indexOf(stage)+'" data-order-stage="'+salesStages.indexOf(stage)+'">'+stage+'</span>',
  row(...[-1,1].map(delta=>order[i+delta]?btn('shiftStage:'+i+'_'+delta,delta<0?'↑':'↓').replace('<button','<button aria-label="'+stage+' · przesuń '+(delta<0?'wyżej':'niżej')+'"'):''))))
 const content=stack(heading('Kolejność etapów otwartych'),...items,'Wygrane i przegrane pozostają na końcu. Zmiana kolejności nie przenosi szans.',
  row(btn('cancelOrder','Anuluj'),btn('saveOrder','Zapisz kolejność','primary')))
 show(content)
}
const money=(n,c='EUR')=>n==null?'Nieznana · '+c:(Number.isInteger(n)?String(n):n.toFixed(2).replace('.',',')).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' '+c
function dealSum(rows,unit){
 const amounts=rows.filter(r=>r.unit===unit)
 const known=amounts.filter(r=>r.value!=null)
 const missing=amounts.length-known.length
 const sum=known.reduce((cents,r)=>cents+Math.round(r.value*100),0)/100
 return (known.length||!missing?money(sum,unit):'')+(missing?(known.length?' · ':'')+'Nieznane ('+unit+'): '+missing:'')
}
const primaryValue=()=>money(s.stage==='Wygrane'&&s.wins?.primary?s.wins.primary.value:12000)
const sampleForecasts={
 primary:[60,'2025-03-15'],second:[60,'2025-03-31'],
 'lead0-0':[20,'2025-02-28'],'lead0-1':[20,'2025-03-25'],'lead0-2':[20,'2025-03-21'],'lead0-3':[20,'2025-04-04'],
 'lead1-0':[40,'2025-03-20'],'lead1-1':[40,'2025-03-18'],'lead1-2':[40,'2025-03-27'],'lead1-3':[40,'2025-03-10']
}
function forecastFor(deal){
 const [chance='',close='']=sampleForecasts[deal.key]||[]
 const saved=s.dealInfo?.[deal.key]??{chance,close}
 const closed=salesStages.slice(4).includes(deal.stage)
 return {...saved,close:s.wins?.[deal.key]?.date||saved.close,closed,chance:closed?(deal.stage==='Wygrane'?100:0):saved.chance}
}
function pipelineData(){
 const deals=[{key:'primary',name:offer,stage:s.stage,value:12000,unit:'EUR',owner:adam,i:0},{key:'second',name:'Druga oferta · Port',stage:s.otherLost?'Przegrane':'Oferta',value:8000,unit:'PLN',owner:ewa,i:0}]
 salesStages.slice(0,5).forEach((stage,index)=>{
  const values=index===2?[10000,9000,7000,5000]:[8000,6000,5000,3000]
  values.forEach((value,k)=>{
   const i=1+(index*3+k+(index===2?1:0))%(people.length-1)
   deals.push({key:'lead'+index+'-'+k,name:people[i][1]+' · '+(index+1)+'.'+(k+1),stage,owner:k%2?adam:ewa,value,unit:'EUR',i})
  })
 })
 for(const i of mailIds){
  const deal=conversation(i).quick?.[0]
  if(deal)deals.push({key:'mail'+i,name:deal,stage:'Kontakt',owner:adam,value:0,unit:'EUR',i})
 }
 return deals.map(r=>({...r,value:s.wins?.[r.key]?s.wins[r.key].value:r.value,owner:s.assignedDeals?.[r.key]||r.owner,stage:s.dealSteps?.[r.key]||r.stage}))
}
function dealContactName(r){
 return r.i?customer(r.i):directoryName()
}
function dealLabel(r,label=esc(r.name)){
 if(r.key==='primary')return link(31,label)
 if(r.key==='second')return '<a href="'+url(31)+'?offer=pln">'+label+'</a>'
 return '<a href="'+url(31)+'?deal='+encodeURIComponent(r.key)+'">'+label+'</a>'
}
function dealSelectionSummary(){
 const selected=pipelineData().filter(r=>s.comparedDeals?.includes(r.key))
 const panel=$('.dealSelection')
 if(!panel)return
 const all=$('#compareVisible')
 if(all){
  const count=root.querySelectorAll('[data-compare-deal]').length
  const marked=root.querySelectorAll('[data-compare-deal]:checked').length
  const summary=root.querySelector('.dealPageSelection')
  if(summary)summary.textContent='Zaznaczono na stronie: '+marked+' z '+count
  all.disabled=!count
  all.checked=count>0&&marked===count
  all.indeterminate=marked>0&&marked<count
 }
 panel.hidden=!selected.length
 if(!selected.length){panel.innerHTML='';return}
 const visible=new Set([...root.querySelectorAll('input[data-compare-deal]')].map(el=>el.dataset.compareDeal))
 const outside=selected.filter(r=>!visible.has(r.key)).length
 const totals=['EUR','PLN'].flatMap(unit=>{
  const group=selected.filter(r=>r.unit===unit)
  return group.length?[dealSum(group,unit)]:[]
 })
 const rows=selected.map(r=>row(esc(r.name),spacer,money(r.value,r.unit),btn('dropDeal:'+r.key,'Usuń z porównania')))
 panel.innerHTML=between(row('<b>Wybrano: '+selected.length+'</b>',...totals,outside?'Poza widokiem: '+outside:''),row(btn('assignDeals','Przypisz opiekuna'),btn('clearCompared','Wyczyść wybór')))+
  '<details><summary>Wybrane szanse</summary>'+stack(...rows)+'</details>'
}
function boardScope(data){
 return data.filter(d=>(!s.boardOwner||s.boardOwner===d.owner)&&(!s.boardUnit||s.boardUnit===d.unit))
}
function salesDesk(n){
 const data=pipelineData()
 const sum=dealSum
 const line=r=>[btn('pickDeal:'+r.key,esc(r.name),r.key===(s.dealKey||'primary')?'current':'flat'),tag(r.stage),row(ava(customer(r.i)),customer(r.i)),money(r.value,r.unit),r.owner]
 if(n===29){
  const shown=boardScope(data)
  const totals=(items,index='all')=>['EUR','PLN'].filter(unit=>items.some(d=>d.unit===unit)).map(unit=>btn('boardSum:'+unit+'-'+index,'<b>'+sum(items,unit)+'</b>','flat boardSum',sum(items,unit)+' · '+(index==='all'?'Portfel':salesStages[index])))
  const controls=title('Sprzedaż',row('<b>Portfel</b>',...totals(shown)),spacer,row(
   select('boardOwner','Opiekun',['Wszyscy',adam,ewa],s.boardOwner),
   select('boardUnit','Waluta',['Wszystkie','EUR','PLN'],s.boardUnit),
   btn('filterBoard','Filtruj'),btn('resetBoard','Wyczyść'),link(30,icon('bullets')+' Lista'),link(30,icon('settings')+' Ustaw etapy','current openPipeline')),tag('Symulacja'),btn('menu','⋯').replace('<button','<button aria-label="Wszystkie widoki"'))
  const columns=stageOrder().filter(stage=>stage!=='Przegrane'||shown.some(d=>d.stage===stage)).map(stage=>{
   const cards=shown.filter(d=>d.stage===stage)
   const count=cards.length
   const noun=count===1?'szansa':count%10>=2&&count%10<=4&&!(count%100>=12&&count%100<=14)?'szanse':'szans'
   return stack(between(heading(esc(stage)+' <span class="boardCount">'+count+' '+noun+'</span>'),stack(...totals(cards,salesStages.indexOf(stage)))),...cards.map(r=>{
    const f=forecastFor(r)
    const activities=r.key==='primary'&&!f.closed?upcomingOfferActivities():[]
    const next=activities.length?activities.map(boardActivity).join(''):
     f.closed?row(icon('check'),r.stage+(s.wins?.[r.key]?.date?' · '+shortDate(s.wins[r.key].date):'')):
     row(icon('date'),f.close?'<span title="Planowane zamknięcie">Plan · '+shortDate(f.close)+'</span>':'Brak daty zamknięcia')
    const firm=people[r.i][1]
    const contact=dealContactName(r)+(!r.i&&s.employerChanged?' · Dawny kontakt':'')
    const caption=r.name.includes(firm)||contact===firm?contact:firm+' · '+contact
    return box(row(icon('building'),'<span class="boardParty">'+esc(caption)+'</span>'),
     '<div class="boardName">'+dealLabel(r)+'</div>',
     row(icon('wallet'),'<b>'+money(r.value,r.unit)+'</b>',!f.closed&&String(f.chance)!==''?' · '+esc(f.chance)+'%':''),next,
     between(row(ava(r.owner,r.owner===ewa?'salesViolet':'salesNavy'),esc(r.owner)),btn('editDeal:'+r.key,'Zmień etap','small'))).replace('<div class="box"','<div class="box"'+(r.key===(s.dealKey||'primary')?' aria-current="true"':''))
   }))
  })
  return '<div class="boardTools">'+controls+'</div>'+(shown.length?'':'<p role="status">Brak szans dla tych filtrów.</p>')+
   '<div class="board salesBoard '+(columns.length===5?'fiveStages':'')+'">'+columns.join('')+'</div>'
 }
 if(n===30){
  const origin=r=>r.key==='primary'?s.mainSource||'Porty':r.key.startsWith('mail')?'Poczta':'Nieustalone'
  const origins=['Wszystkie',...new Set(['Porty','Mariny DE','Poczta',...data.map(origin)])]
  const search=(s.salesText||'').toLocaleLowerCase('pl')
  const digits=search.replace(/\D/g,'')
  const byPhone=digits.length>=3&&/^[+()0-9 .-]+$/.test(search)
  const matchesDeal=r=>{
   if(!search)return true
   const former=!r.i&&s.employerChanged
   const number=!r.i&&!former?s.phone||'':''
   const text=[r.name,dealContactName(r),people[r.i][1],former?'':contactMail(r.i),number]
   return text.join(' ').toLocaleLowerCase('pl').includes(search)||
    (byPhone&&number.replace(/\D/g,'').includes(digits))
  }
  const matchesAmount=r=>{
   if(!s.salesBand)return true
   if(s.salesBand==='Nieznana')return r.value==null
   if(r.value==null)return false
   if(s.salesBand==='Poniżej 5 000')return r.value<5000
   if(s.salesBand==='5 000–9 999')return r.value>=5000&&r.value<10000
   return r.value>=10000
  }
  const scope=data.filter(r=>(!s.salesOrigin||origin(r)===s.salesOrigin)&&matchesAmount(r)&&(!s.salesOwner||r.owner===s.salesOwner)&&(!s.salesUnit||r.unit===s.salesUnit)&&matchesDeal(r))
  const rows=scope.filter(r=>!s.salesFilter||r.stage===s.salesFilter)
  const sortHead=(key,label)=>btn('sortDeals:'+key,label+(s.dealOrder===key?(s.dealReverse?' ↓':' ↑'):key==='name'?icon('sortBoth'):''),'flat')
  if(s.dealOrder){
   const value=r=>{
    switch(s.dealOrder){
     case 'close':return forecastFor(r).close
     case 'contact':return dealContactName(r)
     case 'firm':return people[r.i][1]
     case 'owner':return r.owner
     case 'amount':return r.value
     case 'stage':return stageOrder().indexOf(r.stage)
     case 'chance':return forecastFor(r).chance
     default:return r.name
    }
   }
   const missing=v=>v==null||v===''
   const numeric=['amount','stage','chance'].includes(s.dealOrder)
   rows.sort((a,b)=>{
    const x=value(a),y=value(b)
    if(s.dealOrder==='amount'&&a.unit!==b.unit)return a.unit.localeCompare(b.unit)
    if(missing(x)||missing(y))return Number(missing(x))-Number(missing(y))
    return (numeric?Number(x)-Number(y):x.localeCompare(y,'pl',{numeric:true}))*(s.dealReverse?-1:1)
   })
  }
  const size=s.dealSize||10
  if(s.dealAnchor){
   s.salesOffset=Math.floor(Math.max(0,rows.findIndex(r=>r.key===s.dealAnchor))/size)*size
   s.dealKey=s.dealAnchor;delete s.dealAnchor
  }
  const offset=Math.max(0,Math.min(s.salesOffset||0,Math.floor((rows.length-1)/size)*size))
  const visible=rows.slice(offset,offset+size)
  const target=visible.find(r=>r.key===s.dealKey)||visible[0]
  const toggle=hide=>btn(hide?'hidePipeline':'showPipeline',hide?'×':'Ustawienia lejka','pipelineToggle'+(hide?' flat':'')).replace('<button','<button aria-controls="pipelinePanel" aria-expanded="'+hide+'" aria-label="'+(hide?'Zamknij':'Pokaż')+' ustawienia lejka"')
  const controls=row(input('salesText',icon('search'),s.salesText||'','search','aria-label="Szukaj szansy, firmy lub kontaktu" placeholder="Szukaj szansy, firmy, kontaktu…" title="Szukaj szansy, firmy lub kontaktu po nazwie, adresie e-mail lub telefonie"'),select('salesFilter','Etap',['Wszystkie',...stageOrder()],s.salesFilter),select('salesOwner','Opiekun',['Wszyscy',adam,ewa],s.salesOwner),select('salesUnit','Waluta',['Wszystkie','EUR','PLN'],s.salesUnit),select('salesBand','Wartość',['Dowolna','Poniżej 5 000','5 000–9 999','Od 10 000','Nieznana'],s.salesBand),select('salesOrigin','Źródło',origins,s.salesOrigin),'<span class="dealActions">'+btn('findDeals','Filtruj')+btn('clearDeals','Wyczyść')+'</span>',toggle(false))
  const rules=stack(heading('Reguły etapów zamkniętych'),
   '<small>Po zamknięciu szansy prognozę zastępuje wynik.</small>',
   '<div class="stageRule">'+icon('check')+'<span>Wygrana · 100% · data i wartość końcowa lub brak kwoty</span></div>',
   '<div class="stageRule">'+icon('check')+'<span>Przegrana · 0% · wymagany powód utraty</span></div>')
  const sidebar=stack(between(heading('Ustawienia lejka sprzedaży'),toggle(true)),
   '<small>Zmiana kolejności dotyczy całego lejka. Nie przenosi szans między etapami.</small>',
   between(heading('Etapy szansy'),'<small class="stageScopeTotal">W filtrach · '+scope.length+'</small>'),stageSettings(scope),rules,
   target?stack(heading('Wybrana szansa'),between(dealLabel(target),row(ava(target.owner),target.owner)),between('Źródło',esc(origin(target))),
   target.key==='second'?'<a href="'+url(31)+'?offer=pln">Podaj powód utraty na karcie</a>':
   stack(select('stage','Etap szansy',stageOrder(),target.stage),btn('moveDeal:'+target.key,'Zapisz etap','primary')),link(39,'Raport sprzedaży')):'Brak wyników · zmień filtry')
  const entries=visible.map(r=>{
   const info=forecastFor(r)
   const chance=info.chance
   const more=rowOptions(r.key,'Opcje szansy · '+r.name,stack(heading(esc(r.name)),
    between('Etap',esc(r.stage)),between('Wartość',money(r.value,r.unit)),between('Opiekun',esc(r.owner)),
    dealLabel(r,'Otwórz kartę szansy'),
    btn('rowInspect:'+r.key,'Ustawienia i prognoza'),
    btn('rowCompare:'+r.key,'Zmień wybór do porównania')))
   const owner='<div class="dealOwner">'+row(ava(r.owner,r.owner===ewa?'salesViolet':'salesNavy'),esc(r.owner))+more+'</div>'
   const past=!r.i&&s.employerChanged
   const email=past?'Dawny kontakt · Port':contactMail(r.i)
   const phoneLine=!r.i&&!past&&s.phone?'<small>'+esc(s.phone)+'</small>':''
   const check='<input type="checkbox" data-compare-deal="'+r.key+'" aria-label="Porównaj: '+esc(r.name)+'" '+(s.comparedDeals?.includes(r.key)?'checked':'')+'>'
   return [row(check,btn('pickDeal:'+r.key,esc(r.name),r===target?'current':'flat').replace('<button','<button aria-pressed="'+(r===target)+'"')),
    row(ava(people[r.i][1]),esc(people[r.i][1])),
    row(ava(dealContactName(r)),stack('<b>'+esc(dealContactName(r))+'</b>','<small>'+esc(email||'Brak adresu')+'</small>'+phoneLine)),
    money(r.value,r.unit),'<span class="dealStage stage'+salesStages.indexOf(r.stage)+'">'+r.stage+'</span>',
    chance==null||chance===''?'—':esc(chance)+'%',info?.close?esc(shortDate(info.close)):'—',owner]
  })
  const pageStep=(direction,label)=>{
   const next=offset+direction*size
   const disabled=next<0||next>=rows.length
   return '<button type="button" class="flat" data-step="'+direction+'" aria-label="'+label+'" '+
    (disabled?'disabled':'data-action="dealPage:'+next+'"')+'>'+icon(direction<0?'pageBack':'pageNext')+'</button>'
  }
  const range=rows.length?(offset+1)+'–'+(offset+visible.length)+' z '+rows.length:'0'
  const pages=rows.length?'<span class="dealPages" role="group" aria-label="Strony listy szans">'+pageStep(-1,'Poprzednia strona')+
   '<span aria-current="page">'+(offset/size+1)+'</span>'+pageStep(1,'Następna strona')+'</span>':''
  const pager='<footer class="dealPager">'+
   row('<span class="dealPageSelection" aria-live="polite"></span>','<span>Suma wartości</span>','<b>'+sum(rows,'EUR')+'</b>','<b>'+sum(rows,'PLN')+'</b>',
    s.dealOrder==='amount'?'<small>Wartości w obrębie waluty</small>':'')+
   row(select('dealSize','Wierszy na stronę',['10','15','25'],String(size)),'<span aria-live="polite">'+range+'</span>',pages)+'</footer>'
  const details=target?forecastFor(target):null
  const draft=target?s.forecastDrafts?.[target.key]:null
  const edit=draft||details
  const forecast=details?.closed?mint(between('Wynik · '+target.stage,details.chance+'%')+'<p>Prognozę można zmienić po ponownym otwarciu szansy.</p>'):target?stack(heading('Prognoza wybranej szansy'),row(input('chance','Szansa (%)',edit?.chance??'','number','min="0" max="100" step="1"'),input('close','Zamknięcie',edit?.close||'','date')),btn('forecast:'+target.key,'Zapisz prognozę'),draft?btn('resetForecast:'+target.key,'Odrzuć szkic prognozy'):''):''
  return grid(stack(controls,'<div class="dealSelection" aria-live="polite" hidden></div>',table('<input type="checkbox" id="compareVisible" aria-label="Porównaj widoczne szanse"> '+sortHead('name','Szansa')+'|'+[sortHead('firm','Firma'),sortHead('contact','Kontakt'),sortHead('amount','Wartość'),sortHead('stage','Etap'),sortHead('chance','Prawd.'),sortHead('close','Zamknięcie'),sortHead('owner','Opiekun')].join('|'),entries),pager),stack(sidebar,forecast,target?stageHistory(target.key):''),'salesDesk dealList'+(s.pipelineHidden?' pipelineHidden':'')).replace('<aside ','<aside id="pipelinePanel" ')
 }
 const won=s.stage==='Wygrane'
 const groups=[...salesStages,'Otwarte']
 const members=(index,unit)=>data.filter(r=>r.unit===unit&&(index===6?!salesStages.slice(4).includes(r.stage):r.stage===groups[index]))
 const amount=(index,unit)=>{
  const key=index+'-'+unit
  return btn('salesAmount:'+key,sum(members(index,unit),unit),'flat')
   .replace('<button','<button aria-expanded="'+(s.salesAmount===key)+'" aria-description="'+esc(groups[index]+' · '+unit)+'"')
 }
 const totals=['EUR','PLN'].map(unit=>[unit,...[6,4,5].map(i=>amount(i,unit))])
 const source=s.mainSource||'Porty',other=source==='Porty'?'Mariny DE':'Porty'
 let breakdown=''
 if(/^[0-6]-(EUR|PLN)$/.test(s.salesAmount)){
  const [index,unit]=s.salesAmount.split('-')
  const rows=members(+index,unit)
  breakdown='<section class="salesAmount stack" aria-live="polite">'+between(heading(groups[index]+' · '+sum(rows,unit)),btn('clearAmount','Zamknij zestawienie'))+
   (rows.length?table('Szansa|Etap|Opiekun|Wartość',rows.map(r=>[dealLabel(r),tag(r.stage),esc(r.owner),money(r.value,unit)])):'Brak szans w tej walucie i grupie.')+'</section>'
 }
 const byOwner=Array.from(new Set(data.map(r=>r.owner))).map(name=>{
  const deals=data.filter(r=>r.owner===name)
  const wins=deals.filter(r=>r.stage==='Wygrane')
  const lost=deals.filter(r=>r.stage==='Przegrane').length
  const closed=wins.length+lost
  const rate=closed?(100*wins.length/closed).toLocaleString('pl-PL',{maximumFractionDigits:1})+'%':'—'
  return [row(ava(name),esc(name)),deals.length-closed,wins.length,lost,rate]
 })
 const ownership=stack(heading('Wyniki według opiekuna'),table('Opiekun|Otwarte|Wygrane|Przegrane|Skuteczność',byOwner),'<small>Skuteczność obejmuje wyłącznie zamknięte szanse.</small>')
 return '<div class="pipeline salesMetrics">'+stageOrder().map(stage=>'<span class="'+(stage==='Wygrane'?'now':'')+'">'+stage+' · '+data.filter(r=>r.stage===stage).length+'<br>'+amount(salesStages.indexOf(stage),'EUR')+'<br>'+amount(salesStages.indexOf(stage),'PLN')+'</span>').join('')+'</div>'+breakdown+
 grid(stack(heading('Zestawienie walut'),table('Waluta|Otwarte|Wygrane|Przegrane',totals),heading('Szanse sprzedaży ('+data.length+')'),table('Szansa|Etap|Kontakt|Wartość|Opiekun',data.map(r=>[dealLabel(r),...line(r).slice(1)]))),stack(heading('Źródła · '+offer),table('Kampania|Rola|Wygrane',[[source,'Główna',won?primaryValue():'0 EUR'],...(s.supported?[[other,'Wspierająca','0 EUR']]:[])]),list(['Oferty',1],['Kopie',s.copies||1],['Wygrane',Number(won)]),btn('revenue',won?primaryValue():'0 EUR'),s.revenue?(won?link(31,offer):'Brak wygranych'):'',link(29,'Lejek sprzedaży'),ownership),'salesDesk')
}

function sameResolvedAttempt(body){
 return !!s.attemptSnapshot&&s.attemptSnapshot.address===s.mail&&s.attemptSnapshot.body===body&&['sent','absent'].includes(s.attemptDecisions?.[0])
}
function restoreAttempts(){
 return new URLSearchParams(location.hash.split('?')[1]).has('restore')
}
function retryBlock(){
 if(dailyLimitReached(email))return 'Wykorzystano dzienny limit skrzynki.'
 const snapshot=s.attemptSnapshot
 if(!snapshot||!snapshot.body?.trim()||snapshot.material||s.pendingMaterial)return 'Sprawdź treść i materiały w wątku.'
 if(snapshot.address!==s.mail||snapshot.body!==s.draft||s.changed||s.sequence!==snapshot.version+1)return 'Adres, szkic lub rozmowa uległy zmianie.'
 if(s.archived||s.stop||s.unsub||s.rules?.all||s.blockedPeople?.includes(0)||['Archiwum','Kosz'].includes(s.folder))return 'Kontakt lub wątek jest zablokowany.'
 if(s.withdrawn||limited()||delegate||s.broken||s.replyDown||s.edgeOff)return 'Sprawdź uprawnienia i odbiór skrzynki.'
 return ''
}
function attemptReview(){
 const isolated=restoreAttempts()
 if(isolated&&(location.hash!==url(27)+'?restore=20261228'||s.backupKey&&s.backupKey!=='20261228'))return box('Wybierz właściwą parę kopii.',link(55,'Kopie zapasowe'))

 let picked=isolated?s.restoreAttempt||0:s.attemptIndex||0
 const tries=people.slice(0,isolated?7:12).map(([name,firm,subject,time],i)=>({
  name,firm,subject,time:i?time:'10:43',address:i?contactMail(i):isolated?'marta@port.example':s.attemptTo||s.mail,
  ref:(isolated?'#R-':'#P-')+(1042-i),done:isolated?null:i?s.reviewed?.[i]:s.resolution
 }))
 const marked=isolated?[]:s.markedAttempts||[]
 const filter=isolated?'all':s.attemptFilter||'all'
 const visible=tries.map((t,i)=>({...t,i})).filter(t=>filter==='marked'?marked.includes(t.i):filter==='all'||(filter==='done')===!!t.done)
 if(!isolated&&s.attemptSort)visible.sort((a,b)=>a.name.localeCompare(b.name,'pl')*s.attemptSort||a.i-b.i)
 const t=visible.find(t=>t.i===picked)||visible[0]
 const controls=isolated?row(link(56,'← Wróć do weryfikacji'),tag('Izolacja · 7 prób · tylko odczyt')):'<div class="tabs">'+link(26,'Kolejka wysyłek')+[['all','Wszystkie ('+tries.length+')'],['open','Problemy ('+tries.filter(t=>!t.done).length+')'],['done','Rozliczone ('+tries.filter(t=>t.done).length+')'],['marked','Zaznaczone ('+marked.length+')']].map(([key,label])=>btn('attemptFilter:'+key,label,filter===key?'current':'flat')).join('')+'</div>'
 if(!t)return controls+'<p class="pad">Brak prób w tym widoku.</p>'
 picked=t.i
 if(!isolated)s.attemptIndex=t.i
 const decision=s.attemptDecisions?.[picked]
 const retry=!isolated&&picked===0&&decision==='absent'&&s.attemptSnapshot&&!s.attemptRetry
 const options=isolated?mint('Porównaj Message-ID z dziennikiem dostawcy. W izolacji nie można zmienić decyzji ani ponowić wysyłki.'):t.done?stack(
  decision==='sent'?'Potwierdzono wysłanie':decision==='absent'?'Potwierdzono brak wysyłki':'Nierozstrzygnięte · bez zaliczenia do przyjętych',
  retry?btn('checkRetry','Sprawdź możliwość ponowienia'):s.attemptRetry&&picked===0?tag('Ponowiono raz · symulacja · #P-1043'):'',
  row('<button disabled>Ponów</button>',btn('resolve','Sprawdź decyzję'))):stack(
   area('evidence','Ustalenia operatora',s.reviewNotes?.[picked]||''),
   select('verdict','Decyzja',['Zakończ bez ponawiania','Nadal nie wiem','Potwierdzono wysłanie','Potwierdzono brak wysyłki'],s.verdictDrafts?.[picked]),
   row('<button disabled>Ponów</button>',btn('resolve','Zapisz decyzję','primary')))

 const entries=visible.map(x=>[
  row(isolated?'':'<input type="checkbox" data-mark-attempt="'+x.i+'" aria-label="Zaznacz próbę '+x.ref+'" '+(marked.includes(x.i)?'checked':'')+'>',ava(x.name),btn('attempt:'+x.i,esc(x.name)+'<small>'+esc(x.address)+'</small>','flat')),
  esc(x.firm),esc(x.subject),'Dzisiaj, '+x.time,x.done?tag('Rozliczono'):'<span class="uncertain">⚠ Nieznany</span>'
 ])
 const sort=isolated?'Odbiorca':btn('sortAttempts','Odbiorca '+(s.attemptSort===1?'↑':s.attemptSort===-1?'↓':'↕'),'flat')
 const report=table(sort+'|Firma|Temat|Ostatnia próba|Wynik',entries)
  .replace('<th>',isolated?'<th>':'<th aria-sort="'+(s.attemptSort===1?'ascending':s.attemptSort===-1?'descending':'none')+'">')
 const detail=stack(heading(t.done?'Próba rozliczona':'Wynik wysyłki: Nieznany'),
  t.done?mint('Rozliczono '+t.ref+'<br>'+esc(t.done)):'<div class="warning">⚠ Brak końcowej odpowiedzi serwera. Przed decyzją sprawdź zapis próby.</div>',
  '<dl>'+['Wiadomość','Identyfikator','Ostatnia próba','Nadawca','Odbiorca','Firma'].map((key,i)=>'<dt>'+icon(['mail','file','clock','user','user','building'][i])+key+'</dt><dd>'+esc([t.subject,t.ref,t.time,email,t.address,t.firm][i])+'</dd>').join('')+'</dl>',
  heading('Oś czasu (SMTP)'),'<ol class="smtpTrace">'+['Połączono z serwerem','Nadawca i odbiorca zaakceptowani · 250','Przekazano treść · po 354','Zerwanie połączenia · brak potwierdzenia przyjęcia'].map((step,i)=>'<li><span aria-hidden="true">'+(i===3?'!':'✓')+'</span><time>'+esc(t.time)+'</time>'+step+'</li>').join('')+'</ol>',
  heading('Dowód techniczny'),'<div class="attemptProof"><code>Message-ID: <span data-message-id>&lt;'+t.ref.slice(1)+'@zespol.example&gt;</span><br>MAIL 250 · RCPT 250 · DATA 354 · EOF · brak końcowego 250</code>'+iconBtn('copyAttemptId','file','Kopiuj Message-ID')+'</div>',
  options,isolated?'':picked===0?link(1,'Wróć do wątku'):link(26,'Wróć do kolejki'))
 return '<div class="attemptPath">'+link(1,'Poczta')+' › '+link(26,'Kolejka wysyłek')+' › Nieznany wynik</div>'+controls+grid(report.replace('data-action="attempt:'+picked+'"','aria-pressed="true" data-action="attempt:'+picked+'"'),detail,'attempts')
}
function storageSummary(address){
 // Only the primary fixture includes a provider quota, independent of the report period.
 const usage=address===email?{used:4800,limit:10000}:null
 if(!usage)return stack(heading('Pojemność skrzynki'),'Brak danych o pojemności')
 const format=n=>(n/1000).toLocaleString('pl-PL')+' GB'
 const ratio=Math.round(usage.used*100/usage.limit)
 return stack(heading('Pojemność skrzynki'),between(format(usage.used)+' z '+format(usage.limit),ratio+'%'),
  '<progress aria-label="Wykorzystane miejsce" value="'+usage.used+'" max="'+usage.limit+'"></progress>')
}
function operationsReport(){
 const names=accounts()
 const address=names.includes(s.opsBox)?s.opsBox:names[0]
 const duration=s.opsDays===7?7:30
 const mailbox=names.indexOf(address)
 const rows=Array.from({length:duration},(_,i)=>{
  const day=30-duration+i+1
  const received=mailbox>1?0:8+(day*11+mailbox*3)%23
  const sent=mailbox>1?0:5+(day*7+mailbox*9)%21
  return [day+' sty',received,sent,mailbox>1?0:day%3,mailbox>1?0:Number(day%5===0)]
 })
 const columns=['Dzień','Przychodzące','Przyjęte','Odrzucone','Nieznane']
 const totals=columns.map((_,k)=>k?rows.reduce((sum,r)=>sum+r[k],0):'Razem')
 const csv=[columns,...rows,totals].map(r=>r.join(';')).join('\r\n')
 const download='<a download="wolumen-'+duration+'.csv" href="data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+csv)+'">Eksportuj CSV</a>'
 const chart='<div class="volumeScale" aria-hidden="true"><div class="volumeTicks">'+[30,20,10,0].map(n=>'<span>'+n+'</span>').join('')+'</div><div class="volumes">'+rows.map(([day,received,sent])=>'<div title="'+day+' · '+received+' / '+sent+'"><b style="height:'+received/30*100+'%"></b><i style="height:'+sent/30*100+'%"></i></div>').join('')+'</div><div class="volumeDates">'+
  rows.map(([date],i)=>'<span style="left:'+100*(i+.5)/duration+'%">'+(duration===7||i%3===0||i===duration-1?date:'')+'</span>').join('')+'</div></div>'
 const side=stack(heading('Raporty'),link(38,'Skrzynki','current'),link(37,'Kampanie'),link(39,'Sprzedaż'),link(43,'Diagnostyka skrzynek'))
 const owners=['Cały zespół',adam,ewa]
 const owner=owners.includes(s.opsOwner)?s.opsOwner:owners[0]
 const filters=between(select('opsDays','Okres',['30 dni','7 dni'],duration+' dni'),select('sender','Skrzynka',names,address),select('opsOwner','Wykonawca telefonu',owners,owner),download)
 const volume=totals.slice(1).reduce((sum,n)=>sum+n,0)
 const share=n=>volume?(100*n/volume).toLocaleString('pl-PL',{maximumFractionDigits:1})+'%':'—'
 const plot=stack(between(heading('Wolumen wiadomości'),row('<span class="inVolume">Przychodzące ('+totals[1]+')</span>','<span class="outVolume">Przyjęte ('+totals[2]+')</span>')),chart,table('Rodzaj|Liczba|Udział',columns.slice(1).map((label,i)=>[label,totals[i+1],share(totals[i+1])]).concat([['Razem',volume,share(volume)]])))
 const ids=mailIds.filter(i=>threadMailbox(i)===address)
 const waiting=ids.filter(i=>conversation(i).folder==='Do odpowiedzi')
 const load=stack(between(heading('Obciążenie zespołu · teraz'),'<small>Filtr wykonawcy dotyczy tylko telefonów</small>'),table('Osoba|Telefony|Otwarte|Zakończone', [adam,ewa].filter(name=>owner===owners[0]||name===owner).map(name=>{
  const jobs=jobList().filter(i=>ids.includes(i)).map(i=>conversation(i).task).filter(job=>job.owner===name)
  const open=jobs.filter(j=>!j.result).length
  return [row(ava(name),name),jobs.length,open,jobs.length-open]
 })),link(32,'Przejdź do zadań'))
 const queue='<div class="opsWaiting stack">'+heading('Do odpowiedzi · '+waiting.length)+waiting.map(i=>'<a href="'+mailURL(i)+'&box='+mailbox+'">'+esc(customer(i))+'</a>').join('')+'</div>'
 const status=receivingOffline(address)?'<span class="tag mailProblem">Odbiór wstrzymany</span>':tag('Połączona')
 const detail=stack('<div class="opsStorage">'+storageSummary(address)+'</div>',between(heading('Stan skrzynki'),status),esc(address),mailbox>1?'Brak historii w tym okresie':'Styczeń 2025 · dane przykładowe',between('Ostatni sukces',esc(lastMailboxSuccess(address))),between('Ostatni test',esc(s.mailTests?.[address]||s.lastCheck?.[address]||'Brak wyniku')),link(43,'Sprawdź połączenie'),queue,heading('Poza raportem'),sentLetters().filter(l=>l.sender===address).length+' listów z edytora prototypu')
 return '<div class="workspace"><nav class="side stack">'+side+'</nav><section class="ops stack">'+filters+grid(plot,detail,'opsChart')+'<div class="opsTeam">'+load+'</div>'+'<details><summary>Dane dzienne</summary>'+table(columns.join('|'),rows)+'</details></section></div>'
}
function workNotifications(countOnly=false){
 const items=[['mail','mail',link(1,'Odpowiedź Marty'),esc(people[0][2]),'Dzisiaj',people[0][3]]]
 for(const i of mailIds){
  const t=(i?s.threads?.[i]:s)?.task
  if(!t)continue
  items.push(['call-'+i+'-'+t.key+(t.result?'-done':''),'phone',
   btn('agendaJob:'+i,esc(callTitle(i)),'flat'),esc(t.result?'Zapisano wynik':t.owner+' · '+t.when),'Dzisiaj'])
 }
 if(!s.exportRetry)items.push([s.withdrawn?'revoked':'failed','file',link(10,'Eksport kontaktów'),
  s.withdrawn?'Delegacja cofnięta':'Błąd połączenia',s.withdrawn?'Dzisiaj':'Wczoraj'])
 const seen=new Set(s.seenNotices||[])
 const kinds={'Wszystkie rodzaje':'','Wiadomości':'mail','Telefony':'phone','Eksport':'file'}
 const active=items.filter(([key])=>!s.removedNotices?.includes(key))
 const unread=active.filter(([key])=>!seen.has(key))
 if(countOnly)return unread.length
 const shown=(s.unreadOnly?unread:active).filter(([,kind,,,day])=>
  (!kinds[s.noticeKind]||kinds[s.noticeKind]===kind)&&(!s.noticeAge||s.noticeAge==='Cały okres'||day===s.noticeAge))
 const filters=row(...['Wszystkie','Nieprzeczytane'].map((label,i)=>
  btn('noticeFilter:'+i,label,i===Number(!!s.unreadOnly)?'current':'flat')
   .replace('<button','<button aria-pressed="'+(i===Number(!!s.unreadOnly))+'"')))
 const lines=shown.map(([key,symbol,action,detail,day,time])=>'<div class="noticeLine" data-new="'+!seen.has(key)+'">'+
  icon(symbol)+stack(between(action,'<small>'+day+(time?' · '+esc(time):'')+'</small>'),'<small>'+detail+'</small>')+
  row(seen.has(key)?'':btn('readNotice:'+items.findIndex(item=>item[0]===key),'Oznacz jako przeczytane','flat'),
   btn('removeNotice:'+items.findIndex(item=>item[0]===key),'Usuń z listy','flat'))+'</div>')
 return {items,active,view:stack(heading('Powiadomienia ('+unread.length+')'),filters,
  row(select('noticeKind','Rodzaj',Object.keys(kinds),s.noticeKind),select('noticeAge','Okres',['Cały okres','Dzisiaj','Wczoraj'],s.noticeAge)),unread.length?btn('readAllNotices','Oznacz wszystkie jako przeczytane','flat'):'',...lines,
  shown.length?'':active.length?'Brak powiadomień dla wybranych filtrów.':'Brak nowych powiadomień.')}
}
function recentResults(){
 const host=root.querySelector('[data-recent-results]')
 if(!host||s.withdrawn||limited()||delegate)return
 const available=new Map()
 for(const target of root.querySelectorAll('[data-results] tbody td:first-child :is(a,button)')){
  const group=target.closest('[data-results]').dataset.results
  const destination=target.getAttribute('href')||target.dataset.action
  // Rebuild from current records. Inserting a campaign draft or sending a
  // new letter changes visible positions, not the identity of earlier rows.
  if(!destination||destination===url(5))continue
  let identity=destination
  if(!target.hasAttribute('href')){
   const [action,index]=destination.split(':')
   if(action==='foundCampaign'){
    const drafts=s.campaignDrafts?.length||0
    identity=+index>drafts?'sample:'+(+index-drafts):'campaign:'+index
   }else if(action==='letter')identity='letter:'+(sentLetters().length-Number(index))
   else if(action==='agendaJob')identity+=':'+conversation(+index).task.key
   else if(!['foundTemplate','foundFirm','openLocal'].includes(action))continue
  }
  const key=group+'|'+identity
  if(available.has(key)){available.set(key,null);continue}
  available.set(key,target)
 }
 for(const [key,target] of available)if(target)target.dataset.resultKey=key
 const entries=(s.recentSearch||[]).map(key=>available.get(key)).filter(Boolean)
 if(!entries.length)return
 host.innerHTML=heading('Ostatnio otwierane')+btn('forgetResults','Wyczyść historię','flat')
 for(const target of entries){
  const copy=target.cloneNode(true)
  const group=target.closest('[data-results]').dataset.results
  const label=target.parentElement.querySelector('small')?.textContent||
   root.querySelector('[data-action="scopeSearch:'+group+'"]').firstChild.textContent.trim()
  copy.textContent=label+' · '+target.textContent
  host.append(copy)
 }
 host.hidden=false
}
function searchDesk(log){
 const jobs=jobList().map(i=>{
  const task=conversation(i).task
  return [btn('agendaJob:'+i,esc(customer(i)),'flat'),esc(task.note),esc(task.when),esc(task.owner),tag(task.result?'Zakończone':'Otwarte')]
 })
 const companies=people.map(([name,company],i)=>{
  const previous=!i&&(s.affiliation||company)!==company
  return [i?recordLink(7,i,company):link(7,company),esc(directoryDomain(i)),
   previous?'—':esc(i?name:directoryName()),previous?'—':esc(contactMail(i)),i||previous?'—':esc(s.phone)]
 })
 s.companies.forEach((name,index)=>{
  if(s.firmArchive?.includes(index))return
  const detail=s.firmDetails?.['company:'+name]||{}
  companies.push([btn('foundFirm:'+index,esc(name),'flat'),esc(detail.domain), '—',esc(detail.general),esc(detail.phone)])
 })
 const contacts=people.map(([name,company],i)=>[
  i?recordLink(2,i,name):link(2,esc(directoryName())),esc(i?company:s.affiliation||company),
  esc(i?contactMail(i):[s.mail,s.fields[5]?.alternate].filter(Boolean).join(' · ')),
  i?'—':esc(s.phone),i?'—':esc(s.position||'Kierowniczka zakupów')
 ])
 for(const [index,[name,company,phone,address]] of [...s.contacts,...(s.importRows||[])].entries()){
  if(archivedLocal(people.length+index))continue
  contacts.push([directoryButton(index,name),esc(company),esc(address),esc(phone),esc(s.localRoles?.[index]||'—')])
 }
 const groups=[
  ['Firmy','Nazwa|Domena|Kontakt|E-mail|Telefon',companies],
  ['Kontakty','Osoba|Firma|Adres|Telefon|Stanowisko',contacts],
  ['Rozmowy','Temat|Osoba|Firma|Godzina',mailIds.map(i=>['<a href="'+mailURL(i)+'">'+esc(people[i][2])+'</a><small>Wątek #'+(1001+i)+'</small>',esc(customer(i)),esc(people[i][1]),esc(people[i][3])])],
  ['Szanse','Nazwa|Etap|Kwota|Opiekun',pipelineData().map((d,j)=>[dealLabel(d)+'<small>Szansa #'+(d.key.startsWith('mail')?2001+d.i:1001+j)+'</small>',esc(d.stage),esc(money(d.value,d.unit)),esc(d.owner)])],
  ['Zadania','Osoba|Treść|Termin|Opiekun|Stan',jobs],
  ['Wysłane','Temat|Odbiorca|Nadawca',sentLetters().map((l,k)=>[btn('letter:'+k,esc(l.subject),'flat'),esc(l.to),esc(l.sender)])],
  ['Kampanie','Nazwa|Rodzaj|Właściciel|Stan',campaignEntries().map((c,i)=>[btn('foundCampaign:'+i,esc(c.name),'flat'),esc(c.kind),esc(c.owner||adam),esc(c.state)])],
  ['Szablony','Nazwa|Grupa|Wersja',templateLibrary().map(t=>[btn('foundTemplate:'+t.index,esc(t.current.name),'flat'),esc(t.group),'v'+t.current.version])]
 ]
 const tabs=['Wszystkie',...groups.map(g=>g[0])].map((name,i)=>btn('scopeSearch:'+i,name+' <span data-total="'+i+'"></span>',i===(s.searchScope||0)?'current':'flat').replace('<button','<button aria-pressed="'+(i===(s.searchScope||0))+'"'))
 const blocks=groups.map(([name,columns,rows],i)=>'<section data-results="'+(i+1)+'">'+heading(icon(['building','contacts','mail','file','date','send','send','file'][i])+name+' <span></span>')+table(columns,rows)+'</section>')
 return grid(stack(row('<div class="resultQuery">'+input('local',icon('search'),s.searchText||'','text','aria-label="Szukaj" placeholder="Szukaj" aria-keyshortcuts="ArrowDown"')+'<button type="button" class="flat" data-action="resetSearch" title="Wyczyść" aria-label="Wyczyść">×</button></div>',select('searchOrder','Sortuj',['Trafność','Nazwa A–Z','Nazwa Z–A'],s.searchOrder)),'<div class="recentResults" data-recent-results hidden></div>',row(...tabs),'<div id="noHits" hidden>Brak wyników w tym zakresie. '+link(5,'Dodaj kontakt')+' · '+link(6,'Dodaj firmę')+'</div>',...blocks),
 stack(workNotifications().view,reminders(),heading('Prace w tle · 3 łącznie'),
  '<small>Niezakończone: '+(s.exportRetry?1:2)+'</small>',
  list(['Import',tag('Zakończono')],['Eksport',s.exportRetry?tag('Ponowiono · zakończono'):s.withdrawn?'<span class="tag mailProblem">Delegacja cofnięta</span>':'<span class="tag mailProblem">Błąd połączenia</span>'],
   ['Import firm','72%<progress value="72" max="100" aria-label="Import firm"></progress>']),
  s.exportRetry||s.withdrawn?'':btn('test','Ponów eksport'),log),'module searchDesk')
}
function filterResults(){
 const phrase=val('local').toLocaleLowerCase('pl')
 const tokens=phrase.split(/\s+/)
 const order=val('searchOrder')
 const collator=new Intl.Collator('pl',{numeric:true,sensitivity:'base'})
 const active=s.searchScope||0
 let total=0,visible=0
 root.querySelectorAll('[data-results]').forEach(block=>{
  let count=0
  const ranked=[]
  for(const [index,tr] of [...block.querySelectorAll('tbody tr')].entries()){
   tr.dataset.initial??=String(index)
   const content=[...tr.cells].map(td=>td.textContent).join(' ').toLocaleLowerCase('pl')
   const phone=tr.cells[block.dataset.results==='1'?4:3]?.textContent||''
   const digits=['1','2'].includes(block.dataset.results)?phone.replace(/\D/g,''):''
   tr.hidden=!tokens.every(term=>content.includes(term)||(/^\+?\d{3,}$/.test(term)&&digits.includes(term.replace(/^\+/,''))))
   if(tr.hidden)continue
   count++
   const title=(tr.cells[0].querySelector('a,button')||tr.cells[0]).textContent.trim().toLocaleLowerCase('pl')
   const rank=!phrase?0:title===phrase?0:[...tr.cells].some(cell=>cell.textContent.trim().toLocaleLowerCase('pl')===phrase)?1:title.startsWith(phrase)?2:title.includes(phrase)?3:4
   ranked.push({tr,title,rank,index:Number(tr.dataset.initial)})
  }
  ranked.sort((a,b)=>(order==='Nazwa A–Z'?collator.compare(a.title,b.title):order==='Nazwa Z–A'?collator.compare(b.title,a.title):a.rank-b.rank)||a.index-b.index)
  const tbody=block.querySelector('tbody')
  for(const item of ranked)tbody.append(item.tr)
  const scroll=block.querySelector('.scroll')
  if(scroll)scroll.scrollTop=0
  const i=+block.dataset.results
  block.hidden=!count||!!active&&i!==active
  if(!block.hidden)visible+=count
  total+=count
  block.querySelector('h2 span').textContent=root.querySelector('[data-total="'+i+'"]').textContent='('+count+')'
 })
 root.querySelector('[data-total="0"]').textContent='('+total+')'
 $('#noHits').hidden=!!visible
}
const permissionAreas=['Kontakty','Firmy','Szanse','Kampanie','Eksport']
const permissionActions=['Odczyt','Edycja','Zatwierdzanie','Wykonanie']
function roleRights(values=s.fields[49]){
 return permissionAreas.flatMap((area,i)=>permissionActions.flatMap((right,j)=>
  (values?.['p'+i+j]??(i<3&&j===0))?[area+' · '+right]:[]))
}
function recordChange(action,object,before,after,result='Zapisano',actor=s.role,source){
 s.changes??=[]
 const now=new Date()
 s.changes.unshift({day:now.toLocaleDateString('pl-PL'),time:now.toLocaleTimeString('pl-PL'),actor,action,object,before,after,result,source})
 s.auditIndex=0
}
function accountSettings(intro,log){
 if(policyPilot)return intro+grid(stack(heading("Ustawienia konta"),"<div data-profile-pilot></div>"),stack(ownershipPanel(),"Profil próbny · zapis ustawień nie wysyła wiadomości."),"module accountSettings")
 const profile=stack(heading('Mój profil'),'<small>Dane podstawowe i ustawienia Twojego konta.</small>',
  input('name','Imię i nazwisko',s.role),
  input('profileEmail','Adres e-mail',limited()?'ewa@zespol.example':'adam@zespol.example','email','readonly'),
  select('language','Język logowania',['Polski','English','Deutsch','Русский'],s.loginLanguage),
  input('zone','Strefa czasowa','Europe/Warsaw'),select('density','Gęstość widoku',['Kompaktowa','Wygodna'],s.fields[59]?.density),
  check('dark',stack('Ciemny motyw','<small>Włącz ciemny motyw interfejsu MailLido.</small>'),s.dark),
  check('shortcuts',stack('Skróty klawiaturowe','<small>/ wyszukuje, N otwiera menu nowych wpisów.</small>'),s.shortcuts!==false),
  save('Zapisz zmiany'),log)
 const factor=box(heading('Weryfikacja dwuetapowa · opcjonalna'),'<small>Dodatkowy krok przy logowaniu na konto.</small>',
  between(s.factor?tag('Włączona'):'<span class="tag factorOff">Wyłączona</span>',btn('factor',s.factor?'Wyłącz 2FA':'Włącz 2FA','primary')),
  s.factor?'<details><summary>Kod zapasowy · symulacja</summary>'+(s.usedBackup?'Kod już wykorzystany.':'Jednorazowy kod testowy: 123456')+'</details>':'')
 const devices=[[row(icon('settings'),stack('<b>Ten komputer</b>','<small>Bieżąca sesja</small>')),'Dzisiaj, 14:26','—'],...['Telefon','Laptop'].flatMap((device,i)=>
  s.revokedDevices?.includes(i)?[]:[[row(icon(i?'settings':'phone'),stack('<b>'+device+'</b>','<small>'+(i?'Safari · macOS':'Chrome · Android')+'</small>')),i?'Wczoraj, 18:35':'Dzisiaj, 10:24',btn('endDevice:'+i,'Zakończ')]])]
 const sessions=box(heading('Aktywne sesje'),'<small>Urządzenia przykładowe · symulacja</small>',
  table('Urządzenie|Ostatnia aktywność|Zakończ',devices),
  team&&!delegate?btn('lockPeer',s.lockPeer?'Przywróć sesję Ewy':'Odwołaj sesję Ewy'):'')
 const preferences=box(heading('Wyświetlanie i uruchamianie'),
  row(select('taskLanguage','Język formularza zadania',['Polski','Deutsch'],s.taskLanguage),
   select('datePattern','Format daty',['DD.MM.RRRR','RRRR-MM-DD','MM/DD/RRRR']),
   select('landing','Po zalogowaniu',limited()?['Zadania']:['Dzisiaj','Poczta','Kontakty','Firmy','Zadania','Kalendarz'])),
  check('systemTheme','Dostosuj motyw do systemu',s.fields[59]?.systemTheme),
  '<small>Zmiany zapisujesz razem z profilem. Nie zmienią treści listów.</small>')
 const quick=box(heading('Moje szybkie akcje'),row(input('bundleLabel','Nazwa zestawu',s.recipe?.label||'Telefon i szansa'),select('bundleOrder','Kolejność',['Telefon → Szansa','Szansa → Telefon','Tylko telefon','Tylko szansa'],s.recipe?.order),btn('keepBundle','Zapisz zestaw')),s.recipe?tag(esc(s.recipe.label)+' · '+esc(s.recipe.order)):'')
 return intro.replace('<h1>Moje konto</h1>','<h1>Ustawienia / Moje konto</h1>')+grid(profile,stack(factor,sessions,quick,preferences,row(btn('role','Widok: '+s.role),btn('menu','Szybkie akcje')),ownershipPanel()),'module accountSettings')
}
function ownershipPanel(){
 if(team||delegate)return ''
 if(policyPilot)return '<div class="ownership" aria-live="polite">'+heading('Własność organizacji')+'<div data-owner-pilot>Sprawdzanie dostępu…</div></div>'
 const owner=s.workspaceOwner||adam
 const other=owner===adam?ewa:adam
 const pending=s.ownershipPending
 return '<div class="ownership" aria-live="polite">'+stack(heading('Własność organizacji'),
  'Właściciel: '+owner,pending?tag('Oczekuje na przyjęcie · '+other):'',
  s.ownershipResult?esc(s.ownershipResult):'',
  s.role===owner?pending?btn('ownership:cancel','Anuluj przekazanie'):btn('ownership:propose','Przekaż własność · '+other):
   pending?row(btn('ownership:accept','Przyjmij własność','primary'),btn('ownership:decline','Odrzuć propozycję')):'')+'</div>'
}
function canTransfer(operation){
 if(team||delegate||s.withdrawn||![48,59].includes(id))return false
 const owner=s.workspaceOwner||adam
 if(operation==='propose')return owner===s.role&&!s.ownershipPending
 if(!s.ownershipPending)return false
 return operation==='cancel'?owner===s.role:['accept','decline'].includes(operation)&&owner!==s.role
}
function ownershipDialog(operation){
 if(!canTransfer(operation))return notice('Sprawdź rolę i stan przekazania.')
 const labels={propose:'Zaproponuj przekazanie',accept:'Przyjmij własność',decline:'Odrzuć propozycję',cancel:'Anuluj przekazanie'}
 const owner=s.workspaceOwner||adam
 show(stack(heading(labels[operation]),owner+' → '+(owner===adam?ewa:adam),
 'Do przyjęcia propozycji właściciel pozostaje bez zmian. Po przyjęciu poprzedni właściciel zostaje administratorem. Jego oczekujące zaproszenia do roli administratora wygasną. Dostęp do poczty pozostaje oddzielny.',
 check('recentOwner','Symulacja ponownego potwierdzenia tożsamości · '+s.role),
 '<p role="alert"></p>',btn('confirmOwnership:'+operation,labels[operation],'primary')))
}
function rolePreview(next){
 const saved=roleRights()
 const add=next.filter(right=>!saved.includes(right))
 const drop=saved.filter(right=>!next.includes(right))
 const company=next.filter(right=>right.startsWith('Firmy · ')).map(right=>right.split(' · ')[1])
 const listRights=(title,rights)=>rights.length?'<div><b>'+title+'</b><ul>'+rights.map(right=>'<li>'+esc(right)+'</li>').join('')+'</ul></div>':''
 return '<h3>'+icon('shield')+' '+(add.length||drop.length?'Po zapisaniu zmian':'Bieżące uprawnienia')+'</h3>'+
  between('Firmy',esc(company.join(', ')||'Brak dostępu'))+
  listRights('Ewa uzyska',add)+listRights('Ewa utraci',drop)+
  '<small>Skrzynka i delegacja Adama pozostaną bez zmian.</small>'
}
function permissionsDesk(intro,log){
 const rows=permissionAreas.map((name,i)=>[name,...permissionActions.map((right,j)=>
  '<input type="checkbox" aria-label="'+name+' · '+right+'" name="p'+i+j+'" '+(i<3&&j===0?'checked':'')+'>')])
 const role=s.workspaceOwner===ewa?'Właściciel':s.workspaceOwner===adam?'Administrator':'Sprzedaż'
 const members=[[ewa,'ewa@zespol.example',role],[adam,'adam@zespol.example',s.workspaceOwner===ewa?'Administrator':'Właściciel'],
  ...(s.joinedTeam||[]).map(p=>[p.invite.split('@')[0],p.invite,p.role])]
 const people='<div class="rolePeople">'+heading('Członkowie zespołu ('+members.length+')')+
  '<label>'+icon('search')+'<input type="search" id="roleFilter" aria-label="Szukaj w zespole" placeholder="Szukaj w zespole…"></label>'+
  members.map(([name,address,job],i)=>'<div class="rolePerson" '+(!i?'aria-current="true"':'')+'>'+ava(name,i?'assigneeSlate':'assigneeGreen')+
   '<span><b>'+esc(name)+'</b><small>'+esc(address)+'</small></span><small>'+esc(job)+'</small></div>').join('')+
  '<p role="status" hidden>Brak pasujących osób.</p>'+link(48,'Organizacja i zespół')+'</div>'
 const sharedMail=s.shareMail&&!s.lockPeer
 const main=stack(between(row('<b>Rola</b>',tag(role),ewa),save('Zapisz zmiany')),log,
 table('Obszar|Uprawnienie|'+permissionActions.join('|'),rows.map((r,i)=>[
  row(icon(i<3?'contacts':i===3?'send':'upload'),i<3?'CRM':i===3?'Kampanie':'Eksporty'),...r])),
 '<hr>',heading(icon('mail')+' Uprawnienia do skrzynek pocztowych'),
 table('Skrzynki|Odczyt|Odpowiedź|Zakres',[[esc(email),sharedMail?'Tak':'Brak dostępu',
  sharedMail&&s.allowReply?'Tak':'Nie',sharedMail?'Rozmowa z Martą':'—']]),'<hr>',extraPanel(49))
 const rights=roleRights()
 const impact='<div id="rolePreview" aria-live="polite" aria-atomic="true">'+rolePreview(rights)+'</div>'
 const delegation='<div class="delegationImpact">'+icon('caution')+' <b>'+(s.withdrawn?'Delegacja cofnięta':'Po cofnięciu delegacji')+'</b><p>'+
  (s.withdrawn?'Adam nie może tworzyć szans ani pobierać eksportów.':'Adam straci możliwość tworzenia szans i pobierania eksportów.')+
  (s.exportJob&&!s.withdrawn?' Eksport „'+esc(s.exportJob.scope)+'” zostanie zablokowany.':'')+'</p></div>'
 const detail=stack(heading('Szczegóły roli'),row(icon('user'),'<b>'+esc(role)+'</b>'),heading('Zapisany zakres roli'),rights.length?rights.map(x=>'<p>'+esc(x)+'</p>').join(''):'Brak uprawnień',
 impact,'<hr>',heading('Wpływ na pracę'),s.exportJob?between('Eksport Adama',esc(s.exportJob.state)):'Brak zlecenia eksportu',s.shareMail&&!s.lockPeer?'Rozmowa z Martą · '+(s.allowReply?'odczyt i odpowiedź':'odczyt'):'Rozmowa z Martą · brak dostępu','Dostęp do rozmowy ustawiasz osobno.',delegation,link(50,'Historia zmian'))
 return '<div class="rolePath">'+link(48,'Ustawienia')+' / Zespół</div>'+intro+'<div class="grid roleDesk"><nav>'+people+'</nav><section>'+main+'</section><aside>'+detail+'</aside></div>'
}
function issueDemoInvite(draft){
 const issuedAt=Date.now()
 return {...draft,issuer:s.role,code:crypto.randomUUID(),issuedAt,expires:issuedAt+48*3600000}
}
function inviteCode(){
 return new URLSearchParams(location.hash.split('?')[1]).get('invitation')
}
function currentInvite(){
 const list=s.workspace?[s.workspace.invitation]:s.pendingTeam
 return list?.find(p=>p&&p.code===inviteCode()&&p.expires>Date.now())
}
function invitationScope(draft){
 return draft.role+' · '+(draft.access?draft.teamMailbox||email:'Bez skrzynki')
}
const networkSamples=[['10:42','Test publicznego punktu','HTTP 200'],['10:37','Ponowne połączenie VPN','Połączono'],['10:28','Utrata łączności','Przekroczony czas'],['10:12','Test publicznego punktu','HTTP 200'],['09:55','Aktualizacja dostępu','Cloudflare Access']]
const mailboxSamples={[email]:'10:42','biuro@zespol.example':'10:39'}
const dnsSampleTime='10:24'
function auditTarget(item){
 if(item.source==='network')return link(51,'Sprawdź połączenia')
 if(item.source==='domain')return btn('auditDomain:'+senderDomains.indexOf(item.object),'Diagnostyka domeny')
 if(item.source==='tls')return btn('auditTls:'+tlsInventory().findIndex(([name])=>name===item.object),'Pokaż certyfikat')
 if(item.source==='mailbox'&&mailboxes().includes(item.object))return btn('boxLimits:'+mailboxes().indexOf(item.object),'Synchronizacja i limity')
 return ''
}
function auditHistory(){
 return [...(s.changes||[]),
  {time:'10:41',actor:adam,action:'Zlecenie telefonu',object:ewa,before:'Brak zadania',after:'Telefon do Marty',result:'Zapisano'},
  {time:'10:00',actor:adam,action:'Uprawnienia Ewy',object:ewa,before:'Brak dostępu',after:'Odczyt firm',result:'Zapisano',grants:{before:[],after:['companyRead']}},
  {time:'09:45',actor:adam,action:'Utworzenie konta Ewy',object:ewa,before:'Zaproszenie',after:'Aktywne konto',result:'Zapisano'},
  ...networkSamples.map(([time,action,after])=>({source:'network',actor:'System',time,action,object:action.includes('VPN')?'NetBird':action.includes('dostępu')?'Cloudflare Access':'Punkt publiczny',before:'Kontrola połączenia',after,result:after==='Przekroczony czas'?'Błąd':'Sukces'})),
  ...senderDomains.map(object=>({source:'domain',actor:'System',time:dnsSampleTime,action:'Kontrola DKIM',object,before:'Selektor ml1',after:'Brak rekordu dla ml1',result:'Ostrzeżenie'})),
  ...Object.entries(mailboxSamples).map(([object,time])=>({source:'mailbox',actor:'System',time,action:'Kontrola odbioru',object,before:'Test odbioru',after:'Połączona',result:'Sukces'}))]
}
function auditSelection(){
 const history=auditHistory()
 const query=s.auditQuery||''
 const keys={actor:'Wykonawca',object:'Obiekt',action:'Operacja',result:'Wynik'}
 const {from,to}=s.auditFilters||{}
 const dateKey=item=>(item.day||'21.01.2025').split('.').reverse().map(v=>v.padStart(2,'0')).join('-')
 const shown=history.map((item,i)=>({...item,i})).filter(item=>
  (!from||dateKey(item)>=from)&&(!to||dateKey(item)<=to)&&
  Object.keys(keys).every(key=>!s.auditFilters?.[key]||s.auditFilters[key]==='Wszystkie'||s.auditFilters[key]===item[key])&&
  [item.action,item.actor,item.object,item.result].join(' ').toLowerCase().includes(query.toLowerCase()))
 const sortKey=item=>dateKey(item)+'T'+item.time.padEnd(8,':00')
 shown.sort((a,b)=>sortKey(a).localeCompare(sortKey(b))*(s.auditOldest?1:-1))
 const active=shown.find(item=>item.i===(s.auditIndex??1))||shown[0]
 return {shown,active,keys,history,from,to,query}
}
function auditDesk(intro){
 const {shown,active,keys,history,from,to,query}=auditSelection()
 const choices=Object.entries(keys).map(([key,label])=>select('audit_'+key,label,['Wszystkie',...new Set(history.map(item=>esc(item[key])))],esc(s.auditFilters?.[key]||'')))
 const activityIcon=item=>icon(({network:'world',domain:'shield',mailbox:'mail'})[item.source]||
  (item.action==='Zlecenie telefonu'?'phone':item.action.includes('uprawnie')||item.action==='Uprawnienia Ewy'?'shield':'settings'))
 const outcome=result=>['Odmowa','Cofnięto','Wycofano','Błąd usuwania','Błąd','Ostrzeżenie'].includes(result)?'<span class="tag mailProblem">'+icon('caution')+esc(result)+'</span>':tag(icon('check')+esc(result))
 const actorBadge=item=>ava(item.actor,item.actor===adam?'auditLead':item.actor===ewa?'auditMember':'')
 const objectIcon=item=>icon([adam,ewa].includes(item.object)?'user':item.source==='mailbox'?'mail':'label')
 const data=shown.map(x=>[esc(x.day||'21.01.2025')+' '+esc(x.time),row(actorBadge(x),esc(x.actor)),'<button type="button" class="'+(x===active?'current':'flat')+'" data-action="auditItem:'+x.i+'" aria-pressed="'+(x===active)+'">'+activityIcon(x)+esc(x.action)+'</button>',objectIcon(x)+esc(x.object),outcome(x.result)])
 const range='<div class="auditRange">'+input('audit_from','Od',from,'date')+input('audit_to','Do',to,'date')+'</div>'
 const filters=row(range,...choices,input('auditQuery','Szukaj w dzienniku',query),btn('auditSearch','Filtruj','primary'),btn('auditClear','Wyczyść'))
 // Only offer neighbours from the filtered list, in its current sort order.
 const related=active?.object?shown.filter(item=>item.object===active.object&&item!==active):[]
 const relatedPanel=related.length?'<div class="auditRelated">'+heading('Inne zdarzenia dla tego obiektu')+
  related.slice(0,3).map(item=>btn('auditRelated:'+item.i,activityIcon(item)+'<span>'+esc(item.action)+
   '<small>'+esc(item.day||'21.01.2025')+' · '+esc(item.time)+' · '+esc(item.actor)+'</small></span>'+outcome(item.result),'flat')).join('')+'</div>':''
 const inspection=active?.source&&active.action!=='Zmiana limitów'
 const comparison=side=>{
  const summary=esc(active[side])
  if(!active.grants)return summary
  return summary+'<ul class="auditGrants">'+['companyRead','companyWrite','read','write','salesRead'].map(code=>{
   const granted=active.grants[side].includes(code)
   return '<li class="'+(granted?'allowed':'denied')+'">'+icon(granted?'check':'invalid')+'<span class="srOnly">'+(granted?'Tak':'Nie')+' · </span>'+({companyRead:'Firmy · odczyt',companyWrite:'Firmy · edycja',read:'Kontakty · odczyt',write:'Kontakty · edycja',salesRead:'Sprzedaż · odczyt'})[code]+'</li>'
  }).join('')+'</ul>'
 }
 const detail=active?stack(between(heading(activityIcon(active)+esc(active.action)),outcome(active.result)),
  '<dl class="auditFacts"><dt>Data i godzina</dt><dd>'+esc(active.day||'21.01.2025')+' '+esc(active.time)+'</dd>'+
  '<dt>Wykonawca</dt><dd>'+actorBadge(active)+esc(active.actor)+'</dd>'+
  '<dt>Obiekt</dt><dd>'+objectIcon(active)+esc(active.object)+'</dd>'+
  '<dt>Źródło</dt><dd>'+icon('settings')+(({network:'Sieć',domain:'Domeny',mailbox:'Skrzynki',tls:'Certyfikaty TLS'})[active.source]||'Aplikacja MailLido')+'</dd></dl>',
  '<hr>',heading(inspection?'Szczegóły kontroli':'Zakres zmian'),'<div class="changePair">'+box(heading(inspection?'Kontrola':'Przed'),comparison('before'))+box(heading(inspection?'Wynik':'Po'),comparison('after'))+'</div>',auditTarget(active),active.action==='Cofnięcie delegacji'&&active.after==='Eksport · Zablokowany'?link(10,'Wstrzymany eksport'):''):heading('Brak pasujących zdarzeń')
 return intro+filters+grid(data.length?table(btn('auditOrder','Data i godzina '+(s.auditOldest?'↑':'↓'),'flat')+'|Wykonawca|Operacja|Obiekt|Wynik',data).replace('<th>','<th aria-sort="'+(s.auditOldest?'ascending':'descending')+'">'):'Zmień filtr, aby zobaczyć zdarzenia.',stack(detail,relatedPanel,heading('Powiązane ustawienia'),row(link(49,'Role'),link(41,'Dostęp API'))),'module auditDesk')
}
const keyPermissions={
 read:'Odczyt kontaktów',write:'Edycja kontaktów',companyRead:'Odczyt firm',companyWrite:'Edycja firm',
 mailRead:'Odczyt poczty',campaignRead:'Odczyt kampanii',campaignWrite:'Edycja kampanii',
 salesRead:'Odczyt szans',salesWrite:'Edycja szans',reportsRead:'Odczyt raportów'
}
const scopeCodes={
 read:'kontakty:read',write:'kontakty:write',companyRead:'firmy:read',companyWrite:'firmy:write',
 mailRead:'poczta:read',campaignRead:'kampanie:read',campaignWrite:'kampanie:write',
 salesRead:'sprzedaz:read',salesWrite:'sprzedaz:write',reportsRead:'raporty:read'
}
function permissionsOf(key){
 return key.permissions||Object.entries(keyPermissions).filter(([,label])=>key.scope.split(', ').includes(label)).map(([id])=>id)
}
function apiKeys(){
 return [{label:'CRM',mask:'abcd',scope:'Odczyt kontaktów',expiry:'2027-03-31',owner:adam,read:true,revoked:s.revoked},...(s.localKeys||[])]
}
function keyState(key){
 if(key.revoked)return 'Unieważniony'
 return key.expiry<=(s.keyDate||'2025-01-21')?'Wygasł':'Aktywny'
}
function filterKeys(){
 const query=val('keyQuery').toLocaleLowerCase('pl')
 const selected=val('keyState')
 const rows=[...root.querySelectorAll('.apiDesk section tbody tr')]
 const keys=apiKeys()
 let count=0
 rows.forEach((tr,i)=>{
  const key=keys[i]
  tr.hidden=(selected!=='Wszystkie'&&selected!==keyState(key))||![key.label,key.owner,key.scope,key.mask,key.description||'',...permissionsOf(key).filter(field=>Object.hasOwn(scopeCodes,field)).map(field=>scopeCodes[field])].some(v=>v.toLocaleLowerCase('pl').includes(query))
  if(!tr.hidden)count++
 })
 $('#keyCount').textContent=count?'Widoczne: '+count+' z '+keys.length:'Brak kluczy dla tych filtrów'
}
function apiDesk(intro,log){
 if(policyPilot)return intro+'<section class="stack box" data-key-pilot>'+heading('Dostęp do tematów · Port')+
  '<p>Środowisko testowe · tylko odczyt tematu w jednej skrzynce. Klucz wygasa po 15 minutach.</p>'+
  '<p role="status">Sprawdzanie dostępu…</p><div data-keys class="stack"></div>'+
  '<button type="button" disabled data-issue>Utwórz klucz odczytu</button>'+
  '<div data-once hidden><p>Skopiuj teraz. Po zamknięciu klucz zniknie.</p><code style="overflow-wrap:anywhere"></code>'+
  '<button type="button">Ukryj klucz</button></div></section>' 
 const keys=apiKeys()
 const rows=keys.map((key,i)=>[stack(row(icon('file'),esc(key.label)),key.description?'<small>'+esc(key.description)+'</small>':''),'••••'+esc(key.mask),permissionsOf(key).filter(field=>Object.hasOwn(scopeCodes,field)).map(field=>'<span class="scopeCode" title="'+scopeCodes[field]+'">'+keyPermissions[field]+'</span>').join(' '),esc(s.lastKeyUse?.[i]||'—'),row(ava(key.owner),esc(key.owner)),esc(shortDate(key.expiry)),
  stack(tag(keyState(key)),key.revoked?'':btn(i?'revoke:'+i:'revoke','Unieważnij','flat')),stack(btn('checkKey:'+i,'Sprawdź'),key.revoked?'':btn('replaceKey:'+i,'Wymień','flat'))])
 const filters=row('<input type="search" name="keyQuery" aria-label="Szukaj klucza, właściciela lub zakresu" placeholder="Szukaj klucza, właściciela lub zakresu" value="'+esc(s.keyQuery||'')+'">','<small id="keyCount" aria-live="polite"></small>',select('keyState','Stan',['Wszystkie','Aktywny','Wygasł','Unieważniony'],s.keyState),btn('resetKeys','Wyczyść'))
 const clock=row('Data symulacji · '+shortDate(s.keyDate||'2025-01-21'),btn('keyDay','Następny dzień'))
 return intro+'<div class="keyPath">'+link(48,'Ustawienia')+' / '+link(40,'Integracje')+' / <b>Klucze API</b></div>'+grid(stack(tabs([[41,'Klucze API'],[40,'Integracje'],[50,'Logi dostępu']]),filters,table('Nazwa|Klucz|Zakres|Ostatnie użycie|Właściciel|Wygasa|Stan|Próba',rows),select('keyOperation','Próba zakresu · bez zmiany danych',Object.values(keyPermissions),s.keyOperation),log,'<div id="tokenOnce" hidden></div>',clock),
  stack(heading('Wystaw nowy token API'),'<small>Dostęp dla jednej integracji. Dane przykładowe.</small>',input('name','Nazwa klucza *','','text','maxlength="80"'),input('description','Opis','','text','maxlength="120"'),heading('Zakres dostępu'),'<div class="keyPermissions">'+Object.entries(keyPermissions).map(([field,label])=>check(field,'<b>'+scopeCodes[field]+'</b><span>'+label+'</span>',false,label)).join('')+'</div>','<small>Edycja nie daje uprawnienia do odczytu. Obowiązują też prawa właściciela.</small>',input('expiry','Wygasa','','date'),
   '<div class="warning">Token testowy zobaczysz tylko raz. Wygasa na początku wskazanego dnia.</div>',between(save('Utwórz token testowy'),btn('clearKeyForm','Anuluj','flat')),link(50,'Dziennik audytu')),'module apiDesk')
}
const senderDomains=['zespol.example','port.example','marina.example']
function domainDesk(intro){
 const k=s.domainIndex||0,domain=senderDomains[k]
 const result=s.domainChecks?.[k]
 const selector=result?.selector??'ml1'
 const label=result?.found?'Znaleziono rekord DKIM':selector?'Brak DKIM':'Brak selektora'
 const dkim=entry=>entry?.found?tag('OK'):'<span class="dkimWarning">'+(entry?.selector===''?'Pominięto':'Brak')+'</span>'
 const rows=senderDomains.map((name,i)=>[btn('domainRow:'+i,name,i===k?'current':'flat'),'OK',dkim(s.domainChecks?.[i]),'OK','OK','OK',s.domainChecks?.[i]?.at||dnsSampleTime])
 const checks=auditHistory().filter(item=>item.source==='domain'&&item.object===domain&&item.action==='Kontrola DKIM').slice(0,5)
 const recent='<div class="domainChecks">'+heading('Ostatnie kontrole DKIM · '+domain)+table('Kiedy|Wykonawca|Selektor|Odczyt|Wynik',checks.map(item=>[
  esc(item.day||'21.01.2025')+' '+esc(item.time),esc(item.actor),esc(item.before.replace(/^Selektor /,'')),esc(item.after),
  item.result==='Sukces'?tag('Sukces'):'<span class="dkimWarning">'+esc(item.result)+'</span>'
 ]))+'</div>'
 const records=stack(between(heading('Domeny nadawców'),link(43,'Skrzynki')),table('Domena nadawcy|SPF|DKIM|DMARC|MX|TLS|Ostatni test',rows),
  heading('Domena linku publicznego'),'<div class="publicDomain">'+between('link.zespol.example',s.edgeOff?'<span class="tag mailProblem">Brak połączenia</span>':tag('Połączono'),link(51,'Sprawdź połączenie'))+'</div>',
  '<div class="domainServices">'+stack(heading('Skrzynki nadawcze'),...accounts().filter(address=>address.split('@')[1]===domain).map(address=>row(ava(address),esc(address))),accounts().some(address=>address.split('@')[1]===domain)?'':'Brak powiązanych skrzynek')+
   stack(heading('Powiązane usługi'),link(52,'Certyfikaty TLS'),link(50,'Dziennik audytu'))+'</div>',recent)
 const details=stack(heading(domain),heading('Wynik diagnostyki'),
  ...[['SPF','Poprawny'],['DKIM',result?.found?'Rekord dla '+esc(selector):selector?'Brak rekordu dla '+esc(selector):'Nie wykonano kontroli'],['DMARC','Polityka: quarantine'],['MX','Jeden rekord'],['TLS','STARTTLS']].map(([key,v])=>between(key,v)),
  '<hr>',heading(result?.found?label:'<span class="dkimWarning">'+label+'</span>'),input('selector','Selektor',selector),
  '<small>Symulacja DNS · selektor demo ma rekord tylko w domenie zespol.example.</small>',
  '<div id="dkimPreview" aria-live="polite"></div>',btn('test','Sprawdź ponownie','primary'),s.log[47]?'<p data-dkim-result class="'+(result?.found?'tag':'warning')+'">'+esc(s.log[47])+'</p>':'')
 return intro+grid(records,details,'domainDesk')
}
const validSelector=value=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(value)
function previewDkim(){
 const selector=val('selector'),k=s.domainIndex||0
 const pending=selector!==(s.domainChecks?.[k]?.selector??'ml1')
 if($('[data-dkim-result]'))$('[data-dkim-result]').hidden=pending
 $('#dkimPreview').innerHTML=stack(!selector?'Podaj selektor':validSelector(selector)?stack('<div><b>Nazwa: </b>'+esc(selector)+'._domainkey.'+senderDomains[k]+'</div>','<div><b>Wartość: </b>pobierz od dostawcy poczty</div>'):'Podaj pojedynczy selektor DNS bez domeny.',pending?'Zmiana wymaga ponownego testu.':'')
}
const tlsInventory=()=>[
 ['link.zespol.example','DNS-01','18.04.2025'],['mail.zespol.example','HTTP-01','03.02.2025'],
 ['port.example','Własny','15.07.2025'],['marina.example','DNS-01','28.01.2025'],
 ['keeper.example','HTTP-01','19.05.2025'],['sales.port.example','DNS-01','01.07.2025'],['crm.zespol.example','Własny','18.04.2025'],
 ...(s.tlsAdded||[]).map(name=>[name,'DNS-01','—'])
]
const tlsMethods=['Let’s Encrypt · DNS-01','Let’s Encrypt · HTTP-01','Własny certyfikat','Cloudflare Origin','Własne proxy']
const tlsChecks=['Brak pliku','Niepełny łańcuch','Inna nazwa domeny','Po terminie','Niezgodny klucz','Poprawny zestaw testowy']
function tlsDesk(intro){
 const k=s.tlsIndex||0
 const [domain,method,until]=tlsInventory()[k]
 const attempts=s.tlsHistory?.[k]||[]
 const last=attempts[0]
 const mode=last?.mode||tlsMethods[['DNS-01','HTTP-01','Własny'].indexOf(method)]
 const active=s.tlsActive?.[k]
 const state=i=>i>=7&&!s.tlsActive?.[i]?'<span class="tag mailProblem">Brak</span>':i===3&&!s.tlsActive?.[i]?'<span class="tag mailProblem">Wygasa (7 dni)</span>':tag('Ważny')
 const tableRows=tlsInventory().map(([d,m,end],i)=>[btn('pickTls:'+i,esc(d).replaceAll('.','.<wbr>'),i===k?'current':'flat').replace('<button','<button aria-pressed="'+(i===k)+'"'),s.tlsActive?.[i]?.method||m,s.tlsActive?.[i]?.until||end,state(i)])
 const records=attempts.map(item=>{
  const label=' · próba #'+item.n
  const dns=item.mode===tlsMethods[0]
  return '<section class="tlsAttempt">'+between(heading(item.mode+label),esc(item.at))+
   (dns?event('TXT','Dodano TXT'+label):'')+
   event('Wynik',item.problem?esc(item.problem)+' · nie wykonano walidacji':item.failed?'Błąd walidacji · nie odnowiono':item.mode===tlsMethods[2]&&!item.valid?'Brak pliku · nie wykonano walidacji':'Zweryfikowano · symulacja')+
   (dns?event('TXT','Usunięto własny TXT'+label):'')+'</section>'
 })
 const editor=stack(between(heading(domain),state(k)),'<div class="tlsCurrent">'+(active||until!=='—'?row('<b>Aktywny certyfikat</b>','<span>'+esc(active?.method||method)+'</span>','<time>'+esc(active?.until||until)+'</time>'):'Brak aktywnego certyfikatu')+'</div>',
  between(k===6?'Prywatny CRM · VPN':k===0?'Usługa publiczna':'Domena zespołu',active?.method==='Origin'?'Cloudflare → serwer':'TLS'),
  active?.method==='Origin'?'Przeglądarka → Cloudflare · osobny certyfikat':'',
  heading('Metoda wystawienia'),select('mode','Metoda',tlsMethods,mode),
  '<div id="tlsDns">'+select('token','Poświadczenie',['Cloudflare · DNS zespołu'])+heading('Walidacja DNS (TXT)')+esc('_acme-challenge.'+domain)+'</div>',
  '<div id="tlsHttp">'+(k===6?'Prywatny CRM pozostaje zamknięty. Wybierz DNS-01.':check('tlsPort','Testowa ścieżka dostępna na porcie 80',last?.httpAvailable!==false))+'</div>',
  '<div id="tlsFiles">'+select('tlsSet','Symulacja · certyfikat, łańcuch i klucz',tlsChecks,last?.fixture)+'</div>',
  '<div id="tlsOrigin">Cloudflare → serwer · wymaga aktywnego proxy Cloudflare. Certyfikat przeglądarki pozostaje osobny.</div>',
  '<div id="tlsProxy">TLS i odnowienie po stronie własnego proxy.</div>',
  row(btn('test','Testuj walidację'),btn('failDns','Symuluj nieudane odnowienie')),
  last?.valid&&active?.n!==last.n?btn('useCertificate','Przełącz po teście','primary'):'',
  !active&&until==='—'&&last?last.valid?'Symulacja · gotowy do przełączenia':'Walidacja nieudana · brak aktywnego certyfikatu':last?.problem?'<p class="warning">'+esc(last.problem)+' · zachowano certyfikat</p>':last?.failed?'<p class="warning">Walidacja nieudana · usunięto testowy TXT · zachowano certyfikat</p>':last?(active?.n===last.n?mint('Symulacja · przełączono certyfikat po próbie #'+last.n):'Symulacja · aktywny certyfikat bez zmian'):'',
  heading('Dziennik walidacji'),...(records.length?records:['Brak prób dla tej domeny.']),
  heading('Pozostałe rekordy TXT'),tag('Zachowano · weryfikacja domeny #12'))
 const related=stack(heading('Powiązane'),link(47,'Domeny'),link(51,'Sieć i usługi publiczne'),link(43,'Skrzynki'),link(50,'Dziennik audytu'),heading('Opiekun'),row(ava(adam),adam),heading('Ostatnia walidacja'),last?stack('Próba #'+last.n,esc(last.at),last.valid?tag('Zweryfikowano'):'<span class="tag mailProblem">Błąd</span>'):'Brak prób',heading('Termin ważności'),esc(active?.until||until),state(k))
 return intro+'<div class="workspace tlsDesk"><nav class="side stack">'+panels(52).side+'</nav><section class="stack">'+btn('newTlsDomain','＋ Dodaj domenę','primary')+table('Domena|Metoda|Wygasa|Stan',tableRows)+'</section><section class="stack">'+editor+'</section><aside class="stack">'+related+'</aside></div>'
}
function tlsOptions(){
 const choice=tlsMethods.indexOf(val('mode')),dns=choice===0
 $('#tlsHttp').hidden=choice!==1
 $('#tlsFiles').hidden=choice!==2&&choice!==3
 $('#tlsOrigin').hidden=choice!==3
 $('#tlsProxy').hidden=choice!==4
 const apply=$('[data-action=useCertificate]')
 if(apply)apply.hidden=!candidateMatches()
 $('#tlsDns').hidden=!dns
 root.querySelector('[data-action=failDns]').hidden=!dns
}
function candidateMatches(){
 const k=s.tlsIndex||0,last=s.tlsHistory?.[k]?.[0]
 return last?.valid&&last.mode===val('mode')&&(!last.fixture||last.fixture===val('tlsSet'))&&
  (last.mode!==tlsMethods[1]||!!$('[name=tlsPort]')?.checked)
}
function validateTls(failed){
 const k=s.tlsIndex||0,mode=val('mode')
 if(failed&&mode!==tlsMethods[0])return
 s.tlsHistory??={}
 const attempts=s.tlsHistory[k]??=[]
 const n=(s.tlsAttempt||17)+1
 s.tlsAttempt=n
 const fixture=[tlsMethods[2],tlsMethods[3]].includes(mode)?val('tlsSet'):null
 const problem=mode===tlsMethods[1]&&!$('[name=tlsPort]')?.checked?'Niedostępny port 80':
  mode===tlsMethods[3]&&k!==0?'Brak proxy Cloudflare':fixture&&fixture!==tlsChecks[5]?fixture:''
 const httpAvailable=mode===tlsMethods[1]?!!$('[name=tlsPort]')?.checked:undefined
 attempts.unshift({mode,failed,n,fixture,problem,httpAvailable,valid:!failed&&!problem&&tlsMethods.includes(mode),at:new Date().toLocaleTimeString('pl-PL')})
 attempts.length=Math.min(attempts.length,6)
 const cleanup=mode===tlsMethods[0]?' · usunięto własny TXT':''
 recordChange('Walidacja TLS',tlsInventory()[k][0],mode+' · próba #'+n,(problem||(failed?'Błąd walidacji':'Zweryfikowano'))+cleanup,attempts[0].valid?'Sukces':'Błąd',s.role,'tls')
}
function pendingDecisions(){
 return Number(!!s.pending)+Number(!!s.officePending)
}
function acknowledgeDecisions(at){
 const count=pendingDecisions()
 if(!count||s.edgeOff)return
 if(s.pending){
  recordRestriction('Potwierdzono synchronizację')
  s.pending=false;s.stop=true
 }
 s.officePending=false
 s.confirmedDecisions=(s.confirmedDecisions||0)+count
 s.lastDecisionAt=at
}
function networkLog(action){
 s.networkEvents??=[]
 const at=new Date().toLocaleTimeString('pl-PL')
 s.networkEvents.unshift([at,action,s.edgeOff?'Brak połączenia':'HTTP 200'])
 s.networkEvents.length=Math.min(12,s.networkEvents.length)
 recordChange(action,'Punkt publiczny','Synchronizacja decyzji',s.networkEvents[0][2],s.edgeOff?'Ostrzeżenie':'Sukces',s.role,'network')
 return at
}
function networkView(intro,log){
 const events=[...(s.networkEvents||[]),...networkSamples].slice(0,6)
 const status=s.edgeOff?'Brak połączenia':'HTTP 200'
 const left=stack(heading('Dostęp i połączenia'),heading(icon('secure')+'Prywatny CRM'),between('VPN · NetBird',tag('Połączono')),between('Cloudflare Access',tag('Aktywny')),
  heading(icon('shield')+'Publiczny punkt końcowy'),between('Usługa publiczna',s.edgeOff?status:tag(status)),between('Adres publiczny','link.zespol.example'),
  between('Ostatnie potwierdzenie',esc(s.lastDecisionAt||'—')),between('Zaległe zdarzenia',pendingDecisions()),'<div class="linkImpact">'+heading('Starsze linki')+'Odłączenie zatrzymuje zależne wysyłki. Dotychczasowe linki nadal obsługuje usługa publiczna.'+
  '<details><summary>Sprawdź skutki odłączenia</summary>'+stack(between('Rezygnacje','Zapis lokalny'),between('Otwarcia','Odbiór zdarzeń'),between('Kliknięcia','Przekierowania'),'Po ponownym połączeniu pobierz zaległe decyzje i sprawdź kolejkę. Wyłączenie pomiarów dla nowych kampanii nie wyłącza dawnych linków.')+'</details></div>',heading('Szybkie akcje'),btn('test','Sprawdź ponownie'),extraPanel(51),log)
 const center=stack(heading('Ostatnie zdarzenia'),table('Godzina|Zdarzenie|Szczegóły',events),
  heading('Testy połączeń'),table('Test|Wynik|Czas',[
   ['Publiczny punkt końcowy',s.edgeOff?'<span class="tag mailProblem">'+status+'</span>':tag(status),s.edgeOff?'—':'142 ms'],['VPN (NetBird)',tag('OK'),'48 ms'],['Cloudflare Access',tag('OK'),'71 ms'],['DNS (link.zespol.example)',tag('OK'),'18 ms']]),
  '<div class="warning">'+(s.edgeOff?'Przerwa w dostępności. Kampanie zależne wstrzymane. Uzgodnij rezygnacje przed wznowieniem.':'Poprzednia przerwa w dostępności · 10:28–10:37. Sprawdź potwierdzenia po przywróceniu połączenia.')+'</div>')
 const paused=s.edgeOff||pendingDecisions()||!s.campaign||s.broken||s.replyDown||s.withdrawn||s.unknown
 const right=stack(heading('Dotknięte kampanie'),between(link(20,'Porty'),paused?'<span class="tag mailProblem">Wstrzymana</span>':tag('Aktywna')),link(26,'Sprawdź kolejkę'),
  heading('Uzgodnienie decyzji'),between('Do potwierdzenia',pendingDecisions()),between('Potwierdzono',s.confirmedDecisions||0),
  table('Źródło|Stan',[['Rezygnacja',s.pending?'Oczekuje':'Brak zaległości'],['Skrzynka ogólna',s.officePending?'Oczekuje':'Brak zaległości']]),
  heading('Ostatnie potwierdzenie'),esc(s.lastDecisionAt||'Brak potwierdzeń'),link(50,'Dziennik audytu'),
  !s.campaign?'Po uzgodnieniu decyzji osobno wznów kampanię.':'',link(56,'Sprawdź rozbieżności'),s.edgeOff?link(55,'Porównaj kopie obu usług'):'',link(52,'Certyfikaty TLS'))
 return intro+'<div class="networkDesk"><section class="stack">'+left+'</section>'+grid(center,right,'module')+'</div>'
}
function calendarAccounts(intro,log){
 const providers=['Google Calendar','Microsoft 365']
 const state=k=>s['disconnect'+k]?'<span class="tag mailProblem">Dostęp cofnięty</span>':tag('Połączone')
 const accounts=stack(heading('Połączone konta'),...providers.map((name,k)=>box(row(ava(name),heading(name)),email,state(k),s['disconnect'+k]?'Wymiana wyłączona':s['busy'+k]?'Pobrano zajętość':'Oczekuje na pobranie')),heading('Ustawienia'),link(40,'Integracje'),link(33,'Kalendarz'),link(34,'Spotkanie i zaproszenia'))
 const controls=providers.map((name,k)=>{
  const count=Object.keys(s.calendarCopies?.[k]||{}).length
  return '<section class="calendarProvider" data-provider="'+k+'">'+box(row(heading(name),state(k)),
   s['disconnect'+k]?'Wymiana zablokowana':stack(row(btn('availability:'+k,'Pobierz zajętość','','Pobierz zajętość · '+name),btn('disconnect:'+k,'Odłącz','','Odłącz · '+name)),
    s['busy'+k]?tag('Zajęty · '+s['busy'+k]):'Bez tytułów prywatnych wydarzeń',
    row(btn('sync:'+k,'Eksportuj termin','','Eksportuj termin · '+name),tag('Bez zaproszeń'))),
   'Wpisy: '+count)+'</section>'
 })
 const meetings=s.meetings||[]
 const picker=meetings.length?'<label>Termin do eksportu<select name="meetingKey">'+meetings.map(m=>'<option value="'+esc(m.key)+'" '+(m.key===s.exportMeeting?'selected':'')+'>'+esc(m.subject+' · '+m.date+' '+m.time)+'</option>').join('')+'</select></label>':link(34,'Dodaj termin')
 const editor=stack(heading('Udostępnianie terminów'),tag('Import · tylko status zajętości'),'<small>CRM → kalendarz zewnętrzny · ręczny eksport bez zaproszeń</small>',input('target','Eksport do','Kalendarz zespołu'),save('Zapisz synchronizację'),log,picker,...controls)
 const conflicts=providers.flatMap((name,k)=>{
  if(!s['busy'+k]||s['disconnect'+k])return []
  const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5))
  const [start,end]=s['busy'+k].split('–').map(minutes)
  const overlap=meetings.filter(m=>m.date==='2025-01-24'&&minutes(m.time)<end&&minutes(m.time)+Number(m.len)>start)
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
  const collisions=overlap.map(m=>{
   const from=minutes(m.time),to=from+Number(m.len)
   return stack(heading('Kolizja · '+esc(m.subject)),between('CRM',esc(m.time)+'–'+clock(to%1440)+(to>=1440?' (+1 dzień)':'')),
    between('Wspólny czas',tag((Math.min(to,end)-Math.max(from,start))+' min')),btn('meet:'+m.key,'Zmień termin · '+esc(m.time)))
  })
  return [box(heading(name),'24.01.2025 · Europe/Warsaw',between('Zajęty',esc(s['busy'+k])),...(collisions.length?collisions:['Bez konfliktu']))]
 })
 const copies=providers.flatMap((name,k)=>Object.entries(s.calendarCopies?.[k]||{}).map(([key,m])=>{
  const local=meetings.find(item=>item.key===key)
  const status=!local?'Odwołano lokalnie':local.revision!==m.revision?'Lokalnie v'+local.revision+' · eksport nieaktualny':m.target!==(s.fields[42]?.target||'Kalendarz zespołu')?'Zmieniono kalendarz docelowy · eksport nieaktualny':'Zgodna wersja'
  return event(name,esc(m.subject)+' · v'+m.revision+' · '+esc(m.target)+'<br>'+status,esc((m.date?shortDate(m.date)+' · ':'')+m.time))
 }))
 const pending=providers.filter((name,k)=>!s['busy'+k]&&!s['disconnect'+k])
 return intro+'<div class="workspace calendarDesk"><section class="stack">'+accounts+'</section>'+grid(editor,stack(heading('Zajętość i konflikty'),...conflicts,
  ...pending.map(name=>box(heading(name),'Pobierz zajętość, aby sprawdzić kolizje z terminami w CRM.')),
  link(33,'Sprawdź terminy'),heading('Ostatni eksport każdego spotkania'),...copies,
  copies.length?'':'Brak wyeksportowanych spotkań. Zapis terminu w CRM nie wysyła zaproszeń.'),'module')+'</div>'
}

function screen(n){
 const intro=title(n===67?'Dzisiaj':names[n-1],spacer,tag('Symulacja'),btn('menu',limited()?'Menu':'Wszystkie widoki'))
 const nav=n>=5&&n<=13?tabs([[5,'Osoby'],[6],[8],[9,'Import'],[11],[12],[13,'Duplikaty']]):n>=14&&n<=17?tabs([[1],[14],[15],[16],[17]]):n>=18&&n<=28?tabs([[18],[19],[20,'Porty'],[3,'Odbiorcy'],[22,'Treść'],[23,'Zasady'],[24],[25],[26,'Kolejka'],[28]]):n===30?'<div class="tabs"><b>Sprzedaż</b>'+link(30,'Lista','active')+link(29,'Lejek')+link(39,'Prognoza')+'</div>':n>=29&&n<=34?tabs([[29],[30,'Lista'],[31],[32],[33],[34]]):n>=35&&n<=42?tabs([[35],[36],[37],[38],[39],[40],[41],[42]]):n>=43&&n<=57?tabs([[43],[46],[47],[48],[49,'Role'],[50,'Audyt'],[51,'Sieć'],[52,'TLS'],[54],[55],[56],[57]]):''
 const log=s.log[n]?mint(esc(s.log[n])):''
 if([22,23,25].includes(n)&&location.hash===url(n)+'?sample=cold')return intro+coldReview(n)
 const layout=(left,right,footer='')=>{
 const sections=panels(n)
 if(n===7)sections.side=firmPanel()
 if(n===9){
  const progress='<ol class="importSteps">'+['Plik','Mapowanie kolumn','Sprawdzenie','Import'].map((name,i)=>'<li '+(i===1?'aria-current="step"':'')+'>'+name+'</li>').join('')+'</ol>'
  return intro+progress+grid(stack(left,extraPanel(n),sections.main),stack(right,sections.detail),'module mappingDesk')
 }
 if(n===13){
  const rows=importLedger().rows.filter(r=>r.duplicate)
  const person=mergePerson()
  sections.side=stack(heading('Możliwe duplikaty ('+rows.length+' par)'),...rows.map((r,j)=>{
   const i=mergePeople[j],name=i?people[i][0]:directoryName(),firm=i?people[i][1]:s.affiliation||people[i][1]
   const detail=mergedPair(i)?'Scalono':'2 rekordy'
   return '<div class="mergePair'+(i===person?' mergeSelected':'')+'"><a href="'+url(13)+'?line='+r.line+'"'+(i===person?' aria-current="page"':'')+'>'+
    ava(name)+ava(name)+'<span><b>'+esc(name)+'</b><small>'+esc(firm)+'</small></span><small>'+detail+'</small></a>'+
    '<button data-action="duplicateRow:'+r.line+'" class="flat" title="Wiersz '+r.line+'" aria-label="Pokaż wiersz '+r.line+' w imporcie">›</button></div>'
  }),link(10,'Wróć do kontroli'))
  const history=person?event('Wiadomość · '+esc(person?people[person][0]:directoryName()),esc(people[person][2]),people[person][3])+event('Import · mariny.csv',esc(mergeSources(person)[1].address)):sections.main
  const trail='<div class="mergeTrail">'+link(5,'Kontakty')+' / '+link(10,'Duplikaty')+'</div>'
  return trail+title(icon('contacts')+names[12],spacer,tag('Symulacja'),btn('menu','Wszystkie widoki'))+'<div class="workspace mergeDesk"><nav class="side stack">'+sections.side+'</nav>'+
   grid(left+'<details><summary>Historia adresów</summary>'+history+'</details>',right+heading('Historia kontaktu')+event('Wiadomość · '+esc(person?people[person][0]:directoryName()),esc(people[person][2]),people[person][3])+event('Import · mariny.csv',esc(mergeSources(person)[1].address))+conversation(person).notes.map(note=>event('Notatka wewnętrzna',esc(note))).join(''),'module')+'</div>'+footer
 }
 if(n===17){
  const status=s.fields[17]?'Powiązano':'Wymaga decyzji'
  return title(names[n-1],tag(status),'<small>Odpowiedź z dodatkowego adresu</small>',spacer,tag('Symulacja'),btn('menu','Wszystkie widoki'))+
   '<div class="workspace matchDesk"><section class="side stack">'+left.list+'</section>'+grid(left.body,stack(log,right),'module')+'</div>'
 }
 if(n===22){
  const copyTitle='<div class="copyHeading">'+link(18,'Kampanie')+' / '+link(20,'Porty')+' / Przygotowanie<h1>'+names[n-1]+'</h1></div>'
  const header='<div class="bar copyBar">'+copyTitle+spacer+stack('<small>Kampania</small>','Porty / Przygotowanie')+stack('<small>Segment</small>',link(21,'Porty'))+stack('<small>Cel</small>',esc(offer))+stack('<small>Właściciel</small>',row(ava(adam),adam))+tag('Symulacja')+btn('menu','Wszystkie widoki')+'</div>'
  sections.side=stack(between(heading('Sekwencja kampanii'),'<small>3 kroki</small>'),...['Pierwszy kontakt','Oferta','Przypomnienie'].map((x,i)=>btn('inspectStep:'+i,stack('<b>'+(i+1)+' · '+x+'</b>','<small>'+['Start','Po 4 dniach','Przy braku odpowiedzi'][i]+'</small>'),(s.inspectStep??1)===i?'current':'flat')),link(20,'Porty · przegląd'))
  if(s.inspectStep===0||s.inspectStep===2){
   const last=s.inspectStep===2
   left=stack(heading(last?'3 · Przypomnienie':'1 · Pierwszy kontakt'),tag('Podgląd warunków'),last?'Po odpowiedzi człowieka krok pozostaje zatrzymany.':'Wymagane sprawdzenie uprawnień, blokad i nadawcy.',link(last?3:21,last?'Odbiorcy i statusy':'Sprawdź kwalifikację'),btn('inspectStep:1','Wróć do edycji oferty'))
   return header+'<div class="workspace"><nav class="side stack">'+sections.side+'</nav>'+grid(left,sections.main,'module')+'</div>'
  }
  return header+'<div class="workspace"><nav class="side stack">'+sections.side+'</nav>'+grid(left+extraPanel(n)+sections.main,log+right,'module')+'</div>'
 }
 if(n===12&&personalArchive())return intro+grid(stack(link(12,'← Blokady i archiwum'),heading('Archiwizacja kontaktu'),extraPanel(n)),
  stack(heading('Skutki archiwizacji'),'Archiwizacja wstrzymuje udział tej osoby w obu kampaniach. Przywrócenie kontaktu nie wznawia wysyłki ani nie usuwa sprzeciwu.',restrictionHistory({person:0})),'module restrictions')
 if(n===12)return intro+'<div class="restrictionTabs">'+
  ['Blokady','Archiwum','Wszystkie'].map((name,i)=>{
   const active=(s.restrictionFilters?.state||'Wszystkie')===['Blokada','Archiwum','Wszystkie'][i]
   return btn('restrictionView:'+i,name,active?'current':'flat').replace('<button','<button aria-pressed="'+active+'"')
  }).join('')+
  link(13,'Duplikaty')+link(5,'Kontakty')+(s.withdrawn||limited()||delegate?'':'<a data-archive-contact href="'+url(12)+'?contact=0">Archiwizacja kontaktu</a>')+spacer+(s.withdrawn||limited()||delegate?tag('Eksport zablokowany'):btn('exportBlocks',icon('upload')+' Eksport CSV'))+'</div>'+grid(left,stack(right,sections.main,sections.detail),'module restrictions')
 if(n===24)return intro+'<div class="scheduleContext">'+row(link(20,'Porty · Przygotowanie'),link(21,'Segment · Porty'),icon('clock'),'Poniedziałek – piątek · 09:00–16:00',spacer,link(26,'Plan wysyłek'))+'</div>'+grid(left+extraPanel(n)+'<div class="slotControls">'+slotPanel()+'</div>',weeklyForecast()+log+right+savedSlot(),'module scheduleDesk')
 if(n===46){
  const boxes=stack(between(heading('Skrzynki / tożsamości'),link(44,'＋ Dodaj')),
   ...accounts().map((address,i)=>btn('pickIdentity:'+i,row(ava(s.boxNames?.[address]||address),stack('<b>'+esc(s.boxNames?.[address]||identity(address,'PL').name)+'</b>',esc(address))),'flat')),
   link(43,'Wszystkie skrzynki'))
  return intro+'<div class="workspace identities"><nav class="side stack">'+boxes+'</nav>'+grid(left,log+right+sections.detail,'module')+'</div>'
 }
 if(n===8)sections.side=stack(heading('Grupy ręczne'),limited()||delegate||s.withdrawn?'':btn('createManual','Nowa grupa'),manualGroups(),link(5,'Wszystkie kontakty'),link(6,'Firmy'),'<hr>',heading('Segmenty dynamiczne'),btn('preset:all','Wszyscy'),btn('preset:PL','Polska'),btn('preset:DE','Niemcy'),'<hr>',heading('Język'),...['PL','EN','DE'].map(x=>btn('localeFilter:'+x,x)),btn('preset:all','Wyczyść filtry'))
 if(n===20)return '<div class="campaignPath">'+link(18,'Kampanie')+' / Porty</div>'+title(names[n-1],spacer,tag('Symulacja'),btn('pause',s.campaign?'Wstrzymaj':'Wznów'))+campaignTabs()+'<div class="workspace overview"><section class="stack overviewList">'+overviewRecipients()+'</section>'+grid(left,versionOverview(right,log),'module')+'</div>'
 if(n===19)return intro+grid(stack(left,extraPanel(n)),stack(log,right),'module newCampaignDesk')
 if(n===14)return intro+grid(left+extraPanel(n)+sections.main,detail+log+right+sections.detail,'letterDesk')
 if(n===37)sections.side=''
 const content=grid(left+extraPanel(n)+sections.main,log+right+sections.detail,'module')
 return intro+(sections.side?'<div class="workspace"><nav class="side stack">'+sections.side+'</nav>'+content+'</div>':nav+content)
}
 const crm=table(n===8?'Kontakt|Firma|Kraj|Język|E-mail|Telefon':'Kontakt|Firma|Kraj|Język|Opiekun|Następny krok',[...people,...s.contacts,...(s.importRows||[])].map(([name,co,phoneValue,mailValue,,importLang,callLog,blocked,importCountry],i)=>{
  const country=i>=people.length?importCountry||'—':[1,4,6,8,11].includes(i)?'DE':'PL'
  const lang=i>=people.length?importLang||'—':i?i%2?'DE':'PL':({Polski:'PL',Niemiecki:'DE',Angielski:'EN'})[s.language]
  return [row(n===5?groupPicker(i,i?name:directoryName()):'',ava(i?name:directoryName()),i?(i<people.length?recordLink(2,i,name):(n===5?directoryButton(i-people.length,name):'<span class="directoryName">'+esc(name)+'</span>')+'<small>'+esc([n===8?'':phoneValue||mailValue,callLog,blocked?'STOP':''].filter(Boolean).join(' · '))+'</small>'):link(2,esc(directoryName()))),!i?currentEmployer():i<people.length?recordLink(7,i,co):esc(co),country,lang,
   n===8?esc(segmentAddress(i)||'—')+(s.manualGroups?.[s.manualGroup]&&!limited()&&!delegate&&!s.withdrawn?btn('detachMember:'+i,'Usuń z grupy','flat'):''):row(ava(personOwner(i)),esc(personOwner(i))),
   n===8?esc((!i?s.phone:i>=people.length?phoneValue:'')||'—'):i&&i<people.length?people[i][2]:i?'—':esc(s.task?.when||'Odpowiedź')]
 }))
 const sender=select('sender','Skrzynka',accounts())
 const detail=n===14?'<div id="recipientPanel">'+recipientPanel()+'</div>':''
 const preview=n===22?stack(between(heading('Podgląd na żywo'),'<label>Kontakt<select id="sampleRecipient" aria-label="Kontakt w podglądzie"><option value="person">'+esc(directoryName())+'</option><option value="office">Centrala</option></select></label>'),
  '<dl class="copyEnvelope"><dt>Od</dt><dd>'+esc(email)+'</dd><dt>Do</dt><dd id="liveTo">'+esc(s.mail)+'</dd><dt>Temat</dt><dd id="liveSubject"></dd></dl>','<p id="liveText" style="white-space:pre-wrap">'+esc(s.text||plain)+'</p>',between(tag('Śledzenie wyłączone'),'<small id="sampleSource" aria-live="polite"></small>'),'<div class="missingField">'+heading('Gdy brakuje pola')+'Zatrzymaj do poprawy</div>'):
  stack(heading('Podgląd · zwykły tekst'),'<p id="liveText" style="white-space:pre-wrap">'+esc(n===23?personalCopy():s.text||plain)+'</p>',tag('Śledzenie wyłączone'))
 const test=btn('test','Sprawdź ponownie')
 const dates=stack(input('date','Data','2025-01-24','date'),input('time','Godzina','12:30','time'))
 switch(n){
 case 4:case 67:return daily()
 case 5:return directory(crm)
 case 6:return companyDirectory()
 case 7:return layout(companyOverview(),stack(heading('Dodaj aktywność'),tag('Aktywność dotyczy tylko firmy Port'),select('activityKind','Typ aktywności',['Telefon wychodzący','Telefon przychodzący','Spotkanie','Notatka']),input('activityContact','Numer / osoba','Centrala'),area('memo','Notatka'),select('activityResult','Wynik',['Nie podano','Ustalono dalsze kroki','Brak odpowiedzi','Zakończono rozmowę']),input('step','Kolejny krok'),row(input('date','Data','2025-01-24','date'),input('time','Godzina','12:30','time')),select('owner','Wykonawca',[adam,ewa]),save('Zapisz aktywność')))
 case 8:return layout(stack(between(heading(esc(s.manualGroups?.[s.manualGroup]?.name||s.fields[8]?.name||'Segmenty · Marina')),tag(s.manualGroups?.[s.manualGroup]?'Grupa ręczna':'Segment dynamiczny')),between(heading('Warunki segmentu'),select('segmentMode','Dopasowanie',['Wszystkie warunki','Dowolny warunek'])),
  '<div class="segmentRules">'+[select('country','Kraj',['Wszystkie','PL','DE']),select('language','Język',['Wszystkie','DE','PL','EN']),select('addressFilter','Adres e-mail',['Wszystkie','Z adresem','Bez adresu'])].map((control,index)=>'<div>'+control+btn('clearRule:'+index,'×','flat').replace('<button','<button aria-label="Wyczyść warunek · '+['Kraj','Język','Adres e-mail'][index]+'"')+'</div>').join('')+'</div>','<h2 id="segmentCount" aria-live="polite"></h2>',crm),stack(heading('Podsumowanie segmentu'),'<div id="segmentBreakdown" aria-live="polite"></div>',heading('Przykładowe osoby'),'<div id="segmentSample" class="stack"></div>',heading('Zapisz segment'),input('name','Nazwa','Marina PL i DE'),save('Zapisz segment'),link(21,'Sprawdź kwalifikację')))
 case 9:case 10:
  if(policyPilot)return title(names[n-1],spacer,tag('Baza testowa'))+nav+'<section class="stack box" data-csv-pilot></section>'
  if(n===10)return importReview()
  return layout(stack(mappingToolbar(),table('Kolumna w pliku|Przykładowe wartości (z pliku)|Pole w MailLido',importColumns.map((x,i)=>[check('include'+i,x,(s.mapDraft?.[i]||s.mapping?.columns[i]||x)!=='Pomiń'),[1,2,3].map(n=>importSource(n,'test'+n+'@port.example')[i]).join(', '),select('map'+i,'',[...importColumns,'Pomiń'],s.mapDraft?.[i]||s.mapping?.columns[i]||x,'Pole docelowe: '+x)]))),stack(heading('Ustawienia importu'),check('empty','Aktualizuj tylko puste pola',s.mapping?.empty??true),select('owner','Opiekun',[adam,ewa],s.mapping?.owner),btn('map','Sprawdź mapowanie','primary')))

 case 11:{
  const record=s.sharedField||{name:'Liczba miejsc',revision:0}
  const defs=definitions(record)
  const filter=s.defFilter||'Wszystkie typy'
  const extra=s.customDefs?.find(d=>d.key===defs[s.defIndex]?.[1])
  const headers=['Etykieta','Klucz','Typ','Użycia'].map((name,i)=>btn('sortDefinition:'+i,name,'flat').replace('<button','<button aria-label="Sortuj: '+name+'"'))
  const symbols={'Tekst':'label','Liczba':'numbers','Data':'date','Tak / Nie':'check','Lista wyboru':'bullets'}
  const entries=defs.flatMap(([label,key,type,count],i)=>filter!=='Wszystkie typy'&&type!==filter?[]:[[btn('pickDefinition:'+i,icon(symbols[type])+label,i===(s.defIndex??2)?'current':'flat'),key,type,count]])
  const trail='<nav aria-label="Położenie">'+link(5,'Kontakty')+' / <span aria-current="page">Pola własne</span></nav>'
  const fieldIntro=title(names[10],trail,spacer,tag('Symulacja'),btn('menu','Wszystkie widoki'))
  return fieldIntro+grid(stack(row(limited()||delegate||s.withdrawn?'':btn('newDefinition','＋ Dodaj pole własne','primary'),link(9,'Import'),spacer,select('defFilter','',['Wszystkie typy',...customTypes],filter,'Filtr typów pól')),table(headers,entries)),
   stack(log,(s.defIndex??2)===2?berthEditor(record,defs[2][3]):stack(heading(defs[s.defIndex][0]),list(['Klucz',defs[s.defIndex][1]],['Typ',defs[s.defIndex][2]],['Użycia',defs[s.defIndex][3]])),extra?stack('Pole kontaktu · stały klucz',extra.options?esc(extra.options.join(' · ')):'',link(5,'Edytuj wartość w kontakcie')):panels(11).detail),'definitionDesk')
 }
 case 12:return layout(...restrictionDesk())
 case 13:return mergePerson()===undefined?intro+box(heading('Nie znaleziono pary'),link(10,'Wróć do kontroli')):layout(...mergePreview())
 case 14:return layout(stack(row(sender,select('locale','Język podpisu',Object.keys(sampleLanguages))),input('to','Do',s.mail),row(input('cc','DW'),input('bcc','UDW')),input('subject','Temat',s.fields[14]?.to&&s.fields[14].to!==s.mail?'':offer),select('type','Rodzaj',['Korespondencja','Marketing']),area('body','Zwykły tekst',s.compose||''),'<div class="signatureFoot" id="selectedIdentity"><small id="composeFrom"></small><div id="composeSignature"></div></div>',row(btn('previewLetter','Podgląd'),btn('letterTemplates','Szablony'),s.attached?attachmentLink(s):link(15,'Dodaj materiał'),s.attached?btn('detach','Usuń załącznik'):'',btn('compose','Wyślij','primary'))),stack(heading('Przypomnij, jeśli nie odpowiedzą'),dates,save('Ustaw przypomnienie'),btn('afterThree','3 dni od przyjęcia'),s.remind?row(tag(esc(s.remind)),btn('cancelReminder','Usuń przypomnienie')):''))
 case 15:return filesPage()
 case 16:return archiveView()
 case 17:{
  const names=[marta,'M. Nowak · Marina']
  const chosen=names.indexOf(s.fields[17]?.match)===1?1:0
  return layout(matchThread(),
   stack(heading('Powiąż wiadomość z kontaktem'),'<small>Adres mn@port.example wymaga sprawdzenia. Wybierz właściwy kontakt.</small>', ...names.map((name,i)=>btn('pickMatch:'+i,row(ava(name),stack('<b>'+name+'</b>','<small>'+esc(i?'Marina · inna firma':s.mail)+'</small>')),i===chosen?'current full':'flat full')),
    select('match','Kontakt',names,names[chosen]),'<div id="matchSummary"></div>',save('Powiąż bez wznawiania'),btn('stop','Potwierdź sprzeciw marketingowy')))
 }

 case 18:return campaignDirectory()
 case 19:return layout(stack(heading('Wybierz rodzaj'),...types.map((x,i)=>btn('kind:'+i,icon(['mail','send','label','file'][i])+'<b>'+x+'</b><small>'+['Bieżąca sprawa · jeden krok','Pierwszy kontakt · zwykły tekst, STOP i bezpośredni adres rezygnacji','Oferta z rezygnacją i zatwierdzoną stopką','Wydanie dla zapisanych odbiorców'][i]+'</small>','kindChoice '+(s.kind===x?'current':'')))),stack(heading(s.kind),input('name','Nazwa *',s.fields[19]?.name),select('owner','Prowadzący *',[adam,ewa]),select('language','Język domyślny',Object.keys(sampleLanguages)),area('description','Cel i grupa odbiorców',''),'<dl class="draftFormat"><dt>Format wiadomości</dt><dd>'+icon('file')+(richKind(s.kind)?'Tekst lub tekst z HTML':'Czysty tekst')+'</dd><dt>Zapis na newsletter</dt><dd>'+icon('contacts')+(s.kind==='Newsletter'?'Wymagany zapis':'Bez zapisu na newsletter')+'</dd><dt>Śledzenie</dt><dd>'+icon('excluded')+'Śledzenie wyłączone</dd></dl>',save('Zapisz szkic'),link(18,'Wróć do kampanii')))
 case 20:return layout(baseFlow(),stack(heading('Kontrola wersji 2'),['draft','approved'].includes(s.phase)?tag('Gotowi · '+qualifiedBase()+' / 200'):'',link(21,'Sprawdź otwartą szansę'),btn('baseTest','Wyślij próbkę wersji 2'),sampleList()))
 case 21:{
  const excluded=Array.from({length:9},(_,i)=>[i?'adres'+i+'@port.example':'biuro@port.example',i<5?'Sprzeciw':'Inna kampania',i<5?'Blokada':'Wykluczono'])
  const decision=campaignDecision()
  const blocked=decision==='Blokada'
  const blockReason=s.unsub?'Rezygnacja z wiadomości':s.merged?'Blokada marketingowa po scaleniu':s.archived?'Kontakt w archiwum':'Blokada kontaktu'
  const ledger=importLedger()
  const source=stack(heading('Źródła odbiorców'),link(10,'Porty · import CSV<small>'+ledger.rows.length+' wierszy</small>'),link(8,'Grupy i segmenty<small>Sprawdź skład grup</small>'),'<hr>',heading('Podsumowanie importu'),list(['Wiersze w pliku',ledger.rows.length],['Duplikaty',ledger.duplicates.length],['Błędy',ledger.errors.length],['Kandydaci',ledger.valid.length],['Wykluczenia',4],[link(12,'Blokady'),5]))
  const person=(name,content)=>row('<span aria-hidden="true">'+ava(name)+'</span>',content)
  const rows=[[person(directoryName(),btn('qualificationRow:0',esc(directoryName())+'<small id="qualificationAddress">'+esc(s.mail||'Brak adresu')+'</small>','flat').replace('<button','<button aria-label="'+esc(directoryName())+'" aria-describedby="qualificationAddress" aria-pressed="true"')),esc(s.affiliation||'Port'),blocked?'<span data-exclusion="2">'+tag(decision)+'</span>':tag(decision),blocked?blockReason:'Otwarta szansa<br>'+offer],
   ...excluded.map(([address,reason,result],i)=>{
    const customer=i===5
    const flag=result==='Blokada'?'2':'1'
    return [person(customer?'Baltic Marina':address,btn('qualificationRow:'+(i+1),customer?'Baltic Marina':esc(address),'flat')),customer?'Baltic Marina':address.split('@')[1],
     '<span data-exclusion="'+flag+'">'+tag(customer?'Pomiń w pozyskaniu':result)+'</span>',customer?'Aktywny klient':reason]
   })]
  const conflicts='<div class="stack qualificationReview">'+stack(between(heading('Konflikty i wykluczenia ('+rows.length+')'),row(...['Wszystkie (10)','Wykluczenia (4)','Blokady ('+(blocked?6:5)+')'].map((label,i)=>btn('qualificationTab:'+i,label,i?'flat':'current')))),table('Kontakt|Firma lub domena|Decyzja|Powód',rows))+'</div>'
  const skip=s.fields[21]?.skipCampaign
  const choose=(key,label,selected)=>'<label><input type="radio" name="campaignChoice" value="'+key+'" '+(!s.exception&&selected?'checked':'')+'> '+label+'</label>'
  const actions='<div class="decisionChoices">'+stack(check('exception','Zezwól na wyjątek dla szansy',!!s.exception),choose('later','Odłóż decyzję',!skip),choose('skip','Pomiń kontakt w tej kampanii',skip))+'</div>'
  const detail='<div class="ruleDetails" hidden aria-live="polite"></div><div class="opportunity">'+stack(row(ava(directoryName()),heading(esc(directoryName()))),list(['Firma',link(2,esc(s.affiliation||'Port')+' · Otwórz kartę')],['E-mail',esc(s.mail||'—')],['Telefon',esc(s.phone||'—')],['Właściciel',esc(personOwner(0))]),'<hr>',row('<strong>Powód wykluczenia</strong>',tag(blocked?blockReason:'Otwarta szansa')),offer,blocked?'<div class="warning">Wyjątek dla szansy nie znosi blokady.</div>':'',actions,area('reason','Powód',''),check('reviewBase','Sprawdzono dopuszczalność kontaktu dla całej grupy · K5'),row(save('Zapisz decyzję'),btn('cancelQualification','Anuluj')),log,link(22,'Treść i kroki'),s.imported?link(25,'Sprawdź oddzielną partię +'+(s.translationOmitted?19:20)):'')+'</div>'
  return intro+row(link(18,'Kampanie'),link(20,'Porty'),link(3,'Odbiorcy'),spacer,'Temat · '+offer)+metrics([['Wczytano',220],['Duplikaty',ledger.duplicates.length],['Błędy',ledger.errors.length],['Kandydaci',ledger.valid.length],['Wykluczenia',4],['Blokady',5]],['upload','copies','invalid','contacts','excluded','shield'])+'<div class="grid qualification"><nav>'+source+'</nav><section>'+conflicts+'</section><aside>'+detail+'</aside></div>'
 }
 case 22:return layout(stack(between(heading('Porty · krok 2 z 3'),row(icon('clock'),'Po 4 dniach')),input('subject','Temat',offer),row(select('langEdit','Język',['PL','DE']),select('variant','Wariant',['A','B']),'<small id="copyStatus" aria-live="polite"></small>'),area('text','Zwykły tekst',s.text||plain),between(save('Zapisz wersję'),link(28,'Szablony'),link(23,'Zasady kontaktu'))),preview)
 case 23:return intro+contactRules(preview)
 case 24:return layout(senderSchedule(),stack(heading('Brak strefy odbiorcy'),select('zone','Decyzja',['Wstrzymaj','Europe/Warsaw','Europe/Berlin','Europe/London','Asia/Nicosia','America/New_York','Asia/Kathmandu']),save('Zapisz harmonogram'),link(25,'Kontrola i start')))
 case 25:return additionalReview()
 case 26:return queueView()
 case 27:return intro+attemptReview()
 case 28:return templateScreen(intro)
 case 29:return salesDesk(n)
 case 30:return intro+nav+salesDesk(n)
 case 31:return dealPage()
 case 33:return intro+nav+calendar()
 case 34:return meetingEditor()

 case 35:return automation()
 case 36:return decisionDesk(intro)
 case 37:{
  const stats=campaignReportScope()
  return intro+grid(report()+extraPanel(37),stack(heading('Szczegóły kampanii'),link(20,'Porty · Wdrożenie Marina Keeper'),list(['Rodzaj','Cold mailing'],['Format','Zwykły tekst'],['Grupa',stats.total],['Odpowiedzi',stats.rate],['Śledzenie','Wyłączone']),link(3,'Przejdź do odbiorców'),heading('Pozostałe raporty'),link(38,'Skrzynki'),link(39,'Sprzedaż'),link(35,'Automatyzacje'),link(40,'Integracje')),'module performance')
 }
 case 38:return intro+operationsReport()
 case 39:return intro+nav+salesDesk(n)
 case 40:return integrationDesk(intro)
 case 41:return apiDesk(intro,log)
 case 42:return calendarAccounts(intro,log)
 case 43:case 44:case 45:return mailboxSettings(n)
 case 46:return layout(stack(sender,input('name','Nazwa nadawcy','Zespół'),input('reply','Reply-To',email),select('locale','Język',Object.keys(sampleLanguages)),area('signature','Podpis','Adam Kowalski · Zespół'),input('identity','Tożsamość marketingowa','Zespół'),save('Zapisz podpis')),stack(between(heading('Podgląd tekstowy'),'<small id="identityDraft" hidden>Szkic · niezapisane zmiany</small>'),list(...['Od','Nazwa nadawcy','Reply-To','Język','Tożsamość'].map((label,i)=>[label,'<span id="sample-'+['sender','name','reply','locale','identity'][i]+'"></span>'])),select('sampleKind','Rodzaj próbki',types,s.sampleKind),'<div class="signatureSheet"><p id="signature"></p><p id="sample-footer"></p></div>','S/MIME · nie skonfigurowano',btn('sample','Wyślij próbkę','primary full')))
 case 47:return domainDesk(intro)
 case 48:{
  const joined=s.joinedTeam||[]
  const lastActivity=actor=>{
   const latest=s.changes?.find(change=>change.actor===actor)
   return latest?stack('<time>'+esc(latest.day)+' '+esc(latest.time)+'</time>','<small>'+esc(latest.action)+'</small>'):actor===adam?stack('<time>21.01.2025 10:41</time>','<small>Zlecenie telefonu</small>'):'—'
  }
  const teamTime=ms=>'<time datetime="'+new Date(ms).toISOString()+'">'+esc(new Date(ms).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'}))+' · Warszawa</time>'
  const pending=(s.pendingTeam||[]).map((p,i)=>{
   const open=p.code&&p.expires>Date.now()
   return [esc(p.invite),esc(p.role),p.access?esc(p.teamMailbox||email):'Bez skrzynki',
    open?stack(tag('Oczekuje'),'<small>Ważne do '+teamTime(p.expires)+'</small>'):tag('Wygasło'),
    p.issuedAt?teamTime(p.issuedAt):'—',
    row(open?'<a class="invitePreview" href="'+url(64)+'?invitation='+encodeURIComponent(p.code)+'">Otwórz próbnie</a>':'',
     btn('repeatTeam:'+i,'Ponów'),btn('revokeTeam:'+i,'Wycofaj zaproszenie'))]
  })
  const organization=stack(heading('Organizacja'),list(['Nazwa','Porty'],['Strefa czasowa','Europe/Warsaw'],['Język','Polski']),heading('Szczegóły organizacji'),between(link(43,'Skrzynki zespołu'),tag(mailboxes().length)),between(link(51,'Sieć i dostęp'),tag(s.edgeOff?'Przerwa':'Dostępna')),link(50,'Historia zmian'),heading('Wdrożenie'),between(link(54,'Stan systemu'),tag('Symulacja')),between(link(57,'Aktualizacje'),tag('1.0')),heading('Bezpieczeństwo'),link(49,'Zmień uprawnienia'),link(59,'Ustawienia konta'),heading('Pozyskiwanie klientów'),btn('contactPeriod','Odstęp kontaktu: '+contactPeriod()),ownershipPanel())
  const team=stack(between(heading('Zespół'),tag((2+joined.length)+' użytkowników')),table('Osoba|E-mail|Rola|Dostęp do skrzynek|Ostatnia aktywność',[[row(ava(adam),adam),'adam@zespol.example',s.workspaceOwner===ewa?'Administrator':'Administrator · Właściciel',email,lastActivity(adam)],[row(ava(ewa),ewa),'ewa@zespol.example',s.workspaceOwner===ewa?'Właściciel':s.workspaceOwner===adam?'Administrator':'Sprzedaż',s.shareMail&&!s.lockPeer?'Tylko rozmowa z Martą':'Brak',lastActivity(ewa)],
    ...joined.map(p=>[row(ava(p.invite),esc(p.invite.split('@')[0])),esc(p.invite),esc(p.role),p.access?esc(p.teamMailbox):'Brak',lastActivity(p.invite)])]),
   heading('Zaproś użytkownika do zespołu'),row(input('invite','E-mail','','email'),select('role','Rola',['Sprzedaż','Administrator']),check('access','Dostęp do skrzynki'),select('teamMailbox','Skrzynka po nadaniu dostępu',accounts()),save('Utwórz zaproszenie')),
   s.fields[48]?between(stack(tag('Nie wysłano'),esc(s.fields[48].invite),esc(s.fields[48].role),s.fields[48].access?esc(s.fields[48].teamMailbox||email):'Bez skrzynki'),row(btn('discardInvite','Usuń szkic'),btn('invite','Wyślij zaproszenie','primary'))):'',
   log,heading('Oczekujące zaproszenia'),pending.length?table('E-mail|Rola|Dostęp|Stan|Wystawiono|Akcja',pending):'Brak zaproszeń',panels(48).main)
  return intro+'<div class="teamPath">Ustawienia / <b>Organizacja</b></div>'+grid(organization,team,'teamDesk')
 }
 case 49:return permissionsDesk(intro,log)
 case 50:return auditDesk(intro)
 case 51:return networkView(intro,log)
 case 52:return tlsDesk(intro)
 case 53:return optOutView()
 case 54:{
  const services=['PostgreSQL','Redis','Zadania w tle','Harmonogram','Dysk','Antywirus','Synchronizacja']
  const notes=['Połączenie z bazą CRM','Dostępna kolejka','Dwa opóźnione zadania','Następne uruchomienie 10:25','Wykorzystanie 41%','Kontrola załączników','Odbiór poczty']
  const index=s.serviceIndex??2
  const days=s.diskWindow||1
  const samples={1:[37,38,38,39,39,40,41],7:[29,31,34,32,36,37,41],30:[17,20,19,24,31,35,41]}[days]
  const y=v=>Number((120*(100-v)/100).toFixed(2))
  const points=samples.map((v,i)=>[i*100,y(v)].join(',')).join(' ')
  const marks=samples.map((value,i)=>'<circle cx="'+i*100+'" cy="'+y(value)+'" r="2.6" fill="var(--accent)"><title>'+value+'%</title></circle>').join('')
  const ticks=[100,75,50,25,0].map(v=>'<text x="-8" y="'+y(v)+'" text-anchor="end" dominant-baseline="middle">'+v+'%</text>').join('')
  const axis=[0,25,50,75,100].map(v=>'<line x1="0" x2="600" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--line)"/>').join('')
  const trend=stack(between(heading('Wykorzystanie dysku · 41%'),row(...[1,7,30].map(n=>btn('diskWindow:'+n,n===1?'24 h':n+' dni',days===n?'current':'flat')))),
   '<svg class="storageTrend" viewBox="-46 -8 660 136" role="img" aria-label="Zajętość w procentach: '+samples.join(', ')+'">'+axis+ticks+'<polygon fill="var(--sel)" points="0,120 '+points+' 600,120"/><polyline fill="none" stroke="var(--accent)" stroke-width="2" points="'+points+'"/>'+marks+'</svg>',
   between(days===1?'24 godziny temu':days+' dni temu','Teraz · 41%'))
  const syncDown=s.broken||s.replyDown
  const state=i=>i===2?'Opóźnienie':i===6&&syncDown?'Błąd odbioru':'OK'
  const health=services.map((service,i)=>({service,state:i===2?'delayed':i===6&&syncDown?'error':'ok',checked:s.controls?.[i]||'10:24'}))
  const report=JSON.stringify({simulation:true,health,days,usagePercent:samples},null,2)
  const download='<a download="diagnostyka.json" href="data:application/json;charset=utf-8,'+encodeURIComponent(report)+'">Pobierz raport</a>'
  const indicator=i=>state(i)==='OK'?tag('OK'):'<span class="tag mailProblem">'+state(i)+'</span>'
  const restart=index===2?stack(heading('Restart procesu zadań'),s.unknown?'Wynik nieznany · bez automatycznego ponowienia':'Restart nie ponawia wysyłek.',
   s.workerRestarts?'Restarty w symulacji: '+s.workerRestarts:'',btn('restartWorker','Symuluj restart procesu')):''
  const rows=services.map((label,i)=>[btn('inspectService:'+i,icon(['database','copies','clock','date','archive','shield','mail'][i])+' '+label,i===index?'current':'flat').replace('<button','<button aria-pressed="'+(i===index)+'"'),indicator(i),s.controls?.[i]||'10:24',notes[i]])
  return intro+grid(stack(table('Usługa|Stan|Kontrola|Szczegóły',rows),heading('Powiązane usługi'),between(link(43,'Skrzynki pocztowe'),tag('Aktywne: '+accounts().filter(x=>!receivingOffline(x)).length)),between(link(51,'Usługa publiczna'),tag(s.edgeOff?'Przerwa':'Dostępna')),between(link(55,'Kopie zapasowe'),link(56,'Sprawdź odtwarzanie'))),
   stack(between(heading(services[index]),indicator(index)),metrics([['Ostatnia kontrola',health[index].checked],['Ostatni sukces',index===2?'10:17':index===6&&syncDown?esc(lastMailboxSuccess(failedReplyAddress()||email)):health[index].checked]]),notes[index],row(test,link([55,51,27,26,55,15,43][index],['Kopie bazy','Sieć','Sprawdź wynik próby','Kolejka','Kopie','Materiały','Skrzynki'][index])),restart,log,trend,between(stack(heading('Eksport diagnostyczny'),'Tylko stany usług, godziny kontroli w Warszawie i użycie dysku.'),download)),'systemDesk')
 }
 case 55:return serviceTitle('Kopie zapasowe')+backupDesk()
 case 56:return serviceTitle('Odtwarzanie w izolacji')+restoreDesk()
 case 57:return serviceTitle('Aktualizacje')+releaseDesk()

 case 58:return intro+searchDesk(log)
 case 59:return accountSettings(intro,log)
 case 60:return authView('Pierwsze uruchomienie MailLido','<p class="centered">Skonfiguruj nową instalację lub odtwórz dane z istniejącej kopii zapasowej.</p>','<div class="installChoices">'+mint(stack(heading('Nowa instalacja'),'Utwórz nową instalację i skonfiguruj organizację.'))+box(link(56,'Odtwórz kopię'),'Przenieś MailLido z istniejącej kopii zapasowej.')+'</div>','<div class="setup">'+stack(heading('Dane organizacji'),'<span>Podstawowe informacje o Twojej organizacji.</span>',input('team','Organizacja','Zespół'),input('zone','Strefa czasowa','Europe/Warsaw','text','list="setupZones" autocomplete="off"')+'<datalist id="setupZones">'+['Europe/Warsaw','Asia/Nicosia','Europe/Berlin','Europe/London','Europe/Istanbul','UTC'].map(zone=>'<option value="'+zone+'"></option>').join('')+'</datalist>',select('uiLocale','Język interfejsu',['Polski']))+stack(heading('Konto właściciela'),'<span>Utwórz konto głównego właściciela instalacji.</span>',input('name','Imię i nazwisko',adam),credentials(),btn('register','Utwórz konto właściciela','primary full'))+'</div>')
 case 61:return loginForm()
 case 62:return authView('Weryfikacja dwuetapowa','<label class="codeEntry">'+(s.recovery?'Kod zapasowy':'Wpisz kod z aplikacji')+'<span class="codeCells"><input name="code" type="password" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="codeError codeRetry"><span aria-hidden="true">'+('<i></i>'.repeat(6))+'</span></span></label><div class="codeFeedback"><span class="warn" id="codeError" aria-live="polite">'+(s.recovery&&s.usedBackup?'Kod już wykorzystany.':'')+'</span> <span class="warn" id="codeRetry"></span></div>',btn('verify','Potwierdź','primary full'),btn('backup',s.recovery?'Użyj kodu z aplikacji':'Użyj kodu zapasowego','flat'),link(61,'Wróć do logowania'))
 case 63:return authView('Odzyskiwanie hasła',input('email','Adres e-mail',s.resetAddress||'','email'),'<p role="alert" class="warn"></p>',s.requested?mint('<span role="note">'+icon('info')+' Jeśli konto istnieje, otrzymasz link do ustawienia nowego hasła.</span>'):'',btn('request',s.requested?'Wyślij ponownie':'Wyślij link','primary full'),link(61,'Wróć do logowania'))
 case 64:{
  if(s.workspace||inviteCode()!==null){
   const current=currentInvite()
   if(!current)return authView('Zaproszenie niedostępne','Link wygasł, został zastąpiony lub wykorzystany.',link(48,'Wróć do zespołu'))
   return authView('Dołącz do zespołu',esc(s.workspace?.owner||adam)+' zaprasza Cię do organizacji '+esc(s.workspace?.team||'Porty')+'.',
    '<div class="inviteInfo"><b>'+icon('user')+' Zaproszenie dla: '+esc(current.invite)+'</b><span>'+esc(invitationScope(current))+'</span><span>Ważne do '+esc(new Date(current.expires).toLocaleString('pl-PL'))+'</span></div>',
    credentials(current.invite),btn('register','Przyjmij zaproszenie','primary full'),link(48,'Wróć do zespołu'))
  }
  return authView('Dołącz do zespołu','Adam Kowalski zaprasza Cię do organizacji '+esc(s.team||'Zespół')+'.','<div class="inviteInfo"><b>'+icon('user')+' Zaproszenie dla: ewa@zespol.example</b><span>'+icon('date')+' Ważne do 04.01.2027</span></div>',credentials('ewa@zespol.example'),btn('register','Przyjmij zaproszenie','primary full'),link(61,'Mam konto — zaloguj się'))
 }
 case 65:return firstSteps()

 }
}
function loginLabels(){
 const languages={
  Polski:['pl','Logowanie','Hasło testowe','Pokaż','Ukryj','Zapomniałem hasła','Zaloguj się','Symulacja · użyj wyłącznie danych testowych.','Sprawdź adres e-mail.','Wpisz hasło testowe.'],
  Deutsch:['de','Anmeldung','Testpasswort','Anzeigen','Verbergen','Passwort vergessen?','Anmelden','Simulation · nur Testdaten verwenden.','E-Mail-Adresse prüfen.','Testpasswort eingeben.'],
  Русский:['ru','Вход','Тестовый пароль','Показать','Скрыть','Забыли пароль?','Войти','Демонстрация · используйте только тестовые данные.','Проверьте адрес электронной почты.','Введите тестовый пароль.'],
  English:['en','Sign in','Test password','Show','Hide','Forgot password?','Sign in','Simulation · use test data only.','Check your email address.','Enter a test password.']
 }
 return languages[s.loginLanguage]||languages.Polski
}
function loginForm(){
 const [lang,title,password,showLabel,,forgot,submit,hint]=loginLabels()
 return '<section class="auth stack" lang="'+lang+'"><div class="loginLanguage">'+select('loginLanguage','',['Polski','Deutsch','English','Русский'],s.loginLanguage).replace('aria-label="loginLanguage"','aria-label="Język logowania / Language / Sprache"')+'</div>'+productMark()+'<h1>'+title+'</h1>'+
  input('email',lang==='de'?'E-Mail':'E-mail','adam@zespol.example','email','autocomplete="username"')+
  '<div class="passwordLine">'+input('password',password,'','password','autocomplete="current-password"')+revealButton('showPassword',showLabel)+'</div>'+
  '<p role="alert" class="warn"></p>'+link(63,forgot)+btn('login',submit,'primary full')+'<small>'+hint+'</small></section>'
}
function firstSteps(w){
 const connected=(s.activatedBoxes||[]).filter(address=>!inactiveAccount(address))
 const items=w?[
  ['user','Dodaj kontakt',0,w.people.length],['building','Dodaj firmę',6,w.orgs.length],
  ['mail','Połącz skrzynkę',44,w.agent?w.agentMail:w.ownerMail],['user','Zaproś zespół',48,w.member]
 ]:[
  ['user','Dodaj kontakt',0,s.contacts.length-hiddenPeople()],['file','Importuj kontakty',9,s.imported],
  ['mail','Połącz skrzynkę',44,connected.length],['send','Sprawdź wysyłkę i odbiór',43,connected.some(address=>s.boxVerified?.[address])],
  ['user','Zaproś zespół',48,s.pendingTeam?.length]
 ]
 const count=items.filter(item=>item[3]).length
 const progress=between('<h1>Pierwsze kroki</h1>','<b>'+count+'/'+items.length+'</b>')+
  '<progress aria-label="Ukończone kroki" max="'+items.length+'" value="'+count+'"></progress>'
 const links=items.map(([symbol,label,n,done])=>{
  const line=between(row(icon(symbol),label),'<span class="stepDot" aria-label="'+(done?'Gotowe':'Do wykonania')+'">'+(done?'✓':'')+'</span>')
  return n?link(n,line):btn('focusContact',line,'current full')
 })
 return grid(stack(progress,w?esc(w.team):'',...links,link(4,'Pomiń na teraz')),
  stack(row(icon('user'),stack(heading('Dodaj pierwszy kontakt'),'<small>Wprowadź podstawowe dane kontaktu, aby rozpocząć pracę z CRM.</small>')),
   input('name','Nazwa *','','text','required'),input('phone','Telefon','','tel'),input('email','Adres e-mail','','email'),
   '<small class="contactChannel">Wystarczy telefon lub e-mail.</small>',btn('save','Dodaj kontakt','primary'),
   row(icon('world'),'Możesz korzystać z CRM bez podłączania poczty.')),'module steps')
}
function knownAddresses(except){return [s.fields[5]?.alternate,...annaAddresses,...people.map((_,i)=>contactMail(i)),...s.contacts.filter(c=>c!==except).map(c=>c[3]),...(s.importRows||[]).map(c=>c[3]),...Object.values(s.firmDetails||{}).map(f=>f.general)]}
function contactReady(known){
 const surface=dialog.open?dialog:root
 surface.querySelector('.contactError')?.remove()
 surface.querySelectorAll('[aria-invalid]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')})
 function reject(key,message){
  const el=field(key)
  el.closest('label').insertAdjacentHTML('afterend','<small id="contactError" class="contactError" role="alert">'+message+'</small>')
  el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','contactError');el.focus()
  return false
 }
 if(!val('name'))return reject('name','Podaj nazwę kontaktu.')
 if(!val('phone')&&!val('email'))return reject('phone','Podaj nazwę i telefon lub e-mail.')
 if(!field('email').validity.valid)return reject('email','Sprawdź adres e-mail.')
 if(val('email')&&known.some(x=>x?.trim().toLowerCase()===val('email').toLowerCase()))return reject('email','Adres jest już przypisany.')
 return true
}
function invalidCredential(name,message){
 const el=field(name)
 if(!el)return
 const alert=$('.auth [role=alert]')
 if(!alert)return
 root.querySelectorAll('.auth [aria-invalid]').forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')})
 const group=el.closest('.passwordLine')||el.closest('label')
 if(group)group.after(alert)
 alert.id='credentialError';alert.textContent=message
 if(id===60&&name==='password')root.querySelector('[data-action=register]').disabled=true
 el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',alert.id);el.focus()
}
let codeTick
function codeCountdown(){
 clearTimeout(codeTick)
 if(id!==62)return
 const button=root.querySelector('[data-action=verify]')
 const hint=root.querySelector('#codeRetry')
 if(!button||!hint)return
 const seconds=Math.max(0,Math.ceil(((s.codeRetryAt||0)-Date.now())/1000))
 button.disabled=seconds>0
 hint.textContent=seconds?'Spróbuj ponownie za '+seconds+' s.':''
 if(seconds)codeTick=setTimeout(codeCountdown,250)
}
let resetTick
function resetCountdown(){
 clearTimeout(resetTick)
 if(id!==63||!s.requested)return
 const button=root.querySelector('[data-action=request]')
 if(!button)return
 const seconds=Math.max(0,Math.ceil(((s.retryResetAt||0)-Date.now())/1000))
 button.disabled=seconds>0
 button.textContent=seconds?'Wyślij ponownie za 00:'+String(seconds).padStart(2,'0'):'Wyślij ponownie'
 if(seconds)resetTick=setTimeout(resetCountdown,500)
}
function revealButton(action,label){
 return btn(action,icon('eye')+'<span>'+label+'</span>','flat small revealSecret')
}
function passwordInput(label,key='password'){
 return '<div class="passwordLine">'+input(key,label,'','password','autocomplete="'+(id===61?'current-password':'new-password')+'"')+revealButton(key==='password'?'showPassword':'showRepeat','Pokaż')+'</div>'
}
function credentials(email='adam@zespol.example'){
 return stack(id===64?'<input type="hidden" name="email" value="'+esc(email)+'">':input('email','Adres e-mail',email,'email'),passwordInput(id===64?'Nowe hasło':'Hasło')+'<span class="passwordHelp">Minimum 12 znaków · tylko dane testowe</span>',passwordInput('Powtórz hasło','repeat'),'<p role="alert" class="warn"></p>')
}
function authView(name,...parts){
 return '<section class="auth stack">'+productMark()+'<h1>'+name+'</h1>'+parts.join('')+(id===53?'':'<small>Symulacja · użyj wyłącznie danych testowych.</small>')+'</section>'
}
function directHold(address){
 const normalized=address.trim().toLowerCase()
 if(normalized&&(
  s.localArchive?.some(j=>s.contacts[j]?.[3]?.trim().toLowerCase()===normalized)||
  s.firmArchive?.some(j=>s.firmDetails?.['company:'+s.companies[j]]?.general?.trim().toLowerCase()===normalized)
 ))return true
 if(normalized&&Object.entries(s.absoluteHolds||{}).some(([i,original])=>original===normalized||
   contactMail(+i).trim().toLowerCase()===normalized||(+i===0&&s.fields[5]?.alternate?.trim().toLowerCase()===normalized)))return true
 if(!s.rules?.all&&!s.archived)return false
 return !!normalized&&[s.mail,s.fields[5]?.alternate,...(s.restrictionEvents||[]).filter(r=>r.person===0).map(r=>r.address)]
  .some(x=>x&&x.trim().toLowerCase()===normalized)
}
function commitForward({forward,forwardTo}){
 if(dailyLimitReached(email))return notice('Wykorzystano dzienny limit skrzynki.')
 if(![1,66].includes(id)||currentId()||limited()||delegate||s.withdrawn||s.blockedFile||directHold(forwardTo)||inactiveAccount(email)){
  paired?.changed()
  return notice('Sprawdź szkic i uprawnienia. Nie przekazano wiadomości.')
 }
 s.letters??=[];s.letters.unshift({subject:offer,body:forward,to:forwardTo,sender:email})
 s.forward='';s.forwardTo='';s.forwarded=true
 accountManualReply(email);shareState()
 if(dialog.open)dialog.close()
 persist();render()
 if(id===66)notice(mobileText('Przekazano w symulacji','In der Simulation weitergeleitet'))
}
function extra(a,k){
 const checked=k=>field(k)?.checked
 let msg='',oneTimeToken
 const previousHash=location.hash
 switch(a){
 case 'machine':s.incoming='Automat · kontrola pozostaje';break
 case 'human':
  s.incoming='Odpowiedź człowieka · kontrola zamknięta'
  for(const l of sentLetters())if(l.remind&&!l.done&&l.to.trim().toLowerCase()===s.mail.toLowerCase()){l.done=true;l.closedByReply=Date.now();delete l.alertAt}
  s.folder=s.view='Do odpowiedzi';s.exception=false;s.personPaused=true;delete s.fields[21];delete s.qualificationDraft;break
 case 'blockFile':case 'unblockFile':
  s.blockedFile=a==='blockFile';paired?.changed()
  if(dialog.open){
   render();show((id===66?phoneActions():'')+$('.threadExtras').innerHTML)
   dialog.querySelector('[data-action='+(s.blockedFile?'unblockFile':'blockFile')+']')?.focus()
   return
  }
  break
 case 'forwardMail':
  if(inactiveAccount(email))return notice('Skrzynka jest nieaktywna.')
  if(s.blockedFile)return notice(mobileText('Plik w kwarantannie.','Datei in Quarantäne.'))
  if(!val('forwardTo')||!field('forwardTo').validity.valid||!val('forward'))return notice(mobileText('Podaj adres i treść.','Adresse und Nachricht eingeben.'))
  if(directHold(val('forwardTo')))return notice(mobileText('Wysyłka zablokowana · sprawdź kartę kontaktu.','Versand gesperrt · Kontakt prüfen.'))
  return paired?paired.forward(commitForward):commitForward(s)
 case 'keepBundle':
  if(!val('bundleLabel'))return notice('Nazwij zestaw.')
  s.recipe={label:val('bundleLabel'),order:val('bundleOrder')};s.bundlePreview=false
  if(s.fields[59]){delete s.fields[59].bundleLabel;delete s.fields[59].bundleOrder}
  break
 case 'bundle':s.bundlePreview=true;s.bundleBlocked=false;break
 case 'cancelBundle':s.bundlePreview=false;break
 case 'applyBundle':{
  if(!s.bundlePreview||limited()||s.changed)return notice('Sprawdź ponownie wątek i prawa.')
  const order=s.recipe?.order||'Telefon → Szansa'
  const phone=order!=='Tylko szansa'&&!s.task
  const deal=order!=='Tylko telefon'&&!s.quick?.[0]&&!s.withdrawn
  if(phone&&(!val('number')||!val('when')))return notice('Uzupełnij telefon i termin.')
  if(deal&&(!val('bundleDeal')||!val('bundleDate')))return notice('Podaj nazwę i termin szansy.')
  for(const kind of order.startsWith('Szansa')?['deal','phone']:['phone','deal']){
   if(kind==='deal'&&deal){s.quick??={};s.quick[0]=val('bundleDeal')+' · '+val('bundleDate');appendCaseNote(s,'Szansa · '+s.quick[0],true)}
   if(kind==='phone'&&phone){s.task={key:crypto.randomUUID(),number:val('number'),when:val('when'),owner:val('owner'),note:val('note')};publishTasks()}
  }
  s.bundlePreview=false;break
 }
 case 'choose':if(s.fields[14]?.body||s.attached){if(!confirm('Zastąpić bieżący szkic i usunąć załącznik?'))return}
  s.fields[14]={to:annaAddresses[k],subject:''};s.compose='';s.attached=false;s.oldFile=false;delete s.remind;delete s.log[14];location.hash=url(14);break
 case 'viewColumns':case 'columnReset':case 'columnApply':case 'columnUp':case 'columnDown':
 case 'viewManager':case 'viewAdd':case 'viewLoad':case 'viewPin':case 'viewRemove':
 case 'viewDelete':case 'viewApply':case 'viewEdit':case 'viewCopy':case 'viewChange':
 case 'viewDuplicate':return savedDirectoryView(a,k)
 case 'removeLocal':case 'confirmLocalRemoval':case 'openImported':case 'saveImported':case 'openLocal':case 'archiveLocal':case 'restoreLocal':case 'updateLocal':case 'localArchiveList':
  return localDirectoryAction(a,k)
 case 'createManual':
  if(id!==8||limited()||delegate||s.withdrawn)return
  return show('<div class="stack newRecord">'+heading('Nowa grupa')+input('emptyGroup','Nazwa grupy','','text','maxlength="100"')+
   '<small>Osoby dodasz z listy kontaktów przez „Dodaj do grupy”.</small><span role="alert"></span>'+btn('createEmpty','Utwórz grupę','primary')+'</div>')
 case 'createEmpty':{
  if(id!==8||!dialog.open||limited()||delegate||s.withdrawn)return
  const name=val('emptyGroup')
  s.manualGroups??=[]
  if(!name||name.length>100||s.manualGroups.some(g=>g.name.toLowerCase()===name.toLowerCase()))return notice('Podaj nową, niepowtarzalną nazwę grupy.')
  s.manualGroups.push({name,members:[]})
  dialog.close()
  return extra('manualGroup',String(s.manualGroups.length-1))
 }
 case 'detachMember':{
  const group=s.manualGroups?.[s.manualGroup]
  if(id!==8||!group||limited()||delegate||s.withdrawn)return
  const member=directoryIdentity(+k)
  if(!group.members.includes(member))return
  const name=+k?[...people,...s.contacts,...(s.importRows||[])][+k][0]:directoryName()
  if(!confirm('Usunąć „'+name+'” z grupy „'+group.name+'”? Kontakt i zatwierdzony skład pozostaną bez zmian.'))return
  group.members=group.members.filter(m=>m!==member)
  recordChange('Usunięcie osoby z grupy',group.name,name,'Zachowano kontakt')
  break
 }
 case 'directoryGroup':{
  s.directoryGroup=s.manualGroups?.[+k]?.name||''
  for(const el of root.querySelectorAll('.contactGroups button'))el.setAttribute('aria-pressed',String(el.dataset.action==='directoryGroup:'+k))
  filterDirectory();persist();return
 }
 case 'selectionClear':
  for(const el of root.querySelectorAll('[data-contact-key]'))el.checked=false
  selectionStatus();persist();return
 case 'selectionOwner':case 'applyOwner':{
  if(id!==5||limited()||delegate||s.withdrawn)return notice('Nie masz prawa zmieniać opiekuna.')
  const chosen=[...root.querySelectorAll('.crmList tr:not([hidden]) input[data-contact-key]:checked')]
  if(!chosen.length)return notice('Zaznacz osoby widoczne w bieżącym filtrze.')
  const keys=chosen.map(el=>el.dataset.contactKey)
  const snapshot=JSON.stringify(keys)
  if(a==='selectionOwner')return show(stack(heading('Zmień opiekuna kontaktów'),
   '<p>Widoczne osoby: '+keys.length+' · pominięte poza filtrem: '+(s.contactSelection.length-keys.length)+'. Zadania, szanse i dostęp do poczty pozostają bez zmian.</p>',
   '<ul class="ownerPreview" data-keys="'+esc(snapshot)+'">'+chosen.map(el=>'<li>'+esc(el.getAttribute('aria-label').replace(/^Wybierz: /,''))+' · '+esc(personOwner(+el.closest('tr').dataset.source))+'</li>').join('')+'</ul>',
   select('nextPersonOwner','Nowy opiekun',[adam,ewa],ewa),btn('applyOwner','Potwierdź zmianę','primary')))
  const owner=dialog.querySelector('[name=nextPersonOwner]')?.value
  if(![adam,ewa].includes(owner)||dialog.querySelector('.ownerPreview')?.dataset.keys!==snapshot)return notice('Sprawdź zaznaczenie jeszcze raz.')
  s.personOwners??={}
  for(const key of keys)s.personOwners[key]=owner
  s.contactSelection=s.contactSelection.filter(key=>!keys.includes(key))
  dialog.close()
  msg='Opiekun: '+owner+' · liczba kontaktów: '+keys.length
  break
 }
 case 'selectionGroup':
  if(!s.contactSelection?.length)return
  return show(stack(heading('Dodaj do grupy'),esc($('#selectedCount').textContent),
   '<p>Grupa ręczna nie zmieni zatwierdzonej kampanii.</p>',
   select('groupChoice','Grupa',['Nowa grupa',...(s.manualGroups||[]).map(g=>g.name).map(esc)]),
   input('groupName','Nazwa nowej grupy','','text','maxlength="100"'),btn('selectionApply','Dodaj osoby','primary')))
 case 'selectionApply':{
  if(!s.contactSelection?.length)return
  const i=field('groupChoice').selectedIndex-1
  s.manualGroups??=[]
  if(i<0){
   const name=val('groupName')
   if(!name||name.length>100||s.manualGroups.some(g=>g.name.toLowerCase()===name.toLowerCase()))return notice('Podaj nową, niepowtarzalną nazwę grupy.')
   s.manualGroups.push({name,members:[]})
  }
  s.manualGroup=i<0?s.manualGroups.length-1:i
  const group=s.manualGroups[s.manualGroup]
  group.members=[...new Set([...group.members,...s.contactSelection])]
  s.unusedLocal=s.unusedLocal?.filter(j=>!group.members.includes('local:'+j))
  s.contactSelection=[]
  if(s.fields[8])Object.assign(s.fields[8],{country:'Wszystkie',language:'Wszystkie',addressFilter:'Wszystkie'})
  dialog.close();location.hash=url(8);break
 }
 case 'mergedGroup':
  if(!s.manualGroups?.[+k]?.members.includes(directoryIdentity(mergePerson())))return
  location.hash=url(8)
  // fall through
 case 'manualGroup':s.manualGroup=+k;if(s.fields[8])Object.assign(s.fields[8],{country:'Wszystkie',language:'Wszystkie',addressFilter:'Wszystkie'});break
 case 'sortDirectory':{
  s.directoryOrder??={}
  const order=s.directoryOrder[id]||0
  s.directoryOrder[id]=order===1?-1:order===-1?0:1
  sortDirectory();persist();return
 }
 case 'primaryAddress':{
  const main=field('mail'),other=field('alternate')
  if(!val('alternate')||!other.validity.valid){other.focus();return notice('Podaj poprawny dodatkowy adres e-mail.')}
  if(val('alternate').toLowerCase()===val('mail').toLowerCase())return notice('Podaj dwa różne adresy.')
  const previous=main.value
  main.value=other.value
  other.value=previous
  s.directoryDrafts??={}
  s.directoryDrafts[directoryKey()]={...s.directoryDrafts[directoryKey()],mail:main.value,alternate:other.value}
  persist()
  main.focus()
  return notice('Zapisz zmiany, aby ustawić nowy adres główny.')
 }
 case 'resetDirectory':
  if(s.directoryDrafts)delete s.directoryDrafts[directoryKey()]
  break
 case 'firmArchive':case 'restoreFirm':case 'archiveFirm':case 'confirmFirmArchive':{
  if(id!==6||limited()||delegate||s.withdrawn)return
  if(a==='firmArchive')return show(stack(heading('Archiwum firm'),...(s.firmArchive||[]).map(j=>
   row(esc(s.companies[j]),btn('restoreFirm:'+j,'Przywróć firmę')))))
  if(a==='restoreFirm'){
   if(!dialog.open||!s.firmArchive?.includes(+k))return
   s.firmArchive=s.firmArchive.filter(j=>j!==+k)
   if(s.directoryFilters)delete s.directoryFilters[6]
   dialog.close();render();notice('Przywrócono firmę bez wznowienia wysyłek.');return
  }
  const index=s.firmIndex-people.length,name=s.companies[index],details=s.firmDetails?.['company:'+name]
  if(!details||s.firmArchive?.includes(index))return
  const to=details.general?.trim().toLowerCase()
  const dependencies=[...s.contacts,...(s.importRows||[])].filter(r=>r[1]===name).length+Number(s.affiliation===name)
  const pending=to&&(addressMatches(s.fields[14],to)||s.unknown&&!s.resolution&&s.attemptTo?.toLowerCase()===to||
   s.frozenMembers?.some(m=>m.address?.toLowerCase()===to))
  if(pending)return show(stack(heading('Sprawdź powiązania · '+esc(name)),esc(to),
   'Przed archiwizacją rozwiąż zależności wysyłki na adres ogólny. Sprawdź szkic, zatwierdzony skład i nierozliczone próby.',btn('close','Wróć do firmy')))
  if(a==='archiveFirm')return show(stack(heading('Archiwizacja · '+esc(name)),
   'Kontakty z tą nazwą firmy: '+dependencies+'. Pozostaną bez zmian.',
   to?'Nowe wysyłki na adres '+esc(to)+' będą zablokowane.':'Brak adresu ogólnego.',
   'Przywrócenie nie uruchomi wysyłki.',row(btn('close','Anuluj'),btn('confirmFirmArchive:'+index,'Przenieś do archiwum'))))
  if(!dialog.open||+k!==index)return
  s.firmArchive??=[];s.firmArchive.push(index)
  if(s.directoryDrafts)delete s.directoryDrafts[directoryKey()]
  delete s.firmIndex;delete s.fields[6]
  dialog.close();render();notice('Przeniesiono firmę do archiwum.');return
 }
 case 'newFirm':delete s.firmIndex;delete s.fields[6];break
 case 'firm':if(s.firmArchive?.includes(+k-people.length))return;s.firmIndex=+k;delete s.fields[6];break
 case 'clearFirm':if(s.directoryDrafts)delete s.directoryDrafts[directoryKey()];delete s.firmIndex;delete s.fields[6];break
 case 'clearRule':{
  if(id!==8||!['0','1','2'].includes(k))return
  const filter=field(['country','language','addressFilter'][+k])
  filter.value='Wszystkie';filterSegment();filter.focus();return
 }
 case 'preset':case 'localeFilter':
  if(a==='preset'){
   delete s.manualGroup
   s.fields[8]={...s.fields[8],name:val('name'),country:k==='all'?'Wszystkie':k,language:'Wszystkie',addressFilter:'Wszystkie'}
   render();return
  }
  else field('language').value=k
  filterSegment();return
 case 'freeze':
  if(!root.querySelector('tbody tr:not([hidden])'))return notice('Nie można zatwierdzić pustej grupy.')
  if((s.removedGroup&&s.manualGroup==null)||s.frozenMembers)return
  s.frozenMembers=[...root.querySelectorAll('tbody tr')].flatMap((tr,i)=>tr.hidden?[]:[{key:directoryIdentity(i),name:tr.cells[0].querySelector('a,.directoryName')?.textContent,address:segmentAddress(i)}])
  s.frozen=s.frozenMembers.length
  s.fields[8]={country:val('country'),language:val('language'),addressFilter:val('addressFilter'),segmentMode:val('segmentMode'),name:val('name')};break
 case 'removeGroup':{
  const group=s.manualGroups?.[s.manualGroup]
  if(group){
   if(!confirm('Usunąć grupę „'+group.name+'”? Kontakty i zatwierdzony skład pozostaną bez zmian.'))return
   if(s.directoryGroup===group.name)delete s.directoryGroup
   s.manualGroups.splice(s.manualGroup,1)
   delete s.manualGroup
   recordChange('Usunięcie grupy',group.name,'Osoby: '+group.members.length,'Zachowano kontakty')
   msg='Grupa usunięta'
   s.lastRemovedManual=group.name
  }else s.removedGroup=true
  break
 }
 case 'pasteTable':{
  s.paste=val('paste')
  delete s.pasteBatch
  const parsed=pastedRows(s.paste)
  if(!parsed){s.pasteResult='Sprawdź cudzysłowy w tabeli';break}
  const [head,...rows]=parsed
  const cols=head.map(h=>h.toLowerCase())
  const company=val('companyHeader').trim().toLowerCase(),address=val('addressHeader').trim().toLowerCase()
  if(!company||!address||company===address){s.pasteResult='Wybierz dwie różne kolumny';break}
  const missing=[address,company].filter(h=>!cols.includes(h))
  if(missing.length)s.pasteResult='Brak kolumn: '+missing.join(', ')
  else if(!rows.length||rows.some(r=>r.length!==cols.length))s.pasteResult='Sprawdź liczbę kolumn'
  else if(new Set(cols).size!==cols.length||cols.includes(''))s.pasteResult='Nagłówki muszą być unikalne i pełne'
  else {
   const batch=rows.map(parts=>{
    return {company:parts[cols.indexOf(company)],address:parts[cols.indexOf(address)].toLowerCase()}
   })
   if(batch.some(r=>!r.company||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.address)))s.pasteResult='Popraw firmę lub adres'
   else if(new Set(batch.map(r=>r.address)).size!==batch.length)s.pasteResult='Sprawdź powtórzone adresy'
   else {s.sourceMap={company,address};s.schema=cols;s.pasteBatch=batch;s.pasteResult='Schemat zapisany · wiersze: '+rows.length}
  }
  break
 }
 case 'draftBatch':{
  if(!s.pasteBatch||s.paste!==val('paste')||s.sourceMap?.company!==val('companyHeader').trim().toLowerCase()||s.sourceMap?.address!==val('addressHeader').trim().toLowerCase())return notice('Ponownie sprawdź nagłówki.')
  s.campaignDrafts??=[]
  const signature=JSON.stringify(s.pasteBatch)
  let index=s.campaignDrafts.findIndex(d=>d.batch&&JSON.stringify(d.batch)===signature)
  if(index<0){
   const name='Import · '+(s.campaignDrafts.length+1)
   index=s.campaignDrafts.push({name,kind:'Cold mailing',owner:adam,language:'PL',batch:s.pasteBatch})-1
  }
  return action('editCampaign',String(index))
 }
 case 'correct':{
  const row=importLedger().errors.find(r=>r.line===+k)
  if(!row||s.imported||s.undone)return
  return show(stack(heading('Korekta · wiersz '+k),input('fixedAddress','E-mail',row.email,'email'),select('fixedLang','Język',['PL','DE']),btn('applyCorrection:'+k,'Zastosuj korektę','primary')))
 }
 case 'applyCorrection':{
  const address=val('fixedAddress').toLowerCase()
  if(!/^[a-z0-9][a-z0-9._+-]*@[a-z0-9.-]+\.[a-z]{2,}$/.test(address)||importLedger().rows.some(r=>r.line!==+k&&r.email===address)||[...people.map((_,i)=>contactMail(i)),s.fields[5]?.alternate,...s.contacts.map(r=>r[3])].some(x=>x?.toLowerCase()===address))return notice('Sprawdź adres i duplikaty.')
  s.corrections??={};s.corrections[k]=address
  s.correctedLang??={};s.correctedLang[k]=val('fixedLang')
  recordTransfer('Import','Korekta · wiersz '+k)
  dialog.close();break
 }
 case 'filterLog':s.opFilter=val('opFilter');s.transferRange=val('transferRange');break
 case 'inspectStep':
  if(field('text')&&(s.copyDrafts?.[copyKey()]||val('custom')!==(s.custom||'')))return notice('Zapisz zmiany przed przejściem do innego kroku.')
  s.inspectStep=+k;break
 case 'duplicateRow':
  s.importTab=2;s.duplicateRow=+k;location.hash=url(10);break
 case 'importTab':s.importTab=+k;break
 case 'dataNext':s.dataPage=Math.min(18,(s.dataPage||0)+1);break
 case 'dataPrev':s.dataPage=Math.max(0,s.dataPage-1);break
 case 'changeImported':{
  const rec=s.importRows[field('importPerson').selectedIndex]
  if(!val('importPhone')&&!val('importNote')&&!checked('importBlock'))return notice('Podaj zmianę.')
  if(val('importPhone'))rec[2]=val('importPhone')
  if(val('importNote'))rec[6]=[rec[6],val('importNote')].filter(Boolean).join(' · ')
  if(checked('importBlock'))rec[7]=true
  rec[4]=true;break
 }
 case 'process':
  if(s.processed>=220||s.imported||s.undone)return
  s.processed=Math.min(220,(s.processed||0)+50)
  recordTransfer('Import','Przetworzono '+s.processed+' / 220')
  break
 case 'planExport':
  if(s.withdrawn)return notice('Eksport zablokowany.')
  s.exportJob={scope:val('scope'),state:'Zaplanowany'};recordTransfer('Eksport','Zaplanowano · '+s.exportJob.scope);shareState();break
 case 'prepareExport':
  if(s.withdrawn||s.exportJob?.state!=='Zaplanowany')return notice('Eksport zablokowany.')
  s.exportJob.rows=exportRowsFor(s.exportJob.scope);s.exportJob.state='Gotowy';recordTransfer('Eksport','Gotowy · '+s.exportJob.rows.length);shareState();break
 case 'fetchExport':case 'exportErrors':case 'downloadRows':{
  if(s.withdrawn)return notice('Eksport zablokowany po cofnięciu uprawnień.')
  if(a==='fetchExport'&&s.exportJob?.state!=='Gotowy')return notice('Plik niedostępny.')
  const scope=a==='fetchExport'?s.exportJob.scope:a==='exportErrors'?'Błędy':val('scope')
  const exportRows=a==='fetchExport'?s.exportJob.rows:exportRowsFor(scope)
  recordTransfer('Eksport',scope+' · '+exportRows.length)
  const el=document.createElement('a')
  el.href='data:text/csv;charset=utf-8,'+encodeURIComponent('ID;E-mail\n'+exportRows.map(r=>r.line+';'+r.email).join('\n'))
  el.download='mariny.csv';el.click();break
 }
 case 'useOld':case 'oldFile':if(s.retired)return notice('Wersja wycofana.');approveAttachment(true);break
 case 'retire':s.retired=true;break
 case 'custom':
  if(unresolved(val('custom')))return notice('Uzupełnij pole personalizacji.')
  s.custom=val('custom')
  if(s.fields[22])s.fields[22].custom=s.custom
  invalidateContent();break
 case 'clearTemplateSearch':
  delete s.templateQuery
  field('templateSearch').value=''
  filterTemplates()
  field('templateSearch').focus()
  persist()
  return
 case 'libraryAll':delete s.templateQuery;s.libraryGroup='Wszystkie';break
 case 'libraryGroup':delete s.templateQuery;s.libraryGroup=['Wszystkie','Oferty','Spotkania','Obsługa','Ulubione','Wersje robocze'][+k];break
 case 'libraryPick':s.libraryIndex=+k;delete s.log[28];break
 case 'resetTemplate':if(s.templateDrafts)delete s.templateDrafts[s.libraryIndex||0];break
 case 'libraryStar':{
  const stars=new Set(s.templateStars||[])
  if(stars.has(+k))stars.delete(+k)
  else stars.add(+k)
  s.templateStars=[...stars];break
 }
 case 'compareTemplate':{
  const history=templateVersions()
  const draft=field('body').value
  const baseline=history[0].body===draft&&history[1]?history[1]:history[0]
  show(stack(heading('Porównanie wersji'),'<div class="compareCopies">'+
   box(heading('v'+baseline.version+' · '+esc(baseline.name)),'<p>'+esc(baseline.body)+'</p>')+
   box(heading('Edytor · '+esc(field('name').value)),'<p>'+esc(draft)+'</p>')+'</div>',
   baseline.body===draft&&baseline.name===field('name').value?'Bez zmian':'Wersje różnią się'))
  return
 }
 case 'readTemplate':{
  const v=templateVersions().find(t=>t.version===+k)
  if(v)$('#versionRead').innerHTML=stack(heading(esc(v.name)+' · v'+v.version),'<p>'+esc(v.body)+'</p>',btn('copyTemplate:'+v.version,'Skopiuj do edytora'))
  return
 }
 case 'copyTemplate':{
  const v=templateVersions().find(t=>t.version===+k)
  if(v){
   field('name').value=v.name
   field('body').value=v.body
   rememberTemplate()
   $('#templatePreview').textContent=v.body
   field('body').focus()
  }
  return
 }
 case 'adopt':
  if(copyKey()!=='PL-A'||s.copyDrafts?.['PL-A'])return notice('Zapisz wspólny krok PL-A przed użyciem szablonu.')
  if(unresolved(s.template?.body||''))return notice('Uzupełnij pole personalizacji.')
  if(!hasExit(s.template?.body||''))return notice('Uzupełnij STOP i adres rezygnacji w szablonie.')
  s.text=s.template.body;s.copyRevision=(s.copyRevision||1)+1
  if(s.fields[22])s.fields[22].text=s.text
  invalidateContent();break
 case 'fallback':case 'omit':
  s.translationHold=false;s.translationOmitted=a==='omit'
  s.translationChoice=s.version+(a==='fallback'?' → PL · wszystkie 3 kroki':' · odbiorca pominięty')
  s.versionResult='';invalidateContent();break
 case 'variantCheck':
  if(copyKey()!=='PL-A')return notice('Wróć do wspólnego kroku PL-A. Wersje robocze nie zmieniają partii.')
  if(unresolved(val('subject'))||unresolved(val('text')))return notice('Uzupełnij pole personalizacji.')
  if(val('subject')!==(s.fields[22]?.subject||offer)||val('text')!==(s.text||plain))return notice('Zapisz wersję przed sprawdzeniem.')
  if(val('custom')!==(s.custom||''))return notice('Zapisz wyjątek przed sprawdzeniem.')
  s.version=val('version')
  s.translationHold=s.version!=='PL';s.translationOmitted=false;s.translationChoice=''
  if(s.fields[22])s.fields[22].version=s.version
  invalidateContent();s.versionResult=s.version==='IT'?'Brak tłumaczenia IT · wstrzymano':s.version==='DE'?'Brak pola w DE · wstrzymano':'PL · Dzień dobry Pani Marto · centrala: Dzień dobry';break
 case 'withdraw':revokeDelegation();break
 case 'auditDomain':if(id===50&&senderDomains[+k]){s.domainIndex=+k;delete s.log[47];location.hash=url(47)}break
 case 'auditTls':if(id===50&&tlsInventory()[+k]){s.tlsIndex=+k;location.hash=url(52)}break
 case 'domainRow':if(senderDomains[+k]){s.domainIndex=+k;delete s.log[47]}break
 case 'newTlsDomain':
  if(id!==52||limited()||delegate||s.withdrawn)return
  show(stack(heading('Dodaj domenę TLS'),'<small>Symulacja bez połączenia z DNS. Wpisz nazwę hosta bez protokołu, portu i ścieżki.</small>',
   input('tlsHost','Domena','','text','maxlength="254" autocomplete="off" aria-describedby="tlsHostError"'),
   '<div id="tlsHostError" role="alert"></div>',row(btn('close','Anuluj'),btn('saveTlsDomain','Dodaj domenę','primary'))))
  dialog.querySelector('[name=tlsHost]').focus()
  return
 case 'saveTlsDomain':{
  const field=dialog.querySelector('[name=tlsHost]')
  if(id!==52||limited()||delegate||s.withdrawn||!dialog.open||!field)return
  const domain=field.value.trim().toLowerCase().replace(/\.$/,'')
  const labels=domain.split('.')
  const valid=domain.length<=253&&labels.length>1&&/[a-z]/.test(labels.at(-1))&&
   labels.every(part=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))
  const error=!valid?'Podaj nazwę hosta, np. poczta.zespol.example.':tlsInventory().some(([name])=>name===domain)?'Ta domena jest już na liście.':''
  if(error){
   dialog.querySelector('#tlsHostError').textContent=error
   field.setAttribute('aria-invalid','true')
   field.focus()
   return
  }
  s.tlsAdded??=[]
  s.tlsAdded.push(domain)
  s.tlsIndex=tlsInventory().length-1
  dialog.close()
  recordChange('Dodanie domeny TLS',domain,'Symulacja','Brak aktywnego certyfikatu','Sukces',s.role,'tls')
  break
 }
 case 'pickTls':if(tlsInventory()[+k])s.tlsIndex=+k;break
 case 'useCertificate':{
  if(!candidateMatches())return notice('Ponów walidację po zmianie parametrów.')
  const index=s.tlsIndex||0,attempt=s.tlsHistory[index][0]
  s.tlsActive??={}
  s.tlsActive[index]={n:attempt.n,method:['DNS-01','HTTP-01','Własny','Origin','Proxy'][tlsMethods.indexOf(attempt.mode)],until:'18.07.2025'}
  break
 }
 case 'failDns':validateTls(true);break
 case 'backupFolders':{
  if(id!==55||limited()||delegate||s.withdrawn)return
  const storage=val('storage')
  const paths=backupFolders(storage)
  return show(stack(heading('Katalog kopii · '+esc(storage)),tag('Symulacja'),
   '<small>Wybór zmienia tylko szkic harmonogramu. Inny katalog możesz wpisać w polu ścieżki.</small>',
   ...paths.map((path,i)=>btn('backupFolder:'+i,esc(path),path===val('backupPath')?'current':'flat'))))
 }
 case 'backupFolder':{
  if(id!==55||limited()||delegate||s.withdrawn||!dialog.open)return
  const path=backupFolders(root.querySelector('[name=storage]').value)[+k]
  if(!path)return
  dialog.close()
  const target=field('backupPath')
  if(target.value!==path){
   target.value=path
   target.dispatchEvent(new Event('input',{bubbles:true}))
  }
  target.focus()
  return
 }
 case 'restoreSchedule':
  if(id!==55||limited()||delegate||s.withdrawn||!s.backupDraft)return
  editingBackup=true
  break
 case 'discardSchedule':
  if(id!==55||limited()||delegate||s.withdrawn)return
  editingBackup=false
  delete s.backupDraft
  break
 case 'testStorage':{
  if(id!==55||limited()||delegate||s.withdrawn)return
  if(!val('backupPath').trim())return notice('Podaj katalog dla symulacji kopii.')
  const remote=remoteCopies[val('storage')]
  return show(stack(heading('Test celu · symulacja'),esc(val('storage'))+' · '+esc(val('backupPath')),
   'Próba zapisu, odczytu i usunięcia jednego pliku testowego. Kopie i harmonogram pozostaną bez zmian.',
   remote?stack(remote[0]+' · '+remote[1],check('probeTrust','Symuluj błąd weryfikacji hosta')):'',
   check('probeWrite','Symuluj brak uprawnienia do zapisu'),check('probeRead','Symuluj błąd odczytu próbki'),
   check('probeDelete','Symuluj brak uprawnienia do usunięcia próbki'),btn('runProbe','Sprawdź cel','primary')))
 }
 case 'runProbe':{
  if(id!==55||!dialog.open||!field('probeDelete')||limited()||delegate||s.withdrawn)return
  const trust=field('probeTrust')?.checked,write=checked('probeWrite'),read=checked('probeRead'),remove=checked('probeDelete')
  dialog.close()
  const storage=val('storage'),path=val('backupPath')
  const error=trust?remoteCopies[storage][2]+'. Nie zapisano próbki.':
   write?'Nie zapisano próbki. Pominięto odczyt i usuwanie.':
   read?'Błąd odczytu. '+(remove?'Nie usunięto próbki.':'Próbka usunięta.'):''
  const ok=!error&&!remove
  s.backupProbe={storage,path,ok,error}
  recordChange('Test celu kopii',storage,'Symulacja',error||(ok?'Próbka usunięta':'Próbka pozostała'),ok?'Poprawny':error?'Błąd testu':'Błąd usuwania')
  persist();backupProbeStatus()
  root.querySelector('[data-action=testStorage]').focus()
  return
 }
 case 'makePair':{
  const saved=s.fields[55]
  if(!saved||(saved.frequency==='Co tydzień'&&saved.backupDay!==val('backupDay'))||['time','retention','storage','frequency','backupPath'].some(name=>saved[name]!==val(name)))return notice('Zapisz ustawienia przed wykonaniem kopii próbnej.')
  if(!verifiedRemote(saved.storage,saved.backupPath))return notice('Przed utworzeniem pary sprawdź zdalny cel i usuń błędy testu.')
  const key='DEMO-'+String((s.createdPairs?.length||0)+1).padStart(3,'0')
  s.createdPairs??=[];s.createdPairs.unshift(key)
  s.pairDates??={};s.pairDates[key]=new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})
  const remote=remoteCopies[saved.storage]
  if(remote){
   s.pairRemote??={}
   s.pairRemote[key]={storage:saved.storage,path:saved.backupPath}
  }
  s.pairFolders??={}
  s.pairFolders[key]={storage:saved.storage,path:saved.backupPath}
  s.pairDest??={};s.pairDest[key]=saved.storage+' · '+(remote?remote[0]+' · ':'')+saved.backupPath
  pairEvent(key,'Info','Utworzono kopie CRM i usługi rezygnacji w symulacji.')
  s.backupKey=key;s.repairGuide=false;msg='Symulacja · utworzono parę '+key+'. Nie sprawdzono odtworzenia.'
  break
 }
 case 'partialTransfer':
 case 'transferPair':{
  const key=s.backupKey
  if(id!==55||!s.createdPairs?.includes(key)||s.pairSent?.[key])return
  const target=s.pairRemote?.[key]
  if(target&&!verifiedRemote(target.storage,target.path))return notice('Ponownie sprawdź cel tej pary: '+target.storage+' · '+target.path)
  const sent=new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})
  s.crmSent??={}
  const resumed=!!s.crmSent[key]
  s.crmSent[key]??=sent
  if(a==='partialTransfer'){
   pairEvent(key,'Błąd','Kopia CRM przesłana. Przerwano transfer usługi rezygnacji.')
   msg='Symulacja · CRM przesłano. Ponów tylko transfer usługi rezygnacji.'
   break
  }
  s.pairSent??={}
  pairEvent(key,'Info',resumed?'Dokończono transfer usługi rezygnacji.':'Przesłano obie kopie.')
  s.pairSent[key]=sent
  msg='Symulacja · obie kopie przesłane. Wynik odtworzenia bez zmian.'
  break
 }
 case 'trialDecision':{
  const key=s.backupKey
  if(id!==56||!['loss','full'].includes(k)||!['20261227','20261226','20261225',...(s.createdPairs||[])].includes(key))return
  if(s.pairChecks)delete s.pairChecks[key]
  if(s.spaceCheck?.key===key)delete s.spaceCheck
  s.restoreTrials??={}
  s.restoreTrials[key]=decisionTrial(key,k==='loss')
  const result=reconcileDecisions(key)
  pairEvent(key,result.equal?'Info':'Uwaga',result.equal?'Zgodne identyfikatory decyzji. Wymagana oddzielna kontrola usunięć i prób.':'Rozbieżność identyfikatorów mimo równej liczby decyzji.')
  break
 }
 case 'pairInfo':{
  const prefix=k.split('-')[0],key=k.slice(prefix.length+1)
  if(id!==55||limited()||delegate||s.withdrawn||!['CRM','EDGE'].includes(prefix))return
  if(!backupPairIds().includes(key))return
  const {created,sent,verification}=pairTransfer(key,prefix==='CRM')
  return show(stack(heading(prefix+'-'+key),tag('Symulacja'),list(['Utworzono',esc(created)],['Transfer',esc(sent)],
   ['Magazyn',esc(s.pairDest?.[key]||'Magazyn NAS')],['Weryfikacja pliku',verification],['Próba odtworzenia',trialResult(key)]),
   'Weryfikacja pliku nie potwierdza zgodności danych obu usług.',btn('inspectPair:'+key,'Pokaż obie kopie','primary').replace('<button','<button data-archive="'+prefix+'"')))
 }
 case 'sortPairs':s.oldestPairFirst=!s.oldestPairFirst;break
 case 'inspectPair':
  if(id!==55||limited()||delegate||s.withdrawn||!backupPairIds().includes(k))return
  dialog.close();s.backupKey=k;s.repairGuide=false;break
 case 'pickPair':s.backupKey=k;s.repairGuide=false;break
 case 'restoreIssues':s.restoreIssuesOnly=!s.restoreIssuesOnly;break
 case 'repairGuide':s.repairGuide=!s.repairGuide;break
 case 'pairCheck':{
  const key=s.backupKey
  if(id!==56||!transferredPair(key)||!reconcileDecisions(key)?.equal||!['loss','clean'].includes(k))return
  const loss=k==='loss'
  s.pairChecks??={}
  s.pairChecks[key]={checkedAt:Date.now(),expected:['D1','D2'],removed:loss?['D1']:['D1','D2'],attempts:[{id:'P1',state:loss?'unknown':'accepted'}]}
  if(s.spaceCheck?.key===key)delete s.spaceCheck
  const check=pairChecks(key)
  pairEvent(key,check.ok?'Info':'Błąd',check.ok?'Zakończono kontrolę obu kopii w izolacji.':'Braki w dzienniku usunięć i niepewne wyniki nadania.')
  break
 }
 case 'releaseFault':
  if(id!==57||limited()||delegate||s.withdrawn)return
  s.releaseFault={source:'nieznane pochodzenie pakietu',link:'niezgodność starych linków',clear:''}[k]
  break
 case 'beginRelease':case 'stageRelease':case 'failRelease':case 'undoRelease':case 'verifyRollback':{
  if(id!==57||limited()||delegate||s.withdrawn)return
  const key=s.backupKey,plan=s.updatePlan,run=s.maintenance
  if(a==='beginRelease'){
   if(!plan||plan.key!==key||maintenanceLocked()||releaseBlock(key)||plan.ms<=Date.now())return notice('Ponownie sprawdź plan i parę kopii.')
   s.campaign=false;delete s.checkedBatch;s.queuePage=0;s.openBatch=null
   s.maintenance={key,state:'paused',log:['Wstrzymano kolejkę. Próba bez instalacji na hoście.']}
   delete s.updatePlan
   recordChange('Próba aktualizacji',key,'Plan','Pauza')
   break
  }
  if(!run||run.key!==key||s.campaign)return
  const transition={
   stageRelease:['paused','checked','CRM 1.1 i usługa rezygnacji 1.1 · sprawdzono stare linki i decyzje.'],
   failRelease:['paused','failed','Błąd usługi rezygnacji po zmianie schematu CRM. Przywróć bazy razem z aplikacjami.'],
   undoRelease:['failed','reverted','Przywrócono obie bazy i aplikacje 1.0 z pary próbnej. Sprawdź nowsze zdarzenia.'],
   verifyRollback:['reverted','restored','Uzgodniono decyzje, usunięcia, wyniki prób oraz stare linki.']
  }[a]
  if(run.state!==transition[0])return
  if(a==='undoRelease'?!pairChecks(key)?.ok:releaseBlock(key))return notice('Najpierw sprawdź zgodność i kopie.')
  run.state=transition[1];run.log.push(transition[2])
  recordChange('Próba aktualizacji',key,transition[0],run.state)
  break
 }
 case 'largeRelease':case 'checkSpace':{
  if(id!==57)return
  s.releaseWindow={date:val('date'),time:val('time')}
  // Simulated 100 GB disk, same utilization as the diagnostics view.
  s.spaceCheck={key:s.backupKey||'20261228',free:100-41,required:a==='largeRelease'?64:12}
  break
 }
 case 'scheduleDemo':{
  const key=s.backupKey
  if(id!==57||s.updatePlan||maintenanceLocked()||releaseBlock(key))return
  const date=val('date'),time=val('time')
  const window=releaseTime(date,time)
  if(window.error){$('#releaseTimeError').textContent=window.error;field(date?'time':'date').focus();return}
  s.releaseWindow={date,time}
  s.updatePlan={date,time,key,ms:window.ms}
  recordChange('Plan próbny',key,'Bez planu',date+' '+time)
  break
 }
 case 'cancelDemo':if(id===57)delete s.updatePlan;break
 case 'retryRelease':case 'badRelease':
  if(id!==57)return
  s.releaseWindow={date:val('date'),time:val('time')}
  s.badRelease=a==='badRelease';break
 case 'pickProvider':case 'pickIdentity':{
  const picker=field(a==='pickProvider'?'provider':'sender')
  if(!picker?.options[+k]||picker.selectedIndex===+k)return
  picker.selectedIndex=+k
  picker.dispatchEvent(new Event('input',{bubbles:true}))
  return
 }
 case 'boxSummary':{
  if(id!==43||!root.querySelector('[data-action=boxSummary]'))return
  const boxes=mailboxes()
  const failed=boxes.filter(receivingOffline).length
  return show('<div class="stack boxSummary">'+heading('Diagnostyka zbiorcza')+
   '<p>Wstrzymane: '+failed+' z '+boxes.length+'. Zapisane wyniki bez ponownego łączenia i wysyłki.</p>'+
   boxes.map((address,i)=>{
    const status=inactiveAccount(address)?'Nieaktywna':receivingOffline(address)?'Błąd Reply-To':'Połączona'
    const limits=accountLimits(address)
    return '<section>'+between(btn('summaryBox:'+i,esc(address),'flat'),tag(status))+
     '<small>Ostatni sukces: '+esc(lastMailboxSuccess(address))+' · Rezerwa dzienna: '+esc(limits.reserve)+' / '+esc(limits.limit)+'</small></section>'
   }).join('')+'</div>')
 }
 case 'summaryBox':{
  if(id!==43||!dialog.open||!dialog.querySelector('.boxSummary'))return
  const source=root.querySelector('[data-action="inspectBox:'+CSS.escape(k)+'"]')
  if(!source)return
  dialog.close()
  source.focus()
  source.click()
  return
 }
 case 'inspectBox':case 'boxLimits':
  s.selectedMailbox=mailboxes()[+k];delete s.log[43];delete s.log[45]
  if(a==='boxLimits')location.hash=url(45)
  break
 case 'repairMailbox':{
  const address=selectedMailbox()
  if(![43,45].includes(id)||!inactiveAccount(address))return
  delete s.mailCheck;delete s.checkedMailAt
  s.fields[44]={...s.inactiveConfig?.[address],address,mailboxName:s.boxNames?.[address]||address}
  location.hash=url(44);break
 }
 case 'activate':{
  if(s.mailCheck!=='SMTP OK · IMAP OK'||!s.checkedMailAt)return notice('Powtórz test.')
  const address=mailboxAddress()
  if(!address||Object.entries(mailboxConfig()).some(([key,value])=>s.fields[44]?.[key]!==value))return notice('Powtórz test.')
  if(address!==email&&accounts().includes(address))return notice('Skrzynka już istnieje.')
  if(!accounts().includes(address)){s.connected??=[];s.connected.push(address)}
  s.selectedMailbox=address
  s.inactiveAddresses=(s.inactiveAddresses||[]).filter(x=>x!==address)
  s.boxNames??={};s.boxNames[address]=val('mailboxName')
  if(address===email)s.broken=false
  s.lastCheck??={};s.lastCheck[address]=s.checkedMailAt;s.activatedBoxes=[...new Set([...(s.activatedBoxes||[]),address])];s.boxVerified??={};s.boxVerified[address]=false
  if(s.mailTests)delete s.mailTests[address]
  if(s.inactiveConfig)delete s.inactiveConfig[address]
  delete s.mailCheck;delete s.checkedMailAt;delete s.fields[44]
  shareState();location.hash=url(43);break
 }
 case 'replyFailure':
  if(s.replyDown)delete s.replyFailureAddress
  else s.replyFailureAddress=s.routeReply
  s.replyDown=!s.replyDown;invalidateContent()
  if(!s.replyDown&&s.replyWaiting){
   s.replyWaiting=false;s.replyProcessed=true;s.personPaused=true;s.exception=false;s.folder='Do odpowiedzi';delete s.fields[21];delete s.qualificationDraft
  }
  break
 case 'replyWaiting':if(s.replyDown)s.replyWaiting=true;break
 case 'approveCold':case 'launchCold':{
  const batch=coldPreview()
  if(id!==25||location.hash!==url(25)+'?sample=cold'||!batch||JSON.stringify(batch)!==s.coldReview)return notice('Sprawdź próbę ponownie.')
  controlBatch(a==='approveCold'?'signBatch':'runBatch',batch)
  break
 }
 case 'reviewCold':case 'signBatch':case 'runBatch':case 'rules':
  if(field('richSample'))s.richSample=field('richSample').checked
  s.rules=ruleInputs()
  rememberSubscription()
  if(a==='reviewCold'){
   if(id!==19||s.kind!=='Cold mailing'||s.withdrawn||delegate||limited())return
   s.coldReview=JSON.stringify(previewBatch())
   delete s.previewSignature
   location.hash=url(22)+'?sample=cold'
  }else if(a!=='rules')controlBatch(a)
  s.fields[19]={name:val('name'),owner:val('owner'),language:val('language'),description:val('description')}
  break
 case 'ownership':return ownershipDialog(k)
 case 'confirmOwnership':{
  if(!dialog.open||!dialog.querySelector('[name=recentOwner]')||!canTransfer(k))return
  if(!checked('recentOwner')){
   dialog.querySelector('[role=alert]').textContent='Potwierdź tożsamość w symulacji.'
   return
  }
  const owner=s.workspaceOwner||adam,other=owner===adam?ewa:adam
  const before=s.ownershipPending?'Oczekuje na przyjęcie · '+other:owner
  s.ownershipPending=k==='propose'
  if(k==='accept'){
   s.workspaceOwner=other
   s.pendingTeam=(s.pendingTeam||[]).filter(invitation=>{
    if(invitation.role!=='Administrator'||(invitation.issuer||adam)!==owner)return true
    recordChange('Wycofanie zaproszenia',invitation.invite,invitationScope(invitation),'Zmiana właściciela','Wycofano')
    return false
   })
  }
  const status={propose:'Złożono propozycję',accept:'Przyjęto własność',decline:'Odrzucono propozycję',cancel:'Anulowano przekazanie'}[k]
  s.ownershipResult=status+' · '+s.role
  recordChange('Własność organizacji',other,before,s.ownershipPending?'Oczekuje na przyjęcie · '+other:s.workspaceOwner||adam,status)
  persist();dialog.close()
  root.querySelector('.ownership').outerHTML=ownershipPanel()
  root.querySelector('.ownership button')?.focus()
  return notice(status)
 }
 case 'contactPeriod':
  if(id!==48||limited()||delegate||s.withdrawn)return notice('Brak prawa zmiany ustawień organizacji.')
  show(stack(heading('Odstęp między pierwszymi kontaktami'),input('contactDays','Liczba dni',s.contactDays||14,'number','min="1" max="32767" step="1" required'),
   'Obejmuje wszystkie osobiste adresy jednej osoby, we wszystkich skrzynkach. Zmiana nie usuwa sprzeciwu ani nie wznawia kolejki.',
   '<div id="periodImpact" aria-live="polite">'+periodImpact(s.contactDays||14)+'</div><p role="alert"></p>',btn('savePeriod','Zapisz odstęp','primary')))
  if(policyPilot)return connectPeriod(dialog,applyPeriod)
  field('contactDays').focus()
  return
 case 'savePeriod':{
  if(id!==48||!dialog.open||!field('contactDays'))return
  if(limited()||delegate||s.withdrawn){dialog.close();return notice('Brak prawa zmiany ustawień organizacji.')}
  const days=Number(val('contactDays'))
  if(!Number.isInteger(days)||days<1||days>32767){
   dialog.querySelector('[role=alert]').textContent='Podaj od 1 do 32767 pełnych dni.'
   field('contactDays').focus();return
  }
  if(policyPilot)return dialog.querySelector('[data-action=savePeriod]').savePolicy?.(days)
  return applyPeriod(days,true)
 }
 case 'reserveContact':case 'acceptFirst':{
  const blocked=reservationBlock()
  if(blocked)return notice(blocked)
  if(a==='reserveContact')s.reserved=true
  else if(s.reserved&&!s.firstAccepted)s.firstAccepted=true
  break
 }
 case 'pastLetter':return show(stack(heading('Historia · '+esc(people[k][2])),esc(people[k][0]),esc(people[k][1]),'Skrzynka · '+esc(selectedMailbox()),'Import archiwalny · bez tworzenia zadania',esc(historySamples[k])))
 case 'slot':scheduleOne();return
 case 'restoreMonday':
  delete s.holiday;delete s.openBatch;delete s.windowResult;s.queuePage=0;s.queueWeekday=null
  break
 case 'holiday':case 'holidayCheck':
  s.region=val('region');s.year=val('year')
  if(s.fields[24]){delete s.fields[24].year;delete s.fields[24].region}
  if(a==='holiday'&&s.year==='2025'){s.holiday=s.region;s.queuePage=0;s.queueWeekday=null;delete s.openBatch}
  if(s.year!=='2025')s.windowResult='Brak kalendarza na wybrany rok · do sprawdzenia · plan bez zmian'
  else{
   const {waiting,schedule,hours}=weeklyPlan()
   const first=waiting.find(r=>r.lang===s.region&&schedule.has(r.i))
   const days=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek']
   s.windowResult=s.region+' · '+(first?days[schedule.get(first.i)]+' '+hours.get(first.i):'Brak terminu w planie')
  }
  break
 case 'priority':s.priority=!s.priority;s.queuePage=0;delete s.openBatch;shareState();break
 case 'advanceDay':
  if(!s.nextDay){
   s.previousManual=s.manual||0;s.nextDay=true;s.manual=0;s.manualAccepted={}
   if(s.fields[24])delete s.fields[24].manual
   s.queuePage=0;s.queueWeekday=null;delete s.openBatch
   msg='21 sty · poprzednia doba: '+s.previousManual+' ręcznych';shareState()
  }
  break
 case 'replan':
  if(!val('manual')||!Number.isInteger(+val('manual'))||+val('manual')<0)return notice('Wpisz poprawną liczbę wiadomości.')
  if(+val('manual')<(s.manualAccepted?.[email]||0))return notice('Liczba nie może być mniejsza niż liczba przyjętych wiadomości.')
  s.manual=+val('manual');s.queuePage=0;delete s.openBatch;if(s.fields[24])delete s.fields[24].manual;shareState();break
 case 'ruleTab':if(id!==35)return;s.showRuleDrafts=k==='drafts';break
 case 'newAutomation':if(id===35)editAutomation(k);return
 case 'discardAutomation':
  if(id!==35||!dialog.open)return
  if(s.ruleEdits)delete s.ruleEdits[k]
  persist();dialog.close();return
 case 'saveAutomation':{
  if(id!==35||!dialog.open)return
  const name=val('automationName'),trigger=val('automationTrigger'),action=val('automationAction')
  if(!name||name.length>80)return notice('Wpisz nazwę automatyzacji do 80 znaków.')
  const drafts=ruleDrafts().slice()
  if(!ruleTriggers.includes(trigger)||!draftActions.includes(action)||(k!=='new'&&!drafts[k]))return
  if(drafts.some((d,i)=>String(i)!==k&&d.name.toLocaleLowerCase('pl')===name.toLocaleLowerCase('pl')))return notice('Ta nazwa wersji roboczej jest zajęta.')
  drafts[k==='new'?drafts.length:k]={name,trigger,action}
  if(s.ruleEdits)delete s.ruleEdits[k]
  s.ruleDrafts=drafts;s.showRuleDrafts=true;dialog.close();break
 }
 case 'toggleRule':s.rulePaused=!s.rulePaused;break
 case 'ruleHistory':{
  if(id!==36||!['all','ok','error','pending'].includes(k))return
  s.ruleHistory=k
  persist()
  render()
  root.querySelector('[data-action="ruleHistory:'+k+'"]')?.focus()
  return
 }
 case 'approveRule':case 'applyRule':{

  if(s.rejected)return notice('Odrzucono propozycję.')
  const existing=!!s.task
  if(s.ruleApplied)return notice('Odpowiedź już przetworzona.')
  const blocked=ruleBlock()
  if(blocked){
   logRule('error',blocked)
   render()
   return notice(blocked==='Brak numeru telefonu'?'Uzupełnij telefon na karcie kontaktu.':blocked+'.')
  }
  if(!s.task)s.task={key:crypto.randomUUID(),owner:ewa,number:s.phone,when:'Piątek, 24.01.2025 12:30',note:'Telefon po odpowiedzi'}
  else if(team&&s.task.owner===ewa&&!s.task.result)s.task.rule='pending'
  s.ruleApplied=true;s.ruleTaskKey=s.task.key
  logRule('ok',s.task.rule==='pending'?'Przekazano do powiązania':existing?'Znaleziono istniejące zadanie':'Utworzono zadanie')
  delete s.log[35];delete s.log[36]
  publishTasks();break
 }
 case 'freshBase':case 'baseApprove':case 'baseStart':case 'baseFirst':case 'baseFinish':advance(a);break
 case 'baseTest':{
  s.baseTest=false
  if(!s.exception||!s.custom||s.personPaused||s.translationHold)return notice('Potwierdź wyjątek i zapisz indywidualną kontynuację.')
  const reason=outreachReason('Cold mailing',{basis:s.fields[21]?.reviewBase,all:s.rules?.all})
  if(reason||s.replyDown||accounts().slice(0,2).some(inactiveAccount))return notice(reason||'Sprawdź odbiór obu skrzynek.')
  if(qualifiedBase()!==audience.length)return notice('Sprawdź blokady i wstrzymane udziały.')
  s.baseSamples=baseSamples()
  s.baseTest=true
  break
 }
 case 'goReply':s.person=+k;s.filter=s.lang='';s.status='Odpowiedź';s.page=1;s.bulk=[];location.hash=url(3);break
 case 'classify':{
  const kind=val('decision'),reason=val('decisionNote'),mail=val('referral')
  if(!reason)return notice('Opisz wynik rozmowy.')
  if(kind==='Polecenie'&&(!mail||!field('referral').validity.valid))return notice('Uzupełnij adres osoby.')
  s.outcomes??={}
  if(s.outcomes[k])return
  const address=mail.toLowerCase()
  if(kind==='Polecenie'){
   if(s.fields[5]?.alternate?.toLowerCase()===address||mailIds.some(i=>contactMail(i).toLowerCase()===address)||[...s.contacts,...(s.importRows||[])].some(r=>r[3]?.toLowerCase()===address))return notice('Kontakt już istnieje. Sprawdź powiązania.')
   s.contacts.push([reason,audience[k].company,'',address])
  }
  s.outcomes[k]={kind,reason,...(kind==='Polecenie'?{address}:{})}
  if(kind==='Sprzeciw'){
   if(people[+k])recordRestriction('Sprzeciw w kampanii',+k)
   s.blockedPeople??=[];s.blockedPeople.push(+k)
   if(+k===0)s.stop=true
  }
  if(kind==='Cennik'&&mailIds.includes(+k))conversation(+k).priceRequested=true
  break
 }
 case 'scope':s.narrow=!s.narrow;shareState();break
 case 'service':
  s['service'+k]=!s['service'+k]
  if(s['service'+k])s['pendingService'+k]=true
  break
 case 'retryService':
  if(s['service'+k])return notice('Najpierw przywróć dostęp.')
  if(s['pendingService'+k]){
   s['pendingService'+k]=false
   s['successService'+k]=(s['successService'+k]||0)+1
  }
  break
 case 'availability':case 'sync':case 'disconnect':{
  if(!['0','1'].includes(k)||s['disconnect'+k])return notice('Dostęp cofnięty.')
  s.exportMeeting=val('meetingKey')
  if(a==='disconnect'){s['disconnect'+k]=true;delete s['busy'+k];break}
  if(a==='availability'){s['busy'+k]=k==='0'?'12:00–13:00':'15:00–15:30';break}
  const m=s.meetings?.find(item=>item.key===s.exportMeeting)
  if(!m)return notice('Najpierw zapisz termin w kalendarzu.')
  s.calendarCopies??={}
  const copies=s.calendarCopies[k]??={}
  copies[m.key]={subject:m.subject,date:m.date,time:m.time,revision:m.revision,target:s.fields[42]?.target||'Kalendarz zespołu'}
  break
 }
 case 'fetchHistory':{
  const address=selectedMailbox()
  if(inactiveAccount(address))return notice('Najpierw aktywuj skrzynkę.')
  if(address===failedReplyAddress())return notice('Przywróć synchronizację przed pobraniem historii.')
  s.mailHistory??={}
  const offset=s.mailHistory[address]||0
  if(offset>=1200)return
  const end=Math.min(1200,offset+300)
  s.historyBatches??={}
  ;(s.historyBatches[address]??=[]).unshift({start:offset+1,end,at:Date.now()})
  s.mailHistory[address]=end
  shareState();break
 }
 case 'edge':
  s.edgeOff=!s.edgeOff;s.approved=false;delete s.log[51]
  if(s.edgeOff){s.campaign=false;delete s.checkedBatch;s.openBatch=null;s.queuePage=0}
  const checkedAt=networkLog(s.edgeOff?'Odłączono synchronizację':'Przywrócono synchronizację')
  acknowledgeDecisions(checkedAt)
  break
 case 'filterBlocks':
  s.restrictionFilters={term:val('blockTerm'),reason:val('blockReason'),origin:val('blockOrigin'),scope:val('blockScope'),state:val('blockState')}
  break
 case 'restrictionView':
  s.restrictionFilters={state:['Blokada','Archiwum','Wszystkie'][+k]||'Wszystkie'}
  delete s.restrictionKey
  break
 case 'exportBlocks':{
  if(id!==12||delegate||limited()||s.withdrawn)return notice('Eksport zablokowany.')
  const matches=filteredBlocks()
  if(!matches.length)return notice('Brak wyników do eksportu.')
  const rows=[['Adres e-mail','Kontakt','Firma','Powód','Źródło','Zakres','Stan'],...matches.map(r=>[
   r.address,r.name,r.company,r.reason,r.source,r.scope||'Marketing',r.key==='archive'?'Archiwum':'Blokada'
  ])]
  const cell=value=>{
   const text=String(value??'')
   return '"'+(/^\s*[=+@-]/.test(text)?"'":'')+text.replaceAll('"','""')+'"'
  }
  const csv=rows.map(row=>row.map(cell).join(';')).join('\r\n')
  const download=document.createElement('a')
  download.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv)
  download.download='blokady.csv'
  download.click()
  return notice('Wyeksportowano wpisy: '+matches.length)
 }
 case 'clearBlocks':delete s.restrictionFilters;delete s.restrictionKey;break
 case 'pickBlock':s.restrictionKey=k;break
 case 'archivePerson':
  if(!personalArchive())return
  recordRestriction(s.archived?'Przywrócenie bez wznowienia':'Archiwizacja kontaktu')
  s.archived=!s.archived;s.personPaused=s.dePaused=true
  s.approved=s.exception=false;delete s.fields[21];delete s.qualificationDraft;break
 case 'resumeDE':case 'resumePerson':
  if(!personalArchive())return
  if(s.stop||s.archived||s.unsub||directHold(s.mail)||s.blockedPeople?.includes(0))return notice('Blokada kontaktu nie pozwala wznowić udziału.')
  recordRestriction(a==='resumeDE'?'Wznowienie · Mariny DE':'Wznowienie · Porty')
  if(a==='resumeDE')s.dePaused=false
  else s.personPaused=false
  notice('Zdjęto pauzę kontaktu. Nie wysłano wiadomości.');break
 case 'external':
  if(!val('external'))return notice('Uzupełnij treść wpisu.')
  s.external??=[];s.external.unshift({key:crypto.randomUUID(),body:val('external')});shareState();break
 case 'match':s.external[k].matched=true;break
 case 'otherDeal':
  if(!s.otherLost&&!val('loss'))return notice('Podaj powód utraty.')
  s.otherLost=s.otherLost?'':val('loss')
  s.dealHistory??=[];s.dealHistory.unshift(s.otherLost?'Utrata · '+s.otherLost:'Ponownie otwarta');break
 case 'dealActivity':
  if(id!==31||!['0','1','2','3','4'].includes(k))return
  s.dealActivity=['Wszystkie','E-maile','Rozmowy','Notatki','Spotkania'][+k];break
 case 'addLinkedNote':{
  if(id!==31||s.withdrawn||limited()||delegate||!field('linkedDealNote')||new URLSearchParams(location.hash.split('?')[1]).get('deal')!==k)return
  const text=val('linkedDealNote')
  if(!text)return notice('Wpisz treść notatki.')
  s.linkedDealNotes??={}
  s.linkedDealNotes[k]??=[]
  s.linkedDealNotes[k].unshift({author:s.role,text,time:new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})})
  if(s.linkedDealDrafts)delete s.linkedDealDrafts[k]
  break
 }
 case 'saveDealNote':
  if(id!==31||limited()||delegate||s.withdrawn||!field('opportunityNote'))return
  if(!val('opportunityNote'))return notice(agendaDE()?'Notiz eingeben.':'Wpisz treść notatki.')
  s.dealNotes??=[]
  s.dealNotes.unshift({author:s.role,text:val('opportunityNote'),time:new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})})
  s.dealNoteDraft='';break
 case 'resendOffer':
  if(resendBlock())return notice(resendBlock())
  s.copies=(s.copies||1)+1;break
 case 'resetForecast':
  if(![30,31].includes(id)||!field('chance')||!s.forecastDrafts?.[k]||root.querySelector('[data-action^="forecast:"]')?.dataset.action!=='forecast:'+k)return
  delete s.forecastDrafts[k];persist();render();field('chance').focus();return
 case 'forecast':{
  const deal=pipelineData().find(r=>r.key===k)
  if(!deal||forecastFor(deal).closed||!field('chance'))return notice('Sprawdź etap szansy.')
  const chance=val('chance')
  if(field('chance').validity.badInput||!field('chance').validity.valid||!field('close').validity.valid)return notice('Sprawdź datę i prawdopodobieństwo od 0 do 100%.')
  s.dealInfo??={};s.dealInfo[k]={chance,close:val('close')};s.dealKey=k
  if(s.forecastDrafts)delete s.forecastDrafts[k]
  msg='Zapisano prognozę';break
 }
 case 'boardSum':{
  if(id!==29)return
  const [unit,index]=k.split('-')
  const rows=boardScope(pipelineData()).filter(d=>d.unit===unit&&(index==='all'||d.stage===salesStages[+index]))
  return show(stack(heading((index==='all'?'Portfel':salesStages[+index])+' · '+dealSum(rows,unit)),
   table('Szansa|Etap|Opiekun|Wartość',rows.map(d=>[btn('editDeal:'+d.key,esc(d.name),'flat'),d.stage,esc(d.owner),money(d.value,d.unit)]))))
 }
 case 'assignPrimary':case 'assignDeals':{
  const single=a==='assignPrimary'
  if(id!==(single?31:30)||limited()||delegate||s.withdrawn||single&&location.hash.endsWith('?offer=pln'))return notice('Sprawdź uprawnienia do sprzedaży.')
  const rows=pipelineData().filter(r=>single?r.key==='primary':s.comparedDeals?.includes(r.key))
  if(!rows.length)return
  return show(stack(heading('Przypisz opiekuna · '+rows.length),single?'Tylko ta szansa w EUR. Pozostałe szanse, zadania i etap pozostaną bez zmian.':'Wszystkie wybrane szanse, także spoza widocznej strony. Etapy i zadania pozostaną bez zmian.',
   table('Szansa|Etap|Obecny opiekun|Wartość',rows.map(r=>[esc(r.name),r.stage,esc(r.owner),money(r.value,r.unit)])),
   select('newDealOwner','Nowy opiekun',['Wybierz',adam,ewa]),'<p role="alert"></p>',btn(single?'applyPrimaryOwner':'applyDealOwner','Potwierdź przypisanie','primary')))
 }
 case 'applyPrimaryOwner':case 'applyDealOwner':{
  const single=a==='applyPrimaryOwner'
  if(id!==(single?31:30)||single&&location.hash.endsWith('?offer=pln')||!dialog.open||!field('newDealOwner')||limited()||delegate||s.withdrawn)return
  const name=val('newDealOwner')
  if(![adam,ewa].includes(name)){dialog.querySelector('[role=alert]').textContent='Wybierz opiekuna.';return}
  const rows=pipelineData().filter(r=>(single?r.key==='primary':s.comparedDeals?.includes(r.key))&&r.owner!==name)
  s.assignedDeals??={}
  for(const r of rows){
   s.assignedDeals[r.key]=name
   recordChange('Zmiana opiekuna szansy',r.name,r.owner,name)
  }
  dialog.close()
  msg='Zmieniono opiekuna · '+rows.length
  if(!single)s.comparedDeals=[]
  break
 }
 case 'clearCompared':
 case 'dropDeal':{
  const open=$('.dealSelection details')?.open
  s.comparedDeals=(s.comparedDeals||[]).filter(key=>a==='dropDeal'&&key!==k)
  for(const el of root.querySelectorAll('[data-compare-deal]'))el.checked=s.comparedDeals.includes(el.dataset.compareDeal)
  dealSelectionSummary()
  const details=$('.dealSelection details')
  if(details){details.open=open;details.querySelector('summary').focus()}
  else root.querySelector('[data-compare-deal]')?.focus()
  persist();return
 }
 case 'sortDeals':
  if(!['name','close','contact','firm','owner','amount','stage','chance'].includes(k))return
  s.dealReverse=s.dealOrder===k&&!s.dealReverse
  s.dealOrder=k
  s.dealAnchor=root.querySelector('.dealList td button.current')?.dataset.action.slice('pickDeal:'.length)
  break
 case 'dealPage':s.salesOffset=+k;delete s.dealKey;break
 case 'clearDeals':s.salesOffset=0;s.salesOrigin=s.salesBand=s.salesOwner=s.salesUnit=s.salesFilter=s.salesText='';break
 case 'cancelOrder':dialog.close();return
 case 'orderStages':case 'shiftStage':case 'saveOrder':{
  if(id!==30||limited()||delegate||s.withdrawn)return notice('Brak prawa zmiany ustawień lejka.')
  if(a==='orderStages')return orderStages(stageOrder().slice(0,4))
  const order=[...dialog.querySelectorAll('[data-order-stage]')].map(el=>salesStages[+el.dataset.orderStage])
  if(!dialog.open||order.length!==4||!salesStages.slice(0,4).every(name=>order.includes(name)))return
  if(a==='shiftStage'){
   const [from,delta]=k.split('_').map(Number),to=from+delta
   if(!order[from]||!order[to]||Math.abs(delta)!==1)return
   const item=order.splice(from,1)[0]
   order.splice(to,0,item)
   orderStages(order)
   dialog.querySelector('[data-action^="shiftStage:'+to+'_"]')?.focus()
   return
  }
  s.pipelineOrder=order
  dialog.close();msg='Zapisano kolejność etapów';break
 }
 case 'stageScope':{
  if(id!==30||!salesStages[+k])return
  const stage=salesStages[+k]
  field('salesFilter').value=s.salesFilter===stage?'Wszystkie':stage
  action('findDeals')
  root.querySelector('[data-action="stageScope:'+k+'"]')?.focus({preventScroll:true})
  return
 }
 case 'findDeals':s.salesOffset=0;s.salesOrigin=val('salesOrigin')==='Wszystkie'?'':val('salesOrigin');s.salesBand=val('salesBand')==='Dowolna'?'':val('salesBand');s.salesOwner=val('salesOwner')==='Wszyscy'?'':val('salesOwner');s.salesUnit=val('salesUnit')==='Wszystkie'?'':val('salesUnit');s.salesFilter=val('salesFilter')==='Wszystkie'?'':val('salesFilter');s.salesText=val('salesText').trim();break
 case 'filterBoard':
  s.boardOwner=val('boardOwner')==='Wszyscy'?'':val('boardOwner')
  s.boardUnit=val('boardUnit')==='Wszystkie'?'':val('boardUnit')
  break
 case 'resetBoard':s.boardOwner=s.boardUnit='';break
 case 'editDeal':delete s.pipelineHidden;if(dialog.open)dialog.close();s.dealAnchor=k;s.dealKey=k;s.salesOrigin=s.salesBand=s.salesOwner=s.salesUnit=s.salesFilter=s.salesText='';location.hash=url(30);break
 case 'hidePipeline':case 'showPipeline':{
  const list=root.querySelector('.dealList')
  if(id!==30||!list)return
  s.pipelineHidden=a==='hidePipeline'
  list.classList.toggle('pipelineHidden',s.pipelineHidden)
  persist()
  list.querySelector('[data-action="'+(s.pipelineHidden?'showPipeline':'hidePipeline')+'"]')?.focus()
  return
 }
 case 'pickDeal':delete s.pipelineHidden;s.dealKey=k;break
 case 'moveDeal':
  if(!changeStage(k,val('stage')))return
  break
 case 'confirmWin':{
  if(!dialog.open||!field('wonDate')||limited()||delegate||s.withdrawn)return
  const date=val('wonDate'),raw=val('wonValue'),unknown=checked('wonUnknown')
  if(!date||date>localClock(Date.now(),'Europe/Warsaw').slice(0,10)){
   dialog.querySelector('[role=alert]').textContent='Wpisz datę wygranej, która nie jest w przyszłości.'
   field('wonDate').focus();return
  }
  if(!unknown&&(!raw||!field('wonValue').validity.valid||!Number.isFinite(Number(raw)))){
   dialog.querySelector('[role=alert]').textContent='Podaj końcową wartość lub oznacz ją jako nieznaną.'
   field('wonValue').focus();return
  }
  dialog.close()
  changeStage(k,'Wygrane','',{date,value:unknown?null:Number(raw)})
  break
 }
 case 'confirmLoss':{
  if(!dialog.open||!field('lostReason'))return
  const reason=val('lostReason')
  if(!reason){
   dialog.querySelector('[role=alert]').textContent='Podaj powód utraty.'
   field('lostReason').focus()
   return
  }
  dialog.close()
  changeStage(k,'Przegrane',reason)
  break
 }
 case 'reopenPrimary':{
  const prev=s.stageChanges?.primary?.find(change=>salesStages.slice(0,4).includes(change.from))
  changeStage('primary',prev?.from||'Oferta')
  break
 }
 case 'support':s.supported=checked('supported');s.mainSource=s.supported?val('mainSource'):'Porty';break
 case 'snoozeMeeting':{
  if(!cleanMeeting())return notice('Zapisz zmiany terminu.')
  const m=s.meetings.find(x=>x.key===s.editMeeting)
  if(m&&!m.snoozed)m.snoozed=new Date(Date.now()+600000).toISOString()
  break
 }
 case 'cancelledFile':case 'lateCancelled':{
  const cancelled=s.cancelledMeetings?.find(m=>m.key===k)
  if(id!==33||!cancelled)return
  if(a==='cancelledFile')return calendarFile(cancelled,true)
  cancelled.late=true;break
 }
 case 'cancelEvent':{
  const m=s.meetings?.find(m=>m.key===s.editMeeting)
  if(!m)return
  if(m.invited||m.previousInvite){
   const {date,time,subject,len}=m.lastInvitation||m
   const {key,revision}=m
   s.cancelledMeetings??=[]
   s.cancelledMeetings.unshift({key,date,time,subject,len,revision:revision+1,previousInvite:m.invited?revision:m.previousInvite})
  }
  s.meetings=s.meetings.filter(m=>m.key!==s.editMeeting);delete s.editMeeting;delete s.fields[34];delete s.log[34];location.hash=url(33);break
 }
 case 'staleInvite':case 'accept':case 'decline':{
  if(!cleanMeeting())return notice('Zapisz zmiany terminu.')
  const m=s.meetings.find(x=>x.key===s.editMeeting)
  if(a==='staleInvite'&&m?.previousInvite<m.revision){m.late=true;break}
  if(!m?.invited)return
  m.answers??={};m.answers[k]=a==='accept'?'Potwierdzono':'Odrzucono';break
 }
 case 'freshCampaign':case 'openDraft':case 'editCampaign':{
  const draft=a!=='freshCampaign'?s.campaignDrafts[k]:null
  if(draft)s.campaignRow=1+Number(k)
  s.editCampaign=draft?+k:null
  delete s.previewSignature
  s.kind=draft?.kind||'Cold mailing'
  s.fields[19]=draft?{...draft}:{}
  delete s.log[19]
  location.hash=url(19);break
 }
 case 'kind':
  delete s.previewSignature
  s.fields[19]={name:val('name'),owner:val('owner'),language:val('language'),description:val('description')}
  s.richSample=false;s.kind=types[k];break
 case 'save':{
  const values=Object.fromEntries([...root.querySelectorAll('input,textarea,select')].filter(el=>el.name&&el.type!=='password').map(el=>[el.name,el.type==='checkbox'?el.checked:el.value]))
  if(id===14){
   if(!val('date')||!val('time'))return notice('Uzupełnij datę i godzinę przypomnienia.')
   s.remind=shortDate(val('date'))+' · '+val('time')
  }
  if(id===17){
   if(val('match')===marta){s.personPaused=true;s.exception=false;s.approved=false;delete s.fields[21];delete s.qualificationDraft;delete s.previewSignature}
  }
  if(id===5||id===6){delete values.local;delete values.directoryLang;delete values.unassigned;delete values.openDeals}
  if(id===5){
   if(root.querySelector('.crmList aside')?.hidden)return notice('Najpierw wybierz kontakt.')
   if(!val('firstName')&&!val('lastName'))return notice('Podaj imię lub nazwisko.')
   values.firstName=val('firstName');values.lastName=val('lastName')
   if(!field('mail').validity.valid||!field('alternate').validity.valid)return notice('Sprawdź adres e-mail.')
   const primary=val('mail').toLowerCase(),secondary=val('alternate').toLowerCase()
   if(secondary&&!primary)return notice('Najpierw podaj główny adres e-mail.')
   if(secondary===primary&&primary)return notice('Podaj dwa różne adresy.')
   const known=[...annaAddresses,...people.map((_,i)=>contactMail(i)).slice(1),...s.contacts.map(c=>c[3]),...(s.importRows||[]).map(c=>c[3]),...Object.values(s.firmDetails||{}).map(f=>f.general)]
   if(known.some(x=>x&&[primary,secondary].includes(x.trim().toLowerCase())&&![s.mail,s.fields[5]?.alternate].some(y=>y&&y.toLowerCase()===x.trim().toLowerCase())))return notice('Adres jest już przypisany. Sprawdź kontakt lub firmę.')
   if(!val('mail')&&!val('phone'))return notice('Podaj telefon lub e-mail.')
   if(!val('affiliation'))return notice('Podaj nazwę pracodawcy.')
   if((s.affiliation||'Port')!==val('affiliation')){s.employmentLog??=[];s.employmentLog.unshift((s.affiliation||'Port')+' → '+val('affiliation'));if(s.attached&&(s.fileFor||s.mail)===s.mail)s.fileStale=true;s.employerChanged=true;s.personPaused=true;s.approved=false}
   if(primary!==s.mail.toLowerCase()){
    if(s.stop||s.unsub||s.archived||s.rules?.all)recordRestriction('Zmiana adresu · poprzednie dane')
    if(s.rules){s.rules.basis=false;s.rules.subscription=false}
    if(s.attached)s.fileStale=true
    s.personPaused=true;s.approved=false;delete s.previewSignature
   }
   Object.assign(s,{position:val('position'),mail:val('mail'),phone:val('phone'),language:val('language'),affiliation:val('affiliation')})
  }
  if(id===6){
   const index=s.firmIndex===undefined?-1:s.firmIndex-people.length
   const name=val('company')
   if(!name||!field('general').validity.valid||people.some(x=>x[1].toLowerCase()===name.toLowerCase())||s.companies.some((x,i)=>i!==index&&x.toLowerCase()===name.toLowerCase()))return notice('Sprawdź nazwę i adres firmy.')
   const general=val('general').toLowerCase()
   const personal=[s.fields[5]?.alternate,...annaAddresses,...people.map((_,i)=>contactMail(i)),...s.contacts.map(c=>c[3]),...(s.importRows||[]).map(c=>c[3])]
   const shared=['biuro@port.example',...s.companies.map((key,i)=>i===index?'':s.firmDetails?.['company:'+key]?.general)]
   if(general&&[...personal,...shared].some(address=>address?.trim().toLowerCase()===general)){
    field('general').focus()
    return notice('Adres jest już przypisany. Sprawdź kontakt lub firmę.')
   }
   s.firmDetails??={}
   if(index>=0){delete s.firmDetails['company:'+s.companies[index]];s.companies[index]=name}
   else s.companies.push(name)
   s.firmDetails['company:'+name]=values
   if(s.directoryDrafts)delete s.directoryDrafts[directoryKey()]
   delete s.fields[6];delete s.firmIndex;render();return
  }
  if(id===7){
   if(!val('memo'))return notice('Wpisz przebieg rozmowy.')
   if(val('step')&&(!val('date')||!val('time')))return notice('Wybierz datę i godzinę następnego kroku.')
   s.portHistory??=[]
   s.portHistory.unshift({kind:val('activityKind'),contact:val('activityContact'),memo:val('memo'),
    result:val('activityResult')==='Nie podano'?'':val('activityResult'),actor:s.role,
    time:new Date().toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'})})
   if(val('step')){
    s.activities??=[]
    s.activities.unshift({step:val('step'),date:val('date'),time:val('time'),owner:val('owner')})
   }
   delete s.fields[7];notice('Aktywność zapisana · Port')
   render();return
  }
  if(id===19){
   if(!val('name'))return notice('Podaj nazwę kampanii.')
   s.campaignDrafts??=[]
   if(campaignEntries().some(d=>(d.edit===undefined||d.edit!==s.editCampaign)&&d.name.trim().toLocaleLowerCase('pl')===val('name').toLocaleLowerCase('pl')))return notice('Ta nazwa kampanii jest już używana.')
   for(const key of ['listChoice','subscription','basis','offline','all','richSample','second','testSender'])delete values[key]
   s.editCampaign??=s.campaignDrafts.length
   s.campaignDrafts[s.editCampaign]={batch:s.campaignDrafts[s.editCampaign]?.batch,...values,name:val('name'),kind:s.kind}
   s.campaignRow=1+s.editCampaign
   if(s.campaignOwner!==values.owner)delete s.campaignOwner
   if(s.campaignType!==s.kind)delete s.campaignType
   if(s.campaignState!=='Szkic')delete s.campaignState
   if(!val('name').toLowerCase().includes(s.campaignQuery||''))delete s.campaignQuery
  }
  if(id===24){
   delete values.manual;delete values.year;delete values.region
   const prior=s.fields[24]
   if(s.recipientSlot){
    values.localSlot=prior?.localSlot||localClock(s.recipientSlot.ms,s.recipientSlot.zone)
    values.fold=prior?.fold||'Wybierz'
   }
  }
  if(id===21){
   if($('.qualification .opportunity').hidden)return
   if(checked('exception')&&(!val('reason').trim()||['Blokada','Pomiń · pauza','Brak adresu'].includes(campaignDecision())))return notice('Wymagany powód. Blokady nie można ominąć.')
   s.baseTest=false
   delete s.qualificationDraft
   s.exception=checked('exception')
   values.skipCampaign=!s.exception&&root.querySelector('[name=campaignChoice]:checked')?.value==='skip'
   delete values.campaignChoice
   s.approved=false;delete s.previewSignature
  }
  if(id===28){
   const versions=templateVersions()
   if(!val('body').trim()||!val('name').trim())return notice('Uzupełnij nazwę i treść.')
   s.template={savedAt:Date.now(),version:versions[0].version+1,name:val('name'),body:val('body')}
   s.libraryRevisions??={}
   if(s.templateVersions)s.libraryRevisions[0]??=s.templateVersions
   const index=s.libraryIndex||0
   s.libraryRevisions[index]=[s.template,...versions]
   if(s.templateDrafts)delete s.templateDrafts[index]
   delete s.fields[28];delete s.templateVersions
   render();notice('Zapisano nową wersję');return
  }
  if(id===22){
   if(unresolved(val('subject'))||unresolved(val('text')))return notice('Uzupełnij pole personalizacji.')
   if(!hasExit(val('text')))return notice('Zachowaj STOP i adres rezygnacji.')
   if(!val('subject'))return notice('Uzupełnij temat.')
   const key=copyKey()
   if(s.copyDrafts)delete s.copyDrafts[key]
   if(key!=='PL-A'){
    s.copyAlternatives??={}
    s.copyAlternatives[key]={subject:val('subject'),text:val('text')}
    persist()
    displayCopy()
    return notice('Zapisano '+key+' poza bieżącą partią.')
   }
   s.text=val('text');s.copyRevision=(s.copyRevision||1)+1;invalidateContent()
  }
  if(id===34){
   if(values.joinUrl&&(!/^https:\/\//i.test(values.joinUrl)||!field('joinUrl').validity.valid))return notice('Podaj poprawny adres HTTPS spotkania.')
   const duration=Number(values.len)
   if(!val('subject')||!values.date||!values.time||!Number.isInteger(duration)||duration<1||duration>480||values.zone!=='Europe/Warsaw')return notice('Uzupełnij tytuł, datę, godzinę, 1–480 minut i strefę Europe/Warsaw.')
   s.meetings??=[]
   const clash=meetingCollision(values)
   if(clash)return notice('Kolizja: '+clash.time+' · '+clash.subject+'. Zmień godzinę.')
   const key=s.editMeeting||crypto.randomUUID()
   const old=s.meetings.find(m=>m.key===key)
   const replace=!!values.replaceGuest
   delete values.replaceGuest
   const guest=old?.guest&&!replace?old.guest:{name:directoryName(),address:s.mail}
   if(old?.guest&&!replace&&!!old.extraGuest===values.extraGuest&&meetingFields.every(k=>old[k]===values[k]))return notice('Termin bez zmian.')
   const revision=(old?.revision||0)+1
   const previousInvite=old?.invited?old.revision||1:old?.previousInvite
   s.meetings=s.meetings.filter(m=>m.key!==key).concat({...values,key,revision,guest,lastInvitation:old?.lastInvitation,previousInvite,invited:false})
   s.editMeeting=key
   s.week=monday(values.date);s.calendarDate=values.date;delete s.monthPage
  }
  if(id===42){if(!val('target').trim())return notice('Podaj kalendarz docelowy.');s.exportMeeting=values.meetingKey;delete values.meetingKey}
  if(id===55&&!val('backupPath').trim())return notice('Podaj katalog dla symulacji kopii.')
  if(id===55&&(!val('time')||!Number.isInteger(+val('retention'))||+val('retention')<1))return notice('Uzupełnij godzinę i liczbę dni przechowywania.')
  if(id===41){
   const permissions=Object.keys(keyPermissions).filter(name=>checked(name))
   if(!permissions.length)return notice('Wybierz zakres.')
   if(!val('name')||!val('expiry')||val('expiry')<=(s.keyDate||'2025-01-21'))return notice('Podaj nazwę i datę po '+(s.keyDate?shortDate(s.keyDate):'21 stycznia 2025 r.')+' (dzień symulacji).')
   delete s.keyQuery;delete s.keyState
   const scope=permissions.map(name=>keyPermissions[name]).join(', ')
   s.localKeys??=[]
   oneTimeToken='demo_'+crypto.randomUUID()
   s.localKeys.push({label:val('name'),description:val('description'),scope,permissions,read:checked('read'),owner:s.role,expiry:val('expiry'),mask:oneTimeToken.slice(-4)})
   recordChange('Utworzenie klucza',val('name'),'Brak klucza',scope)
   delete s.fields[41];msg='Utworzono klucz testowy';break
  }
  if(id===49){
   const before=roleRights().join(', ')||'Brak dostępu'
   const after=roleRights(values).join(', ')||'Brak dostępu'
   if(before!==after)recordChange('Zmiana uprawnień',ewa,before,after)
  }
  if(id===46){
   if(!accounts().includes(val('reply'))||!val('signature')||!val('name'))return notice('Sprawdź podpis, nazwę i połączony adres Reply-To.')
   delete s.signatureDrafts?.[values.sender+'|'+values.locale]
   delete values.sampleKind
   s.identities??={};s.identities[values.sender+'|'+values.locale]={...values};s.routeReply=values.reply;invalidateContent()
  }
  if(id===45&&(![val('limit'),val('reserve')].every(x=>x&&Number.isInteger(+x)&&+x>=0)||Number(val('reserve'))>=Number(val('limit'))))return notice('Rezerwa musi być mniejsza od limitu.')
  if(id===45){
   if(!Number.isInteger(+values.hour)||+values.hour<1||+values.hour>+values.limit)return notice('Limit godzinowy musi wynosić od 1 do limitu dziennego.')
   s.approved=false
   const address=selectedMailbox()
   const previous=accountLimits(address)
   const description=item=>'Dziennie '+item.limit+' · rezerwa '+item.reserve+' · na godzinę '+item.hour
   if(description(previous)!==description(values))recordChange('Zmiana limitów',address,description(previous),description(values),'Zapisano',s.role,'mailbox')
   if(address===email){s.queuePage=0;delete s.openBatch}
   if(address!==email){s.otherLimits??={};s.otherLimits[address]=values;s.log[45]='Zapisano limity';render();return}
  }
  if(id===11){
   const revision=Number(root.querySelector('[data-revision]')?.dataset.revision)
   if(delegate||limited()||s.withdrawn)return notice('Brak prawa zmiany definicji.')
   if(revision!==(s.sharedField?.revision||0))return notice('Konflikt edycji. Odczytaj aktualną wersję.')
   const name=val('sharedName')
   if(!name)return notice('Podaj nazwę pola.')
   delete values.sharedName
   delete values.defFilter
   delete values.sampleBerths
   delete values.key
   if(!val('min')||!val('max')||![+val('min'),+val('max')].every(Number.isSafeInteger)||+val('min')>+val('max'))return notice('Sprawdź zakres liczb całkowitych.')
   delete s.berthDraft
   s.sharedField={name,revision:revision+1}
  }
  if(id===48){
   if(val('role')==='Administrator'&&(s.workspaceOwner||adam)!==s.role)return notice('Tylko właściciel może zaprosić administratora.')
   values.invite=val('invite').toLowerCase()
   if(!values.invite||!field('invite').validity.valid)return notice('Podaj poprawny adres e-mail.')
   if([email,'adam@zespol.example','ewa@zespol.example'].includes(values.invite)||s.joinedTeam?.some(p=>p.invite===values.invite))return notice('Adres jest już w zespole.')
   if(s.pendingTeam?.some(p=>p.invite===values.invite))return notice('Zaproszenie już oczekuje na przyjęcie.')
   if(values.access&&inactiveAccount(values.teamMailbox))return notice('Wybierz aktywną skrzynkę.')
   recordChange('Zapis zaproszenia',values.invite,s.fields[48]?.invite===values.invite?invitationScope(s.fields[48]):'Brak',invitationScope(values),'Nie wysłano')
  }
  if(id===59){
   try{new Intl.DateTimeFormat('pl',{timeZone:val('zone')})}
   catch{
    field('zone').setAttribute('aria-invalid','true')
    field('zone').focus()
    return notice('Sprawdź strefę czasową, np. Europe/Warsaw.')
   }
   values.zone=val('zone')
   s.loginLanguage=val('language')
   delete values.profileEmail;delete values.bundleLabel;delete values.bundleOrder;s.dark=checked('dark');s.shortcuts=checked('shortcuts');s.taskLanguage=val('taskLanguage')}
  if(id===65){
   if(!contactReady(knownAddresses()))return
   delete s.fields[65]
   s.contacts.push([val('name'),'—',val('phone'),val('email')]);location.hash=url(5);break
  }
  if(id===5&&s.directoryDrafts)delete s.directoryDrafts[directoryKey()]
  if(id===55){editingBackup=false;delete s.backupDraft;values.backupPath=val('backupPath')}
  s.fields[id]=values
  if(id===5||id===11||id===45)shareState()
  msg=({14:'Ustawiono przypomnienie. Nie wysłano wiadomości.',17:'Powiązano z '+val('match')+'. Wysyłka zatrzymana.',19:'Zapisano szkic: '+val('name'),34:'Zapisano termin bez wysyłki zaproszeń.',48:'Utworzono · nie wysłano'})[id]||'Zapisano zmiany'
  break
 }
 case 'goPaste':field('paste').focus();return
 case 'storeMapping':{
  const columns=importColumns.map((_,i)=>val('map'+i))
  const issue=mappingIssue(columns)
  if(issue)return notice(issue)
  show(stack(heading('Zapisz schemat kolumn'),'Tylko przypisanie pól, bez adresów, danych i opiekuna.',
   input('presetName','Nazwa schematu','','text','maxlength="60"'),'<p role="alert"></p>',btn('saveMapping','Zapisz','primary')))
  return field('presetName').focus()
 }
 case 'saveMapping':{
  if(id!==9||!dialog.open||!field('presetName'))return
  const name=val('presetName')
  const presets=s.mappingPresets??=[]
  if(!name||presets.some(item=>item.name.toLocaleLowerCase('pl')===name.toLocaleLowerCase('pl'))){
   dialog.querySelector('[role=alert]').textContent='Podaj inną, niepustą nazwę.'
   return field('presetName').focus()
  }
  dialog.close()
  const columns=importColumns.map((_,i)=>val('map'+i))
  const issue=mappingIssue(columns)
  if(issue)return notice(issue)
  presets.push({name,columns})
  s.mappingPreset=name;s.mapDraft=columns
  refreshMappingToolbar()
  return notice('Zapisano schemat kolumn.')
 }
 case 'deleteMapping':
  if(!s.mappingPreset)return
  return show(stack(heading('Usunąć schemat „'+esc(s.mappingPreset)+'”?'),'Dane i bieżące przypisania pozostaną bez zmian.',btn('close','Anuluj'),btn('removeMapping','Usuń schemat')))
 case 'removeMapping':
  if(id!==9||!dialog.open||!s.mappingPreset)return
  s.mappingPresets=s.mappingPresets.filter(item=>item.name!==s.mappingPreset)
  delete s.mappingPreset
  dialog.close()
  refreshMappingToolbar()
  return notice('Usunięto schemat, zachowano przypisania.')
 case 'map':{
  if(s.imported||s.undone)return notice('Mapowanie zakończonej partii jest stałe.')
  const columns=importColumns.map((_,i)=>val('map'+i))
  const issue=mappingIssue(columns)
  if(issue)return notice(issue)
  const mapped=columns.filter(x=>x!=='Pomiń')
  s.mapping={columns,owner:val('owner'),empty:checked('empty')}
  recordTransfer('Import','Przypisano kolumny · '+mapped.length)
  location.hash=url(10);break
 }
 case 'import':{
  if(!checked('confirm'))return notice('Potwierdź zakres.')
  if(s.imported){
   s.undoConflict=!!(s.stop||s.notes.length||s.phone!==phone)
   const count=s.importRows.length;s.importRows=s.importRows.filter(r=>r[4]);s.undoConflict||=!!s.importRows.length;s.imported=false;s.undone=true;msg='Cofnięto: '+(count-s.importRows.length)+' · zachowano: '+s.importRows.length
  }else if(!s.undone){
   s.importRows=importLedger().valid.map(mappedContact);s.processed=220
   s.imported=true;msg='Zastosowano '+s.importRows.length+' wpisów'
  }else return notice('Partia już cofnięta.')
  recordTransfer('Import',msg)
  break
 }
 case 'readMatch':{
  if(+k)$('#matchEarlier').open=true
  const message=$('#matchMail'+k)
  message.focus({preventScroll:true})
  message.scrollIntoView({block:'nearest'})
  root.querySelectorAll('.matchItem').forEach((el,i)=>el.setAttribute('aria-current',String(i===+k)))
  return
 }
 case 'pickMatch':field('match').selectedIndex=+k;previewMatch();return
 case 'reviewMerge':break
 case 'reviewHeld':
  if(id!==13||!mergeOnHold(mergePerson()))return
  s.attemptIndex=mergePerson();s.attemptFilter='all';persist();location.hash=url(27);return
 case 'mergeCapacity':case 'mergeChoice':{
  const key=a==='mergeCapacity'?'mergeCapacity':'mergeChoices'
  if(mergedPair(mergePerson())||!['0','1'].includes(k))return
  if(+root.querySelector('[data-field-version]').dataset.fieldVersion!==(s.sharedField?.revision||0))return notice('Odśwież porównanie przed zmianą.')
  if((s[key]?.[mergePerson()]??0)!==+k){
   if(field('confirm'))field('confirm').checked=false
   if(s.fields[13])delete s.fields[13].confirm
  }
  s[key]??={};s[key][mergePerson()]=+k;break
 }
 case 'merge':{
  const person=mergePerson()
  if(+root.querySelector('[data-field-version]').dataset.person!==person)return notice('Odśwież porównanie.')
  if(mergeOnHold(person))return notice('Najpierw rozlicz próbę wysyłki.')
  if(mergedPair(person))return notice('Wpisy już scalone · blokady zachowane')
  if(+root.querySelector('[data-field-version]').dataset.fieldVersion!==(s.sharedField?.revision||0)){
   field('confirm').checked=false
   $('#mergeConflict').textContent='Pole zmieniono w drugiej karcie. Odśwież porównanie i potwierdź ponownie.'
   return
  }
  if(!checked('confirm'))return notice('Potwierdź zgodność osoby.')
  const records=mergeSources(person),choice=s.mergeChoices?.[person]||0
  const snapshot={records,identity:mergeIdentity(person),choice,capacity:s.mergeCapacity?.[person]||0,fieldLabel:s.sharedField?.name||'Liczba miejsc',fieldVersion:s.sharedField?.revision||0}
  recordRestriction('Scalenie · zachowano blokadę',person)
  if(person){
   s.pairMerges??={}
   s.pairMerges[person]=snapshot
   s.blockedPeople=[...new Set([...(s.blockedPeople||[]),person])]
   delete s.fields[21];delete s.qualificationDraft;delete s.previewSignature
   msg='Scalono · blokady zachowane';break
  }
  s.mergedData=snapshot
  s.position=records[choice].role
  if(s.fields[5])s.fields[5].position=s.position
  s.stop=true;s.approved=false;s.exception=false;s.merged=true
  delete s.fields[21];delete s.qualificationDraft;delete s.previewSignature
  msg='Scalono · blokady zachowane';break
 }
 case 'detach':s.oldFile=false;s.attached=false;msg='Załącznik usunięty';break
 case 'afterThree':s.remind='3 dni od przyjęcia';break
 case 'deferCall':{
  const letter=sentLetters()[+k]
  if(!letter?.remind||letter.done||limited())return
  const today=localClock(Date.now(),'Europe/Warsaw').slice(0,10)
  const day=new Date(today+'T12:00Z').getUTCDay()
  const tuesday=shiftDate(today,(9-day)%7||7)
  const utc=Date.parse(tuesday+'T10:00Z')
  const offset=Date.parse(localClock(utc,'Europe/Warsaw')+'Z')-utc
  letter.dueAt=utc-offset;letter.manualDate=true
  letter.remind='Wtorek, '+shortDate(tuesday)+' · 10:00'
  delete letter.alertAt
  break
 }
 case 'due':{
  const letter=sentLetters()[+k]
  if(letter&&!letter.done&&letter.dueAt)letter.alertAt=letter.dueAt
  break
 }
 case 'cancelReminder':delete s.remind;msg='Przypomnienie usunięte';break
 case 'answerRecord':{
  const key=replyPerson()
  if(!key||key!==+k||val('to')!==contactMail(key))return
  const reason=replyRestriction(cohort().records[key],val('sender'))
  if(reason)return notice(reason)
  if(!val('body')||!val('subject'))return notice('Uzupełnij temat i treść.')
  const sender=val('sender'),profile=identity(sender,val('locale'))
  if(dailyLimitReached(sender))return notice('Wykorzystano dzienny limit skrzynki.')
  accountManualReply(sender)
  s.letters??=[]
  s.letters.unshift({person:key,reply:profile.reply,signature:profile.signature,acceptedAt:Date.now(),dueAt:null,to:contactMail(key),sender,cc:'',bcc:'',subject:val('subject'),body:val('body'),attachment:false})
  delete conversation(key).answer
  shareState()
  location.hash=url(1)+'?person='+key
  notice('Wiadomość zapisana w Wysłanych · symulacja')
  break
 }
 case 'letterTemplates':{
  if(id!==14||s.withdrawn||limited()||delegate)return notice('Brak dostępu do szablonów.')
  const list=templateLibrary().map(({index,current})=>btn('letterPreview:'+index,esc(current.name)+' · PL · v'+current.version,'flat')).join('')
  return show(stack(heading('Szablony zespołu'),'<div class="letterTemplates">'+list+'</div>',link(28,'Zarządzaj szablonami')))
 }
 case 'letterPreview':case 'letterInsert':{
  if(!dialog.open||id!==14||limited()||delegate||s.withdrawn)return notice('Brak dostępu do szablonów.')
  const version=templateLibrary()[+k]?.current
  if(!version)return
  if(a==='letterPreview'){
   show(stack(heading(esc(version.name)+' · PL · v'+version.version),'<p class="letterExample">'+esc(version.body)+'</p>',
    'Wstawisz kopię na końcu wiadomości. Sprawdź powitanie, podpis i adresy.',
    row(btn('letterTemplates','Wróć do listy'),btn('letterInsert:'+k,'Wstaw na końcu','primary'))))
   dialog.querySelector('[data-action=letterTemplates]').focus()
   return
  }
  if(!dialog.querySelector('.letterExample')||dialog.querySelector('.letterExample').textContent!==version.body)return notice('Otwórz aktualny podgląd.')
  dialog.close()
  const body=field('body')
  body.value+=(body.value?'\n\n':'')+version.body
  body.dispatchEvent(new Event('input',{bubbles:true}))
  body.focus()
  body.setSelectionRange(body.value.length,body.value.length)
  return
 }
 case 'previewLetter':{
  if(id!==14||delegate||limited()||s.withdrawn)return notice('Brak dostępu do podglądu.')
  if(val('type')!=='Korespondencja')return notice('Marketing wymaga osobnej kontroli.')
  const sender=identity(val('sender'),val('locale'))
  const copy=val('cc')
  return show(stack(heading('Podgląd dla odbiorcy'),
   list(['Od',esc(sender.name+' <'+val('sender')+'>')],['Reply-To',esc(sender.reply)],['Do',esc(val('to')||'—')],...(copy?[['DW',esc(copy)]]:[]),['Temat',esc(val('subject')||'—')]),
   '<pre class="letterPreview">'+esc([val('body'),sender.signature].filter(Boolean).join('\n\n'))+'</pre>',
   s.attached?tag('Załącznik · '+esc(libraryFiles()[materialIndex(s)]?.[0]||'Sprawdź materiał')):'',
   'Zwykły tekst · bez wysyłania'))
 }
 case 'compose':{
  if(!accounts().includes(val('sender'))||inactiveAccount(val('sender')))return notice('Skrzynka jest nieaktywna.')
  const recipients=['to','cc','bcc'].flatMap(k=>val(k).split(/[,;]/)).map(v=>v.trim().toLowerCase()).filter(Boolean)
  if(recipients.some(directHold))return notice('Wysyłka zablokowana · sprawdź kartę kontaktu.')
  if(s.attached&&(s.fileCopies!==copyRecipients(val('cc'),val('bcc'))||s.fileStale||(s.fileFor===s.mail&&s.fileEmployer!==(s.affiliation||'Port'))||s.withdrawn||val('to').trim().toLowerCase()!==(s.fileFor||s.mail).toLowerCase()))return notice('Zmieniono powiązanie lub adres. Usuń załącznik i sprawdź dostęp do dokumentu.')
  if(s.attached&&!materialRecipientsAllowed(materialIndex(s),val('to'),val('cc'),val('bcc')))return notice('Usuń załącznik. Oferta Portu wymaga potwierdzonych adresów tej firmy.')
  if(s.oldFile&&s.retired)return notice('Wersja wycofana. Wybierz inny materiał.')
  if(s.attached&&libraryFiles()[materialIndex(s)]?.[2]!=='Zespół')return notice('Materiał niedostępny.')
  if(!val('body')||!val('subject')||!val('to')||val('type')==='Marketing')return notice('Uzupełnij korespondencję. Marketing wymaga osobnej kontroli.')
  if(['to','cc','bcc'].some(k=>val(k)&&!val(k).split(/[,;]/).every(v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()))))return notice('Sprawdź adresy odbiorców.')
  s.letters??=[]
  if(dailyLimitReached(val('sender')))return notice('Wykorzystano dzienny limit skrzynki.')
  accountManualReply(val('sender'))
  const acceptedAt=Date.now()
  const profile=identity(val('sender'),val('locale'))
  s.letters.unshift({reply:profile.reply,signature:profile.signature,acceptedAt,dueAt:s.remind==='3 dni od przyjęcia'?acceptedAt+72*3600000:null,...Object.fromEntries(['to','sender','cc','bcc','subject','body'].map(k=>[k,val(k)])),attachment:s.attached,materialIndex:materialIndex(s),oldFile:s.oldFile,remind:s.remind})
  delete s.fields[14];delete s.log[14];delete s.remind
  s.compose='';s.attached=false;s.oldFile=false;s.view='Wysłane'
  shareState()
  notice('Wiadomość zapisana w Wysłanych · symulacja')
  location.hash=url(1)+'?sent=1'
  break
 }
 case 'attach':approveAttachment(false);break
 case 'restore':wakeConversation(conversation(+k));msg='Przywrócono lokalnie';break
 case 'stop':recordRestriction('Sprzeciw · STOP');delete s.previewSignature;s.stop=true;s.approved=false;s.exception=false;location.hash=url(12);break
 case 'sample':if(id===43&&inactiveAccount(selectedMailbox())||id===46&&inactiveAccount(val('sender'))||id===25&&inactiveAccount(email))return notice('Skrzynka jest nieaktywna.');if(id===25&&s.translationHold)return notice('Rozstrzygnij brak tłumaczenia w kroku 2B.');if(id===25){
   if(s.started||s.withdrawn)return notice('Próba niedostępna dla tej partii.')
   s.batchSamples=additionalBatch().samples;s.tested=true;s.approved=false;recordCampaignEvent('Próbka 4/4','Partia +'+s.batchSamples.count)
  }
  msg='Próbka przyjęta · symulacja';break
 case 'approve':if(s.translationHold)return notice('Rozstrzygnij brak tłumaczenia w kroku 2B.');if(!additionalBatch().ready)return notice('Sprawdź próbkę, odbiór i stan partii.');s.approved=true;recordCampaignEvent('Zatwierdzono','Partia +'+additionalBatch().count);msg='Partia zatwierdzona';break
 case 'start':if(s.started)return notice('Partia już uruchomiona · '+s.startedCount+' odbiorców.');if(!additionalBatch().ready||!s.approved||!s.campaign)return notice('Brak zatwierdzenia, blokada lub partia już uruchomiona.');s.started=true;s.startedCount=s.translationOmitted?19:20;recordCampaignEvent('Uruchomiono','Partia +'+s.startedCount);msg='Partia uruchomiona w symulacji';break
 case 'overviewPage':s.overviewOffset=+k;break
 case 'copyAttemptId':{
  const target=root.querySelector('[data-message-id]')
  if(id!==27||!target)return
  const fallback=()=>{
   if(!target.isConnected)return
   const range=document.createRange()
   range.selectNodeContents(target)
   const selection=window.getSelection()
   selection.removeAllRanges()
   selection.addRange(range)
   notice('Zaznaczono Message-ID. Skopiuj zaznaczenie.')
  }
  if(!navigator.clipboard?.writeText)return fallback()
  navigator.clipboard.writeText(target.textContent).then(()=>{if(target.isConnected)notice('Skopiowano Message-ID.')},fallback)
  return
 }
 case 'sortAttempts':
  if(id!==27||restoreAttempts())return
  s.attemptSort=s.attemptSort===1?-1:s.attemptSort===-1?0:1
  render();root.querySelector('[data-action=sortAttempts]')?.focus();return
 case 'attemptFilter':s.attemptFilter=k;break
 case 'attempt':if(restoreAttempts())s.restoreAttempt=+k;else s.attemptIndex=+k;break
 case 'checkRetry':case 'confirmRetry':{
  if(id!==27||restoreAttempts()||s.attemptIndex!==0||s.attemptDecisions?.[0]!=='absent'||!s.resolution||s.attemptRetry)return
  const reason=retryBlock()
  if(reason){dialog.close();return notice(reason)}
  if(a==='checkRetry')return show(stack(heading('Ponowienie · #P-1042'),esc(s.mail),esc(s.attemptSnapshot.body),esc(s.resolution),btn('confirmRetry','Ponów raz w symulacji','primary')))
  if(!dialog.open||!dialog.querySelector('[data-action=confirmRetry]'))return
  dialog.close()
  s.attemptRetry=true
  deliver(s,s.attemptSnapshot.body)
  recordChange('Ponowienie po kontroli','#P-1042','Brak wysyłki','#P-1043')
  paired?.changed();shareState()
  break
 }
 case 'resolve':{
  const idx=s.attemptIndex||0
  if(idx?s.reviewed?.[idx]:s.resolution)return notice('Próba już rozliczona.')
  if(id!==27||restoreAttempts()||limited()||delegate||s.withdrawn)return notice('Brak prawa do decyzji.')
  if(!val('evidence'))return notice('Opisz ustalenia.')
  const decision=['close','hold','sent','absent'][field('verdict').selectedIndex]
  if(!decision)return
  if(decision==='hold'){
   if(!idx){s.unknown=true;shareState()}
   else{s.heldAttempts??={};s.heldAttempts[idx]=true}
   persist()
   return notice('Zapisano ustalenia. Wynik nieznany · blokada pozostaje.')
  }
  s.attemptDecisions??={}
  s.attemptDecisions[idx]=decision
  recordChange('Rozliczenie próby','#P-'+(1042-idx),'Nieznany',val('verdict'))
  if(idx){s.reviewed??={};s.reviewed[idx]=val('evidence')}
  else{s.resolution=val('evidence');s.unknown=false;s.sequence=(s.sequence||0)+1;shareState()}
  s.attemptFilter='all';msg='Zapisano decyzję bez wysyłki';break
 }
 case 'won':case 'lost':if(!changeStage('primary',a==='won'?'Wygrane':'Przegrane'))return;break
 case 'ics':{
  if(!cleanMeeting()||!s.editMeeting)return notice('Najpierw zapisz termin.')
  const meeting=s.meetings.find(m=>m.key===s.editMeeting)
  if(meeting)return calendarFile(meeting)
  return notice('Termin już nie istnieje.')
 }
 case 'discardInvite':{
  const draft=s.fields[48]
  if(!draft||id!==48||limited()||delegate||s.withdrawn)return
  if(!confirm('Usunąć niewysłane zaproszenie dla '+draft.invite+' i zmiany w formularzu?'))return
  recordChange('Usunięcie szkicu zaproszenia',draft.invite,invitationScope(draft),'Brak','Nie wysłano')
  delete s.fields[48];delete s.log[48]
  msg='Usunięto szkic zaproszenia'
  break
 }
 case 'repeatTeam':{
  const prev=s.pendingTeam?.[+k]
  if(!prev||id!==48||limited()||delegate||s.withdrawn)return
  if(prev.access&&(!accounts().includes(prev.teamMailbox)||inactiveAccount(prev.teamMailbox)))return notice('Wycofaj zaproszenie i wybierz aktywną skrzynkę.')
  if(!confirm('Ponowić zaproszenie dla '+prev.invite+'? Poprzedni link przestanie działać.'))return
  s.pendingTeam[k]=issueDemoInvite(prev)
  recordChange('Ponowienie zaproszenia',prev.invite,'Poprzedni link wyłączony',invitationScope(prev),'Oczekuje')
  msg='Ponowiono zaproszenie · symulacja'
  break
 }
 case 'revokeTeam':
  if(!s.pendingTeam?.[+k])return
  recordChange('Wycofanie zaproszenia',s.pendingTeam[k].invite,invitationScope(s.pendingTeam[k]),'Brak dostępu','Wycofano')
  s.pendingTeam.splice(+k,1);msg='Wycofano zaproszenie';break
 case 'invite':
  if(id===48){
   const draft=s.fields[48]
   if(draft?.role==='Administrator'&&(s.workspaceOwner||adam)!==s.role)return notice('Tylko właściciel może zaprosić administratora.')
   if(!draft?.invite||draft.invite!==val('invite').toLowerCase()||draft.role!==val('role')||draft.access!==checked('access')||draft.access&&draft.teamMailbox!==val('teamMailbox'))return notice('Zapisz aktualne dane zaproszenia przed wysyłką.')
   s.pendingTeam??=[]
   if(s.pendingTeam.some(p=>p.invite===draft.invite))return notice('Zaproszenie już oczekuje na przyjęcie.')
   if(draft.access&&(!accounts().includes(draft.teamMailbox)||inactiveAccount(draft.teamMailbox)))return notice('Wybierz aktywną skrzynkę.')
   recordChange('Wysłanie zaproszenia',draft.invite,'Nie wysłano',invitationScope(draft),'Oczekuje')
   s.pendingTeam.push(issueDemoInvite(draft));delete s.fields[48]
   msg='Zaproszenie wysłane · symulacja';break
  }
  if(id===34){
   if(!cleanMeeting())return notice('Zapisz zmiany przed wysłaniem zaproszenia.')
   const meeting=s.meetings?.find(m=>m.key===s.editMeeting)
   if(!meeting||meeting.invited)return notice('Brak nowego terminu do wysłania.')
   if(!meeting.guest?.address||meeting.guest.address.toLowerCase()!==s.mail.toLowerCase())return notice('Sprawdź adres uczestnika i zapisz nową wersję.')
   if(directHold(s.mail)||inactiveAccount(email))return notice('Sprawdź blokadę kontaktu i skrzynkę.')
   const {date,time,subject,len}=meeting
   meeting.lastInvitation={date,time,subject,len}
   meeting.invited=true
  }
  if(!s.fields[id])return notice('Najpierw zapisz dane.');msg='Zaproszenie wysłane · symulacja';break
 case 'rank':{
  const current=root.querySelector('tr.chosen [data-action^="agendaItem:"]')
  if(current?.dataset.action!=='agendaItem:'+k)return
  const level=agendaPriority(+k)
  return show(stack(heading('Priorytet sprawy · '+esc(customer(+k))),select('rankValue','Priorytet',agendaLevels,level),btn('saveRank:'+k,'Zapisz priorytet','primary')))
 }
 case 'saveRank':{
  const level=val('rankValue')
  if(!agendaLevels.includes(level))return
  s.agendaPriorities??={}
  s.agendaPriorities[k]=level
  dialog.close()
  if(s.priorityFilter&&s.priorityFilter!=='Wszystkie'&&s.priorityFilter!==level)notice('Zapisano priorytet. Sprawa poza filtrem.')
  break
 }
 case 'finishCall':case 'confirmCall':{
  if(![4,67].includes(id)||delegate||limited()||s.withdrawn||!mailIds.includes(+k))return
  const c=conversation(+k),task=c.task
  if(!task||task.owner!==s.role||task.result)return notice('Sprawdź stan i wykonawcę zadania.')
  if(a==='finishCall'){
   show(stack(heading(esc(callTitle(+k))),esc(task.when),area('dailyResult','Wynik rozmowy',''),
    '<p role="alert"></p>',btn('confirmCall:'+k,'Zakończ zadanie','primary')))
   dialog.dataset.callKey=task.key
   return field('dailyResult').focus()
  }
  if(!dialog.open||!field('dailyResult')||dialog.dataset.callKey!==task.key)return
  const result=val('dailyResult')
  if(!result||result.length>2000){
   dialog.querySelector('[role=alert]').textContent='Opisz wynik rozmowy. Maksymalnie 2000 znaków.'
   return field('dailyResult').focus()
  }
  task.result=result
  if(c.folder==='Czekam na zespół')c.folder='Do odpowiedzi'
  recordChange('Zakończenie telefonu',customer(+k),'Do wykonania','Wykonane')
  dialog.close()
  delete dialog.dataset.callKey
  s.agendaId=+k
  publishTasks()
  break
 }
 case 'contactCall':
 case 'agendaCall':{
  const number=conversation(+k).task?.number||(+k?'':s.phone)
  if(!number)return notice('Brak numeru telefonu.')
  return show(stack(heading(esc(+k?customer(+k):directoryName())),esc(number),'Symulacja · bez połączenia',area('callSummary','Wynik rozmowy',conversation(+k).callMemo||''),btn('agendaResult:'+k,'Zapisz notatkę','primary')))
 }
 case 'agendaResult':{
  const summary=val('callSummary').trim()
  if(!summary)return notice('Uzupełnij wynik rozmowy.')
  appendCaseNote(conversation(+k),'Telefon · '+summary)
  delete conversation(+k).callMemo
  dialog.close()
  break
 }
 case 'agendaUndated':
  if(!clearAgendaSelection())return
  s.daily='Zespół';s.dailyGroup='Bez terminu';s.agendaType='Wszystkie'
  delete s.priorityFilter;delete s.dailyOwner;delete s.agendaId
  break
 case 'manageCase':case 'caseTransfer':case 'caseLater':case 'caseFinish':case 'caseReply':case 'caseReopen':{
  const x=agendaEntries().find(entry=>entry.i===+k)
  if(!x||x.task||limited()||delegate||s.withdrawn||![4,67].includes(id))return notice(agendaDE()?'Zugriff auf den Vorgang prüfen.':'Sprawdź dostęp do sprawy.')
  const c=conversation(x.i),de=agendaDE()
  if(a==='manageCase'){
   const resume=['Odłożone','Wykonane'].includes(x.group)
   return show(stack(heading(esc(x.subject)),esc(x.name)+' · '+esc(x.company),
    '<div role="alert"></div>',
    resume?row(btn('caseReopen:'+k,de?'Wieder zu beantworten':'Przywróć do odpowiedzi'),btn('caseReply:'+k,de?'Neue Antwort simulieren':'Symuluj nową odpowiedź')):
    stack(row(select('caseAssignee',de?'Zuständig':'Opiekun',[adam,ewa],x.owner===adam?ewa:adam),btn('caseTransfer:'+k,de?'Zuständigkeit übertragen':'Przekaż opiekę')),
     row(input('caseWhen',de?'Termin in Gerätezeit':'Termin lokalny urządzenia','', 'datetime-local'),btn('caseLater:'+k,de?'Bis zum Termin zurückstellen':'Odłóż do terminu')),
     row(input('caseReason',de?'Grund für den Abschluss':'Powód zamknięcia','','text','maxlength="300"'),btn('caseFinish:'+k,de?'Vorgang abschließen':'Zamknij sprawę')))))
  }
  if(!dialog.open||!dialog.querySelector('[data-action="'+a+':'+k+'"]'))return
  const error=text=>dialog.querySelector('[role=alert]').textContent=text
  if(a==='caseTransfer'){
   const owner=val('caseAssignee')
   if(![adam,ewa].includes(owner)||owner===x.owner)return error(de?'Andere Person wählen.':'Wybierz innego opiekuna.')
   c.agendaOwner=owner
   if(c.folder==='Nieprzypisane')c.folder='Do odpowiedzi'
   recordChange('Przekazanie sprawy',x.name,x.owner||'Nieprzypisane',owner)
  }else if(a==='caseLater'){
   const when=new Date(val('caseWhen')).getTime()
   if(!Number.isFinite(when)||when<=Date.now())return error(de?'Termin in der Zukunft wählen.':'Wybierz przyszły termin.')
   c.remindAt=when;c.folder='Odłożone'
   recordChange('Odłożenie sprawy',x.name,x.group,val('caseWhen'))
  }else if(a==='caseFinish'){
   const reason=val('caseReason')
   if(!reason||reason.length>300)return error(de?'Grund für den Abschluss angeben.':'Podaj powód zamknięcia.')
   c.closedReason=reason;c.folder='Archiwum';appendCaseNote(c,'Zamknięto · '+reason)
   recordChange('Zamknięcie sprawy',x.name,x.group,'Archiwum')
  }else{
   wakeConversation(c)
   recordChange(a==='caseReply'?'Nowa odpowiedź · symulacja':'Przywrócenie sprawy',x.name,x.group,c.folder)
  }
  dialog.close()
  s.agendaId=x.i
  break
 }
 case 'takeAgenda':{
  if(!clearAgendaSelection())return
  const c=conversation(+k)
  if(!+k||c.task||c.agendaOwner||limited()||s.withdrawn)return notice('Sprawdź dostęp i przypisanie.')
  c.agendaOwner=s.role
  if(c.folder==='Nieprzypisane')c.folder='Do odpowiedzi'
  recordChange('Przejęcie sprawy',customer(+k),'Nieprzypisane',s.role)
  s.agendaId=+k
  s.daily='Moje'
  delete s.agendaSelection
  break
 }
 case 'clearAgenda':delete s.agendaSelection;break
 case 'agendaBatch':{
  const ids=agendaSelection()
  if(!ids.length)return
  return show(stack(heading(agendaText('Priorytet')+' · '+ids.length+(agendaDE()?' Vorgänge':' spraw')),...ids.map(i=>esc(customer(i))+' · '+agendaText(agendaPriority(i))),agendaSelect('bulkPriority','Nowy priorytet',agendaLevels,'Średni'),agendaDE()?'Nur die Priorität der ausgewählten Vorgänge ändert sich.':'Zmieni się tylko priorytet zaznaczonych spraw.',btn('saveAgendaBatch',agendaText('Zapisz priorytety'),'primary')))
 }
 case 'saveAgendaBatch':{
  const priority=val('bulkPriority')
  if(!dialog.open||!agendaLevels.includes(priority)||limited()||s.withdrawn)return notice('Sprawdź uprawnienia.')
  const ids=agendaSelection()
  s.agendaPriorities??={}
  for(const i of ids){
   const before=agendaPriority(i)
   if(before!==priority)recordChange('Priorytet sprawy',customer(i),before,priority)
   s.agendaPriorities[i]=priority
  }
  dialog.close()
  delete s.agendaSelection
  notice(agendaDE()?'Prioritäten gespeichert: '+ids.length:'Zapisano priorytet dla '+ids.length+' spraw.')
  break
 }
 case 'agendaPanel':{
  const area=$('.todayDesk aside')
  if(!area)return
  area.querySelectorAll('[data-agenda-panel]').forEach(el=>el.hidden=el.dataset.agendaPanel!==k)
  area.querySelectorAll('[data-action^="agendaPanel:"]').forEach(el=>{
   const selected=el.dataset.action==='agendaPanel:'+k
   el.setAttribute('aria-pressed',String(selected))
   el.classList.toggle('current',selected)
  })
  const item=root.querySelector('tr.chosen [data-agenda]')
  if(item&&area.querySelector('[data-agenda-panel="'+k+'"]')){
   s.agendaView={person:Number(item.dataset.agenda),key:k}
   persist()
  }
  const notes=area.querySelector('.agendaNotes')
  if(k==='notes'){
   area.querySelector('[data-agenda-panel="notes"]').append(notes)
   field('agendaNote').focus()
  }else if(notes.closest('[data-agenda-panel]')){
   area.querySelector('.agendaActions').after(notes)
  }
  return
 }
 case 'focusDailyNote':field('agendaNote')?.focus();return
 case 'agendaMove':{
  const items=[...root.querySelectorAll('tr[data-agenda-group] [data-agenda]')]
  const active=items.findIndex(el=>el.closest('tr').classList.contains('chosen'))
  const next=items[active+Number(k)]
  if(active<0||!next)return
  s.agendaId=Number(next.dataset.agenda)
  if(panelOrigin?.action.startsWith('agendaItem:'))panelOrigin.action='agendaItem:'+s.agendaId
  delete s.agendaView
  persist()
  render()
  const direction=root.querySelector('[data-action="agendaMove:'+k+'"]')
  const target=direction?.disabled?root.querySelector('.agendaNavigation [data-action^="agendaMove:"]:enabled'):direction
  target?.focus({preventScroll:true})
  if(!panelOrigin)root.querySelector('tr.chosen')?.scrollIntoView({block:'nearest'})
  if(panelOrigin)root.querySelector('.detailBack')?.scrollIntoView({block:'start'})
  else if(matchMedia('(max-width:1000px)').matches)target?.scrollIntoView({block:'start'})
  return
 }
 case 'agendaItem':if(s.agendaView?.person!==+k)delete s.agendaView;s.agendaId=+k;break
 case 'agendaJob':delete s.callScope;s.activeJob=+k;location.hash=url(32);break
 case 'agendaPerson':{
  if(!clearAgendaSelection())return
  const person=agendaTeam(agendaEntries())[+k]
  s.daily='Zespół'
  s.dailyOwner=s.dailyOwner===person?'':person
  delete s.dailyGroup
  break
 }
 case 'daily':if(!clearAgendaSelection())return;s.daily=k;delete s.dailyOwner;delete s.dailyGroup;break
 case 'agendaNote':{
  if(!val('agendaNote'))return notice(agendaDE()?'Notiz eingeben.':'Wpisz treść notatki.')
  appendCaseNote(conversation(+k),val('agendaNote'))
  if(s.dailyDrafts)delete s.dailyDrafts[k]
  break
 }
 case 'simulate':msg='Symulacja · '+ruleSummary()+' · bez zmian';break
 case 'reject':if(s.ruleApplied||s.rejected)return;s.rejected=true;logRule('ok','Odrzucono propozycję');msg='Odrzucono propozycję';break
 case 'agendaAmount':
  if(id!==67||!['EUR','PLN'].includes(k)||limited()||delegate||s.withdrawn)return
  s.salesAmount='6-'+k
  s.salesAmountIndex=0
  persist()
  location.hash=url(39)
  return
 case 'salesAmount':s.salesAmount=k;break
 case 'clearAmount':delete s.salesAmount;delete s.salesAmountIndex;break
 case 'revenue':s.revenue=!s.revenue;break
 case 'auditOrder':s.auditIndex=auditSelection().active?.i??null;s.auditOldest=!s.auditOldest;break
 case 'auditSearch':{
  const from=val('audit_from'),to=val('audit_to')
  if(from&&to&&from>to){
   field('audit_to').focus()
   return notice('Data końcowa nie może być wcześniejsza od początkowej.')
  }
  s.auditFilters=Object.fromEntries(['actor','object','action','result','from','to'].map(key=>[key,val('audit_'+key)]))
  s.auditQuery=val('auditQuery').trim();s.auditIndex=null;break
 }
 case 'auditClear':delete s.auditFilters;s.auditQuery='';s.auditIndex=null;break
 case 'auditRelated':
  root.querySelector('.auditDesk section [data-action="auditItem:'+Number(k)+'"]')?.click()
  return
 case 'auditItem':s.auditIndex=+k;break
 case 'hideToken':$('#tokenOnce').replaceChildren();$('#tokenOnce').hidden=true;field('keyQuery').focus();return
 case 'resetKeys':delete s.keyQuery;delete s.keyState;break
 case 'keyDay':
  if(id!==41||limited()||delegate)return
  s.keyDate=shiftDate(s.keyDate||'2025-01-21',1)
  break
 case 'clearKeyForm':{
  if(id!==41||policyPilot||limited()||delegate)return
  for(const name of Object.keys(keyPermissions))field(name).checked=false
  for(const name of ['name','description','expiry'])field(name).value=''
  delete s.fields[41]
  field('name').focus()
  return
 }
 case 'replaceKey':{
  const key=apiKeys()[+k]
  if(id!==41||!key||key.owner!==s.role||key.revoked||s.withdrawn||limited()||delegate)return
  const fields=Object.keys(keyPermissions)
  if((val('name')||val('description')||val('expiry')||fields.some(name=>checked(name)))&&!confirm('Zastąpić niezapisane ustawienia nowego klucza?'))return
  const once=$('#tokenOnce')
  once.replaceChildren();once.hidden=true
  field('name').value=(key.label.slice(0,66)+' · następca')
  field('description').value=key.description||''
  field('expiry').value=''
  for(const name of fields)field(name).checked=permissionsOf(key).includes(name)
  field('expiry').focus()
  return notice('Wybierz termin i sprawdź nowy klucz przed unieważnieniem poprzedniego.')
 }
 case 'checkKey':{
  const key=apiKeys()[+k]
  if(!key)return
  const operation=Object.keys(keyPermissions).find(name=>keyPermissions[name]===val('keyOperation'))
  if(!operation||id!==41)return
  s.keyOperation=keyPermissions[operation]
  const owns=key.owner===s.role&&!s.withdrawn&&!limited()&&!delegate
  const allowed=owns&&permissionsOf(key).includes(operation)&&keyState(key)==='Aktywny'
  const testName=operation==='read'?'Próba odczytu':'Próba · '+s.keyOperation
  msg=allowed?testName+' · dozwolona':'Odmowa · '+(key.revoked?'klucz unieważniony':keyState(key)==='Wygasł'?'klucz wygasł':!owns?'dostęp cofnięty':operation==='read'?'brak zakresu odczytu':'brak zakresu · '+s.keyOperation)
  if(allowed){s.lastKeyUse??={};s.lastKeyUse[k]=shortDate(s.keyDate||'2025-01-21')}
  recordChange(testName,key.label,'Bez zmian','Bez zmian',allowed?'Dozwolono':'Odmowa')
  break
 }
 case 'revoke':{
  const key=k?s.localKeys?.[+k-1]:{label:'CRM',revoked:s.revoked}
  if(!key||key.revoked)return
  return show('Unieważnić klucz '+esc(key.label)+'? '+btn(k?'confirmRevoke:'+k:'confirmRevoke','Potwierdź unieważnienie'))
 }
 case 'confirmRevoke':{
  dialog.close()
  const key=k?s.localKeys?.[+k-1]:null
  if(k&&(!key||key.revoked)||!k&&s.revoked)return
  const before=keyState(key||apiKeys()[0])
  if(key)key.revoked=true
  else s.revoked=true
  recordChange('Unieważnienie klucza',key?.label||'CRM',before,'Unieważniony')
  msg='Dalsze próby dostępu tym kluczem będą odrzucane.';break
 }
 case 'foundFirm':
  if(!s.companies[+k]||s.firmArchive?.includes(+k))return
  s.firmIndex=people.length+(+k);delete s.fields[6];persist();location.hash=url(6);return
 case 'noticeFilter':s.unreadOnly=k==='1';break
 case 'readAllNotices':
  if(id!==58||limited()||delegate)return
  s.seenNotices=[...new Set([...(s.seenNotices||[]),...workNotifications().active.map(item=>item[0])])]
  break
 case 'readNotice':case 'removeNotice':{
  if(id!==58||limited()||delegate)return
  const noticeItem=workNotifications().items[+k]
  if(!noticeItem)return
  if(a==='removeNotice')s.removedNotices=[...new Set([...(s.removedNotices||[]),noticeItem[0]])]
  else s.seenNotices=[...new Set([...(s.seenNotices||[]),noticeItem[0]])]
  break
 }
 case 'foundCampaign':
  if(id!==58||limited()||delegate||!campaignEntries()[+k])return
  s.campaignRow=+k
  delete s.campaignOwner
  s.campaignQuery=s.campaignType=s.campaignState=''
  location.hash=url(18);break
 case 'foundTemplate':
  if(id!==58||limited()||delegate||!templateLibrary()[+k])return
  s.libraryIndex=+k
  delete s.libraryGroup;delete s.templateQuery
  location.hash=url(28);break
 case 'forgetResults':if(id===58&&!limited()&&!delegate)delete s.recentSearch;break
 case 'scopeSearch':s.searchScope=+k;break
 case 'resetSearch':s.searchScope=0;s.searchText='';persist();render();field('local')?.focus();return
 case 'diskWindow':s.diskWindow=+k;break
 case 'restartWorker':
  if(id!==54||limited()||delegate||(s.serviceIndex??2)!==2)return
  return show(stack(heading('Symulować restart procesu zadań?'),'Próby o nieznanym wyniku nadal wymagają decyzji operatora.',btn('confirmRestart','Potwierdź restart')))
 case 'confirmRestart':
  if(id!==54||limited()||delegate||(s.serviceIndex??2)!==2||!dialog.open||!dialog.querySelector('[data-action=confirmRestart]'))return
  dialog.close()
  s.workerRestarts=(s.workerRestarts||0)+1
  recordChange('Restart procesu','Zadania w tle','Symulacja','Bez ponowienia wysyłki')
  msg='Symulacja restartu zakończona · bez ponowienia wysyłki';break
 case 'inspectService':s.serviceIndex=+k;delete s.log[54];break
 case 'hookContact':
  if(id!==40||s.webhookAttempts?.length||(!s.hookContact&&!canIncludeHookContact()))return
  s.hookContact=!s.hookContact;break
 case 'pauseHook':
  if(id!==40||s.withdrawn||limited()||delegate)return notice('Brak dostępu do webhooka.')
  s.webhookPaused=!s.webhookPaused;break
 case 'test':
  if(id===51){
   networkLog('Test publicznego punktu')
   msg=s.edgeOff?'Brak połączenia · synchronizacja zatrzymana':'Połączono · HTTP 200'
   break
  }
  if(id===40){
   if(s.withdrawn||limited()||delegate)return notice('Brak dostępu do webhooka.')
   if(s.hookContact&&!canIncludeHookContact())return notice('Odebrano dostęp do kontaktów.')
   if(s.webhookPaused)return notice('Webhook wstrzymany. Nie podjęto próby.')
   s.webhookAttempts??=[]
   const failed=!s.webhookAttempts.length&&!s.webhook
   const result=failed?'Błąd bramy · ponów':s.webhook?'Pominięto duplikat':'Dostarczono'
   s.webhookAttempts.push({at:Date.now(),code:failed?502:200,result})
   if(!failed)s.webhook=true
   msg=result+' · symulacja'
   break
  }
  if(id===58){if(s.withdrawn||limited()||delegate)return notice('Eksport zablokowany.');s.exportRetry=true;msg='Ponowiono eksport · symulacja';break}
  if(id===54){
   const index=s.serviceIndex??2
   s.controls??={};s.controls[index]=new Date().toLocaleTimeString('pl-PL',{timeZone:'Europe/Warsaw'})
   msg='Kontrola · '+s.controls[index]+(index===2?' · opóźnienie nadal występuje':index===6&&(s.broken||s.replyDown)?' · błąd odbioru':' · OK');break
  }
  if(id===43||id===45){
   const address=selectedMailbox()
   const failed=receivingOffline(address)
   s.boxVerified??={};s.boxVerified[address]=!failed
   s.mailTests??={};s.mailTests[address]=new Date().toLocaleString('pl-PL')
   s.boxAttempts??={}
   const history=s.boxAttempts[address]??=[]
   history.unshift({at:s.mailTests[address],result:failed?'Błąd odbioru':'Odbiór działa'})
   history.length=Math.min(10,history.length)
   recordChange('Kontrola odbioru',address,'Test odbioru',history[0].result,failed?'Błąd':'Sukces',s.role,'mailbox')
   if(!failed){s.lastCheck??={};s.lastCheck[address]=s.mailTests[address]}
   msg=failed?'Błąd odbioru · sprawdź ustawienia skrzynki.':'Połączona · symulacja'
   break
  }
  if(id===47){
   const selector=val('selector')
   if(selector&&!validSelector(selector))return notice('Podaj pojedynczy selektor DNS bez domeny.')
   s.domainChecks??={}
   const found=!s.domainIndex&&selector.toLowerCase()==='demo'
   s.domainChecks[s.domainIndex||0]={selector,found,at:new Date().toLocaleTimeString('pl-PL')}
   recordChange('Kontrola DKIM',senderDomains[s.domainIndex||0],selector?'Selektor '+selector:'Bez selektora',found?'Znaleziono rekord DKIM':selector?'Brak rekordu dla '+selector:'Pominięto',found?'Sukces':'Ostrzeżenie',s.role,'domain')
   delete s.fields[47]
   msg=found?'Znaleziono rekord DKIM · symulacja':selector?'Brak DKIM · nie znaleziono rekordu':'Brak selektora · nie wykonano kontroli'
   break
  }
  if(id===52){validateTls(false);break}
  if(id===44){
  const address=mailboxAddress()
  if(!address)return notice('Sprawdź adres konta.')
  if(address!==email&&accounts().includes(address))return notice('Skrzynka już istnieje.')
  const port=Number(val('SMTPport'))
  const outgoing=!!val('SMTP')&&!/\s/.test(val('SMTP'))&&Number.isInteger(port)&&port>0&&port<=65535
  const incoming=val('IMAP')==='imap.demo.example'&&+val('IMAPport')===993&&val('IMAPtls')==='SSL/TLS'
  s.checkedMailAt=new Date().toLocaleString('pl-PL')
  s.mailCheck=(outgoing&&incoming?'':'Błąd połączenia · ')+(outgoing?'SMTP OK':'SMTP błąd')+' · '+(incoming?'IMAP OK':'IMAP błąd');s.fields[44]=mailboxConfig();break}msg=id===44||id===43&&s.broken?'SMTP działa · błąd IMAP':'Kontrola wykonana · symulacja';break
 case 'inactive':{
  const address=mailboxAddress()
  if(!address)return notice('Sprawdź adres konta.')
  if(address!==email&&accounts().includes(address))return notice('Skrzynka już istnieje.')
  if(address===email){s.broken=true;s.approved=false}
  else s.inactiveAddresses=[...new Set([...(s.inactiveAddresses||[]),address])]
  s.inactiveConfig??={};s.inactiveConfig[address]=mailboxConfig()
  s.selectedMailbox=address;s.boxNames??={};s.boxNames[address]=val('mailboxName')
  delete s.mailCheck;delete s.checkedMailAt;delete s.fields[44];shareState();location.hash=url(43);break
 }
 case 'checkOptOut':
  if(id===53&&optOutMode()==='unavailable')location.replace(url(53)+(sharedOptOut()?'?scope=office':''))
  return
 case 'unsubscribe':
  if(id!==53||optOutMode()!=='ready')return
  if(sharedOptOut()){
   if(s.officeStopped)return
   s.officeStopped=true
   if(s.edgeOff)s.officePending=true
   else {s.confirmedDecisions=(s.confirmedDecisions||0)+1;s.lastDecisionAt=new Date().toLocaleTimeString('pl-PL')}
   if(s.mail.toLowerCase()==='biuro@marina.example'){delete s.previewSignature;s.approved=false}
   break
  }
  if(s.unsub)return
  recordRestriction(s.edgeOff?'Rezygnacja · oczekuje':'Rezygnacja z wiadomości')
  s.unsub=true;s.approved=false
  if(s.edgeOff)s.pending=true
  else {s.stop=true;s.confirmedDecisions=(s.confirmedDecisions||0)+1;s.lastDecisionAt=new Date().toLocaleTimeString('pl-PL')}
  break
 case 'cancel':root.innerHTML=optOutView(true);return
 case 'endDevice':
  if(id!==59||delegate||!['0','1'].includes(k)||s.revokedDevices?.includes(+k))return
  return show(stack(heading('Zakończyć sesję?'),(k==='0'?'Telefon':'Laptop')+' · '+s.role,
   'Symulacja nie kończy bieżącej sesji.',btn('confirmDevice:'+k,'Zakończ sesję','primary')))
 case 'confirmDevice':
  if(id!==59||delegate||!dialog.open||!['0','1'].includes(k)||!dialog.querySelector('[data-action="confirmDevice:'+k+'"]'))return
  s.revokedDevices??=[]
  if(!s.revokedDevices.includes(+k))s.revokedDevices.push(+k)
  dialog.close();msg='Zakończono sesję w symulacji.';break
 case 'factor':s.factor=!s.factor;s.recovery=false;break
 case 'showRepeat':case 'showPassword':{
  const target=field(a==='showRepeat'?'repeat':'password')
  target.type=target.type==='password'?'text':'password'
  const reveal=target.closest('.passwordLine').querySelector('button')
  reveal.querySelector('svg').outerHTML=icon(target.type==='text'?'hiddenEye':'eye')
  reveal.querySelector('span').textContent=id===61?loginLabels()[target.type==='text'?4:3]:target.type==='text'?'Ukryj':'Pokaż'
  return
 }
 case 'register':
  if(id===60){
   for(const [key,hint] of [['team','Podaj nazwę organizacji.'],['zone','Wpisz strefę czasową.'],['name','Podaj imię i nazwisko właściciela.']]){
    if(!val(key))return invalidCredential(key,hint)
   }
   try{new Intl.DateTimeFormat('pl',{timeZone:val('zone')})}
   catch{return invalidCredential('zone','Nieznana strefa czasowa. Wpisz np. Europe/Warsaw.')}
  }
  if(!val('email')||!field('email').validity.valid)return invalidCredential('email','Sprawdź adres e-mail.')
  if(val('password').length<12)return invalidCredential('password','Hasło jest za krótkie. Wpisz co najmniej 12 znaków.')
  if(field('password').value!==field('repeat').value)return invalidCredential('repeat','Hasła różnią się.')
  if(id===64&&inviteCode()!==null){
   const current=currentInvite()
   if(!current||current.invite!==val('email'))return render()
   if(current.access&&(!accounts().includes(current.teamMailbox)||inactiveAccount(current.teamMailbox)))return notice('Skrzynka niedostępna. Poproś o nowe zaproszenie.')
   if(s.workspace){
    s.workspace.member=current.member
    delete s.workspace.invitation
    location.hash=url(48)
    break
   }
   const {invite,role,access,teamMailbox}=current
   s.joinedTeam??=[]
   s.joinedTeam.push({invite,role,access,teamMailbox})
   s.pendingTeam=s.pendingTeam.filter(p=>p!==current)
   recordChange('Przyjęcie zaproszenia',invite,'Oczekuje',invitationScope(current),'Przyjęto',invite)
   location.hash=url(48)
   break
  }
  if(id===60){s.team=val('team');s.workspace={owner:val('name'),ownerAddress:val('email').toLowerCase(),team:val('team'),zone:val('zone'),people:[],orgs:[]};persist()}location.hash=url(65);break
 case 'login':if(!val('email')||!field('email').validity.valid)return invalidCredential('email',loginLabels()[8]);if(!val('password'))return invalidCredential('password',loginLabels()[9]);location.hash=url(s.factor?62:profileHome());break
 case 'backup':s.recovery=!s.recovery;render();field('code')?.focus();return
 case 'verify':{
  if(s.codeRetryAt>Date.now()){codeCountdown();return}
  const problem=s.recovery&&s.usedBackup?'Kod już wykorzystany.':val('code')!=='123456'?'Nieprawidłowy kod.':''
  if(problem){
   const code=field('code')
   code.value='';code.setAttribute('aria-invalid','true')
   $('#codeError').textContent=problem
   if(!(s.recovery&&s.usedBackup)){
    s.codeFailures=Math.min((s.codeFailures||0)+1,8)
    s.codeRetryAt=Date.now()+1000*2**s.codeFailures
    persist();codeCountdown()
   }
   code.focus();if(s.recovery&&s.usedBackup)notice(problem);return
  }
  delete s.codeFailures;delete s.codeRetryAt
  if(s.recovery)s.usedBackup=true
  s.recovery=false;location.hash=url(profileHome());break
 }
 case 'request':{
  if(!val('email')||!field('email').validity.valid)return invalidCredential('email','Sprawdź adres e-mail.')
  const now=Date.now(),address=val('email').toLowerCase()
  const pending=new Map((s.resetWindows||[]).filter(([,until])=>until>now))
  if(s.retryResetAt>now&&s.lastReset)pending.set(s.lastReset,s.retryResetAt)
  if(!pending.has(address))pending.set(address,now+45000)
  s.resetWindows=[...pending]
  s.retryResetAt=pending.get(address)
  s.lastReset=address;s.resetAddress=val('email');s.requested=true
  break
 }
 }
 if(msg)s.log[id]=msg
 // Let hashchange mount the new form once, so the first edit survives.
 if(previousHash!==location.hash)return persist()
 render()
 if(oneTimeToken){
  const panel=$('#tokenOnce')
  panel.hidden=false
  panel.innerHTML=stack(heading('Jednorazowy podgląd · symulacja'),'<code>'+esc(oneTimeToken)+'</code>',btn('hideToken','Ukryj token'))
  panel.querySelector('button').focus()
 }
}
document.addEventListener('input',e=>{
 if(e.target.closest('dialog .newRecord'))return
 const {name,value}=e.target
 if(id===1&&name==='folderQuery'&&dialog.open){
  const words=value.toLocaleLowerCase('pl').trim().split(/\s+/)
  let count=0
  for(const entry of dialog.querySelectorAll('.folderMatch')){
   const haystack=entry.textContent.toLocaleLowerCase('pl')
   entry.hidden=!words.every(word=>haystack.includes(word))
   if(!entry.hidden)count++
  }
  dialog.querySelector('#folderCount').textContent=count?'Wyniki: '+count:'Brak rozmów w tym folderze.'
  return
 }
 if(id===21&&name==='campaignChoice')field('exception').checked=false
 if(id===21&&name==='exception'){
  const option=root.querySelector('[name=campaignChoice]:checked')
  if(e.target.checked&&option)option.checked=false
  if(!e.target.checked)field('campaignChoice').checked=true
 }
 if(id===21&&name==='reason'&&e.target.closest('.opportunity')){
  s.qualificationDraft={mail:s.mail,reason:value}
  persist()
 }
 if(id===32&&!limited()&&['caseSearch','caseOwner','casePriority'].includes(name)){
  s[name]=value;filterCases();persist();return
 }
 if(id===41&&['keyQuery','keyState'].includes(name)&&$('#keyCount')){
  s[name]=value;filterKeys();persist();return
 }
 if(id===9&&name==='mappingPreset'&&!dialog.open){
  const preset=value===''?null:s.mappingPresets?.[+value]
  s.mappingPreset=preset?.name||''
  s.mapDraft=[...(preset?.columns||importColumns)]
  s.mapDraft.forEach((column,i)=>{
   field('map'+i).value=column
   field('include'+i).checked=column!=='Pomiń'
  })
  root.querySelector('[data-action=deleteMapping]').disabled=!preset
  persist()
 }
 if(id===9&&/^(include|map)[0-5]$/.test(name)){
  const i=Number(name.at(-1)),choice=field('map'+i),toggle=field('include'+i)
  if(name.startsWith('include'))choice.value=toggle.checked?importColumns[i]:'Pomiń'
  else toggle.checked=choice.value!=='Pomiń'
  s.mapDraft=importColumns.map((_,j)=>val('map'+j))
  if(s.mappingPreset){
   delete s.mappingPreset
   field('mappingPreset').value=''
   root.querySelector('[data-action=deleteMapping]').disabled=true
  }
  persist()
 }
 if(id===11&&name==='defFilter'){
  s.defFilter=value
  if(value!=='Wszystkie typy'&&definitions()[s.defIndex??2][2]!==value)s.defIndex=definitions().findIndex(d=>d[2]===value)
  persist();render();field('defFilter')?.focus();return
 }
 if(id===11&&!dialog.open&&['sharedName','min','max','required','sampleBerths'].includes(name)){
  rememberBerths()
  previewBounds()
 }
 if((id===4||id===67)&&(e.target.hasAttribute('data-agenda')||e.target.id==='agendaAll')){
  if(e.target.id==='agendaAll')for(const el of root.querySelectorAll('input[data-agenda]'))el.checked=e.target.checked
  syncAgendaPicker()
  s.agendaSelection=agendaSelection()
  const bulk=root.querySelector('.agendaBulk')
  bulk.hidden=!s.agendaSelection.length
  bulk.querySelector('b').textContent=agendaSelectionLabel(s.agendaSelection.length)
  persist()
  return
 }
 if((id===4||id===67)&&['agendaType','priorityFilter','dailyGroup','dailyOwner'].includes(name)&&!clearAgendaSelection()){
  render();field(name)?.focus();return
 }
 if(name==='contactDays'&&dialog.open&&id===48){
  dialog.querySelector('#periodImpact').textContent=periodImpact(value)
  dialog.querySelector('[role=alert]').textContent=''
  return
 }
 if(!s.workspace&&[5,6].includes(id)&&name&&e.target.closest('.crmList aside')){
  s.directoryDrafts??={}
  s.directoryDrafts[directoryKey()]??={}
  s.directoryDrafts[directoryKey()][name]=value
  persist()
 }
 if(!s.workspace&&id===6&&['company','domain','general'].includes(name))firmMatch()
 if(!s.workspace&&[5,6].includes(id)&&['local','directoryLang','unassigned','openDeals'].includes(name)){
  s.directoryFilters??={}
  s.directoryFilters[id]={local:field('local').value,lang:field('directoryLang')?.value,unassigned:field('unassigned')?.checked,openDeals:field('openDeals')?.checked}
  filterDirectory();persist()
 }else if(id===58&&['local','searchOrder'].includes(name)&&!s.workspace){if(name==='local')s.searchText=value;else s.searchOrder=value;filterResults();persist()}
 else if(id===15&&name==='local'&&!s.workspace){s.materialQuery=value;filterMaterials();persist()}
 else if(name==='local')root.querySelectorAll('.module>section tbody tr').forEach(tr=>tr.hidden=!tr.textContent.toLowerCase().includes(value.toLowerCase()))
 if((id===4||id===67)&&name==='agendaNote'){
  const chosen=root.querySelector('tr.chosen [data-action^="agendaItem:"]')
  if(chosen){s.dailyDrafts??={};s.dailyDrafts[chosen.dataset.action.split(':')[1]]=value;persist()}
 }
 if((id===4||id===67)&&['agendaType','agendaSort','priorityFilter'].includes(name)){
  // Sorting also preserves an implicit selection, before a user clicks any row.
  if(name==='agendaSort'){
   const active=root.querySelector('tr.chosen [data-agenda]')
   if(active)s.agendaId=Number(active.dataset.agenda)
  }
  s[name]=value;persist();render();field(name)?.focus();return
 }
 if((id===4||id===67)&&name==='dailyOwner'){
  s.dailyOwner=value==='Wszystkie osoby'?'':value
  delete s.dailyGroup
  persist();render();field(name)?.focus();return
 }
 if((id===4||id===67)&&name==='dailyGroup'){
  s.dailyGroup=value==='Wszystkie'?'':value;render();field(name)?.focus();return
 }
 if(id===20&&name==='overviewStatus'){s.overviewStatus=value;s.overviewOffset=0;persist();render();field(name)?.focus();return}
 if(id===28&&!s.workspace&&['name','body'].includes(name))rememberTemplate()
 if(id===28&&name==='body')$('#templatePreview').textContent=value
 if(id===40&&name==='integrationSearch'){
  s.integrationSearch=value
  filterIntegrations()
  persist()
 }
 if(id===45&&['limit','reserve','hour'].includes(name))limitPreview()
 if(id===28&&name==='templateSearch'){
  s.templateQuery=value
  filterTemplates()
  persist()
 }
 if(id===28&&name==='templateOrder'){
  s.templateOrder=value
  filterTemplates()
  persist()
 }
 if(id===28&&name==='versionFilter'){
  const versions=templateVersions()
  const rows=[...root.querySelectorAll('.templates tbody tr')]
  rows.forEach((tr,i)=>tr.hidden=!(versions[i].name+' '+versions[i].body).toLowerCase().includes(value.trim().toLowerCase()))
  $('#noTemplate').hidden=rows.some(tr=>!tr.hidden)
  $('#versionRead').replaceChildren()
 }
 if(id===25&&e.target.id==='letterPreview'){
  const letter=additionalBatch().samples.letters[Number(value)]
  if(letter){
   $('.batchPreview b').textContent='Temat · '+letter.subject
   $('#liveText').textContent=letter.body
  }
 }
 if(id===22&&(name==='text'||e.target.id==='sampleRecipient'))refreshEnvelope()
 if(id===46&&['name','reply','signature','identity','sampleKind'].includes(name))previewSender()
 if(id===34&&['date','time','len'].includes(name))previewMeeting()
 if(id===34&&name==='extraGuest'){
  root.querySelectorAll('.guest')[2].hidden=!e.target.checked
  $('#guestTotal').textContent=e.target.checked?'(3)':'(2)'
 }
 if(id===27&&!restoreAttempts()&&e.target.matches('[data-mark-attempt]')){
  const index=Number(e.target.dataset.markAttempt)
  const marked=new Set(s.markedAttempts||[])
  if(e.target.checked)marked.add(index)
  else marked.delete(index)
  s.markedAttempts=[...marked]
  persist()
  if(s.attemptFilter==='marked')render()
  else root.querySelector('[data-action="attemptFilter:marked"]').textContent='Zaznaczone ('+marked.size+')'
  return
 }
 if(id===27&&name==='verdict'){s.verdictDrafts??={};s.verdictDrafts[s.attemptIndex||0]=value;persist()}
 if(id===27&&name==='evidence'){s.reviewNotes??={};s.reviewNotes[s.attemptIndex||0]=value;persist()}
 if(!s.workspace&&replyPerson()&&name&&e.target.closest('.audienceReplyDesk')){
  const key=replyPerson()
  conversation(key).answer=Object.fromEntries(['sender','locale','subject','body'].map(k=>[k,field(k).value]))
  $('#replyRestriction').textContent=replyRestriction(cohort().records[key],val('sender'))
  persist();return
 }
 if(!s.workspace&&id===14&&name){s.fields[14]??={};s.fields[14][name]=value;if(name==='body')s.compose=value;if(name==='to'&&$('#recipientPanel'))$('#recipientPanel').innerHTML=recipientPanel();persist()}
})

function agendaTable(){
 const controls=row(input('caseSearch','Szukaj wątków',s.caseSearch||'','search','maxlength="160"'),
  select('caseOwner','Wykonawca',['Wszyscy',adam,ewa,'Nieprzypisane'],s.caseOwner),
  select('casePriority','Priorytet',['Wszystkie',...agendaLevels],s.casePriority),btn('clearCases','Wyczyść'))
 const empty=jobList().length?'':'<small class="phoneCount">Telefony · 0 · Brak przydzielonych zadań</small>'
 return '<div class="caseFinder">'+controls+empty+'<div class="caseGroups"></div></div>'
}
function filterCases(){
 const results=$('.caseGroups')
 if(!results||limited())return
 const q=val('caseSearch').toLocaleLowerCase('pl')
 const entries=agendaEntries().filter(x=>x.i&&!x.task&&
  (val('caseOwner')==='Wszyscy'||val('caseOwner')===(x.owner||'Nieprzypisane'))&&
  (val('casePriority')==='Wszystkie'||val('casePriority')===x.priority)&&
  [x.name,x.company,x.subject].some(value=>value.toLocaleLowerCase('pl').includes(q)))
 results.innerHTML='<small aria-live="polite">Wątki: '+entries.length+'</small>'+['Zaległe','Do odpowiedzi','Bez terminu','Odłożone','Wykonane'].map(group=>{
  const rows=entries.filter(x=>x.group===group)
  if(!rows.length)return ''
  return '<h3 class="line">'+group+' ('+rows.length+')</h3>'+table('Wątek|Firma|Termin|Priorytet|Wykonawca',rows.map(x=>[
   '<a href="'+mailURL(x.i)+'">'+icon('mail')+esc(x.subject)+'</a><small class="casePerson">'+esc(x.name)+'</small>',recordLink(7,x.i,x.company),esc(x.when),
   '<span class="rank rank'+agendaLevels.indexOf(x.priority)+'">'+x.priority+'</span>',x.owner?row(ava(x.owner),esc(x.owner)):'Nieprzypisane']))
 }).join('')
}

function templateLibrary(){
 const definitions=[
  ['Wprowadzenie','Oferty',plain],
  ['Przypomnienie o ofercie','Oferty','Czy udało się już przejrzeć przesłaną ofertę?'],
  ['Wdrożenie · zakres prac','Oferty','Przesyłam zakres wdrożenia i terminy pierwszego etapu.'],
  ['Cennik usług','Oferty','Zgodnie z rozmową przesyłam cennik usług dla mariny.'],
  ['Zaproszenie na prezentację','Spotkania','Zapraszam na krótką prezentację planu portu i obsługi rezerwacji.'],
  ['Potwierdzenie terminu','Spotkania','Potwierdzam ustalony termin spotkania.'],
  ['Podsumowanie rozmowy','Spotkania','Dziękuję za rozmowę. W kolejnym kroku ustalimy termin szkolenia.'],
  ['Pytanie o liczbę miejsc','Obsługa','Ile stanowisk powinniśmy uwzględnić w planie portu?'],
  ['Import danych','Obsługa','Proszę o przesłanie przykładowego układu kolumn bez danych osób.'],
  ['Szkolenie zespołu','Obsługa','Proponuję zacząć szkolenie od rezerwacji i rozliczenia postoju.']
 ]
 return definitions.map(([name,group,text],index)=>{
  const body=index?'Dzień dobry,\n\n'+text+'\n\nAdam Kowalski · Zespół':text
  const base={name,version:index?1:2,body}
  const legacy=!index&&(s.templateVersions||(s.template&&!s.libraryRevisions?[{...base,...s.template},base]:null))
  const versions=s.libraryRevisions?.[index]||legacy||[base]
  return {index,group,versions,current:versions[0]}
 })
}
function templateVersions(){return templateLibrary()[s.libraryIndex||0].versions}
function filterTemplates(){
 const library=templateLibrary()
 const query=(s.templateQuery||'').trim().toLocaleLowerCase('pl')
 const cards=[...root.querySelectorAll('.templateEntry')]
 const compare=new Intl.Collator('pl',{numeric:true})
 const item=card=>library[+card.dataset.template]
 const byName=(a,b)=>compare.compare(item(a).current.name,item(b).current.name)
 cards.sort((a,b)=>s.templateOrder==='Zapisano'?(item(b).current.savedAt||0)-(item(a).current.savedAt||0)||item(a).index-item(b).index:s.templateOrder==='Nazwa'?byName(a,b):s.templateOrder==='Wersja'?
  item(b).current.version-item(a).current.version||byName(a,b):item(a).index-item(b).index)
 let total=0
 for(const card of cards){
  const {current,index}=item(card)
  const draft=s.templateDrafts?.[index]
  const sources=[current,draft].filter(Boolean)
  card.hidden=!sources.some(t=>(t.name+' '+t.body).toLocaleLowerCase('pl').includes(query))
  if(!card.hidden)total++
  $('#templateResults').append(card)
 }
 $('#templateTotal').textContent=total?'Wyniki: '+total:'Brak pasujących szablonów.'
}
function savedDate(ms){
 if(!Number.isFinite(ms))return '—'
 const [date,time]=localClock(ms,'Europe/Warsaw').split('T')
 return '<time datetime="'+new Date(ms).toISOString()+'" title="'+time+' · Warszawa">'+date.split('-').reverse().join('.')+'</time>'
}
function templateScreen(intro){
 const library=templateLibrary()
 const group=s.libraryGroup||'Wszystkie'
 const groups=['Wszystkie','Oferty','Spotkania','Obsługa','Ulubione','Wersje robocze']
 const starred=s.templateStars||[]
 const items=library.filter(t=>group==='Wszystkie'||group===t.group||group==='Ulubione'&&starred.includes(t.index)||group==='Wersje robocze'&&s.templateDrafts?.[t.index])
 const side=stack(heading('Moje kolekcje'),...groups.map((label,k)=>btn('libraryGroup:'+k,label+' · '+(k===0?library.length:k===4?starred.length:k===5?library.filter(t=>s.templateDrafts?.[t.index]).length:library.filter(t=>t.group===label).length),group===label?'current':'flat')),'<hr>',heading('Powiązania'),link(22,'Treść kampanii'),link(15,'Materiały'),link(20,'Porty · przegląd'))
 if(!items.length)return intro+'<div class="workspace templates"><nav class="side stack">'+side+'</nav>'+stack(heading(group),group==='Ulubione'?'Brak ulubionych szablonów.':'Brak wersji roboczych.',btn('libraryAll','Wszystkie szablony'))+'</div>'
 const {index,versions,current}=items.find(t=>t.index===(s.libraryIndex||0))||items[0]
 s.libraryIndex=index
 const draft=s.templateDrafts?.[index]||current
 const cards=items.map(t=>'<div class="templateEntry" data-template="'+t.index+'">'+btn('libraryPick:'+t.index,stack('<b>'+esc(t.current.name)+'</b>','<small>'+esc(t.current.body.replace(/^Dzień dobry[^\n]*\n+/,'').slice(0,55))+'</small>'),t.index===index?'current':'flat')+
  '<span>PL</span><span>v'+t.current.version+'</span><span>'+savedDate(t.current.savedAt)+'</span>'+btn('libraryStar:'+t.index,starred.includes(t.index)?'★':'☆','flat').replace('<button','<button aria-label="Ulubione · '+esc(t.current.name)+'" aria-pressed="'+starred.includes(t.index)+'"')+'</div>')
 const rows=versions.map(v=>[btn('readTemplate:'+v.version,esc(v.name),'flat'),'PL','v'+v.version,v===current?'Aktualna':'Historia',savedDate(v.savedAt)])
 const filters='<div class="templateFilters">'+input('templateSearch','',s.templateQuery||'','search','aria-label="Szukaj szablonu" placeholder="Szukaj nazwy lub treści…"')+select('templateOrder','Sortuj',['Kolejność','Nazwa','Wersja','Zapisano'],s.templateOrder)+btn('clearTemplateSearch','Wyczyść','flat')+'</div>'
 const middle=stack(filters,between(heading('Szablony zespołu'),'<small id="templateTotal" aria-live="polite"></small>'),'<div class="templateLegend"><b>Nazwa szablonu</b><b>Język</b><b>Wersja</b><b>Zapisano</b></div><div id="templateResults">'+cards.join('')+'</div>',heading('Wszystkie wersje · '+esc(current.name)),input('versionFilter','Szukaj w nazwach i treści'),table('Nazwa|Język|Wersja|Stan|Zapisano',rows),'<p hidden id="noTemplate">Brak pasujących wersji.</p>',heading('Porównanie wersji'),'<div id="versionRead" aria-live="polite"></div>')
 const editor=stack(between(heading(esc(current.name)),tag('PL · v'+current.version)),row(icon('user'),'Zespół',icon('file'),esc(items.find(t=>t.index===index).group),spacer,btn('compareTemplate','Porównaj wersje','flat')),input('name','Nazwa',draft.name),area('body','Treść',draft.body),row(save('Zapisz nową wersję'),btn('resetTemplate','Odrzuć szkic')),box(heading('Podgląd · zwykły tekst'),'<p id="templatePreview">'+esc(draft.body)+'</p>'))
 return intro+'<div class="workspace templates"><nav class="side stack">'+side+'</nav>'+grid(middle,editor,'module')+'</div>'
}
function rememberTemplate(){
 s.templateDrafts??={}
 const name=field('name').value,body=field('body').value
 const saved=templateVersions()[0]
 if(saved.name===name&&saved.body===body)delete s.templateDrafts[s.libraryIndex||0]
 else s.templateDrafts[s.libraryIndex||0]={name,body}
 const drafts=root.querySelector('[data-action="libraryGroup:5"]')
 if(drafts)drafts.textContent='Wersje robocze · '+Object.keys(s.templateDrafts).length
 persist()
}
function panels(n){
 let main='',detail='',side=''
 const symbols={1:'mail',3:'contacts',5:'contacts',8:'label',9:'upload',10:'file',11:'settings',12:'shield',13:'copies',14:'send',15:'file',16:'archive',17:'mail',20:'bullets',21:'contacts',22:'file',23:'shield',24:'clock',25:'check',26:'date',27:'caution',28:'copies',29:'wallet',32:'check',33:'date',35:'settings',36:'bullets',37:'file',38:'numbers',39:'wallet',40:'world',41:'secure',42:'date',43:'mail',44:'send',45:'clock',46:'user',47:'world',48:'contacts',49:'shield',50:'bullets',51:'world',52:'secure',54:'settings',55:'database',56:'archive',57:'upload',59:'user'}
 const menu=(title,items)=>heading(title)+items.map(i=>
  link(i,icon(symbols[i]||'file')+'<span>'+names[i-1]+'</span>',n===i?'moduleLink current':'moduleLink')
   .replace('<a ',n===i?'<a aria-current="page" ':'<a ')).join('')
 const history=(title,rows)=>'<hr>'+heading(title)+rows.map(([t,v,d])=>event(t,v,d)).join('')
 const accountHistory=history('Ostatnia synchronizacja',[
  ['Odebrane','Sprawdzono 50 wiadomości · 12 nowych','10:42'],
  ['Wysłane','Tylko odczyt · 0 nowych','10:41'],
  ['Import historii','48 732 wiadomości · zakończono','09:00']])
 const responses=table('Odbiorca|Firma|Odpowiedź|Sekwencja',audience.filter(x=>x.status==='Odpowiedź').map((x,i)=>[i?x.name:link(1,x.name),x.company,i?'20 sty':'10:38',tag('Zatrzymana')]))
 if(n>=43&&n<=57&&n!==53)side=menu('Ustawienia',[59,48,49,43,44,45,46,47,40,50,51,52,54,55,56,57])
 if(n>=35&&n<=42)side=menu('Narzędzia',[35,36,37,38,39,40,41,42])
 if(n===4||n===67)side=menu('Agenda zespołu',[32,1,33,29])+history('Zespół',[[adam,'Poczta i sprzedaż'],[ewa,'Zadania']])
 if([9,10,11,12,13].includes(n))side=menu('Kontakty',[5,8,9,10,11,12,13])
 if([15,16,17].includes(n))side=menu('Poczta',[1,14,15,16,17])
 if([22,23,24,25,26,27,28].includes(n))side=menu('Porty',[20,3,21,22,23,24,25,26,27,28,37])
 switch(n){

 case 7:main=companyMaterials();break
 case 9:main='<hr>'+heading('Wiersze do wyjaśnienia')+table('Wiersz|Wartość|Problem|Zalecenie',[[12,'port@','Adres','Popraw domenę'],[38,'DE?','Język','Wskaż język'],[89,'—','Brak danych','Pomiń'],[102,'mn@port.example','Duplikat',link(13,'Porównaj')]]);detail=history('Po weryfikacji',[['Lista robocza',importLedger().valid.length+' kandydatów'],['Kwalifikacja',link(21,'Sprawdź ograniczenia')]]);break
 case 11:detail=history('Zależności',[['Oferta','Używane w szablonie'],['Import','Mapowanie kolumn']]);break
 case 12:break
 case 13:main=history('Historia adresów',[['biuro@port.example','Adres ogólny firmy · sprzeciw marketingowy','20 sty'],['mn@port.example','Adres dodatkowy · blokada','18 sty'],['Źródło danych','Import mariny.xlsx','17 sty']]);detail=history('Zakres zmian',[['Blokady','Pozostają aktywne'],['Kampanie','Bez automatycznego wznowienia']]);break
 case 14:break
 case 15:main=history('Historia wersji',[['Oferta_Port_v2.pdf','Dostęp: zespół · 2,1 MB','21 sty'],['Oferta_Port_v1.pdf','Archiwum · 1,9 MB','14 sty']]);break
 case 18:detail=history('Porty · ostatnie zdarzenia',[[marta,'Odpowiedź','10:38'],['Krok 2','Przyjęto','10:15']]);break

 case 22:main=history('Kolejność kroków',[['1 · Pierwszy kontakt','17 stycznia'],['2 · Oferta','Po 4 dniach'],['3 · Przypomnienie','Tylko przy braku odpowiedzi']]);break
 case 26:main='<hr>'+heading('Przykładowe obciążenie skrzynek')+table('Skrzynka|Pon|Wt|Śr|Czw|Pt',[[email,18,24,30,31,20],['biuro@zespol.example',15,24,28,35,22]])+history('Ograniczenia',[['Rezerwa',esc(s.fields[45]?.reserve||10)+' wiadomości · '+email],['Święta','Polska i Niemcy'],['Brak strefy',esc(s.fields[24]?.zone||'Wstrzymaj')]]);break
 case 35:case 36:main=history(n===35?'Reguły zespołu':'Dziennik wykonań',[['Powrót zadania','Po zakończeniu → powiadom opiekuna'],['Brak odpowiedzi','Zaproponuj przypomnienie'],['Sprzeciw','Zatrzymano udział'],['Błąd odbioru','Pauza kampanii zależnych']]);break
 case 39:main='<hr>'+heading('Oferta · jedna waluta')+table('Szansa|Etap|Kwota',[...[12,10,9,7,5].map((v,i)=>[i?people[i+7][1]:link(31,offer),i?'Oferta':s.stage,v+' 000 EUR'])]);break
 case 40:case 41:detail=history('Ostatnia kontrola',[['Uprawnienia','Sprawdzono zakres','10:42'],['Połączenie','Dostępne','10:41']]);break
 case 43:case 45:main=accountHistory;detail=history('Zespół',[[adam,'Zarządzanie'],[ewa,'Bez dostępu']]);break
 case 44:if(s.mailCheck)break;detail=history('Test przed aktywacją',[['SMTP','Połączono · 45 ms'],['IMAP','Brak połączenia'],['Aktywacja','Zablokowana do naprawy']]);break
 case 46:detail=history('Tożsamość nadawcy',[['Zwykły tekst','Bez logo i formatowania'],['Wersje',Object.keys(sampleLanguages).join(' · ')]]);break
 case 48:case 49:case 50:main=history('Dziennik zespołu',[['Uprawnienia Ewy','Odczyt firm','10:00'],['Dołączenie do zespołu','Ewa Lis','09:45'],['Zaproszenie','Utworzył Adam','09:30']]);break
 case 55:case 56:main=history('Próba odtworzenia · izolacja',[['Kontrola','36 brakujących usunięć','09:21'],['Usługa rezygnacji','Tylko losowe identyfikatory','09:17'],['Prywatny CRM','Odtworzono','09:14'],['Izolacja','Kolejka wyłączona','09:12']]);break
 case 58:break

 }
 return {main,detail,side}
}
 
if(!session.blocked){
 if(!remoteRoom&&!team&&!delegate&&['localhost','127.0.0.1'].includes(location.hostname))paired=pairedDrafts({state:s,render,persist,notice,dialog,show,btn,input,area,heading,stack,esc})
 navigate()
 recoverMailScroll()
 connectTeam()
}

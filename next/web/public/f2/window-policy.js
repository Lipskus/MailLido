// The isolated Django fixture supplies this marker. Standalone F2 stays local.
export const policyPilot=location.hostname==='127.0.0.1'&&!!document.querySelector('meta[name=directory-pilot]')
const endpoint='/api/v2/contact-window/'
async function read(response){
 if(!response.ok)throw new Error(String(response.status))
 const data=await response.json()
 if(!Number.isInteger(data.days)||!Number.isInteger(data.revision))throw new Error('invalid')
 return data
}
export async function connectPeriod(form,apply){
 if(!policyPilot)return
 const days=form.querySelector('[name=contactDays]')
 const button=form.querySelector('[data-action=savePeriod]')
 const error=form.querySelector('[role=alert]')
 const current=()=>form.open&&form.contains(button)
 let revision
 const busy=value=>{days.disabled=value;button.disabled=value}
 const load=async()=>{
  busy(true)
  try{
   const data=await read(await fetch(endpoint,{cache:'no-store'}))
   if(!current())return
   revision=data.revision
   apply(data.days,false)
   days.value=String(data.days)
   busy(false)
   days.dispatchEvent(new Event('input',{bubbles:true}))
   days.focus()
  }catch{
   if(current())error.textContent='Nie odczytano ustawień. Sprawdź dostęp i otwórz formularz ponownie.'
  }
 }
 button.savePolicy=async value=>{
  if(!revision||button.disabled||!current())return
  busy(true)
  const retry=()=>{
   const reload=document.createElement('button')
   reload.type='button'
   reload.textContent='Pobierz bieżące ustawienia'
   reload.onclick=()=>{error.replaceChildren();load()}
   error.append(' ',reload)
  }
  try{
   const csrf=await readToken()
   if(!current())return
   const response=await fetch(endpoint,{method:'PUT',headers:{'Content-Type':'application/json','X-CSRFToken':csrf},body:JSON.stringify({days:value,revision})})
   const data=await read(response)
   if(current())apply(data.days,true)
  }catch(e){
   if(!current())return
   error.textContent=e.message==='409'?'Ustawienia zmieniono w innej karcie. Sprawdź nową wartość.':e.message==='403'?'Brak prawa do zapisu. Sprawdź dostęp.':'Nie potwierdzono zapisu. Sprawdź bieżącą wartość.'
   retry()
  }
 }
 await load()
}
async function readToken(){
 const response=await fetch('/api/v1/auth/csrf/',{cache:'no-store'})
 if(!response.ok)throw new Error(String(response.status))
 const {csrfToken}=await response.json()
 if(!csrfToken)throw new Error('csrf')
 return csrfToken
}

// This panel is present only in the isolated two-session Django fixture.
function departurePreview(panel,member){
 const action=document.createElement('button')
 const output=document.createElement('div')
 action.type='button'
 action.textContent='Sprawdź zależności konta · Ewa Lis'
 output.dataset.departure=''
 const fields=[['people','Osoby'],['open_tasks','Otwarte zadania'],['open_opportunities','Otwarte szanse'],
  ['sessions','Sesje'],['mailboxes','Skrzynki'],['read_keys','Klucze'],['exports','Eksporty']]
 action.onclick=async()=>{
  output.textContent='Sprawdzanie zależności…'
  action.disabled=true
  try{
   const response=await fetch('/api/v2/team/'+member+'/departure/',{cache:'no-store'})
   if(!response.ok)throw new Error('access')
   const data=await response.json()
   if(!output.isConnected)return
   if(fields.some(([key])=>!Number.isSafeInteger(data[key])||data[key]<0)||typeof data.pending_ownership!=='boolean')throw new Error('invalid')
   const counts=document.createElement('dl')
   for(const [key,label] of fields){
    const term=document.createElement('dt'),value=document.createElement('dd')
    term.textContent=label
    value.textContent=String(data[key])
    counts.append(term,value)
   }
   output.replaceChildren(counts,document.createTextNode(data.pending_ownership?
    'Oczekujące przekazanie własności. Sprawdź propozycję przed wyłączeniem konta.':
    'Podgląd bez zmian uprawnień. Przed wyłączeniem konta przekaż otwarte sprawy.'))
   action.textContent='Odśwież zależności konta'
  }catch{
   output.textContent='Nie potwierdzono dostępu do zależności. Sprawdź sesję.'
  }finally{action.disabled=false}
 }
 panel.append(action,output)
}

export async function connectOwnership(panel){
 if(!policyPilot||!panel)return
 const path='/api/v2/ownership/'
 const button=(label,fn)=>{
  const el=document.createElement('button')
  el.type='button'
  el.textContent=label
  el.onclick=fn
  panel.append(el)
 }
 const reload=()=>connectOwnership(panel)
 const failure=()=>{
  panel.textContent='Sprawdź sesję i aktualny stan przekazania. '
  button('Odśwież stan',reload)
 }
 const submit=async(action,payload)=>{
  if(!panel.isConnected)return
  panel.textContent='Sprawdzanie uprawnień…'
  try{
   const token=await readToken()
   if(!panel.isConnected)return
   const response=await fetch(path+(action?'resolve/':''),{
    method:'POST',headers:{'Content-Type':'application/json','X-CSRFToken':token},
    body:JSON.stringify(payload)
   })
   if(!response.ok)throw new Error('transfer')
   if(action==='accept')panel.textContent='Przekazano własność. Zaloguj się ponownie.'
   else await reload()
  }catch{failure()}
 }
 panel.textContent='Sprawdzanie dostępu…'
 try{
  const [principal,offers]=await Promise.all([fetch('/pilot/member/',{cache:'no-store'}),fetch(path,{cache:'no-store'})])
  if(!principal.ok||!offers.ok)throw new Error('session')
  const {member,owner,successor}=await principal.json()
  const pending=(await offers.json()).find(o=>[o.owner_id,o.successor_id].includes(member))
  if(!panel.isConnected)return
  panel.textContent=pending?'Oczekuje na przyjęcie. ':'Brak aktywnej propozycji. '
  const decide=(label,action)=>button(label,()=>submit(action,{action,offer:pending.id}))
  if(pending?.owner_id===member)decide('Anuluj przekazanie','cancel')
  else if(pending?.successor_id===member){
   decide('Przyjmij własność','accept')
   decide('Odrzuć propozycję','decline')
  }else if(owner&&successor){
   button('Przekaż własność · Ewa Lis',()=>submit('',{successor}))
  }
  button('Odśwież stan',reload)
  if(owner&&Number.isSafeInteger(successor)&&panel.closest('[data-screen="48"]'))departurePreview(panel,successor)
 }catch{failure()}
}

// Only the loopback fixture supplies the permitted test mailbox and key IDs.
export async function connectReadKeys(panel){
 if(!policyPilot||!panel)return
 const once=panel.querySelector('[data-once]'),secret=once.querySelector('code')
 const status=panel.querySelector('[role=status]'),keys=panel.querySelector('[data-keys]')
 const issue=panel.querySelector('[data-issue]')
 let timer,disposed=false,shown=null
 const hide=()=>{
  clearTimeout(timer)
  shown=null
  secret.textContent=''
  once.hidden=true
 }
 const verify=async current=>{
  if(disposed||shown!==current)return
  try{
   const response=await fetch('/pilot/member/',{cache:'no-store',signal:AbortSignal.timeout(4000)})
   if(!response.ok)throw new Error('session')
   const {readScope}=await response.json()
   if(disposed||shown!==current)return
   if(readScope?.mailbox!==current.mailbox||!readScope.keys.some(key=>key.id===current.id)){
    await reload()
    return
   }
   timer=setTimeout(()=>verify(current),2000)
  }catch{
   if(!disposed&&(shown===current||(!shown&&issue.disabled)))failure()
  }
 }
 once.querySelector('button').onclick=hide
 const dispose=()=>{
  disposed=true
  hide()
  window.removeEventListener('pagehide',dispose)
  panel.disposeKeys=null
 }
 panel.disposeKeys=dispose
 window.addEventListener('pagehide',dispose,{once:true})
 const reset=()=>{
  hide()
  keys.replaceChildren()
  issue.disabled=true
 }
 const failure=()=>{
  reset()
  status.textContent='Nie potwierdzono operacji. Odśwież listę i sprawdź dostęp do skrzynki.'
 }
 const reload=async()=>{
  reset()
  const response=await fetch('/pilot/member/',{cache:'no-store'})
  if(!response.ok)throw new Error('session')
  const {readScope}=await response.json()
  if(disposed||!panel.isConnected||!readScope)throw new Error('scope')
  for(const key of readScope.keys){
   const revoke=document.createElement('button')
   revoke.type='button'
   revoke.textContent='Unieważnij · '+key.label+' · '+key.id.slice(0,8)
   revoke.onclick=()=>change(readScope.mailbox,key.id)
   keys.append(revoke)
  }
  status.textContent='Aktywne klucze: '+readScope.keys.length
  issue.disabled=false
  issue.onclick=()=>change(readScope.mailbox)
  return readScope
 }
 async function change(mailbox,id){
  if(issue.disabled)return
  reset()
  status.textContent='Zapisywanie…'
  try{
   const csrf=await readToken()
   if(!panel.isConnected)return
   const response=await fetch('/api/v2/read-keys/'+(id?encodeURIComponent(id)+'/revoke/':''),{
    method:'POST',cache:'no-store',headers:{'X-CSRFToken':csrf,'Content-Type':'application/json'},
    body:id?undefined:JSON.stringify({mailbox,label:'Raporty',expires_at:new Date(Date.now()+900000).toISOString()})
   })
   if(response.status!==(id?204:201))throw new Error('write')
   const created=id?null:await response.json()
   const scope=await reload()
   if(!disposed&&created&&scope.mailbox===mailbox&&scope.keys.some(key=>key.id===created.id)){
    secret.textContent=created.secret
    once.hidden=false
    const current=shown={id:created.id,mailbox}
    timer=setTimeout(()=>verify(current),2000)
   }
  }catch{failure()}
 }
 try{await reload()}catch{failure()}
}

// Do not copy Django profile values into the standalone demo's session store.
export function connectPreferences(host,applyAppearance){
 if(!policyPilot||!host)return
 const endpoint='/api/v2/preferences/'
 const form=document.createElement('form')
 form.className='stack'
 form.autocomplete='off'
 const inputs=new Map()
 const add=(key,label,options=null)=>{
  const row=document.createElement('label')
  row.textContent=label
  const control=document.createElement(options?'select':'input')
  control.dataset.preference=key
  if(options)for(const [value,name] of Object.entries(options))control.add(new Option(name,value))
  else if(['in_app','email'].includes(key))control.type='checkbox'
  else if(key==='digest_hour'){control.type='number';control.min=0;control.max=23;control.required=true}
  else control.maxLength=key==='timezone'?64:150
  row.append(control)
  form.append(row)
  inputs.set(key,control)
 }
 add('first_name','Imię')
 add('last_name','Nazwisko')
 add('language','Język',{pl:'Polski',en:'English',de:'Deutsch',ru:'Русский'})
 add('timezone','Strefa czasowa')
 add('date_format','Format daty',{'DD.MM.YYYY':'31.12.2026','YYYY-MM-DD':'2026-12-31','MM/DD/YYYY':'12/31/2026'})
 add('theme','Motyw',{system:'Systemowy',light:'Jasny',dark:'Ciemny'})
 add('density','Gęstość',{compact:'Kompaktowa',comfortable:'Wygodna'})
 add('start','Strona początkowa',{today:'Dzisiaj',contacts:'Kontakty',mail:'Poczta',plan:'Plan'})
 add('in_app','Powiadomienia w aplikacji')
 add('email','Powiadomienia e-mail')
 add('digest','Zestawienie',{off:'Wyłączone',daily:'Codziennie',weekly:'Co tydzień'})
 add('digest_hour','Godzina zestawienia w Twojej strefie')
 const message=document.createElement('div')
 message.setAttribute('role','status')
 const save=document.createElement('button')
 save.type='submit';save.className='primary';save.textContent='Zapisz ustawienia konta'
 const reload=document.createElement('button')
 reload.type='button';reload.textContent='Odrzuć zmiany i pobierz ustawienia'
 const sample=document.createElement('p')
 sample.className='mint box'
 sample.dataset.profileExample=''
 sample.hidden=true
 form.append(sample,message,save,reload)
 host.replaceChildren(form)
 let csrf,revision,scope,timer,closed=false
 const current=()=>!closed&&host.isConnected&&host.contains(form)
 const clear=()=>{
  if(current())applyAppearance(null)
  closed=true
  clearTimeout(timer)
  csrf=scope=null
  inputs.clear()
  form.replaceChildren('Nie potwierdzono sesji lub dostępu do konta. Otwórz konto ponownie.')
  window.removeEventListener('pagehide',clear)
 }
 window.addEventListener('pagehide',clear,{once:true})
 const check=async()=>{
  if(!current())return clear()
  try{
   const response=await fetch(endpoint,{cache:'no-store',headers:{'X-Profile-Check':'1'},signal:AbortSignal.timeout(4000)})
   if(!current()||response.status!==204||response.headers.get('X-Profile-Scope')!==scope)return clear()
   timer=setTimeout(check,2000)
  }catch{clear()}
 }
 const busy=state=>{for(const element of form.elements)element.disabled=state}
 const request=async write=>{
  if(!current()||save.disabled)return
  const options={cache:'no-store',signal:AbortSignal.timeout(10000)}
  if(write){
   if(!csrf)return
   const data={revision}
   for(const [key,input] of inputs)data[key]=input.type==='checkbox'?input.checked:input.type==='number'?input.valueAsNumber:input.value
   Object.assign(options,{method:'PUT',headers:{'Content-Type':'application/json','X-CSRFToken':csrf,'X-Profile-Scope':scope},body:JSON.stringify(data)})
  }
  busy(true)
  message.textContent=write?'Zapisywanie…':'Pobieranie…'
  try{
   const response=await fetch(endpoint,options)
   if(!current())return
   if(response.status===403||response.status===401)return clear()
   if(response.status===409){
    message.textContent='Ustawienia zmieniono w innej karcie. Twoje wartości pozostały w formularzu.'
    reload.disabled=false
    return
   }
   if(response.status===400){
    message.textContent='Nie zapisano. Sprawdź strefę czasową i godzinę zestawienia.'
    busy(false)
    return
   }
   if(!response.ok)throw new Error()
   const data=await response.json()
   if(!current())return
   const tag=response.headers.get('X-Profile-Scope')
   if(!tag||(scope&&scope!==tag))return clear()
   if(!scope){
    scope=tag
    timer=setTimeout(check,2000)
   }
   csrf=response.headers.get('X-CSRFToken')
   if(!csrf||!Number.isInteger(data.revision))throw new Error()
   revision=data.revision
   for(const [key,input] of inputs){
    if(input.type==='checkbox')input.checked=data[key]
    else input.value=data[key]
   }
   applyAppearance(data)
   sample.hidden=false
   try{
    const date=new Date()
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:data.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(part=>[part.type,part.value]))
    const day=new Intl.DateTimeFormat(data.language,{timeZone:data.timezone,weekday:'long'}).format(date)
    const formatted=data.date_format.replace('YYYY',parts.year).replace('MM',parts.month).replace('DD',parts.day)
    sample.lang=data.language
    sample.textContent=day+' · '+formatted+' · '+parts.hour+':'+parts.minute+' · '+data.timezone
   }catch{
    sample.lang='pl'
    sample.textContent='Przeglądarka nie obsługuje podglądu tej strefy.'
   }
   message.textContent=(write?'Zapisano':'Pobrano')+' · wersja '+revision
   busy(false)
  }catch{
   message.textContent=write?'Nie potwierdzono zapisu. Sprawdź bieżące ustawienia.':'Nie pobrano ustawień konta.'
   reload.disabled=false
  }
 }
 form.onsubmit=e=>{e.preventDefault();request(true)}
 form.oninput=()=>{message.textContent='Zmieniono'}
 reload.onclick=()=>{save.disabled=false;request(false)}
 request(false)
}

export function connectCsv(host,screen,entry,review){
 if(!host||!policyPilot)return
 const slot='pilot.csv.batch'
 const base='/api/v2/legacy-csv/'
 let key=sessionStorage.getItem(slot)
 let preview
 let pending=false
 const importing=screen===9
 host.innerHTML=importing?
  '<h2>Dodaj osoby z CSV</h2><label>Wklej tabelę z nagłówkiem email,name,company,language<textarea rows="8" autocomplete="off" spellcheck="false" maxlength="500000"></textarea></label><p>Do 1000 wierszy. Istniejące adresy pomijamy. Użyj danych testowych.</p><div><button type="button" class="primary" data-import>Dodaj osoby</button></div>':
  '<h2>Cofnij import</h2><p>Do kosza trafią tylko nowe osoby bez zmian i powiązań. Zachowamy też osoby objęte blokadą lub rezygnacją.</p><div><button type="button" data-preview>Sprawdź partię</button> <button type="button" data-confirm disabled>Przenieś do kosza</button></div>'
 const status=document.createElement('p')
 status.setAttribute('role','status')
 const link=document.createElement('a')
 link.href=importing?review:entry
 link.textContent=importing?'Przejdź do kontroli partii':'Wróć do importu'
 link.hidden=importing&&!key
 host.append(status,link)
 const field=host.querySelector('textarea')
 const submit=host.querySelector('[data-import]')
 const check=host.querySelector('[data-preview]')
 const confirm=host.querySelector('[data-confirm]')
 const count=n=>Number.isSafeInteger(n)&&n>=0
 function busy(value){
  pending=value
  if(field)field.disabled=submit.disabled=value
  if(check){
   check.disabled=value||!key
   confirm.disabled=value||!preview
  }
 }
 if(!key&&!importing)status.textContent='W tej karcie nie ma partii do sprawdzenia.'
 if(key&&importing){
  busy(true)
  status.textContent='W tej karcie zapisano numer partii. Nowy import zastąpi skrót do poprzedniej partii.'
  const reset=document.createElement('button')
  reset.type='button'
  reset.textContent='Rozpocznij nową partię'
  reset.onclick=()=>{
   sessionStorage.removeItem(slot)
   connectCsv(host,screen,entry,review)
  }
  host.append(reset)
 }
 async function run(action){
  if(pending||!host.isConnected)return
  if(importing&&!field.value.trim()){status.textContent='Wklej dane CSV.';return}
  if(!key){
   key=crypto.randomUUID()
   sessionStorage.setItem(slot,key)
  }
  const body=importing?{csv:field.value,request_key:key,duplicate_policy:'skip'}:
   action==='confirm'?{action,preview}:{action}
  preview=undefined
  busy(true)
  status.textContent='Trwa sprawdzanie…'
  try{
   const token=await readToken()
   if(!host.isConnected)return
   const response=await fetch(importing?base:base+key+'/undo/',{
    method:'POST',headers:{'Content-Type':'application/json','X-CSRFToken':token},body:JSON.stringify(body)
   })
   if(!response.ok)throw new Error(String(response.status))
   const data=await response.json()
   if(!host.isConnected)return
   if(importing&&count(data.created)&&count(data.skipped)){
    field.value=''
    status.textContent='Dodano '+data.created+' · pominięto '+data.skipped+'.'
    link.hidden=false
    return
   }
   if(!count(data.kept))throw new Error()
   if(count(data.trashed)){
    status.textContent='Przeniesiono do kosza '+data.trashed+' · zachowano '+data.kept+'.'
    return
   }
   if(!count(data.eligible)||typeof data.preview!=='string')throw new Error()
   if(data.eligible)preview=data.preview
   status.textContent='Do kosza '+data.eligible+' · pozostanie '+data.kept+'.'
  }catch(error){
   status.textContent=({
    400:'Sprawdź nagłówek i dane CSV.',
    403:'Brak uprawnień. Sprawdź konto.',
    404:'Nie znaleziono partii na tym koncie.',
    409:importing?'Partia już istnieje. Sprawdź jej stan.':'Podgląd wygasł. Sprawdź partię ponownie.'
   })[error.message]||'Nie udało się potwierdzić wyniku. Sprawdź partię lub ponów próbę.'
   if(importing)link.hidden=false
  }
  busy(false)
 }
 if(importing)submit.onclick=()=>run('import')
 else{
  check.onclick=()=>run('preview')
  confirm.onclick=()=>run('confirm')
  busy(false)
 }
}

// Only the loopback Django pilot supplies a callScope. Never copy results to F2 storage.
export async function connectCalls(panel){
 if(!policyPilot||!panel)return
 panel.disposeCalls?.()
 const tasks='/api/v1/tasks/'
 const outcome=id=>'/api/v2/calls/'+id+'/outcome/'
 const node=(type,text)=>{
  const el=document.createElement(type)
  el.textContent=text
  return el
 }
 const status=node('p','Sprawdzanie dostępu…')
 status.setAttribute('role','status')
 const body=node('div','')
 body.className='stack'
 panel.replaceChildren(status,body)
 let timer,closed=false
 const current=()=>!closed&&panel.isConnected&&panel.contains(body)
 const dispose=()=>{
  closed=true
  clearTimeout(timer)
  window.removeEventListener('pagehide',dispose)
  body.replaceChildren()
  status.textContent='Sesja wygasła lub zmieniło się konto. Odśwież stronę.'
 }
 panel.disposeCalls=dispose
 window.addEventListener('pagehide',dispose,{once:true})
 for(const event of ['input','change','click'])body.addEventListener(event,e=>e.stopPropagation())
 const session=async()=>{
  const response=await fetch('/api/v2/preferences/',{
   headers:{'X-Profile-Check':'1'},cache:'no-store',signal:AbortSignal.timeout(4000)
  })
  const scope=response.headers.get('X-Profile-Scope')
  if(response.status!==204||!scope)throw new Error('403')
  return scope
 }
 const fail=error=>{
  if(!current())return
  clearTimeout(timer)
  body.replaceChildren()
  status.textContent=error.message==='409'?'Zadanie już się zmieniło. Pobierz aktualny wynik.':
   ['401','403'].includes(error.message)?'Brak dostępu. Sprawdź konto.':
   'Nie potwierdzono operacji. Przed ponowieniem sprawdź listę.'
  const refresh=node('button','Odśwież zadania')
  refresh.type='button'
  refresh.onclick=()=>connectCalls(panel)
  body.append(refresh)
  refresh.focus()
 }
 const identity=await session().catch(fail)
 if(!identity||!current())return
 const token=await readToken().catch(fail)
 if(!token||!current())return
 const check=async()=>{
  if(!current())return dispose()
  try{
   if(await session()!==identity||!current())return dispose()
   timer=setTimeout(check,2000)
  }catch{dispose()}
 }
 const request=async(url,data,method='POST')=>{
  if(!current())throw new Error('403')
  const response=await fetch(url,{cache:'no-store',...(!data?{}:{
   method,headers:{'X-CSRFToken':token,'Content-Type':'application/json'},body:JSON.stringify(data)
  })})
  if(!response.ok)throw new Error(String(response.status))
  return response.json()
 }
 try{
  const {callScope:scope}=await request('/pilot/member/')
  if(!scope)throw new Error('403')
  const {user,username,contact,name}=scope
  const members=(await request('/api/v1/sales/assignees/')).results
  const list=await request(tasks+'?completed=all&contact='+contact)
  if(!panel.isConnected)return
  const action=(parent,text,run,inputs=[])=>{
   const button=node('button',text)
   button.type='button'
   button.onclick=async()=>{
    if(button.disabled||!current())return
    for(const input of inputs){
     if(!input.value.trim()||!input.checkValidity()){
      status.textContent='Uzupełnij wymagane pole.'
      input.focus()
      return
     }
    }
    for(const item of body.querySelectorAll('button,input,textarea,select'))item.disabled=true
    status.textContent='Aktualizuję zadania…'
    try{
     if(await session()!==identity||!current())return dispose()
     await run()
     if(current())await connectCalls(panel)
    }catch(error){fail(error)}
   }
   parent.append(button)
  }
  const field=(parent,caption,input)=>{
   const label=node('label',caption)
   label.append(input)
   parent.append(label)
   return input
  }
  const dateField=(parent,value)=>{
   const input=field(parent,'Termin',node('input',''))
   input.type='datetime-local'
   input.required=true
   if(value){
    const d=new Date(value)
    input.value=new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
   }
   return input
  }
  const content=node('div','')
  content.className='stack'
  action(content,'Odśwież zadania',async()=>{})
  const form=node('div','')
  form.className='stack box'
  form.append(node('b','Zleć telefon · '+name),node('p','Wykonawca otrzyma opis zadania bez dostępu do Twojej poczty.'))
  const title=field(form,'Opis zadania',node('input',''))
  title.maxLength=200
  const who=field(form,'Wykonawca',node('select',''))
  for(const person of members)if(person.user_id!==user)who.add(new Option(person.user__username,person.user_id))
  const due=dateField(form)
  const key=crypto.randomUUID()
  if(who.options.length)action(form,'Zleć telefon',()=>request(tasks,{
   request_key:key,owner_id:Number(who.value),contact_id:contact,title:title.value.trim(),due_at:new Date(due.value).toISOString()
  }),[title,who,due])
  else form.append(node('p','Brak innego aktywnego wykonawcy.'))
  content.append(form)
  for(const task of list.results){
   const result=await request(outcome(task.id))
   if(result.revision!==task.revision)throw new Error('409')
   const mine=task.owner_id===user
   const card=node('section','')
   card.className='stack box'
   const assignee=members.find(m=>m.user_id===task.owner_id)?.user__username||'Nieaktywny'
   card.append(node('h3',task.title),node('p',name+' · '+assignee+' · '+new Date(task.due_at).toLocaleString('pl-PL')))
   if(result.state==='pending'){
    const date=dateField(card,task.due_at)
    action(card,'Zmień termin',()=>request(tasks+task.id+'/',{
     revision:task.revision,owner_id:task.owner_id,due_at:new Date(date.value).toISOString()
    },'PATCH'),[date])
    const note=field(card,mine?'Wynik rozmowy':'Powód anulowania',node('textarea',''))
    note.maxLength=500
    action(card,mine?'Zapisz wynik':'Anuluj zlecenie',()=>request(outcome(task.id),{
     revision:task.revision,state:mine?'completed':'cancelled',note:note.value.trim()
    }),[note])
   }else card.append(node('p',(result.state==='completed'?'Wykonano · ':'Anulowano · ')+result.note))
   content.append(card)
  }
  if(!current()||await session()!==identity||!current())return dispose()
  timer=setTimeout(check,2000)
  status.textContent='Konto · '+username+' · Zadania · '+list.count
  body.replaceChildren(content)
 }catch(error){fail(error)}
}

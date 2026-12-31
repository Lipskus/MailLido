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

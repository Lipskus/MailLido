const names={
 'membership.changed':'Zmiana roli','invitation.created':'Nowe zaproszenie','mailbox.connection_tested':'Test połączenia',
 'mailbox.limit':'Zmiana limitu','mailbox.signatures_changed':'Zmiana podpisu','mailbox.activate':'Aktywacja skrzynki',
 'invitation.revoked':'Cofnięcie zaproszenia','mailbox.dns_checked':'Test DNS','mailbox.created':'Dodanie skrzynki',
 'mailbox.access_granted':'Nadanie dostępu','mailbox.access_revoked':'Odebranie dostępu','invitation.replaced':'Ponowne zaproszenie'
}
const groups={membership:'Zespół',invitation:'Zespół',mailbox:'Skrzynki',contact:'Kontakty',campaign:'Kampanie',session:'Sesje'}
const label=r=>Object.hasOwn(names,r.action)?names[r.action]:r.action
const stamp=(t,full=false)=>new Date(t).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',year:full?'numeric':undefined,hour:'2-digit',minute:'2-digit'})
export function auditView({view,search,actions,api,e,icon,grid,field,btn,run,focus,dialog,dead}){
 let filters={},rows=[],offset=0,timer
 function draw(r){
  const list=rows.map((x,i)=>{
   actions['event'+i]=()=>{draw(x);focus()}
   return `<button type="button" class="rowC ${r===x?'active11':''}" data-team="event${i}" aria-pressed="${r===x}"><span>${stamp(x.created_at)}</span><span>${e(label(x))}</span><span>${e(x.actor__username||'—')}</span></button>`
  }).join('')
  const active=Object.values(filters).filter(Boolean).map(e)
  const left=`<h2>Zdarzenia ${btn('filters',icon('filter')+' Filtry')}</h2>${active.length||search.value?'<p>'+active.join(' · ')+' '+btn('reset','Wyczyść')+'</p>':''}
   <div class="rowC headC"><b>Czas</b><b>Zdarzenie</b><b>Wykonawca</b></div>${list||'<p>Brak zdarzeń.</p>'}
   <div class="buttons10">${offset?btn('prev','Wstecz'):''}${rows.length===100?btn('next','Dalej'):''}</div>`
  const prefix=r?.action.split('.')[0]
  view.innerHTML=grid(left,r?`<h2>${e(label(r))}</h2>${field('Data',stamp(r.created_at,true))}${field('Wykonawca',r.actor__username||'—')}${field('Źródło',Object.hasOwn(groups,prefix)?groups[prefix]:prefix)}${field('Obiekt',r.target_id||'—')}${field('Numer zdarzenia',r.id)}
   <h3>Kod zdarzenia</h3><code>${e(r.action)}</code><div class="buttons10">${r.actor__username?btn('actor',icon('user')+' Ten wykonawca'):''}${r.target_id?btn('target',icon('box')+' Ten obiekt'):''}</div>`:'<p>Zmień zakres lub wyczyść filtry.</p>')
  actions.actor=()=>filter({actor:r.actor__username})
  actions.target=()=>filter({target:r.target_id})
 }
 async function load(start=0,next=filters){
  const params=new URLSearchParams({offset:start,q:search.value.trim()})
  for(const key of ['actor','action','target'])if(next[key])params.set(key,next[key].trim())
  if(next.start)params.set('since',new Date(next.start+'T00:00:00').toISOString())
  if(next.end){
   const until=new Date(next.end+'T00:00:00')
   until.setDate(until.getDate()+1);params.set('until',until.toISOString())
  }
  const result=await api('security/audit/?'+params)
  if(dead())return
  filters=next;rows=result;offset=start;draw(rows[0])
 }
 function filter(next){search.value='';return load(0,next)}
 actions.filters=async()=>{
  const data=await dialog('Filtry zdarzeń',[['actor','Wykonawca',150],['action','Kod zdarzenia',80],['target','Identyfikator obiektu',80],['start','Od dnia'],['end','Do dnia włącznie']].map(([key,title,len])=>`<label>${title}<input name="${key}" value="${e(filters[key]||'')}" ${len?'maxlength="'+len+'"':'type="date" min="0002-01-01" max="9998-12-31"'}></label>`).join(''),'Zastosuj')
  if(data)await load(0,data)
 }
 actions.prev=()=>load(Math.max(0,offset-100))
 actions.next=()=>load(offset+100)
 actions.reset=()=>filter({})
 search.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>run(()=>load()),280)}
 run(()=>load())
 return ()=>clearTimeout(timer)
}

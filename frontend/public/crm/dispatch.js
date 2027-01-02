import {wizard} from "./wizard.js"
import {batch,review} from './dispatch-dialogs.js'

export const isDispatch=h=>/^#(wizard|campaigns|queue|(?:plan|wizard|queue|campaign|audience)\/[a-f0-9-]{1,36})$/.test(h)
const phases={running:'Aktywna',draft:'Szkic',paused:'Wstrzymana',prepared:'Gotowa',completed:'Zakończona',cancelled:'Anulowana'}
const states={queued:'Oczekuje',accepted:'Przyjęto',submitting:'Przekazywanie',unknown:'Nieznany wynik',replied:'Odpowiedź',blocked:'Blokada',suppressed:'Pominięto',rejected:'Odrzucono',failed:'Błąd',bounced:'Zwrot',cancelled:'Anulowano'}
const issues=['failed','unknown','rejected','bounced','blocked']
const pad=n=>String(n).padStart(2,'0')
const windowText=c=>pad(c.start)+':00 – '+pad(c.end)+':00'
const zone='Europe/Warsaw'
const date=t=>new Date(t).toLocaleDateString('pl-PL',{timeZone:zone})
const time=t=>new Date(t).toLocaleTimeString('pl-PL',{timeZone:zone,hour:'2-digit',minute:'2-digit'})
function stamp(t,short=false){
 if(!t)return '—'
 const day=date(t),today=date(Date.now())
 const label=day===today?'Dzisiaj':day===date(Date.now()-86400000)?'Wczoraj':day===date(Date.now()+86400000)?'Jutro':day
 return (short&&day===today?'':label+', ')+time(t)
}
const progress=c=>c.started+' / '+c.total+'<progress max="'+Math.max(1,c.total)+'" value="'+c.started+'"></progress>'
const choose=(v,all)=>Object.hasOwn(all,v)?all[v]:v
const map=a=>Object.fromEntries(a.map(x=>[x,x]))
const button=(k,label,cls='')=>'<button class="'+cls+'" data-act="'+k+'">'+label+'</button>'
const table=(cls,heads,rows)=>'<div class="table7 '+cls+'"><div class="heads7">'+heads.map(x=>'<b>'+x+'</b>').join('')+'</div>'+ (rows||'<p>Brak wyników. Zmień filtry lub wybierz inną kampanię.</p>')+'</div>'
function pager(count,offset,limit){
 if(!count)return ''
 const n=Math.ceil(count/limit),i=offset/limit+1
 const page=(k,str)=>'<button data-offset="'+((k-1)*limit)+'" '+(k===i?'aria-current="page"':'')+(k<1||k>n?' disabled':'')+'>'+str+'</button>'
 const keys=[...new Set([1,...Array.from({length:5},(_,j)=>Math.max(1,Math.min(n-4,i-2))+j),n])].filter(k=>k<=n)
 return '<div class="pager7"><span>'+(offset+1)+' – '+Math.min(offset+limit,count)+' z '+count+'</span>'+(n>1?page(i-1,'‹')+keys.map((k,j)=>(j&&k-keys[j-1]>1?'…':'')+page(k,k)).join('')+page(i+1,'›'):'')+'</div>'
}

export function dispatch(area,s,page){
 if(/^#(wizard|plan)/.test(page))return wizard(area,s,page)
 const [route,id]=page.split('/'),queue=route==='#queue',audience=route==='#audience',home=route==='#campaigns'
 const {api,esc,icon,initials}=s,write=s.user.role!=='viewer'
 const memory=s.dispatchState??=new Map()
 if(!memory.has(page))memory.set(page,{offset:0,q:''})
 const f=memory.get(page)
 const search=area.closest('.desk').querySelector('.find5 input')
 search.value=f.q
 const $=q=>area.querySelector(q)
 let stopped=false,seq=0,timer,boxes=[],data,modal,selected=new Set()
 area.classList.add('campaign7')
 area.innerHTML=`<nav class="mtabs"><a href="#campaigns" ${queue?'':'aria-current="page"'}>Kampanie</a><a href="#queue" ${queue?'aria-current="page"':''}>Kolejka wysyłek</a></nav><div role="status" class="notice7"></div><div class="body7">Pobieranie…</div>`
 const body=$('.body7')
 const note=t=>{if(!stopped)$('.notice7').textContent=t}
 const fail=e=>note(e.code===409?'Dane uległy zmianie. Odśwież widok.':e.code===403?'Brak dostępu do operacji.':e.code===400?'Sprawdź stan kampanii i zaznaczenie.':'Nie potwierdzono operacji. Sprawdź aktualny stan.')
 const pill=v=>'<strong class="pill7 p-'+esc(v)+'">'+esc(choose(v,{...phases,...states}))+'</strong>'
 const select=(key,title,values,current=f[key])=>'<select aria-label="'+title+'" data-key="'+key+'"><option value="">'+title+'</option>'+Object.entries(values).map(([v,label])=>'<option value="'+esc(v)+'" '+(current===v?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>'
 const metric=(label,v,filter)=>'<button data-metric="'+filter+'"><span>'+label+'</span><b>'+v+'</b></button>'
 const rowPerson=(p,i)=>'<span class="person7">'+(i===undefined?icon('user'):'<i class="color'+i%8+'">'+esc(initials(p.name||p.email))+'</i>')+'<span><b>'+esc(p.name||p.email)+'</b><small>'+esc(p.email)+'</small></span></span>'
 const reset=()=>{f.offset=0;selected.clear();load()}
 const refresh=button('reload',icon('sync')+'Odśwież')
 const fresh=()=>!stopped&&area.isConnected
 function popup(title){
  modal?.close()
  const el=document.createElement('dialog')
  el.className='dialog7';el.setAttribute('aria-labelledby','title7')
  el.innerHTML='<div class="line7"><h2 id="title7">'+title+'</h2><button aria-label="Zamknij">'+icon('close')+'</button></div><div class="inner7">Pobieranie…</div>'
  el.querySelector('button').onclick=()=>el.close()
  el.onclose=()=>el.remove()
  area.append(el);el.showModal();modal=el
  return el
 }
 function notice(c){
  let reason=''
  if(!data.control.enabled_by_operator)reason='Operator wyłączył wysyłkę.'
  else if(data.control.paused)reason='Obowiązuje globalna pauza.'
  else if(c&&!c.active)reason='Skrzynka jest nieaktywna.'
  else if(c&&c.sync!=='synchronized')reason='Brak potwierdzenia aktualnego odbioru.'
  else if(c&&c.state==='paused')reason='Kampania wstrzymana.'
  else if(c&&c.used>=c.limit)reason='Limit wykorzystany. Ponowne przeliczenie po 00:00 UTC.'
  return reason?'<div class="warning7">'+icon('warn')+reason+(c?' <a href="/#mailboxes">Skrzynki ›</a>':'')+'</div>':''
 }
 function list(){
  body.innerHTML=notice()+`<div class="filters7">${select('state','Wszystkie stany',phases)+select('owner','Prowadzący',map(data.owners))+select('box','Skrzynka',Object.fromEntries(boxes.map(b=>[b.id,b.email])))}</div>`+
   table('campaignList7',['Kampania','Stan','Prowadzący','Rozpoczęte','Odpowiedzi','Błędy','Najbliższa wysyłka',''],data.results.map(c=>`<a class="row7" href="#campaign/${c.id}"><span><b>${esc(c.name)}</b><small>${icon('conversations')} ${esc(c.box)}</small></span>${pill(c.state)}<span>${esc(c.owner)}</span><span class="bar7">${progress(c)}</span><span data-label="Odpowiedzi">${c.replies}</span><span data-label="Błędy">${c.issues}</span><span title="Najwcześniejszy możliwy termin, czas Warszawy">${stamp(c.next)}</span>${icon('next')}</a>`).join(''))+pager(data.count,f.offset,11)
 }
 const newBatch=c=>write&&['prepared','running','paused','completed'].includes(c.state)?button('batch',icon('plus')+'Nowa partia','go'):''
 function header(c){
  const action=c.state==='running'?'Wstrzymaj':c.state==='paused'?'Wznów':''
  return `<div class="crumb7"><a href="#campaigns">‹　Kampanie</a> / <b>${esc(c.name)}</b>${pill(c.state)}<span>${esc(c.owner)}</span><span>Wersja ${c.revision}</span>${write&&action?button('transition',(c.state==='running'?icon('pause'):'▷ ')+action):''}</div>
  <div class="tabs7"><a href="#campaign/${id}" ${audience?'':'aria-current="page"'}>Przegląd</a><a href="#audience/${id}" ${audience?'aria-current="page"':''}>Odbiorcy　${c.total}</a><a href="#queue/${id}">Realizacja</a><a href="${write&&['draft','prepared'].includes(c.state)?'#wizard/'+id:'/#campaigns?campaign='+id}">Przygotowanie</a></div>${notice(c)}`
 }
 function overview(c){
  const next=data.people.filter(p=>p.state==='queued'&&p.step===1&&matches(p)).sort((a,b)=>String(a.pending_since).localeCompare(String(b.pending_since))).slice(0,7)
  const part=(x,title)=>'<a class="batch7" href="#campaign/'+x.id+'"><b>'+esc(title)+'</b>'+pill(x.state)+'<span>'+x.started+' / '+x.total+'</span></a>'
  body.innerHTML=header(c)+`<div class="numbers7">${metric('Rozpoczęte',progress(c),'started')+metric('Oczekuje',c.waiting,'queued')+metric('Przyjęto',c.accepted,'accepted')+metric('Odpowiedzi',c.replies,'replied')+metric('Problemy',c.issues,'issues')}</div>
  <div class="split7"><div><h2>Najbliższe wysyłki</h2>
  ${table('upcoming7',['Odbiorca','Krok','Najwcześniej',''],next.map(p=>'<a class="row7" href="#queue/'+id+'" data-email="'+esc(p.email)+'">'+rowPerson(p)+'<span>'+p.step+'</span><span title="Pierwszy krok · najwcześniejszy termin dla kampanii">'+stamp(c.next)+'</span><span>•••</span></a>').join(''))}
  </div><div class="inspector7"><h2>Skrzynka</h2><dl><dt>Skrzynka</dt><dd>${esc(c.box)}</dd><dt>Okno wysyłki</dt><dd>${windowText(c)}</dd><dt>Limit dzienny</dt><dd>${c.limit}</dd><dt>Strefa</dt><dd>${esc(c.zone)}</dd></dl>
  <h2>Partie</h2>${part(c,'Wersja '+c.revision)+data.batches.map(x=>part(x,x.name)).join('')}${newBatch(c)}</div></div>`
 }
 const matches=p=>[p.name,p.email,p.company].join(' ').toLowerCase().includes(f.q.toLowerCase())
 function people(c){
  const filtered=data.people.filter(p=>matches(p)&&(!f.language||p.language===f.language)&&(!f.state||(
   f.state==='started'?p.last:(p[f.state]??(f.state==='issues'?issues.includes(p.state):p.state===f.state)))))
  if(f.offset>=filtered.length)f.offset=0
  const rows=filtered.slice(f.offset,f.offset+10)
  const all='<label><input type="checkbox" aria-label="Zaznacz stronę"><span class="pageLabel7">Zaznacz stronę</span></label>'
  body.innerHTML=header(c)+'<div class="filters7">'+select('state','Wszystkie stany',{...states,draft:'Szkic',started:'Rozpoczęte',issues:'Problemy'})+select('language','Język',map([...new Set(data.people.map(p=>p.language))]))+'<span class="selection7"></span>'+newBatch(c)+'</div>'+
   table('audience7',[all,'Odbiorca','Firma','Język','Stan','Krok','Ostatnia próba'],rows.map((p,i)=>`<label class="row7"><input type="checkbox" aria-label="${esc(p.email)}" ${selected.has(p.id)?'checked':''}>${rowPerson(p,i)}<span>${esc(p.company||'—')}</span><span>${esc(p.language.toUpperCase())}</span>${pill(p.state)}<span data-label="Krok">${p.step||'—'}</span><span>${stamp(p.last)}</span></label>`).join(''))+pager(filtered.length,f.offset,10)
  const first=$('.heads7 input'),checks=body.querySelectorAll('.row7 input')
  function sync(){
   const n=rows.filter(x=>selected.has(x.id)).length
   first.checked=!!n&&n===rows.length;first.indeterminate=!!n&&n<rows.length;first.disabled=!rows.length
   $('.selection7').innerHTML=selected.size?'Zaznaczono '+selected.size+button('clear','Odznacz')+(write&&c.state==='draft'?button('exclude','Wyklucz'):''):''
  }
  checks.forEach((b,i)=>b.onchange=()=>{if(b.checked)selected.add(rows[i].id);else selected.delete(rows[i].id);sync()})
  first.onchange=()=>{const v=first.checked;checks.forEach(b=>{b.checked=v;b.onchange()})}
  sync()
 }
 function ledger(){
  const {summary:c,totals:t}=data
  body.innerHTML=`<h2>Kolejka wysyłek</h2>${notice(c)}
   <div class="numbers7">${metric('Oczekujące',t.waiting,'queued')+metric('Przyjęte',t.accepted,'accepted')+metric('Problemy',t.issues,'issues')}<div>Okno wysyłki<b>${c?windowText(c):'Według kampanii'}</b></div></div>
   <div class="filters7">${select('campaign','Wszystkie kampanie',Object.fromEntries(data.choices.map(x=>[x.id,x.name])),id)+select('state','Wszystkie stany',{...states,issues:'Problemy'})}<input aria-label="Data" type="date" data-key="day" value="${esc(f.day||'')}">${refresh}</div>
   ${table('queue7',['Kiedy','Odbiorca','Kampania','Krok','Stan','Szczegóły'],data.results.map(x=>`<button class="row7 ${x.state==='unknown'&&!x.reviewed?'uncertain7':''}" data-item="${x.id}"><time title="${x.started?'Próba':'Utworzono'} · Europe/Warsaw">${stamp(x.started||x.created,true)}</time><span>${esc(x.recipient)}</span><span>${esc(x.campaign)}</span><span data-label="Krok">${x.step}</span>${pill(x.state)}<span>${x.reviewed?'Zweryfikowano':'Sprawdź'} ›</span></button>`).join(''))}
   ${pager(data.count,f.offset,10)}<small>Godzina próby lub utworzenia zlecenia · Europe/Warsaw${c?' · Okno w strefie '+esc(c.zone):''}</small>`
 }
 async function load(){
  const token=++seq
  const params=new URLSearchParams(queue?{queue:1}:{})
  if(id)params.set('campaign',id)
  if(home||queue)for(const [k,v] of Object.entries(f))if(v)params.set(k,v)
  body.setAttribute('aria-busy','true')
  try{
   const next=await api('dispatch/?'+params)
   if(!fresh()||seq!==token)return
   if(f.offset&&next.count<=f.offset){reset();return}
   data=next
   if(home)list()
   else if(queue)ledger()
   else if(audience)people(data.campaign)
   else overview(data.campaign)
  }catch(e){if(fresh()&&token===seq){body.innerHTML='<p>Widok niedostępny.</p>'+refresh;fail(e)}}
  finally{if(token===seq)body.removeAttribute('aria-busy')}
 }
 search.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{f.q=search.value.trim();reset()},240)}
 body.onchange=e=>{
  const {key}=e.target.dataset
  if(!key)return
  if(key==='campaign'){location.hash='queue'+(e.target.value?'/'+e.target.value:'');return}
  f[key]=e.target.value;reset()
 }
 body.onclick=async e=>{
  const a=e.target.closest('a[data-email]')
  if(a)memory.set('#queue/'+id,{offset:0,q:a.dataset.email})
  const b=e.target.closest('button')
  if(!b||body.inert)return
  note('')
  const {metric,offset,act,item}=b.dataset
  if(offset!==undefined){f.offset=Number(offset);load();return}
  if(metric){
   if(queue){f.state=metric;reset()}
   else{memory.set('#audience/'+id,{offset:0,q:'',state:metric});location.hash='audience/'+id}
   return
  }
  if(act==='reload'){load();return}
  if(item){review(popup,s,item,load);return}
  const c=data.campaign
  if(act==='clear'){selected.clear();people(c);return}
  if(act==='batch'){batch(popup,s,c,data.people);return}
  if(act==='transition'||act==='exclude'){
   const pause=c.state==='running'
   if(!confirm(act==='exclude'?'Wykluczyć ze szkicu '+selected.size+' osób?':pause?'Wstrzymać nowe próby kampanii „'+c.name+'”? Rozpoczęte próby pozostaną w toku.':'Wznowić kampanię „'+c.name+'”? Pozostałe blokady nadal obowiązują.'))return
   body.inert=true
   try{
    if(act==='exclude')await api('dispatch/','POST',{campaign:id,revision:c.revision,action:'exclude',ids:[...selected]})
    else await api('campaigns/'+id+'/'+(pause?'pause':'resume')+'/','POST',{})
    if(fresh()){selected.clear();await load()}
   }catch(e){fail(e)}finally{body.inert=false}
  }
 }
 api('mailboxes/').then(x=>{boxes=x;if(fresh())load()}).catch(fail)
 return ()=>{stopped=true;clearTimeout(timer);modal?.close()}
}
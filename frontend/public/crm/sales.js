const stages={new:'Nowe',qualified:'Kwalifikacja',proposal:'Oferta',negotiation:'Negocjacje',won:'Wygrane',lost:'Przegrane'}
const active=Object.keys(stages).slice(0,4)
const currencies='PLN EUR USD GBP CHF CZK SEK NOK DKK CAD AUD JPY'.split(' ')
const base='sales/opportunities/'
const path=id=>base+encodeURIComponent(id)+'/'
export const isSales=h=>/^#(sales|opportunities|deal\/[a-f0-9-]{1,36})$/.test(h)
const cents=v=>BigInt(Math.round(Number(v)*100))
function amount(n,c){
 const part=n%100n
 return (n/100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(part?','+String(part).padStart(2,'0'):'')+' '+c
}
const money=d=>amount(cents(d.value),d.currency)
const short=t=>t?t.split('-').reverse().join('.'):'—'
const time=(t,full=false)=>{
 if(!t)return 'Brak działania'
 const d=new Date(t),today=new Date(),date=a=>a.toLocaleDateString('pl-PL')
 const day=n=>{const a=new Date(today);a.setDate(a.getDate()+n);return date(a)}
 const label=day(0)===date(d)?'Dzisiaj':day(1)===date(d)?'Jutro':day(-1)===date(d)?'Wczoraj':''
 return (label||date(d))+((label||full)?(full?', ':' ')+d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'}):'')
}
const reset=()=>({q:'',scope:'open',owner:'',stage:'',currency:'',missing:false,offset:0})
export function sales(area,s,page){
 const {api,esc:e,user,icon,initials}=s,write=user.role!=='viewer'
 const id=page.split('/')[1],board=page==='#sales',f=s.salesFilter??=reset()
 if(!id)s.salesBack=page
 let items=[],team=[],deal,dead=false,busy=false,dialog,drag='',generation=0
 const $=sel=>area.querySelector(sel),desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 area.innerHTML=`<nav class="mtabs"><a href="#sales" ${board?'aria-current="page"':''}>Tablica</a><a href="#opportunities" ${board?'':'aria-current="page"'}>Lista</a></nav><div class="body7 sales9"><div role="status" class="note9"></div><div class="view9">Pobieranie…</div></div>`
 const view=$('.view9'),note=t=>{if(!dead)$('.note9').textContent=t}
 const btn=(k,text,primary=false)=>`<button type="button" data-do9="${k}" class="${primary?'go':''}">${text}</button>`
 const options=(values,current)=>Object.entries(values).map(([v,t])=>`<option value="${e(v)}" ${String(current)===v?'selected':''}>${e(t)}</option>`).join('')
 const map=arr=>Object.fromEntries(arr.map(v=>[v,v]))
 const avatar=name=>`<i class="av9" title="${e(name)}" aria-label="${e(name)}">${e(initials(name))}</i>`
 const owners=()=>Object.fromEntries(team.map(p=>[p.user_id,p.user__username]))
 const pill=d=>write?`<select class="stage9 ${d.stage}" data-stage="${d.id}" aria-label="Etap · ${e(d.title)}">${options(stages,d.stage)}</select>`:`<span class="stage9 ${d.stage}">${stages[d.stage]}</span>`
 const contact=d=>e([d.company,d.contact_name].filter(Boolean).join(' · '))
 const next=d=>`<span class="due9 ${d.next_tasks.length?'':'missing9'}" title="${e(d.next_tasks[0]?.title||'Brak widocznych zadań')}">${board?icon('clock'):''}${time(d.next_tasks[0]?.due_at)}</span>`
 const filter=(key,title,values)=>`<select aria-label="${title}" data-filter="${key}">${options(values,f[key])}</select>`
 function filters(){
  const names={...owners(),...Object.fromEntries(items.map(d=>[d.owner_id,d.owner_name]))}
  return `<div class="tools9">${filter('scope','Wynik',{open:'Otwarte',closed:'Zamknięte',all:'Wszystkie'})}
   ${board?'':filter('stage','Etap',{'':'Wszystkie etapy',...Object.fromEntries(keys().map(k=>[k,stages[k]]))})}
   <select aria-label="Opiekun" data-filter="owner"><option value="">Wszyscy opiekunowie</option>${options(names,f.owner)}</select>
   ${filter('currency','Waluta',{'':board?'Wszystkie waluty':'Waluta',...map(currencies)})}
   <label><input type="checkbox" data-filter="missing" ${f.missing?'checked':''}> Bez działania</label>${btn('refresh',icon('sync')+'Odśwież')}</div>`
 }
 const keys=()=>f.scope==='open'?active:f.scope==='closed'?['won','lost']:Object.keys(stages)
 const visible=()=>items.filter(d=>keys().includes(d.stage)&&(board||!f.stage||d.stage===f.stage)&&(!f.owner||f.owner===String(d.owner_id))&&(!f.currency||f.currency===d.currency)&&(!f.missing||!d.next_tasks.length)&&[d.title,d.contact_name,d.company,d.owner_name].join(' ').toLocaleLowerCase('pl').includes(f.q.trim().toLocaleLowerCase('pl')))
 function lane(k,rows){
  const sums=new Map()
  for(const d of rows)sums.set(d.currency,(sums.get(d.currency)||0n)+cents(d.value))
  return `<section class="lane9 ${k}" data-lane="${k}"><h2>${stages[k]}　${rows.length}</h2><div class="sum9">${[...sums].map(([c,n])=>btn('sum-'+k+'-'+c,amount(n,c))).join('<span>·</span>')||'—'}</div>
   ${rows.map(d=>`<div class="tile9" draggable="${write}" data-id="${d.id}">
   <a href="#deal/${d.id}" draggable="false"><b>${e(d.title)}</b><small>${contact(d)}</small><strong>${money(d)}</strong><span>${next(d)}${avatar(d.owner_name)}</span></a>
   ${write?`<label class="move9">•••${pill(d)}</label>`:''}</div>`).join('')||'<p>Brak szans na tym etapie.</p>'}</section>`
 }
 function list(rows){
  const pages=Math.ceil(rows.length/11)
  f.offset=Math.min(f.offset,Math.max(0,pages-1)*11)
  const n=f.offset/11,nav=(i,t)=>`<button data-do9="page-${i}" ${i===n?'aria-current="page"':''} ${i<0||i>=pages?'disabled':''}>${t}</button>`
  return `<div class="list9"><div class="row9 head9"><b>Szansa</b><b>Etap</b><b>Wartość</b><b>Opiekun</b><b>Zamknięcie</b><b>Następny krok</b>›</div>
  ${rows.slice(f.offset,f.offset+11).map(d=>`<div class="row9" data-id="${d.id}"><a href="#deal/${d.id}"><b>${e(d.title)}</b><small>${contact(d)}</small></a>${pill(d)}<span>${money(d)}</span><span class="person9">${avatar(d.owner_name)}${e(d.owner_name)}</span><span class="close9">${short(d.expected_close)}</span>${next(d)}<a aria-label="Otwórz · ${e(d.title)}" href="#deal/${d.id}">${icon('next')}</a></div>`).join('')}</div>
  <div class="pager7"><span>${f.offset+1}–${Math.min(f.offset+11,rows.length)} z ${rows.length}</span>${nav(n-1,'‹')}${[...new Set([0,n-1,n,n+1,pages-1])].filter(i=>i>=0&&i<pages).map(i=>nav(i,i+1)).join('')}${nav(n+1,'›')}</div>`
 }
 function draw(){
  if(dead)return
  if(id){view.innerHTML=details();return}
  const rows=visible()
  view.innerHTML=filters()+(!rows.length?`<div class="empty9">${items.length?'Brak szans dla tych filtrów. '+btn('reset','Wyczyść filtry'):'Brak szans sprzedaży.'}</div>`:board?`<div class="board9 ${f.scope==='closed'?'closed9':''}">${keys().map(k=>lane(k,rows.filter(d=>d.stage===k))).join('')}</div>`:list(rows))
 }
 function event(h){
  const c=h.changes||{},name=h['actor__username']||'—'
  const fields={owner_id:'Opiekun',stage:'Etap',title:'Temat',expected_close:'Zamknięcie',currency:'Waluta',value:'Wartość',lost_reason:'Powód'}
  const value=(k,v)=>k==='stage'?stages[v]||v:k==='owner_id'?owners()[v]||'—':v==='None'?'—':v
  const text=h.action==='opportunity.created'?'Utworzono szansę':h.action==='opportunity.updated'?Object.entries(c).map(([k,v])=>`${fields[k]||k} · ${value(k,v.before)} → ${value(k,v.after)}`).join(' · ')||'Zapisano szansę':(h.action==='task.updated'?(c.completed_at&&c.completed_at!=='None'?'Wykonano':'Zmieniono zadanie'):'Dodano zadanie')+' · '+(h.task__title||'—')
  return `<div class="event9 ${c.stage?.after|| (h.task__title?'negotiation':'new')}"><time>${time(h.created_at,true)}</time><div><b>${e(name)}</b>${e(text)}</div></div>`
 }
 function details(){
  const d=deal,metric=(t,v)=>`<div>${t}<b>${e(v)}</b></div>`
  return `<div class="crumb7"><a href="${s.salesBack||'#opportunities'}">‹　Szanse</a> / <b>${e(d.company||d.contact_name)}</b>${write?btn('edit','✎　Edytuj'):''}</div>
  <div class="title9"><h2>${e(d.title)}</h2>${pill(d)}${write?`<div>${active.includes(d.stage)?btn('won','<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v7m-5 0h10"/></svg>Wygrana')+btn('lost',icon('close')+'Przegrana'):btn('reopen','Otwórz ponownie')}</div>`:''}</div>
  ${d.lost_reason?'<p>Powód przegranej · '+e(d.lost_reason)+'</p>':''}
  <div class="numbers7">${metric('Wartość',money(d))+metric('Zamknięcie',short(d.expected_close))+metric('Opiekun',d.owner_name)+metric('Następny krok',time(d.next_tasks[0]?.due_at))}</div>
  <div class="split9"><section><h2>Przebieg</h2>${d.history.map(event).join('')||'Brak historii.'}</section>
  <section class="info9"><h2>Kontakt</h2><a class="person9" href="#contacts/${d.contact_id}">${avatar(d.contact_name)}<span><b>${e(d.contact_name)}</b>${e(d.company)}</span></a>
  <h2>Zadania ${write?btn('task',icon('plus')+'Dodaj zadanie',true):''}</h2>
  ${d.next_tasks.map(t=>`<label class="job9"><input type="checkbox" data-task9="${t.id}" ${!write||!t.revision?'disabled':''}><span><b>${e(t.title)}</b><small>${icon('clock')}${time(t.due_at,true)}　${icon('user')}${e(t.owner__username)}</small></span></label>`).join('')||'Brak widocznych otwartych zadań.'}
  ${d.source_thread_id?`<h2>Rozmowa źródłowa</h2><a class="thread9" href="/#conversations?thread=${d.source_thread_id}">${icon('link')}${e(d.title)} · ${e(d.company||d.contact_name)}</a>`:''}</section></div>`
 }
 const error=err=>({403:'Brak uprawnień do tej operacji.',409:'Dane zmieniły się w międzyczasie. Sprawdź aktualną wersję.',400:'Sprawdź dane, kontakt i wykonawcę.',404:'Element nie jest już dostępny.'})[err.code]||'Nie potwierdzono operacji. Sprawdź połączenie i odśwież dane.'
 async function load(){
  const rev=++generation
  view.inert=true
  try{
   if(id){
    const row=await api(path(id))
    if(dead||rev!==generation)return
    deal=row
   }else{
    const all=new Map()
    let count,offset=0
    do{
     const data=await api(base+'?board=1&offset='+offset)
     if(dead||rev!==generation)return
     if(count!==undefined&&count!==data.count)throw {code:409}
     count=data.count
     for(const row of data.results)all.set(row.id,row)
     if(!data.results.length)break
     offset+=data.results.length
    }while(offset<count)
    if(all.size!==count)throw {code:409}
    items=[...all.values()]
   }
   draw();return true
  }catch(err){
   if(!dead&&rev===generation){view.innerHTML=btn('refresh','Odśwież');note(error(err))}
   return false
  }finally{if(!dead&&rev===generation)view.inert=false}
 }
 function restore(key){
  const el=key&&view.querySelector('[data-stage="'+key+'"]')
  if(el)el.focus({preventScroll:true})
  else if(!id)$('[data-filter=scope]')?.focus({preventScroll:true})
 }
 async function mutate(url,method,data,row,form){
  if(busy||dead||!write)return
  busy=true;view.inert=true;note('')
  if(form)form.inert=true
  try{
   const result=await api(url,method,data)
   if(dead)return
   if(form)dialog.close()
   if(url===base){location.hash='deal/'+result.id;return}
   if(!await load())return
   if(!id&&row){
    const moved=!visible().some(d=>d.id===row.id)
    note(moved?'Zapisano zmianę. Szansa „'+row.title+'” nie pasuje już do filtrów.':'Zapisano zmianę etapu.')
    restore(row.id)
   }else note('Zapisano zmiany.')
  }catch(err){
   if(dead)return
   if(form&&err.code!==409){form.querySelector('[role=alert]').textContent=error(err);return}
   dialog?.close()
   if(await load()){note(error(err));restore(row?.id)}
  }finally{busy=false;view.inert=false;if(form)form.inert=false}
 }
 function edit(kind,d){
  if(!write||busy||dead)return
  dialog?.close()
  const modal=document.createElement('dialog')
  dialog=modal;modal.className='dialog7 form9'
  const create=kind==='create',task=kind==='task',lost=kind==='lost',won=kind==='won',closing=lost||won
  const label={create:'Nowa szansa',task:'Dodaj zadanie',edit:'Edytuj szansę',lost:'Przegrana',won:'Wygrana'}[kind]
  const staff=owners()
  const assigned=task?'':d?.owner_id||team.find(p=>p.user__username===user.username)?.user_id||''
  const price=`<div class="price9"><label>${won?'Wartość końcowa':'Wartość'}<input name="value" type="number" step=".01" min="0" max="999999999999.99" required value="${e(d?.value)}"></label><label>Waluta<select name="currency">${options(map(currencies),d?.currency||'PLN')}</select></label></div>`
  modal.innerHTML=`<form><h2>${label}</h2>${d?'<p>'+e(d.title)+'</p>':''}
   ${closing?`${won?price:'<label>Powód przegranej<textarea maxlength="500" name="lost_reason" required></textarea></label>'}<p>Otwarte zadania pozostaną w planie.</p>`:
   `<label>${task?'Następny krok':'Temat'}<input name="title" maxlength="${task?200:160}" required value="${task?'':e(d?.title)}"></label>
   ${create?'<label>Znajdź kontakt<input type="search" maxlength="160" name="query"></label><label>Kontakt<select name="contact_id" required></select></label>':''}
   <label>${task?'Wykonawca':'Opiekun'}<select name="owner_id" required><option value="">Wybierz osobę</option>${options(staff,assigned)}</select></label>
   ${task?'<label>Termin lokalny<input name="due_at" type="datetime-local" required></label>':price}`}
   ${task?'':`<label>${closing?'Data zamknięcia':'Przewidywane zamknięcie'}<input name="expected_close" type="date" value="${closing?new Date().toLocaleDateString('sv-SE'):e(d?.expected_close)}" ${closing?'required':''}></label>`}
   <div role="alert"></div><div class="line7"><button type="button">Anuluj</button><button class="go">${closing?'Potwierdź wynik':'Zapisz'}</button></div></form>`
  area.append(modal)
  const form=modal.querySelector('form'),alert=form.querySelector('[role=alert]')
  let seq=0,timer,key='',last=''
  if(create){
   const q=form.elements.query,select=form.elements.contact_id
   const find=async()=>{
    const token=++seq
    select.innerHTML='<option value="">Pobieranie…</option>'
    try{
     const r=await api('contacts/?limit=50&q='+encodeURIComponent(q.value.trim()))
     if(dead||seq!==token)return
     select.innerHTML='<option value="">'+(r.count?'Wybierz kontakt':'Brak kontaktów')+'</option>'+options(Object.fromEntries(r.results.map(c=>[c.id,[c.name,c.company,c.email].filter(Boolean).join(' · ')])),'')
     alert.textContent=r.count>50?'Pierwsze 50 osób. Zawęź wyszukiwanie.':''
    }catch(err){alert.textContent=error(err)}
   }
   q.oninput=()=>{seq++;select.innerHTML='';clearTimeout(timer);timer=setTimeout(find,200)}
   find()
  }
  modal.oncancel=ev=>{if(busy)ev.preventDefault()}
  modal.onclose=()=>{clearTimeout(timer);modal.remove()}
  form.querySelector('button').onclick=()=>modal.close()
  form.onsubmit=ev=>{
   ev.stopPropagation();ev.preventDefault()
   const data=Object.fromEntries(new FormData(form));delete data.query
   if(data.title!==undefined&&!data.title.trim()||lost&&!data.lost_reason.trim()){alert.textContent='Wpisz treść pola.';return}
   if(!task)data.expected_close=data.expected_close||null
   if(data.owner_id)data.owner_id=Number(data.owner_id)
   if(task){data.opportunity_id=d.id;data.due_at=new Date(data.due_at).toISOString()}
   if(create||task){
    const fingerprint=JSON.stringify(data)
    if(last!==fingerprint){key=crypto.randomUUID();last=fingerprint}
    data.request_key=key
   }else data.revision=d.revision
   if(closing)data.stage=kind
   mutate(task?'tasks/':create?base:path(d.id),task||create?'POST':'PATCH',data,d,form)
  }
  modal.showModal()
 }
 function move(key,target){
  const d=id?deal:items.find(o=>o.id===key)
  if(!write||!d||d.stage===target||busy)return
  if(!active.includes(target)){edit(target,d);return}
  if(!active.includes(d.stage)&&!confirm('Otworzyć ponownie „'+d.title+'”?'))return
  mutate(path(d.id),'PATCH',{revision:d.revision,stage:target},d)
 }
 view.onchange=ev=>{
  const b=ev.target,{filter,stage,task9}=b.dataset
  if(filter){
   f[filter]=filter==='missing'?b.checked:b.value
   if(filter==='scope')f.stage=''
   f.offset=0;note('');draw();$('[data-filter='+filter+']').focus({preventScroll:true})
  }
  if(stage){
   const target=b.value
   b.value=(id?deal:items.find(x=>x.id===stage)).stage
   move(stage,target)
  }
  if(task9){
   const task=deal.next_tasks.find(t=>t.id===task9)
   b.checked=false
   if(task&&confirm('Oznaczyć „'+task.title+'” jako wykonane?'))mutate('tasks/'+task9+'/','PATCH',{completed:true,revision:task.revision})
  }
 }
 view.onclick=ev=>{
  const button=ev.target.closest('button[data-do9]')
  if(!button||busy)return
  const [a,k,c]=button.dataset.do9.split('-')
  note('')
  if(a==='refresh'){load();return}
  if(a==='sum'){Object.assign(f,{currency:c,stage:k,offset:0});location.hash='opportunities';return}
  if(a==='page'){f.offset=11*Number(k);draw();$('.list9 a')?.focus();return}
  if(a==='reset'){Object.assign(f,reset());search.value='';draw();return}
  if(a==='reopen'){move(id,'new');return}
  edit(a,deal)
 }
 view.ondragstart=ev=>{
  const tile=ev.target.closest('.tile9')
  if(!tile||!write){ev.preventDefault();return}
  drag=tile.dataset.id;ev.dataTransfer.setData('text/plain',drag);ev.dataTransfer.effectAllowed='move'
 }
 const clear=()=>view.querySelectorAll('.drop9').forEach(el=>el.classList.remove('drop9'))
 view.ondragover=ev=>{
  if(!drag)return
  ev.preventDefault();clear();ev.target.closest('.lane9')?.classList.add('drop9')
 }
 view.ondragend=()=>{drag='';clear()}
 view.ondrop=ev=>{
  ev.preventDefault();clear()
  const lane=ev.target.closest('.lane9')
  if(lane&&drag)move(drag,lane.dataset.lane)
  drag=''
 }
 if(id)search.onfocus=()=>{location.hash='search'}
 else{search.value=f.q;search.oninput=()=>{f.q=search.value;f.offset=0;note('');draw()}}
 const create=desk.querySelector('.create9')
 if(create)create.onclick=()=>edit('create')
 api('sales/assignees/').then(r=>{if(!dead){team=r.results;load()}}).catch(err=>{if(!dead){note(error(err));view.innerHTML='<a href="#today">Wróć do pulpitu</a>'}})
 return ()=>{dead=true;generation++;dialog?.close()}
}

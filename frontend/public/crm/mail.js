import {compose,linkPanel} from './mail-actions.js'

export const folders={'#mail':'active','#unlinked':'unlinked','#archive':'archived','#trash':'trash'}
const titles=['Odebrane','Do powiązania','Archiwum','Kosz']
const size=12
const threadPath=id=>'conversations/'+encodeURIComponent(id)+'/'
const note=e=>e.code===409?'Wątek zmienił się. Odśwież przed kolejną zmianą.':e.code===403?'Brak dostępu do skrzynki.':'Nie potwierdzono operacji. Sprawdź bieżący stan.'
function when(time,clock){
 if(!time)return ''
 const d=new Date(time),now=new Date()
 if(d.toDateString()===now.toDateString())return clock(d)
 now.setDate(now.getDate()-1)
 return d.toDateString()===now.toDateString()?'Wczoraj, '+clock(d):d.toLocaleDateString('pl-PL')
}

export function mail(area,s,folder){
 const {api,esc,icon,clock,initials,user}=s
 const write=user.role!=='viewer',bin=folder==='trash',linking=folder==='unlinked'
 const saved=s.mailState??={box:'',term:'',days:'7',assigned:'all',offsets:{},filters:{}}
 const $=q=>area.querySelector(q),fields=area.closest('.desk'),search=fields.querySelector('.find5 input')
 const small=()=>matchMedia('(max-width:899px)').matches
 let rows=[],boxes=[],selected,revision=0,opened=0,searchTimer,undo=[],busy=false,disposed=false
 const checked=new Set()
 let start=saved.offsets[folder]||0
 const avatar=(name,n=0)=>'<i class="color'+(n%8)+'">'+esc(initials(name||'?'))+'</i>'
 const button=(op,label,k='',cls='')=>`<button data-op="${op}" class="${cls}">${k?icon(k):''}${label}</button>`
 const options=(set,active)=>set.map(([id,text])=>`<option value="${esc(id)}" ${String(active)===String(id)?'selected':''}>${esc(text)}</option>`).join('')
 area.innerHTML=`<nav class="mtabs" aria-label="Folder poczty">${Object.entries(folders).map(([hash,f],i)=>`<a href="${hash}" ${folder===f?'aria-current="page"':''}>${titles[i]}<strong></strong></a>`).join('')}</nav>
 <div class="mailStatus" role="status"></div>
 <div class="mgrid"><div class="mlist">
 <div class="mbar"></div><div class="mfilters" hidden></div>
 <div class="mrows">Pobieranie rozmów…</div><div class="mpage"></div></div>
 <div class="reader" tabindex="-1" aria-label="Rozmowa"></div></div>`
 const grid=$('.mgrid'),body=$('.mrows'),panel=$('.reader'),bar=$('.mbar'),filters=$('.mfilters')
 search.value=saved.term
 const report=(msg,extra='')=>{
  if(!disposed)$('.mailStatus').innerHTML=esc(msg)+extra
 }
 const refresh=()=>button('refresh','Odśwież','sync')
 function toolbar(){
  const n=checked.size
  bar.innerHTML=`<input type="checkbox" aria-label="Zaznacz stronę" ${!rows.length?'disabled':''}>
  ${n?`<span>Zaznaczono ${n}</span>${write?(folder==='active'||linking?button('archived','Archiwizuj','box')+button('trash','Do kosza','trash'):button('active','Przywróć','undo','go')):''}`:`<select aria-label="Skrzynka">${options([['','Wszystkie skrzynki'],...boxes.map(b=>[b.id,b.name||b.email])],saved.box)}</select>`}
  ${bin?`<select aria-label="Okres">${options([['7','7 dni'],['30','30 dni'],['','Cały okres']],saved.days)}</select>`:''}
  <button data-op="filter" aria-expanded="${!filters.hidden}">${icon('filter')}Filtry</button>`
  bar.firstElementChild.checked=n>0&&n===rows.length
  bar.firstElementChild.indeterminate=n>0&&n<rows.length
  bar.firstElementChild.onchange=e=>{
   checked.clear()
   if(e.target.checked)rows.forEach(x=>checked.add(x.id))
   body.querySelectorAll('input').forEach((el,i)=>el.checked=checked.has(rows[i].id))
   toolbar();bar.firstElementChild.focus()
  }
  bar.querySelectorAll('select').forEach(el=>el.onchange=()=>{
   if(el.ariaLabel==='Okres')saved.days=el.value
   else saved.box=el.value
   load(0)
  })
 }
 function showFilters(){
  filters.hidden=!filters.hidden
  bar.querySelector('[data-op=filter]').setAttribute('aria-expanded',String(!filters.hidden))
  if(filters.hidden)return
  filters.innerHTML=`<select aria-label="Opiekun rozmowy">${options([['all','Wszyscy'],['me','Moje'],['none','Nieprzypisane']],saved.assigned)}</select>
  ${[['starred','Z gwiazdką'],['unread','Nieprzeczytane'],['files','Z plikiem']].map(([key,label])=>`<label><input type="checkbox" name="${key}" ${saved.filters[key]?'checked':''}>${label}</label>`).join('')}
  ${button('reset','Wyczyść')+refresh()}`
  filters.onchange=e=>{
   if(e.target.tagName==='SELECT')saved.assigned=e.target.value
   else saved.filters[e.target.name]=e.target.checked
   load(0)
  }
  filters.firstElementChild.focus()
 }
 function paint(result){
  rows=result.results
  const counts=area.querySelectorAll('.mtabs strong')
  counts[0].textContent=result.active_count
  counts[1].textContent=result.unlinked_count
  toolbar()
  body.innerHTML=rows.map((r,i)=>{
   const m=r.summary,name=m.name||m.company||m.sender||'Nieznany nadawca'
   const first=linking?m.sender||name:name,second=linking?m.name||m.deal||'Bez powiązania':m.deal||m.company||m.sender
   return `<div class="mrow ${m.read?'seen':''}">
    <input type="checkbox" aria-label="Zaznacz: ${esc(r.subject)}">
    <button class="pick5" title="${esc(first+' · '+r.subject)}">
    ${avatar(name,i)}<span><b>${esc(first)}</b><small>${esc(second)}</small></span>
    <span><span class="subject5"><b>${esc(r.subject||'Bez tematu')}</b><time>${esc(when(m.time||r.updated_at,clock))}</time></span><small>${esc(m.text)}</small></span></button>
    <button aria-label="Czynności: ${esc(r.subject)}" aria-expanded="false" class="more5">${m.starred?'★':'•••'}</button>
    </div>`
  }).join('')||'<p>Brak rozmów w tym widoku.</p>'
  ;[...body.querySelectorAll('.mrow')].forEach((el,i)=>{
   const r=rows[i]
   el.querySelector('input').onchange=e=>{if(e.target.checked)checked.add(r.id);else checked.delete(r.id);toolbar()}
   el.querySelector('.pick5').onclick=()=>open(r,true)
   el.querySelector('.more5').onclick=()=>menu(el,r)
  })
  const total=result.count,page=start/size+1,pages=Math.ceil(total/size)
  const first=Math.max(1,Math.min(page-1,pages-2))
  const jump=(n,label)=>`<button data-page="${n}" ${n===page?'aria-current="page"':''} ${n<1||n>pages?'disabled':''}>${label}</button>`
  $('.mpage').innerHTML=pages?jump(page-1,'‹')+Array.from({length:Math.min(3,pages)},(_,i)=>jump(first+i,first+i)).join('')+jump(page+1,'›')+`<span>${start+1}–${start+rows.length} z ${total}</span>`:''
  if(!small()&&rows.length)open(rows.find(r=>r.id===selected?.id)||rows[0])
  else if(!rows.length)panel.textContent='Wybierz inny folder lub zmień filtry.'
 }
 async function load(offset=start,keep=false){
  const token=++revision
  ++opened
  start=Math.max(offset,0);saved.offsets[folder]=start
  checked.clear();rows=[];bar.replaceChildren();panel.replaceChildren();$('.mpage').replaceChildren()
  grid.classList.remove('reading')
  if(!keep)report('')
  body.textContent='Pobieranie rozmów…'
  const params=new URLSearchParams({desk:folder,offset:start,assigned:saved.assigned,q:saved.term.trim()})
  if(saved.box)params.set('mailbox',saved.box)
  if(bin&&saved.days)params.set('days',saved.days)
  for(const [k,v] of Object.entries(saved.filters))if(v)params.set(k,'1')
  try{
   const result=await api('conversations/?'+params)
   if(disposed||token!==revision)return
   if(start&&start>=result.count)return load(Math.max(0,Math.floor((result.count-1)/size)*size),keep)
   paint(result)
  }catch(e){
   if(disposed||token!==revision)return
   body.textContent='Nie można pobrać rozmów.'
   toolbar();report(note(e),refresh())
  }
 }
 function closeMenu(){
  const menu=$('.menu5')
  if(menu){menu.previousElementSibling.setAttribute('aria-expanded','false');menu.remove()}
 }
 function menu(el,r){
  const visible=el.querySelector('.menu5')
  closeMenu()
  if(visible)return
  const pop=document.createElement('div')
  pop.className='menu5'
  pop.innerHTML=write?button('star',r.summary.starred?'Usuń gwiazdkę':'Dodaj gwiazdkę')+button('read',r.summary.read?'Oznacz jako nieprzeczytane':'Oznacz jako przeczytane'):'Tylko odczyt'
  pop.innerHTML+='<a href="/#conversations?thread='+encodeURIComponent(r.id)+'">Pełna rozmowa</a>'
  el.querySelector('.more5').setAttribute('aria-expanded','true')
  el.append(pop)
  pop.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
   closeMenu()
   try{
    await api(threadPath(r.id),'PATCH',{revision:r.revision,...(b.dataset.op==='star'?{starred:!r.summary.starred}:{personal_read:!r.summary.read})})
    if(el.isConnected){const key=b.dataset.op==='star'?'starred':'read';r.summary[key]=!r.summary[key];el.querySelector('.more5').textContent=r.summary.starred?'★':'•••';el.classList.toggle('seen',r.summary.read);el.querySelector('.more5').focus()}
   }catch(e){report(note(e),refresh())}
  })
  pop.firstElementChild.focus()
 }
 async function move(target,records){
  if(busy||!write||!records.length)return
  const list=records.map(r=>({id:r.id,revision:r.revision,state:r.state,next:target||r.next,subject:r.subject}))
  if(!confirm((target==='trash'?'Przenieść do kosza':target==='active'?'Przywrócić':target==='archived'?'Archiwizować':'Cofnąć zmianę')+'? Liczba wątków: '+list.length+'. Zmiana dotyczy zespołu w MailLido. Zadania i poczta u dostawcy pozostaną bez zmian.'))return
  busy=true;grid.inert=true
  const failed=[],done=[]
  try{
   for(const r of list){
    if(disposed)break
    try{
     const fresh=await api(threadPath(r.id),'PATCH',{state:r.next,revision:r.revision})
     done.push({...fresh,next:r.state})
    }catch{failed.push(r.subject||'Bez tematu')}
   }
   if(disposed)return
   undo=done
   report('Zmieniono '+done.length+' z '+list.length+'. '+(failed.length?'Sprawdź: '+failed.join(', '):''),done.length?button('undo','Cofnij','undo'):'')
   await load(start,true)
  }finally{busy=false;grid.inert=false}
 }
 function back(){
  if(!small()){if(selected&&rows.includes(selected))open(selected);else load();return}
  grid.classList.remove('reading')
  body.querySelector('[aria-pressed=true]')?.focus()
 }
 function message(m,r,index,expanded){
  const outgoing=m.direction==='outbound'
  const name=outgoing?m.sender:m.sender===r.summary.sender?r.summary.name||m.sender:m.sender
  const text=m.text||'Brak wersji tekstowej.'
  const date=esc(when(m.received_at,clock))
  return `<details class="letter5" ${expanded?'open':''}>
   <summary>${icon('next')}${avatar(name,outgoing?1:0)}
   <span><b>${esc(name)}</b><small>${esc(text.slice(0,125))}</small><span>${esc(m.sender)}</span></span><time title="${esc(new Date(m.received_at).toLocaleString('pl-PL'))}">${date}</time></summary>
   ${linking?'':'<div class="recipients5">Do: '+esc((m.to_recipients||m.recipients||[]).join(', '))+(m.cc_recipients?.length?'<br>DW: '+esc(m.cc_recipients.join(', ')):'')+'</div>'}
   <div class="body5" dir="auto">${esc(text)}</div>
   ${m.attachment_warning?'<p role="alert">Nie wszystkie załączniki są dostępne.</p>':''}
   ${(m.attachments||[]).map(a=>`<a class="file5" download href="/api/v1/attachments/${encodeURIComponent(a.id)}/">${icon('clip')}${esc(a.name)}</a>`).join('')}
  </details>`
 }
 async function open(r,manual){
  const token=++opened
  selected=r
  const valid=()=>!disposed&&token===opened
  body.querySelectorAll('.pick5').forEach((b,i)=>b.setAttribute('aria-pressed',String(rows[i].id===r.id)))
  grid.classList.add('reading')
  panel.textContent='Otwieranie rozmowy…'
  if(manual&&small()){panel.focus();panel.scrollIntoView({block:'start'})}
  try{
   const d=await api(threadPath(r.id))
   if(!valid())return
   if(d.thread.revision!==r.revision||d.thread.state!==r.state){panel.innerHTML='Rozmowa uległa zmianie. '+refresh();return}
   const owner=d.thread.assignee_id
   const tools=bin?button('active','Przywróć wątek','undo','go')+button('archived','Archiwizuj','box'):button(folder==='archived'?'active':'archived',folder==='archived'?'Przywróć':'Archiwizuj',folder==='archived'?'undo':'box')+button('trash','Do kosza','trash')
   const task='<a href="/#today?thread='+encodeURIComponent(r.id)+'">'+icon('tasks')+'Zadanie</a>'
   panel.innerHTML=`<button class="back5" data-op="back">‹  Wróć do listy</button>
    ${write&&!linking?'<div class="tools5">'+tools+(bin?'':task)+'</div>':''}
    ${bin?'<div class="warn5">'+icon('trash')+'<span><b>Wątek w koszu</b>Zmiana dotyczy tylko MailLido.</span></div>':''}
    <h2>${esc(r.subject||'Bez tematu')}</h2>
    ${folder==='active'?'<label class="owner5">Opiekun<select disabled><option>—</option></select></label>':''}
    <div class="letters5">${d.messages.map((m,i)=>message(m,r,i,i===d.messages.length-1)).join('')||'Brak wiadomości.'}</div>
    <div class="end5"></div>`
   if(d.message_count>d.messages.length)panel.querySelector('.letters5').insertAdjacentHTML('beforebegin','<button data-op="older">Starsze wiadomości</button>')
   let offset=d.messages.length
   const older=panel.querySelector('[data-op=older]')
   if(older)older.onclick=async()=>{
    older.disabled=true
    try{
     const part=await api(threadPath(r.id)+'?offset='+offset)
     if(!valid())return
     if(part.thread.revision!==r.revision)throw {code:409}
     $('.letters5').insertAdjacentHTML('afterbegin',part.messages.map((m,i)=>message(m,r,i,false)).join(''))
     offset+=part.messages.length
     if(offset>=part.message_count||!part.messages.length)older.remove()
    }catch(e){report(note(e),refresh())}finally{older.disabled=false}
   }
   const end=$('.end5')
   if(bin)end.innerHTML='<div class="restore5">'+icon('shield')+'Przywrócenie przeniesie rozmowę do Odebranych.</div>'
   else if(!write)end.textContent='Tylko odczyt'
   else if(linking)linkPanel(end,s,r,()=>{if(valid()){report('Powiązano rozmowę. Kampanie pozostały bez zmian.');load(start,true)}})
   else if(folder==='active'&&d.latest_inbound_sender)compose(end,s,d,r,boxes)
   const select=panel.querySelector('.owner5 select')
   if(select){
    const members=await api('mailboxes/'+encodeURIComponent(d.thread.mailbox_id)+'/assignees/')
    if(!valid())return
    select.innerHTML=options([['','Nieprzypisane'],...members.map(u=>[u.id,u.username])],owner??'')
    select.disabled=!write
    select.onchange=async()=>{
     select.disabled=true
     try{
      const changed=await api(threadPath(r.id),'PATCH',{revision:r.revision,assignee_id:Number(select.value)||null})
      if(valid()){Object.assign(r,changed);open(r)}
     }catch(e){if(valid()){select.value=String(owner||'');select.disabled=false;report(note(e),refresh())}}
    }
   }
  }catch(e){if(valid()){panel.textContent='Nie udało się otworzyć całej rozmowy.';report(note(e),refresh());grid.classList.remove('reading')}}
 }
 area.onclick=e=>{
  if(!e.target.closest('.more5,.menu5'))closeMenu()
  const b=e.target.closest('button')
  if(!b||busy)return
  if(b.dataset.page){load((Number(b.dataset.page)-1)*size);return}
  switch(b.dataset.op){
   case 'back':back();break
   case 'filter':showFilters();break
   case 'reset':saved.filters={};saved.assigned='all';saved.box=search.value=saved.term='';showFilters();load(0);break
   case 'refresh':load();break
   case 'undo':move(null,undo);break
   case 'trash':case 'archived':case 'active':
    move(b.dataset.op,bar.contains(b)?rows.filter(r=>checked.has(r.id)):[selected]);break
  }
 }
 area.onkeydown=e=>{
  if(e.key!=='Escape'||e.isComposing)return
  if($('.menu5')){const b=$('.menu5').previousElementSibling;closeMenu();b.focus()}
  else if(small()&&grid.classList.contains('reading'))back()
  else if(!filters.hidden)showFilters()
 }
 search.oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{saved.term=search.value;load(0)},250)}
 const add=fields.querySelector('.write5')
 if(add)add.disabled=true
 if(add)add.onclick=()=>{
  ++opened
  grid.classList.add('reading')
  panel.innerHTML='<button data-op="back">‹ Wróć do listy</button><h2>Nowa wiadomość</h2><div class="end5"></div>'
  compose($('.end5'),s,null,null,boxes)
 }
 api('mailboxes/').then(list=>{if(!disposed){boxes=list;if(add)add.disabled=!boxes.some(b=>b.active!==false);load()}}).catch(()=>{if(!disposed){report('Nie można pobrać skrzynek.');load()}})
 return ()=>{disposed=true;clearTimeout(searchTimer)}
}
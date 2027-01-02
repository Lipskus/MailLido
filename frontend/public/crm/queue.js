// The session owner in crm.js disposes this state on logout or a role change.
export function queue(area,s){
 const {api,esc,icon,clock,initials,user}=s
 const write=user.role!=='viewer'
 let data,items=[],scope=s.scope||0,selection=s.selection,filter='',generation=0,detailToken=0
 const $=q=>area.querySelector(q)
 const path=x=>'conversations/'+encodeURIComponent(x.id)+'/'
 const address=x=>'/#conversations?thread='+encodeURIComponent(x.id)
 const message=t=>{if($('.status4'))$('.status4').textContent=t}
 const date=new Date(),end=new Date(date)
 const yesterday=new Date(date)
 const past=d=>d.toDateString()===yesterday.toDateString()?'Wczoraj':d.toLocaleDateString('pl-PL')
 const action=(id,label,k='')=>'<button data-act="'+id+'">'+(k?icon(k):'')+label+'</button>'
 const groups=['Zaległe','Do odpowiedzi','Plan dnia','Wymagają decyzji']
 async function load(){
  const rev=++generation
  date.setTime(Date.now());end.setTime(date.getTime());end.setHours(24,0,0,0)
  yesterday.setTime(date.getTime());yesterday.setDate(date.getDate()-1)
  const get=async url=>{try{return await api(url)}catch{return null}}
  const [day,boxes,camps,tasks,offers]=await Promise.all([get('today/'),get('mailboxes/'),get('campaigns/'),scope===2?get('tasks/?before='+end.toISOString()):null,get('sales/opportunities/?stage=proposal')])
  if(rev!==generation||!area.isConnected)return
  if(!day){area.innerHTML='<p role="alert">Nie udało się pobrać planu. <button>Ponów</button></p>';$('button').onclick=load;return}
  const jobs=(scope===1?[]:scope===2?tasks?.results||[]:day.tasks).filter(t=>new Date(t.due_at)<end&&!t.completed_at)
  const people=new Map(),deals=[]
  await Promise.all([...new Set(jobs.map(x=>x.contact_id).filter(Boolean))].slice(0,12).map(async id=>people.set(id,await get('contacts/'+encodeURIComponent(id)+'/'))))
  if(offers&&scope!==1)await Promise.all(offers.results.slice(0,5).map(async x=>{
   const d=await get('sales/opportunities/'+encodeURIComponent(x.id)+'/')
   if(d&&!d.next_tasks?.length&&(scope===2||d.owner_name===user.username))deals.push(d)
  }))
  if(rev!==generation||!area.isConnected)return
  data={day,boxes,camps,tasks,offers,people,deals,jobs}
  draw()
 }
 function draw(){
  const {day,boxes,camps,tasks,offers,people,deals,jobs}=data
  const all=camps?.results||[]
  const sum=f=>all.reduce((a,x)=>a+f(x),0)
  const sync=(boxes||[]).flatMap(b=>b.sync||[]).map(x=>x.checked_at).filter(Boolean).sort().at(-1)
  const waiting=x=>(x.statuses?.blocked||0)+(x.state==='paused'?x.statuses?.queued||0:0)
  const metrics=[
   ['box','Skrzynki',boxes?Math.max(0,boxes.length-day.mailbox_attention_count)+'/'+boxes.length:'—','/#mailboxes','Skrzynki bez ostrzeżeń'],
   ['sync','Odbiór',sync?clock(sync):'—','/#mailboxes',sync?new Date(sync).toLocaleString('pl-PL'):'Brak informacji o synchronizacji'],
   ['campaigns','Plan wysyłki',camps?sum(x=>x.statuses?.queued||0):'—','/#campaigns','Wiadomości w kolejce na bieżącej stronie kampanii'],
   ['tasks','Przyjęte',camps?sum(x=>x.statuses?.accepted||0):'—','/#campaigns','Przyjęte do wysyłki na bieżącej stronie kampanii'],
   ['pause','Wstrzymane',camps?sum(waiting):'—','/#campaigns','Zablokowane i oczekujące w wstrzymanych kampaniach']]
  const unassigned=day.unanswered.filter(x=>!x.assignee__username).length
  items=[]
  for(const x of jobs){
   // Keep independent calls and meetings even if they refer to the same contact.
   const linked=day.unanswered.find(t=>t.id===x.thread_id&&t.subject===x.title&&
    (scope===2||t.assignee__username===user.username)&&!(s.held.get(t.id)>Date.now()))
   if(linked&&new Date(x.due_at)>=date&&day.tasks.some(t=>t.id===x.id))continue
   const d=new Date(x.due_at),person=people.get(x.contact_id),late=d<date
   items.push({group:late?0:2,key:'t'+x.id,title:x.title,name:person?.name||'',company:person?.company,time:late?past(d):clock(d),url:'#meeting/'+encodeURIComponent(x.id),x})
  }
  for(const x of day.unanswered){
   if(scope===0&&x.assignee__username!==user.username||scope===1&&x.assignee__username)continue
   if((s.held.get(x.id)||0)>Date.now())continue
   items.push({group:1,key:'m'+x.id,name:x.contact__name||x.sender,company:x.contact__company,title:x.subject||'Bez tematu',time:clock(x.received),url:address(x),x})
  }
  if(scope!==1){
   for(const x of all.filter(x=>waiting(x)||x.state==='paused')){
    if(!scope&&x.creator!==user.username)continue
    items.push({group:3,key:'c'+x.id,name:x.name,title:waiting(x)?waiting(x)+' wstrzymanych':'Wstrzymana',url:'/#campaigns?q='+encodeURIComponent(x.name),x})
   }
   for(const x of deals)items.push({group:3,key:'o'+x.id,name:x.title,title:'Brak kolejnego kroku',url:'#deal/'+encodeURIComponent(x.id),x})
  }
  const partial=day.unanswered_count>day.unanswered.length||camps?.count>all.length||offers?.count>5||(scope===2?tasks?.count>tasks?.results.length:day.due_count>day.tasks.length)
  area.innerHTML=`<div class="tabs4 scopes4">${['Moje','Nieprzypisane  '+unassigned,'Zespół'].map((l,i)=>'<button aria-pressed="'+(i===scope)+'">'+l+'</button>').join('')}</div>
  <div class="metrics4">${metrics.map(([k,l,v,url,title])=>`<a href="${url}" title="${esc(title)}">${icon(k)}${l}  ${v}</a>`).join('')}</div>
  <div class="status4" role="status"></div>
  <div class="split4 home4"><div class="queue4">
  <div class="line4"><h2>Do zrobienia</h2>${action('filter','Filtry','filter')}</div>
  <div class="filters4" hidden><input type="search" aria-label="Filtruj sprawy" placeholder="Filtruj sprawy"><button>Odśwież</button></div>
  <div class="rows4"></div></div><div class="card4 preview4"></div></div>`
  if(!boxes||!camps||!offers||scope===2&&!tasks)message('Część danych jest niedostępna. Odśwież widok w filtrach.')
  else if(partial)message('Przegląd obejmuje ostatnie rozmowy, pierwszą stronę zadań i kampanii oraz do 5 ofert. Pełne listy znajdziesz w menu.')
  else if(sync&&Date.now()-Date.parse(sync)>86400000)message('Ostatni odczyt skrzynki: '+new Date(sync).toLocaleString('pl-PL'))
  area.querySelectorAll('.scopes4 button').forEach((el,i)=>el.onclick=()=>{
   s.scope=scope=i;selection=s.selection=null;filter='';area.textContent='Ładowanie…';load()
  })
  const box=$('.filters4'),input=box.querySelector('input')
  $('[data-act=filter]').onclick=()=>{box.hidden=!box.hidden;if(!box.hidden)input.focus()}
  box.querySelector('button').onclick=load
  input.value=filter;box.hidden=!filter
  input.oninput=()=>{filter=input.value;list()}
  list()
 }
 function list(){
  const rows=$('.rows4')
  const visible=items.filter(x=>[x.name,x.title,x.company].join(' ').toLowerCase().includes(filter.trim().toLowerCase()))
  rows.innerHTML=groups.map((label,g)=>{
   const group=visible.filter(x=>x.group===g)
   if(!group.length)return ''
   return '<h3>'+icon(['clock','conversations','today','warn'][g])+label+(g===0?'  '+group.length:'')+'</h3>'+group.map(item=>{
    const {name,company,key,time,title}=item
    return `<div class="row4 g${g}"><input type="checkbox" aria-label="Zaznacz: ${esc(name||title)}" ${s.checked.has(key)?'checked':''}>
    <button data-row="${items.indexOf(item)}">
    ${g===2?'<time>'+time+'</time>':''}
    ${g===3?icon(key.startsWith('c')?'campaigns':'sales'):'<i>'+esc(initials(name||title))+'</i>'}
    <span><b>${esc(name||title)}</b><small>${esc(company)}</small></span><span>${name?esc(title):''}</span>
    ${g<2?'<time>'+time+'</time>':''}<em>•••</em></button></div>`
   }).join('')
  }).join('')||'<p>Brak spraw w tym widoku.</p>'
  rows.querySelectorAll('button').forEach(b=>{
   const item=items[Number(b.dataset.row)],check=b.previousElementSibling
   b.onclick=()=>select(item,true)
   check.onchange=()=>check.checked?s.checked.add(item.key):s.checked.delete(item.key)
  })
  const current=visible.find(x=>x.key===selection)
  select(current||(!matchMedia('(max-width:899px)').matches&&selection!==false&&(visible.find(x=>x.group===1)||visible[0])))
 }
 function select(item,manual=false){
  const token=++detailToken,panel=$('.preview4')
  area.querySelectorAll('[data-row]').forEach(b=>b.setAttribute('aria-pressed',String(items[+b.dataset.row]===item)))
  panel.hidden=!item
  if(!item){panel.replaceChildren();return}
  selection=s.selection=item.key
  const {name,company,title,group,x,url}=item
  panel.innerHTML=`<div class="person4"><i>${esc(initials(name||title))}</i><span><b>${esc(name||title)}</b><small>${esc(company)}</small></span><button aria-label="Zamknij podgląd">${icon('close')}</button></div>
  <h2>${icon(group===1?'conversations':'tasks')}${esc(title)}</h2><div class="content4"></div>`
  const close=panel.querySelector('button')
  close.onclick=()=>{selection=s.selection=false;select(null);area.querySelector('[data-row="'+items.indexOf(item)+'"]')?.focus()}
  if(manual&&innerWidth<900){close.focus();panel.scrollIntoView({block:'start'})}
  const body=$('.content4')
  if(group!==1){
   body.innerHTML=(x.due_at?'<p>'+new Date(x.due_at).toLocaleString('pl-PL')+'</p>':'')+'<a class="go" href="'+esc(url)+'">'+(group===3?'Otwórz szczegóły':'Otwórz plan')+'</a>'
   return
  }
  const due=data.day.tasks.find(j=>j.thread_id===x.id&&j.title===x.subject)?.due_at
  body.innerHTML=`<p>${esc(x.preview)}</p><div class="meta4">${icon('user')}Właściciel<b>${esc(x.assignee__username||'Nieprzypisane')}</b>${icon('today')}Termin<b>${due?((new Date(due).toDateString()===date.toDateString()?'Dzisiaj':new Date(due).toLocaleDateString('pl-PL'))+', '+clock(due)):'—'}</b></div>
  <details class="last4"><summary>${icon('next')}Ostatni kontakt</summary><a href="${esc(url)}">Pełna rozmowa</a></details>
  <div class="compose4"></div>`
  const editor=body.querySelector('.compose4')
  if(!write){editor.textContent='Tylko odczyt';return}
  const current=()=>token===detailToken&&editor.isConnected
  function actions(){
   editor.innerHTML='<div class="actions4">'+action('reply','Odpowiedz','conversations')+action('later','Odłóż','clock')+action('assign','Przekaż','user')+action('archive','Zamknij','check')+'</div>'
   editor.querySelector('[data-act=reply]').className='go'
   editor.querySelector('[data-act=reply]').onclick=()=>reply(true)
   editor.querySelector('[data-act=later]').onclick=()=>{
    s.held.set(x.id,Date.now()+3600000);draw()
    message('Odłożono na godzinę w tej karcie. ')
    const undo=document.createElement('button')
    undo.textContent='Cofnij';undo.onclick=()=>{s.held.delete(x.id);draw()}
    $('.status4').append(undo)
   }
   editor.querySelector('[data-act=assign]').onclick=()=>update(false)
   editor.querySelector('[data-act=archive]').onclick=()=>update(true)
  }
  async function update(archive){
   try{
    const {thread}=await api(path(x))
    if(!current())return
    const change=async values=>{
     editor.inert=true
     try{await api(path(x),'PATCH',{revision:thread.revision,...values});if(current())load()}
     catch{message('Nie zapisano zmiany. Sprawdź aktualny wątek.')}
     finally{editor.inert=false}
    }
    if(archive){if(confirm('Przenieść rozmowę do archiwum?'))await change({state:'archived'});return}
    const users=await api('mailboxes/'+thread.mailbox_id+'/assignees/')
    if(!current())return
    editor.innerHTML='<label>Przekaż do<select>'+users.map(u=>'<option value="'+esc(u.id)+'">'+esc(u.username)+'</option>').join('')+'</select></label><button>Przekaż</button><button>Anuluj</button>'
    editor.querySelector('button').onclick=()=>{const id=editor.querySelector('select').value;if(id)change({assignee_id:Number(id)})}
    editor.lastElementChild.onclick=actions
   }catch{if(current())message('Nie można pobrać rozmowy lub wykonawców.')}
  }

  async function reply(focus){
   editor.textContent='Wczytywanie rozmowy…'
   try{
    const detail=await api(path(x))
    if(!current())return
    const thread=detail.thread,recipient=detail.latest_inbound_sender
    const incoming=detail.messages.find(m=>m.direction==='inbound'&&!m.automatic)
    if(incoming?.text&&incoming.sender===recipient)body.firstElementChild.textContent=incoming.text
    if(!recipient||recipient.toLowerCase()!==x.sender.toLowerCase())throw Error('recipient')
    const draft=s.drafts.get(x.id)||{id:crypto.randomUUID(),text:'',revision:thread.revision}
    if(draft.revision!==thread.revision){
     editor.textContent='Wątek zmienił się. Sprawdź najnowszą wiadomość przed odpowiedzią.'
     const copy=document.createElement('textarea')
     copy.readOnly=true;copy.value=draft.text;editor.append(copy)
     editor.insertAdjacentHTML('beforeend','<button>Wróć do podglądu</button>')
     editor.querySelector('button').onclick=()=>{if(confirm('Odrzucić lokalną kopię szkicu?')){s.drafts.delete(x.id);actions()}}
     return
    }
    editor.innerHTML=`<div class="draft4"><label>Odpowiedź do <b title="${esc(recipient)}">${esc(name)}</b>
    <textarea aria-label="Odpowiedź" placeholder="Napisz odpowiedź…"></textarea></label>
    <div><label class="file4" title="Dodaj załącznik">${icon('clip')}<input type="file" aria-label="Dodaj załącznik"></label><small></small></div></div>
    <div class="actions4"><button>Anuluj</button><button class="go">${icon('campaigns')}Wyślij odpowiedź</button></div><div role="status"></div>`
    const text=editor.querySelector('textarea'),send=editor.querySelector('.go'),file=editor.querySelector('input'),status=editor.lastElementChild
    const cancel=send.previousElementSibling
    text.value=draft.text
    function sync(){
     draft.text=text.value
     if(draft.text||draft.file||draft.saved)s.drafts.set(x.id,draft)
     else s.drafts.delete(x.id)
     editor.querySelector('small').textContent=draft.file?.name||'Zwykły tekst'
     send.disabled=!draft.text.trim()||!!draft.busy||!!draft.uncertain
     file.disabled=!!draft.saved||!!draft.busy
     text.readOnly=!!draft.busy||!!draft.uncertain||!!draft.saved
     cancel.disabled=!!draft.busy
     if(draft.uncertain)status.textContent='Sprawdź kolejkę i szkice w Poczcie przed kolejną wysyłką.'
    }
    text.oninput=sync
    file.onchange=()=>{
     const f=file.files[0]
     if(f&&(!f.size||f.size>5242880)){status.textContent='Dozwolony rozmiar: 1 B – 5 MiB.';file.value='';return}
     draft.file=f;sync()
    }
    sync()
    if(focus)text.focus()
    cancel.onclick=()=>{
     if((draft.text||draft.file)&&!confirm(draft.saved?'Zamknąć lokalny edytor? Sprawdź zapisany szkic w Poczcie.':'Odrzucić szkic?'))return
     s.drafts.delete(x.id);actions();editor.querySelector('button').focus()
    }
    send.onclick=async()=>{
     if(send.disabled||!current())return
     const payload={recipient,subject:'Re: '+thread.subject,mailbox_id:thread.mailbox_id,thread_id:x.id,cc:[],bcc:[],extra_to:[],text:draft.text,purpose:'correspondence',language:x.contact__language||'pl'}
     draft.busy=true;sync();status.textContent='Przekazywanie do kolejki…'
     try{
      if(draft.file){
       const url='drafts/'+draft.id+'/'
       draft.saved=await api(url,'PUT',{...payload,revision:0,thread_revision:thread.revision})
       const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader()
        reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(draft.file)
       })
       draft.saved=await api(url+'files/','POST',{revision:draft.saved.revision,name:draft.file.name,data})
      }
      await api('correspondence/','POST',{...payload,revision:thread.revision,request_key:draft.id,...(draft.saved?{draft_id:draft.id,draft_revision:draft.saved.revision}:{})})
      s.drafts.delete(x.id)
      if(current()){
       editor.textContent='Wiadomość w kolejce. Potwierdzenie doręczenia jest osobne.'
       editor.setAttribute('role','status')
      }
     }catch(e){
      draft.busy=false;draft.uncertain=!!draft.saved||!e.code||e.code>=500||e.code===409
      status.textContent='Nie potwierdzono wysyłki. Sprawdź treść i uprawnienia.'
      sync()
     }
    }
   }catch{if(current()){actions();message('Nie udało się potwierdzić odbiorcy. Sprawdź rozmowę w Poczcie.')}}
  }
  if(s.drafts.has(x.id))reply(false)
  else actions()
 }
 area.onkeydown=e=>{
  if(e.key==='Escape'&&!e.isComposing){
   const edit=$('.draft4')
   if(edit)edit.nextElementSibling.firstElementChild.click()
   else $('.person4 button')?.click()
  }
 }
 const timer=setInterval(()=>{
  if(!document.hidden&&!s.drafts.size&&!area.querySelector('input:focus,select:focus')&&[...s.held.values()].some(t=>t<=Date.now())){
   for(const [id,t] of s.held)if(t<=Date.now())s.held.delete(id)
   load()
  }
 },30000)
 load()
 return ()=>{generation++;detailToken++;clearInterval(timer)}
}

import {calendar,end,ics,monday,pretty,shift} from './plan-time.js'
export const isPlan=h=>/^#(plan|calendar|meeting\/[a-f0-9-]{1,36})$/.test(h)
const modes={month:'Miesiąc',week:'Tydzień',day:'Dzień',agenda:'Agenda'}
const weekdays=['Pon','Wt','Śr','Czw','Pt','Sob','Niedz']
const titleMonth=date=>{
 const m=new Date(date).toLocaleDateString('pl-PL',{timeZone:'UTC',month:'long',year:'numeric'})
 return m[0].toUpperCase()+m.slice(1)
}
export function plan(area,s,page){
 const {api,esc:e,user,icon,initials}=s,write=user.role!=='viewer'
 const list=page==='#plan',id=page.split('/')[1]
 const zone=Intl.DateTimeFormat().resolvedOptions().timeZone
 const f=s.plan??={scope:'mine',status:'open',when:'all',mode:'month',date:calendar(zone).day(Date.now()),zone,owner:'',kind:'',offset:0,q:''}
 let z=calendar(f.zone),rows=[],team=[],dead=false,busy=false,dialog
 const today=()=>z.day(Date.now())
 const $=sel=>area.querySelector(sel),desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 const add=desk.querySelector('.top4 .go')
 if(add)add.outerHTML='<button class="go create10">'+icon('plus')+(list?'Nowe zadanie':'Spotkanie')+'</button>'
 area.innerHTML='<nav class="mtabs"><a href="#plan" '+(list?'aria-current="page"':'')+'>Zadania</a><a href="#calendar" '+(!list?'aria-current="page"':'')+'>Kalendarz</a></nav><div class="body7 sales9 plan10"><div role="status" class="note9"></div><div class="view10">Pobieranie…</div></div>'
 const view=$('.view10'),note=t=>{if(!dead)$('.note9').textContent=t}
 const action=(a,label,attr='')=>'<button type="button" data-act="'+a+'" '+attr+'>'+label+'</button>'
 const options=(set,v)=>Object.entries(set).map(([k,name])=>'<option value="'+e(k)+'" '+(String(v)===k?'selected':'')+'>'+e(name)+'</option>').join('')
 const select=(k,label,set)=>'<select data-key="'+k+'" aria-label="'+label+'">'+options(set,f[k])+'</select>'
 const group=(key,set)=>'<div class="segment10">'+Object.entries(set).map(([k,name])=>action(key+':'+k,name,'aria-pressed="'+(k===f[key])+'"')).join('')+'</div>'
 const avatar=t=>'<span class="person9"><i class="av9">'+e(initials(t.owner_name))+'</i>'+e(t.owner_name)+'</span>'
 const owners=()=>Object.fromEntries(team.map(a=>[a.user_id,a.user__username]))
 const match=t=>[t.title,t.client,t.location,t.owner_name].join(' ').toLowerCase().includes(f.q.trim().toLowerCase())
 const find=k=>rows.find(t=>t.id===k)
 function taskList(){
  const d=today(),labels={[d]:'Dzisiaj',[shift(d,-1)]:'Wczoraj',[shift(d,1)]:'Jutro'}
  const filtered=rows.filter(t=>match(t)&&(f.scope==='team'||t[f.scope])&&(f.status==='all'||!!t.completed_at===(f.status==='done'))&&
   (f.when==='all'||(f.when==='late'?Date.parse(t.due_at)<Date.now()&&!t.completed_at:f.when==='today'?z.day(t.due_at)===d:z.day(t.due_at)>d)))
  const n=filtered.length,last=Math.max(0,Math.ceil(n/11)-1)
  f.offset=Math.min(last,f.offset)
  const pager=(i,label)=>action('page:'+i,label,i===f.offset?'aria-current="page"':i<0||i>last?'disabled':'')
  return '<div class="tools9">'+group('scope',{mine:'Moje',delegated:'Zlecone',team:'Zespołu'})+select('status','Stan',{open:'Otwarte',done:'Zakończone',all:'Wszystkie'})+select('when','Termin',{all:'Wszystkie terminy',late:'Zaległe',today:'Dzisiaj',future:'Od jutra'})+action('reload',icon('sync')+'Odśwież','aria-label="Odśwież"')+'</div>'+
   '<div class="tasks10"><div class="line10 head10"><b>Zadanie</b><b>Termin</b><b>Wykonawca</b><b>Rodzaj</b><b>Akcje</b></div>'+
   (filtered.slice(f.offset*11,f.offset*11+11).map(t=>{
    const day=z.day(t.due_at)
    return '<div class="line10"><input type="checkbox" data-complete="'+t.id+'" aria-label="Wykonano · '+e(t.title)+'" '+(t.completed_at?'checked ':'')+(write?'':'disabled')+'>'+
    action('open:'+t.id,'<b>'+e(t.title)+'</b><small>'+e(t.client||t.location||'')+'</small>','class="text10"')+
    '<span class="'+(!t.completed_at&&Date.parse(t.due_at)<Date.now()?'late10':'')+'">'+(labels[day]||pretty(day))+' '+z.clock(t.due_at)+'</span>'+avatar(t)+
    (t.duration_minutes?'<span class="pill7 p-running">Spotkanie</span>':'<span class="pill7 task10">Zadanie</span>')+
    '<div class="buttons10">'+(write?action('edit:'+t.id,'✎','aria-label="Edytuj"')+action('move:'+t.id,icon('clock'),'aria-label="Przenieś termin"'):action('open:'+t.id,icon('next'),'aria-label="Szczegóły"'))+'</div></div>'
   }).join('')||'<p class="empty9">Brak zadań w tym widoku.</p>')+'</div>'+
   (n?'<div class="pager7"><span>'+(f.offset*11+1)+'–'+Math.min(n,f.offset*11+11)+' z '+n+'</span>'+pager(f.offset-1,'‹')+pager(f.offset,f.offset+1)+pager(f.offset+1,'›')+'</div>':'')
 }
 const dayRows=(d,data)=>data.filter(t=>z.includes(t,d))
 const agendaItem=(t,d)=>action('open:'+t.id,'<time>'+(z.day(t.due_at)<d?'←':z.clock(t.due_at))+'</time><b>'+e(t.title)+'</b><small>'+e(t.owner_name)+'</small>','class="slot10 '+(id===t.id?'chosen10':'')+'"')
 function board(){
  const {mode,date}=f,month=mode==='month',first=date.slice(0,8)+'01',next=shift(first,32).slice(0,8)+'01'
  const start=month?monday(first):mode==='week'?monday(date):date
  const days=month?7*Math.ceil((Date.parse(next)-Date.parse(start))/604800000):mode==='week'?7:mode==='day'?1:30
  const data=rows.filter(t=>!t.completed_at&&match(t)&&(!f.owner||f.owner===String(t.owner_id))&&(!f.kind||f.kind===(t.duration_minutes?'meeting':'task')))
  const byDay=new Map()
  for(const item of data){
   const last=z.day(item.duration_minutes?end(item)-1:item.due_at)
   for(let d=z.day(item.due_at);d<=last;d=shift(d,1)){
    if(!byDay.has(d))byDay.set(d,[])
    byDay.get(d).push(item)
   }
  }
  const zones=[...new Set([zone,'Europe/Warsaw','Europe/London','Europe/Nicosia','America/New_York','UTC'])]
  return '<div class="tools9 cal10">'+action('prev','‹','aria-label="Poprzedni okres"')+action('next','›','aria-label="Następny okres"')+action('today','Dzisiaj')+
   '<h2>'+ (month?titleMonth(date):pretty(start)+(days>1?' – '+pretty(shift(start,days-1)):'') )+'</h2>'+group('mode',modes)+
   select('owner','Wykonawca',{'':'Wszyscy',...owners()})+'</div>'+
   '<div class="grid10 '+(month?'month10'+(days===42?' six10':''):'agenda10')+'">'+(month?weekdays.map(x=>'<b>'+x+'</b>').join(''):'')+
   Array.from({length:days},(_,i)=>{
    const d=shift(start,i),items=byDay.get(d)||[]
    if(mode==='agenda'&&!items.length)return ''
    return '<section data-date="'+d+'" class="'+(d===today()?'now10 ': '')+(d<first||d>=next?'outside10':'')+'">'+
     action('day:'+d,month?Number(d.slice(8)):weekdays[((new Date(d).getUTCDay()+6)%7)]+' '+pretty(d),'class="date10" aria-label="'+pretty(d)+'"')+
     (month?items.slice(0,2).map(t=>action('open:'+t.id,(z.day(t.due_at)<d?'←':z.clock(t.due_at))+' '+e(t.title),'title="'+e(t.title)+'" class="chip10 '+(t.duration_minutes?'green10':'')+'"')).join('')+
      (items.length>2?action('day:'+d,'+'+(items.length-2),'class="more10"'):''):items.map(t=>agendaItem(t,d)).join(''))+
     (write?action('new:'+d,'+','class="add10" aria-label="Dodaj spotkanie '+pretty(d)+'"'):'')+'</section>'
   }).join('')+(mode==='agenda'&&![...byDay.keys()].some(d=>d>=start&&d<shift(start,30))?'<p>Brak terminów przez 30 dni.</p>':'')+
   '</div><div class="tools9 foot10"><input type="date" aria-label="Wybierz dzień" data-key="date" value="'+date+'">'+select('kind','Typ',{'':'Wszystkie wpisy',meeting:'Spotkania',task:'Zadania'})+select('zone','Strefa',Object.fromEntries(zones.map(v=>[v,v])))+action('reload',icon('sync')+'Odśwież','aria-label="Odśwież"')+'</div>'
 }
 function detail(t){
  if(!t)return '<p>Brak dostępu do wpisu.</p><a href="#calendar">Wróć do kalendarza</a>'
  const d=z.day(t.due_at),meeting=!!t.duration_minutes
  const metric=(label,v)=>'<div>'+label+'<b>'+e(v)+'</b></div>'
  const line=(label,v)=>'<div class="meta10"><span>'+label+'</span>'+v+'</div>'
  return '<div class="crumb7"><a href="'+(s.planBack||'#calendar')+'">‹　'+(s.planBack==='#plan'?'Zadania':'Kalendarz')+'</a> / '+(meeting?'Spotkanie':'Zadanie')+(write?action('edit:'+id,'✎　Edytuj'):'')+'</div>'+
  '<div class="title9"><h2>'+e(t.title)+'</h2><span class="pill7 p-running">'+(t.completed_at?'Zakończone':'Zaplanowane')+'</span></div>'+
  '<div class="numbers7">'+metric(meeting?'Początek':'Termin',z.stamp(t.due_at))+(meeting?metric('Koniec',z.stamp(end(t)))+metric('Czas',t.duration_minutes+' min'):'')+metric('Strefa',f.zone)+'</div>'+
  '<div class="split9"><section><h2>Szczegóły</h2>'+line(icon('user')+' Prowadzący',avatar(t))+line(icon('link')+' Miejsce',e(t.location||'—'))+
  line(icon('contacts')+' Klient',t.contact_id?'<a href="#contacts/'+t.contact_id+'">'+e(t.client||'Kontakt')+'</a>':'—')+
  (t.opportunity_id?line('Sprzedaż','<a href="#deal/'+t.opportunity_id+'">Otwórz szansę</a>'):'')+
  '<h2>Plan dnia</h2>'+dayRows(d,rows).filter(v=>!v.completed_at||v.id===id).map(v=>agendaItem(v,d)).join('')+'</section>'+
  '<section class="info9"><h2>'+(meeting?icon('conversations')+' Zaproszenia':'Zadanie')+'</h2>'+
  (meeting?((write&&!t.completed_at?'<label>Adres uczestnika<input type="email" placeholder="marta@example.org" required maxlength="254"></label>':'')+
  '<p>'+icon('info')+' Zapis terminu nie wysyła zaproszeń.</p><div class="buttons10">'+action('ics','↓　Pobierz ICS')+(write&&!t.completed_at?action('invite',icon('conversations')+' Przygotuj e-mail','class="go"'):'')+'</div>'):'')+
  (write?'<div class="buttons10 finish10">'+action('complete:'+id,t.completed_at?'Otwórz ponownie':'Wykonano')+(!t.completed_at?action('move:'+id,'Przełóż'):'')+'</div>':'')+'</section></div>'
 }
 function draw(){
  if(!dead)view.innerHTML=id?detail(find(id)):list?taskList():board()
 }
 const error=err=>({403:'Brak uprawnień do zmiany tego wpisu.',409:'Wpis zmienił się lub jest zamknięty. Sprawdź aktualną wersję.',400:'Sprawdź dane i uprawnienia wykonawcy do skrzynki.'})[err.code]||'Nie potwierdzono operacji. Odśwież dane.'
 async function load(message=''){
  view.inert=true
  try{
   team=(await api('sales/assignees/')).results
   const data=new Map()
   let total,offset=0
   do{
    const r=await api('tasks/?plan=1&completed=all&offset='+offset)
    if(dead)return
    if(total!==undefined&&total!==r.count)throw {code:409}
    total=r.count
    r.results.forEach(t=>data.set(t.id,t))
    if(!r.results.length)break
    offset+=r.results.length
   }while(offset<total)
   if(total!==data.size)throw {code:409}
   rows=[...data.values()]
   draw();note(message)
  }catch(err){note(error(err));view.innerHTML=action('reload','Odśwież')}
  finally{view.inert=false}
 }
 async function save(t,data,modal){
  if(!write||busy||dead)return
  busy=true;view.inert=true
  if(modal)modal.inert=true
  try{
   const r=await api(t?'tasks/'+t.id+'/':'tasks/',t?'PATCH':'POST',t?{...data,revision:t.revision}:data)
   if(dead)return
   modal?.close()
   if(r.duration_minutes&&!t){
    s.planBack='#calendar';f.date=z.day(r.due_at);location.hash='meeting/'+r.id;return
   }
   await load(t?.duration_minutes&&data.due_at?'Zapisano. Poinformuj uczestników o zmianach osobno.':'Zapisano.')
  }catch(err){
   if(modal&&err.code!==409)modal.querySelector('[role=alert]').textContent=error(err)
   else{modal?.close();await load(error(err))}
  }finally{busy=false;view.inert=false;if(modal)modal.inert=false}
 }
 function edit(t,day,move=false){
  if(!write||busy)return
  const meeting=t?!!t.duration_minutes:!list
  const start=t?z.local(t.due_at):day+'T10:00'
  const assigned=t?.owner_id||team.find(p=>p.user__username===user.username)?.user_id||''
  const modal=document.createElement('dialog')
  dialog=modal;modal.className='dialog7 form9 edit10'
  modal.innerHTML='<form><h2>'+(move?'Przenieś termin':(t?'Edytuj':'Dodaj')+(meeting?' spotkanie':' zadanie'))+'</h2>'+
   (move?'<p>'+e(t.title)+' · '+z.stamp(t.due_at)+'</p>':'<label>Tytuł<input name="title" maxlength="200" required value="'+e(t?.title||'')+'"></label><label>Wykonawca<select name="owner_id" required><option value="">Wybierz osobę</option>'+options(owners(),assigned)+'</select></label>')+
   '<label>Początek · '+e(f.zone)+'<input type="datetime-local" name="start" required value="'+start+'"></label>'+
   (meeting?'<label>Koniec<input type="datetime-local" name="end" required value="'+(t?z.local(end(t)):day+'T11:00')+'"></label>':'')+
   (!move&&meeting?'<label>Miejsce lub URL<input name="location" maxlength="200" value="'+e(t?.location||'')+'"></label>':'')+
   (!t?'<label>Znajdź klienta<input name="query" type="search" maxlength="160"></label><label>Kontakt<select name="contact_id"><option value="">Bez kontaktu</option></select></label>':'')+
   '<div role="alert"></div><div class="line7"><button type="button">Anuluj</button><button class="go">Zapisz</button></div></form>'
  area.append(modal)
  const form=modal.querySelector('form'),fields=form.elements,msg=form.querySelector('[role=alert]')
  let seq=0,timer,key,last
  if(!t)fields.query.oninput=()=>{
   clearTimeout(timer)
   const n=++seq
   fields.contact_id.innerHTML='<option value="">Bez kontaktu</option>'
   if(fields.query.value.trim())timer=setTimeout(async()=>{
    try{
     const r=await api('contacts/?limit=50&q='+encodeURIComponent(fields.query.value.trim()))
     if(n===seq)fields.contact_id.innerHTML+=options(Object.fromEntries(r.results.map(c=>[c.id,[c.company,c.name,c.email].filter(Boolean).join(' · ')])),'')
    }catch(err){msg.textContent=error(err)}
   },200)
  }
  if(meeting)fields.start.onchange=()=>{
   try{fields.end.value=z.local(z.parse(fields.start.value)+(t?.duration_minutes||60)*60000)}catch{}
  }
  form.querySelector('button').onclick=()=>modal.close()
  modal.onclose=()=>{clearTimeout(timer);modal.remove()}
  modal.oncancel=ev=>{if(busy)ev.preventDefault()}
  form.onsubmit=ev=>{
   ev.stopPropagation();ev.preventDefault()
   try{
    const stamp=z.parse(fields.start.value),finish=meeting?z.parse(fields.end.value):stamp
    if(meeting&&(finish<=stamp||finish-stamp>86400000))throw Error('Koniec musi być po początku, maksymalnie 24 godziny później.')
    const owner=move?t.owner_id:Number(fields.owner_id.value)
    const data={due_at:new Date(stamp).toISOString()}
    if(!move){
     data.title=fields.title.value.trim()
     if(!data.title)throw Error('Wpisz tytuł.')
     if(owner!==t?.owner_id)data.owner_id=owner
     if(fields.location)data.location=fields.location.value.trim()
    }
    if(meeting)data.duration_minutes=(finish-stamp)/60000
    if(fields.contact_id?.value)data.contact_id=fields.contact_id.value
    if(fields.query?.value.trim()&&!data.contact_id)throw Error('Wybierz kontakt lub wyczyść wyszukiwanie.')
    if(rows.some(v=>!v.completed_at&&v.id!==t?.id&&v.owner_id===owner&&v.duration_minutes&&Date.parse(v.due_at)<Math.max(stamp+1,finish)&&end(v)>stamp)&&!confirm('Wykonawca ma już spotkanie w tym czasie. Zapisać mimo nakładania?'))return
    if(t&&Date.parse(t.due_at)!==stamp&&!confirm('Przenieść z '+z.stamp(t.due_at)+' na '+z.stamp(stamp)+'?'))return
    if(!t){
     const payload=JSON.stringify(data)
     if(payload!==last){last=payload;key=crypto.randomUUID()}
     data.request_key=key
    }
    save(t,data,modal)
   }catch(err){msg.textContent=err.message}
  }
  modal.showModal()
 }
 async function invite(t){
  const email=$('input[type=email]')
  if(!write||!email?.reportValidity()||busy)return
  busy=true;view.inert=true
  try{
   const recipient=email.value.trim()
   const state=s.studio??={pending:Promise.resolve(),draft:null}
   await state.pending
   if(dead)return
   if(state.draft?.dirty||state.draft?.unknown||state.draft?.conflict){note('Sprawdź otwarty szkic w Poczcie przed przygotowaniem zaproszenia.');return}
   const boxes=await api('mailboxes/')
   if(dead)return
   const box=boxes.find(b=>b.active!==false)
   if(!box){note('Brak aktywnej skrzynki.');return}
   const draft={id:crypto.randomUUID(),mailbox_id:box.id,revision:0,subject:'Zaproszenie · '+t.title,
    text:'Zapraszam na spotkanie „'+t.title+'”.\n'+z.stamp(t.due_at)+' – '+z.stamp(end(t))+' ('+f.zone+')'+(t.location?'\nMiejsce: '+t.location:''),
    language:'pl',purpose:'correspondence',cc:[],bcc:[],extra_to:[],recipient,attachments:[],dirty:true}
   state.draft=draft;s.drafts.set('studio',draft);location.hash='compose'
  }catch(err){note(error(err))}finally{busy=false;view.inert=false}
 }
 function complete(t){
  if(confirm(t.completed_at?'Otworzyć ponownie?':'Oznaczyć „'+t.title+'” jako wykonane?'))save(t,{completed:!t.completed_at})
 }
 view.onchange=ev=>{
  const b=ev.target,{key,complete:k}=b.dataset
  if(k){b.checked=!b.checked;complete(find(k));return}
  if(!key)return
  if(key==='date'&&(!b.value||b.value<'0002-01-01'||b.value>'9998-12-31')){b.value=f.date;return}
  f[key]=b.value;f.offset=0
  if(key==='zone')z=calendar(f.zone)
  draw();$('[data-key='+key+']')?.focus({preventScroll:true})
 }
 view.onclick=ev=>{
  if(busy)return
  const btn=ev.target.closest('button[data-act]')
  if(!btn){if(ev.target.matches('section[data-date]')){if(matchMedia('(max-width:680px)').matches){f.date=ev.target.dataset.date;f.mode='day';draw()}else edit(null,ev.target.dataset.date)};return}
  const [a,k]=btn.dataset.act.split(':'),t=find(k||id)
  note('')
  if(a==='reload'){load();return}
  if(a==='open'){if(!id)s.planBack=page;location.hash='meeting/'+k;return}
  if(a==='new'){edit(null,k);return}
  if(a==='edit'||a==='move'){edit(t,null,a==='move');return}
  if(a==='complete'){complete(t);return}
  if(a==='invite'){invite(t);return}
  if(a==='ics'){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([ics(t)],{type:'text/calendar;charset=utf-8'}))
   link.download='spotkanie.ics';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);return
  }
  if(a==='page')f.offset=Number(k)
  if(a==='scope'){f.scope=k;f.offset=0}
  if(a==='mode')f.mode=k
  if(a==='day'){f.date=k;f.mode='day'}
  if(a==='today')f.date=today()
  if(a==='prev'||a==='next'){
   const n=a==='prev'?-1:1
   f.date=f.mode==='month'?shift(f.date.slice(0,8)+'01',n===1?32:-1).slice(0,8)+'01':shift(f.date,n*({week:7,day:1,agenda:30}[f.mode]))
  }
  if(f.date<'0002-01-01'||f.date>'9998-12-31')f.date=today()
  draw()
  if(a==='page')$('.text10')?.focus()
  else view.querySelector('[data-act="'+btn.dataset.act+'"]')?.focus({preventScroll:true})
 }
 if(!id){search.value=f.q;search.oninput=()=>{f.q=search.value;f.offset=0;draw()}}
 else search.onfocus=()=>{location.hash='search'}
 const create=desk.querySelector('.create10')
 if(create)create.onclick=()=>edit(null,list?today():id&&find(id)?z.day(find(id).due_at):f.date)
 if(s.newTask11&&list){s.newTask11=false;load().then(()=>{if(!dead&&team.length)edit(null,today())})}
 else load()
 return ()=>{dead=true;dialog?.close()}
}

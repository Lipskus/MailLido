import {conflicts,intervals} from './ical.js'

const pages={
 '#integrations':['hooks','Połączenia','Nowy webhook','Webhooki','Nazwa','Zdarzenie','Stan'],
 '#api-keys':['keys','Dostęp API','Nowy klucz','Klucze API','Nazwa','Ważny do','Stan'],
 '#external-calendars':['calendars','Kalendarze','Importuj ICS','Kalendarze zewnętrzne','Kalendarz','Terminy','Kolizje']
}
export const section12=h=>Object.hasOwn(pages,h)?'Integracje':''
const states={active:'Aktywny',paused:'Wstrzymany',new:'Do testu',expired:'Wygasł',revoked:'Cofnięty'}
const events={contacts:'Kontakty',deals:'Szanse'}
const scopes={deals:'Liczba szans',contacts:'Liczba kontaktów'}
const date=t=>new Date(t).toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'})
const day=t=>date(t).slice(0,5)
const time=t=>new Date(t).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
const stamp=t=>t?day(t)+', '+time(t):'Jeszcze nie'
const range=([a,b])=>time(a)+'–'+(date(a)===date(b)?'':date(b)+' ')+time(b)
const expiry=r=>date(r.expires*1000)
const status=n=>n?'HTTP '+n:'Brak odpowiedzi'
export function connections(area,s,page){
 const [kind,,add,title,...head]=pages[page],keys=kind==='keys',calendar=kind==='calendars'
 const {api,esc:e,icon,admin,user}=s,desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 const writable=admin||calendar&&user.role!=='viewer'
 const button=(op,label,primary=false)=>'<button type="button" data-con="'+op+'" class="'+(primary?'go':'')+'">'+label+'</button>'
 const top=desk.querySelector('.top4 .go')
 if(top)top.outerHTML=writable?button('create',icon('plus')+add,true):''
 const create=desk.querySelector('[data-con=create]')
 area.innerHTML='<nav class="mtabs">'+Object.entries(pages).map(([hash,v])=>'<a href="'+hash+'" '+(hash===page?'aria-current="page"':'')+'>'+v[1]+'</a>').join('')+'</nav><div class="body7 sales9 ux11 ux12"><div role="status" class="note9"></div><div class="view12">Ładowanie…</div></div>'
 const view=area.querySelector('.view12'),note=t=>area.querySelector('.note9').textContent=t
 let items=[],targets=[],selected,current,modal,busy=false,dead=false
 const field=(label,value)=>'<div class="field11"><b>'+label+'</b><span>'+e(String(value))+'</span></div>'
 const actions=html=>'<div class="buttons10">'+html+'</div>'
 const pill=(t,active=false,warn=false)=>'<span class="pill7 '+(active?'p-running':warn?'warn12':'')+'">'+e(String(t))+'</span>'
 function details(r,overlap){
  if(calendar)return field('Kierunek','ICS → MailLido')+field('Widoczność','Tylko zajętość')+field('Ostatni import',stamp(r.updated))+field('Terminy',r.slots.length)+
   '<h3>Kolizje</h3>'+([...overlap].map(([slot,names])=>'<p class="warn12">'+day(slot[0])+', '+range(slot)+' · '+e(names.join(', '))+'</p>').join('')||'<p>Brak kolizji z innymi kalendarzami.</p>')+
   (writable?actions(button('replace',icon('sync')+'Aktualizuj',true)+button('remove','Odłącz')):'')
  if(keys)return field('Właściciel',r.owner)+field('Identyfikator',r.id.slice(0,8))+field('Utworzono',date(r.created))+field('Ostatnie użycie',stamp(r.used))+field('Ważny do',expiry(r))+
   '<div class="grants12"><h3>Zakres dostępu</h3>'+Object.entries(scopes).map(([k,label])=>'<div class="scope12">'+(r.scopes.includes(k)?'<b aria-label="Tak">✓</b>':'<span aria-label="Nie">—</span>')+label+'</div>').join('')+'</div>'+
   (r.state==='active'?actions(button('rotate',icon('sync')+'Wymień',true)+button('revoke','Unieważnij')):field('Stan',states[r.state]))+
   '<div class="endpoint12"><h3>Prywatne API</h3><code>GET /api/v1/summary/</code></div>'
  return field('Odbiorca',r.target)+field('Właściciel',r.owner)+field('Zdarzenie',events[r.event])+field('Dane',scopes[r.event])+
   '<code>'+e(JSON.stringify({event:r.event,count:3,test:true}))+'</code>'+
   actions(button('test','▶　Testuj',true)+(r.state==='new'?'':r.state==='active'?button('pause',icon('pause')+'Wstrzymaj'):button('enable','Włącz'))+button('remove',icon('trash')+'Usuń'))+
   '<h3>Historia prób</h3>'+(r.history.map(a=>'<div class="log12" title="'+e(a.id)+'"><span>'+stamp(a.at)+'</span><span>'+(a.test?'Test':'Wysyłka')+'</span><span>'+status(a.status)+'</span></div>').join('')||'<p>Wykonaj test na fikcyjnych danych przed włączeniem.</p>')+
   (r.state==='active'?actions(button('send','Wyślij bieżący wynik')):'')
 }
 function draw(){
  const q=search.value.toLowerCase().trim()
  const rows=items.filter(r=>[r.name,r.target,events[r.event],states[r.state],r.id].join(' ').toLowerCase().includes(q))
  current=rows.find(r=>r.id===selected)||rows[0]
  const hits=new Map(calendar?rows.map(r=>[r,conflicts(r,items)]):[])
  const list=rows.map(r=>'<button class="entry11 '+(r===current?'active11':'')+'" data-row="'+r.id+'" aria-pressed="'+(r===current)+'"><span><b>'+e(r.name)+'</b>'+(keys?'<small>'+r.id.slice(0,8)+'</small>':'')+'</span><span>'+(calendar?r.slots.length:keys?expiry(r):events[r.event])+'</span>'+
   (calendar?pill(hits.get(r).size,false,!!hits.get(r).size):pill(states[r.state],r.state==='active'))+'</button>').join('')
  const upcoming=calendar&&current?current.slots.filter(t=>Date.parse(t[1])>Date.now()):[]
  const dates=calendar&&current?'<h3>Najbliższe terminy</h3>'+(upcoming.map(slot=>'<div class="slot12"><b>'+day(slot[0])+'</b><span>'+range(slot)+'</span><span>'+icon('clock')+' Zajęty</span>'+(hits.get(current).has(slot)?pill('Kolizja',false,true):'')+'</div>').join('')||'<p>Brak nadchodzących terminów.</p>'):''
  view.innerHTML='<div class="cols11 '+kind+'"><section><h2>'+title+'</h2><div class="entry11 heads11">'+head.map(t=>'<b>'+t+'</b>').join('')+'</div>'+
   (list||'<p class="empty9">'+(q?'Brak wyników.':'Lista jest pusta.')+'</p>'+(!q&&writable?button('create',add):''))+dates+'</section>'+
   (current?'<aside tabindex="-1" class="info9"><h2>'+e(current.name)+'</h2>'+details(current,hits.get(current))+'</aside>':'')+'</div>'
 }
 function lock(on){
  busy=on
  if(create)create.disabled=on
  view.inert=on;search.disabled=on
  if(modal?.open&&!modal.querySelector('input[readonly]'))modal.inert=on
 }
 async function load(message=''){
  lock(true)
  try{
   const data=await api('integrations/?kind='+kind)
   if(dead)return
   items=data.items;targets=data.targets
   draw();note(message)
  }catch(err){
   if(dead)return
   view.innerHTML=err.code===403?'To miejsce jest dostępne dla administratora i właściciela.':button('retry','Ponów pobieranie')
   note(message||'Nie pobrano listy.')
  }finally{lock(false)}
 }
 function open(title,html){
  const el=document.createElement('dialog')
  el.className='dialog7 dialog12'
  el.innerHTML='<h2>'+title+'</h2>'+html
  area.append(el);modal=el
  el.oncancel=ev=>{if(busy)ev.preventDefault()}
  el.onclose=()=>{el.replaceChildren();el.remove()}
  el.querySelector('[data-close]').onclick=()=>el.close()
  el.showModal()
  return el
 }
 function reveal(secret){
  const el=open('Skopiuj klucz teraz','<p>Po zamknięciu nie wyświetlimy go ponownie. Wysyłaj jako Authorization: Bearer w prywatnym API.</p><input readonly aria-label="Klucz API"><div role="status"></div><div class="buttons10">'+button('copy','Kopiuj',true)+'<button data-close>Zamknij</button></div>')
  const field=el.querySelector('input')
  field.value=secret;field.select()
  el.querySelector('[data-con=copy]').onclick=async()=>{
   try{await navigator.clipboard.writeText(field.value);el.querySelector('[role=status]').textContent='Skopiowano.'}
   catch{field.select();el.querySelector('[role=status]').textContent='Skopiuj zaznaczony tekst ręcznie.'}
  }
 }
 async function command(action,extra={}){
  if(busy||dead)return
  const editing=modal?.open
  lock(true)
  try{
   const result=await api('integrations/','POST',{kind,action,...(action==='create'?{}:{id:current.id,revision:current.revision}),...extra})
   if(dead)return
   modal?.close()
   selected=result.item?.id
   if(action==='create'||action==='rotate')search.value=''
   let msg=({remove:'Odłączono.',rotate:'Nowy klucz jest aktywny. Po sprawdzeniu unieważnij poprzedni.',revoke:'Klucz został unieważniony.',replace:'Zaktualizowano kalendarz.'})[action]||'Zapisano.'
   if(action==='test'||action==='send')msg='Wynik próby · '+status(result.item.history[0].status)
   if(result.secret)reveal(result.secret)
   await load(msg)
  }catch(err){
   if(dead)return
   if(err.code===400&&editing){modal.querySelector('[role=alert]').textContent='Sprawdź zakres i poprawność pól.';return}
   modal?.close()
   await load(err.code===409?'Dane zmieniły się. Sprawdź aktualny stan.':err.code===403?'Brak uprawnień.':'Nie potwierdzono operacji. Sprawdź listę przed ponowieniem.')
  }finally{lock(false)}
 }
 function editor(action){
  const fresh=action==='create'
  if(!writable||busy)return
  if(!calendar&&!keys&&!targets.length){
   open('Brak odbiorców','<p>Administrator serwera musi najpierw ustawić MAILLIDO_WEBHOOKS. Do panelu trafią wyłącznie nazwy odbiorców.</p><button data-close>Zamknij</button>');return
  }
  const opts=entries=>Object.entries(entries).map(([v,label])=>'<option value="'+e(v)+'">'+e(label)+'</option>').join('')
  const fields=calendar?'<label>Plik ICS<input required type="file" accept=".ics,text/calendar"></label><p>Import jednokierunkowy. Tylko zajętość, bez osób i tytułów. Czas bez strefy interpretujemy lokalnie. '+(fresh?'':'Poprzednie terminy zostaną zastąpione.')+'</p><div role="status"></div>':
   keys?'<fieldset><legend>Zakres dostępu</legend>'+Object.entries(scopes).map(([v,label])=>'<label class="check12"><input type="checkbox" name="scopes" value="'+v+'" '+(!fresh&&current.scopes.includes(v)?'checked':'')+'>'+label+'</label>').join('')+'</fieldset><label>Ważność w dniach<input type="number" name="days" required min="1" max="365" value="90"></label>'+(fresh?'':'<p>Poprzedni klucz działa do wygaśnięcia lub ręcznego unieważnienia.</p>'):
   '<label>Odbiorca<select required name="target">'+opts(Object.fromEntries(targets.map(t=>[t,t])))+'</select></label><label>Dane<select name="event">'+opts(scopes)+'</select></label><p>Nowy webhook wymaga testu. Wynik wysyłasz ręcznie.</p>'
  const el=open(fresh?add:keys?'Wymień klucz':'Aktualizuj kalendarz','<form>'+(fresh?'<label>Nazwa<input name="name" required maxlength="80"></label>':'')+fields+'<div role="alert"></div><div class="buttons10"><button type="button" data-close>Anuluj</button><button class="go" '+(calendar?'disabled':'')+'>'+(calendar?'Importuj':keys?'Utwórz klucz':'Zapisz')+'</button></div></form>')
  const form=el.querySelector('form'),alert=form.querySelector('[role=alert]')
  let slots
  if(calendar){
   const file=form.querySelector('[type=file]'),save=form.querySelector('.go'),summary=form.querySelector('[role=status]')
   file.onchange=async()=>{
    slots=null;save.disabled=true;summary.textContent='';alert.textContent=''
    const f=file.files[0]
    if(!f)return
    try{
     if(f.size>2000000)throw Error()
     const parsed=intervals(await f.text())
     if(f!==file.files[0])return
     slots=parsed
     const hits=conflicts({slots,id:fresh?null:current.id},items)
     summary.textContent='Terminy: '+slots.length+' · kolizje: '+hits.size
     save.disabled=false
    }catch{alert.textContent='Wybierz prawidłowy ICS do 2 MB z maksymalnie 500 pojedynczymi terminami z początkiem i końcem. Serie wymagają rozwinięcia.'}
   }
  }
  form.onsubmit=ev=>{
   ev.stopPropagation();ev.preventDefault()
   const data=new FormData(form),extra=Object.fromEntries(data)
   if(keys){
    extra.scopes=data.getAll('scopes')
    if(!extra.scopes.length){alert.textContent='Wybierz co najmniej jeden zakres.';return}
   }
   if(calendar){if(!slots)return;extra.slots=slots}
   command(action,extra)
  }
 }
 if(create)create.onclick=()=>editor('create')
 search.oninput=()=>{if(!busy&&items.length)draw()}
 view.onclick=ev=>{
  if(busy)return
  const row=ev.target.closest('[data-row]')
  if(row){
   selected=row.dataset.row;draw()
   if(innerWidth<900)view.querySelector('aside').focus()
   else view.querySelector('.active11').focus({preventScroll:true})
   return
  }
  const op=ev.target.closest('[data-con]')?.dataset.con
  if(op==='retry')return load()
  if(!op||!writable)return
  if(['rotate','create','replace'].includes(op))return editor(op)
  const prompt={revoke:'Unieważnić ten klucz?',remove:calendar?'Odłączyć kalendarz i usunąć jego terminy?':'Usunąć webhook z historią?',send:'Wysłać bieżącą liczbę do odbiorcy '+current.target+'?',test:'Wysłać fikcyjny test do odbiorcy '+current.target+'?'}[op]
  if(!prompt||confirm(prompt))command(op)
 }
 load()
 return ()=>{dead=true;modal?.close();modal?.remove()}
}

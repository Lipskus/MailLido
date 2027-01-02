import {library} from './library.js'
export const studioPages={'#compose':'Poczta','#materials':'Poczta','#templates':'Poczta'}
const labels={'#mail':'Odebrane','#compose':'Napisz','#materials':'Materiały','#templates':'Szablony'}
const languages={pl:'Polski',en:'Angielski',de:'Niemiecki',tr:'Turecki',ru:'Rosyjski',fr:'Francuski',lt:'Litewski',lv:'Łotewski',it:'Włoski',es:'Hiszpański',uk:'Ukraiński',nl:'Niderlandzki',cs:'Czeski',sk:'Słowacki',pt:'Portugalski'}
const size=n=>n<1048576?Math.ceil(n/1024)+' KB':(n/1048576).toFixed(1).replace('.',',')+' MB'
const fileData=f=>new Promise((resolve,reject)=>{
 if(!f||!f.size||f.size>5242880)return reject(Error('Wybierz plik do 5 MB.'))
 const reader=new FileReader()
 reader.onload=()=>resolve(reader.result.split(',')[1])
 reader.onerror=()=>reject(Error('Błąd odczytu pliku.'))
 reader.readAsDataURL(f)
})
const doc='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2h10l6 6v14H4zM14 2v7h6M8 13h8m-8 4h5"/></svg>'
const split=x=>x.split(/[,;\s]+/).filter(Boolean)
function blank(box){
 return {id:crypto.randomUUID(),mailbox_id:box,revision:0,subject:'',text:'',language:'pl',purpose:'correspondence',cc:[],bcc:[],extra_to:[],recipient:'',attachments:[]}
}
export function studio(area,s,page){
 const {api,esc,icon,clock}=s
 const write=s.user.role!=='viewer'
 const $=q=>area.querySelector(q),desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 const state=s.studio??={pending:Promise.resolve(),draft:null}
 let timer,cleanup,stopped=false,boxes=[]
 area.classList.add('studio')
 area.innerHTML='<nav class="mtabs">'+Object.entries(labels).filter(([hash])=>write||hash!=='#compose').map(([hash,label])=>'<a href="'+hash+'" '+(hash===page?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav><div class="notice6" role="alert"></div><div class="grid6">Ładowanie…</div>'
 const grid=$('.grid6')
 const warn=msg=>{if(!stopped)$('.notice6').textContent=msg}
 const error=e=>warn(e.code===409?'Konflikt wersji. Lokalna treść została zachowana.':e.code===403?'Brak uprawnień.':e.code===400?'Sprawdź dane, pliki i limity.':e.message==='API'?'Nie udało się wykonać operacji.':e.message)
 const options=(set,v)=>Object.entries(set).map(([k,t])=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(t)+'</option>').join('')
 const lang=v=>options(languages,v)
 const dirty=d=>{d.dirty=true;s.drafts.set('studio',d)}
 const serial=fn=>{
  const task=state.pending.then(fn)
  state.pending=task.catch(()=>{})
  return task
 }
 const path=d=>'drafts/'+d.id+'/'
 function payload(d){
  const {mailbox_id,recipient,extra_to,cc,bcc,subject,text,purpose,language}=d
  return {mailbox_id,recipient,extra_to,cc,bcc,subject,text,purpose,language}
 }
 function status(d){
  if(stopped||!$('.saved6')||state.draft!==d)return
  $('.saved6').textContent=d.conflict?'Konflikt wersji':d.dirty?'Niezapisane zmiany':d.updated_at?'✓  Zapisano '+clock(d.updated_at):''
  $('.fork6').hidden=!d.conflict
 }
 async function save(d){
  if(d.conflict||d.unknown||d.sent)throw Error('Sprawdź stan szkicu przed kolejną zmianą.')
  if(!d.dirty&&d.revision)return
  if(!d.mailbox_id)throw Error('Wybierz skrzynkę nadawczą.')
  const snap=JSON.stringify(payload(d))
  try{
   const fresh=await api(path(d),'PUT',{...payload(d),revision:d.revision,thread_id:d.thread_id||null,thread_revision:d.thread_revision??null})
   Object.assign(d,{revision:fresh.revision,updated_at:fresh.updated_at,attachments:fresh.attachments,dirty:snap!==JSON.stringify(payload(d))})
   if(!d.dirty&&s.drafts.get('studio')===d)s.drafts.delete('studio')
  }catch(e){if(e.code===409)d.conflict=true;throw e}
  finally{status(d)}
 }
 async function attach(d,change){
  await save(d)
  const fresh=await api(path(d)+'files/','POST',{revision:d.revision,...change})
  Object.assign(d,{revision:fresh.revision,attachments:fresh.attachments,updated_at:fresh.updated_at})
  status(d)
 }
 async function insert(item){
  const d=state.draft
  if(d?.unknown||d?.conflict)throw Error('Sprawdź stan szkicu w edytorze.')
  if(!d||!d.mailbox_id)throw Error('Najpierw wybierz skrzynkę w edytorze.')
  if(item.kind==='file'){
   if(!confirm('Dołączyć '+item.name+' v'+item.number+' do szkicu „'+(d.subject||'Bez tematu')+'”?'))return
   await serial(()=>attach(d,{library_id:item.id}))
  }else{
   if(item.language!==d.language)throw Error('Wybierz wersję w języku szkicu. Treść pozostaje bez zmian.')
   if((d.text||d.subject)&&!confirm('Zastąpić bieżący temat i treść kopią szablonu?'))return
   d.subject=item.subject;d.text=item.text;dirty(d)
   await serial(()=>save(d))
  }
  if(!stopped)location.hash='compose'
 }
 function uncertain(d){
  if(stopped)return
  grid.innerHTML='<div>Nie potwierdzono operacji. Nie ponawiaj bez sprawdzenia wyniku.<button>Sprawdź wysyłki</button><div class="history6"></div></div>'
  $('.history6').previousElementSibling.onclick=async()=>{
   try{
    const page=await api('outbox/?offset=0')
    const labels={accepted:'Przyjęte',queued:'W kolejce',blocked:'Zablokowane',failed:'Błąd',unknown:'Nieznany wynik',rejected:'Odrzucone',submitting:'Przekazywanie'}
    if(!stopped&&$('.history6'))$('.history6').innerHTML=page.results.filter(x=>x.subject===d.subject).map(x=>'<p>'+esc(x.subject)+' · '+esc(labels[x.state]||x.state)+'</p>').join('')||'Brak tego tematu na pierwszej stronie. Nie oznacza to niepowodzenia.'
   }catch(e){error(e)}
  }
 }
 function openEditor(d){
  if(stopped)return
  state.draft=d
  const address=(field,title,v)=>'<label class="field6" '+(!v.length?'hidden':'')+'><b>'+title+'</b><input type="email" multiple name="'+field+'" value="'+esc(v.join(', '))+'"></label>'
  grid.className='grid6 composing'
  grid.innerHTML=`<div class="paper6">
   <div class="line6"><h2>${d.thread_id?'Odpowiedź':'Nowa wiadomość'}</h2><span class="saved6" role="status"></span><button hidden class="fork6">Zapisz kopię tekstu</button></div>
   <label class="field6"><b>Od</b><select name="mailbox_id" ${d.thread_id?'disabled':''}>${options(Object.fromEntries(boxes.map(b=>[b.id,b.email||b.name])),d.mailbox_id)}</select></label>
   <div class="field6"><b>Do</b><div class="to6"><input type="email" multiple name="to" aria-label="Do" value="${esc([d.recipient,...d.extra_to].filter(Boolean).join(', '))}"><button aria-label="Usuń adres" hidden>×</button></div><button data-toggle="cc">DW</button><button data-toggle="bcc">UDW</button></div>
   ${address('cc','DW',d.cc)}${address('bcc','UDW',d.bcc)}
   <label class="field6"><b>Temat</b><input name="subject" maxlength="200" value="${esc(d.subject)}"></label>
   <div class="line6 tools6"><a href="#templates">${doc} Szablony ⌄</a><a href="#materials">${icon('box')} Materiały ⌄</a><select aria-label="Tryb edytora"><option>Tekst zwykły</option><option>Podgląd</option></select></div>
   <textarea aria-label="Wiadomość" name="text" maxlength="50000" placeholder="Napisz wiadomość…"></textarea>
   <div class="files6"></div><div class="line6 bottom6"><input hidden type="file" multiple><button data-add>${icon('clip')} Dodaj plik</button><button data-save>Zapisz szkic</button><button data-send class="go">${icon('campaigns')} Wyślij</button></div>
   <div class="limits6">Do 20 plików · 5 MB na plik · 7 MB łącznie</div>
  </div><div class="side6"><h2>Ustawienia</h2>
   <label class="field6">Cel<select name="purpose">${options({correspondence:'Korespondencja',marketing:'Marketing'},d.purpose)}</select></label>
   <label class="field6">Język<select name="language">${lang(d.language)}</select></label>
   <div class="line6 tracking6">${icon('shield')}<span></span>${icon('check')}</div>
   <h2>Szkice</h2><div class="drafts6"></div></div>`
  $('textarea').value=d.text
  status(d)
  const tracking=()=>$('.tracking6 span').textContent=d.purpose==='marketing'?'Marketing · kontrola odbiorcy':'Bez śledzenia'
  tracking()
  const refreshFiles=()=>{
   if(stopped||state.draft!==d||!$('.files6'))return
   $('.files6').innerHTML=d.attachments.map(f=>'<div class="line6">'+doc+'<a download href="/api/v1/attachments/'+encodeURIComponent(f.id)+'/">'+esc(f.name)+'</a><small>'+size(f.size)+'</small><button aria-label="Usuń załącznik">×</button></div>').join('')
   $('.files6').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>lock(()=>attach(d,{remove_id:d.attachments[i].id})))
  }
  refreshFiles()
  function changed(){
   clearTimeout(timer)
   dirty(d);status(d)
   timer=setTimeout(()=>serial(()=>save(d)).catch(error),1100)
  }
  grid.oninput=e=>{
   const {name,value}=e.target
   if(!name)return
   if(name==='to'){const a=split(value);d.recipient=a.shift()||'';d.extra_to=a}
   else if(['cc','bcc'].includes(name))d[name]=split(value)
   else d[name]=value
   tracking();changed()
  }
  const to=$('[name=to]'),remove=$('.to6 button')
  const compact=()=>{
   const single=split(to.value).length===1&&to.validity.valid
   remove.hidden=!single
   to.parentElement.classList.toggle('chip6',single)
   to.size=Math.min(48,to.value.length+1)
  }
  compact()
  to.onblur=compact
  to.onfocus=()=>to.parentElement.classList.remove('chip6')
  remove.onclick=()=>{to.value='';to.dispatchEvent(new Event('input',{bubbles:true}));compact();to.focus()}
  $('.tools6 select').onchange=e=>$('textarea').readOnly=!!e.target.selectedIndex
  grid.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>{
   const input=$('[name='+b.dataset.toggle+']')
   input.parentElement.hidden=false;input.focus()
  })
  async function lock(fn){
   clearTimeout(timer);grid.inert=true;warn('')
   try{await serial(fn)}catch(e){error(e)}
   finally{grid.inert=false;refreshFiles()}
  }
  $('.fork6').onclick=()=>{
   if(!confirm('Zapisać tekst i adresatów osobno, bez załączników?'))return
   const copy={...blank(d.mailbox_id),...payload(d)}
   dirty(copy);openEditor(copy);serial(()=>save(copy)).catch(error)
  }
  $('[data-save]').onclick=()=>lock(()=>save(d))
  const file=$('[type=file]')
  $('[data-add]').onclick=()=>file.click()
  const upload=files=>lock(async()=>{
   await save(d)
   for(const f of files){warn('Dodawanie: '+f.name);await attach(d,{name:f.name,data:await fileData(f)})}
   warn('')
  })
  file.onchange=()=>{if(file.files.length)upload([...file.files]);file.value=''}
  grid.ondragover=e=>{e.preventDefault();grid.classList.add('drop6')}
  grid.ondragleave=()=>grid.classList.remove('drop6')
  grid.ondrop=e=>{e.preventDefault();grid.classList.remove('drop6');upload([...e.dataTransfer.files])}
  $('[data-send]').onclick=()=>lock(async()=>{
   if(!d.recipient||!d.subject.trim()||!d.text.trim())throw Error('Uzupełnij adres, temat i treść.')
   const seen=new Set()
   const unique=list=>list.filter(x=>{const k=x.toLowerCase();if(seen.has(k))return false;seen.add(k);return true})
   const to=unique([d.recipient,...d.extra_to]),cc=unique(d.cc),bcc=unique(d.bcc)
   if(seen.size!==1+d.extra_to.length+d.cc.length+d.bcc.length){
    d.extra_to=to.slice(1);d.cc=cc;d.bcc=bcc;dirty(d);openEditor(d);await save(d)
    throw Error('Usunięto powtórzenia. Sprawdź adresy i widoczność odbiorców.')
   }
   if(seen.size>20||[...seen].some(a=>!/^\S+@[^@\s]+\.[^@\s]+$/.test(a)))throw Error('Sprawdź adresy. Limit 20 osób.')
   if(d.purpose==='marketing'&&seen.size>1)throw Error('Marketing do wielu osób wymaga kampanii.')
   if(!d.attachments.length&&/załącz|w zalacz/i.test(d.text)&&!confirm('Brak pliku. Kontynuować?'))return
   if(!confirm('Wyślij teraz?\nWidoczne adresy: '+[...to,...cc].join(', ')+'\nUDW: '+bcc.join(', ')+'\nPliki: '+d.attachments.map(f=>f.name).join(', ')))return
   await save(d)
   try{
    await api('correspondence/','POST',{...payload(d),draft_id:d.id,draft_revision:d.revision,request_key:d.id,...(d.thread_id?{thread_id:d.thread_id,revision:d.thread_revision}:{})})
   }catch(e){
    if(!e.code||e.code>=500||e.code===409){
     d.unknown=true;uncertain(d)
     throw Error('Nie ponawiaj bez sprawdzenia wyniku.')
    }
    throw e
   }
   d.sent=true;state.draft=null
   if(!stopped){openEditor(blank(d.mailbox_id));warn('Przekazano do kolejki wysyłki.')}
  })
  const panel=$('.drafts6')
  async function drafts(offset=0){
   const data=await api('drafts/?offset='+offset)
   if(!panel.isConnected)return
   const list=data.results.filter(x=>x.id!==d.id&&x.subject.toLowerCase().includes(search.value.toLowerCase()))
   panel.innerHTML=list.map(x=>'<button>'+doc+'<span><b>'+esc(x.subject||'Bez tematu')+'</b><small>'+esc(x.text)+'</small></span><time>'+clock(x.updated_at)+'</time></button>').join('')||'Brak innych szkiców.'
   panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>lock(async()=>{
    if(d.dirty)await save(d)
    const fresh=await api(path(list[i]));openEditor(fresh)
   }))
   for(const n of [offset-100,offset+100])if(n>=0&&n<data.count){
    const b=document.createElement('button');b.textContent=n>offset?'Dalej':'Wstecz';b.onclick=()=>drafts(n).catch(error);panel.append(b)
   }
  }
  search.oninput=()=>drafts().catch(error)
  drafts().catch(error)
 }
 async function start(){
  if(!write&&page==='#compose'){grid.textContent='Tylko odczyt';return}
  boxes=(await api('mailboxes/')).filter(b=>b.active!==false)
  await state.pending
  if(stopped)return
  if(!state.draft||state.draft.sent)state.draft=blank(boxes[0]?.id)
  const d=state.draft
  const add=desk.querySelector('.write5')
  if(add)add.onclick=async()=>{
   try{
    const current=state.draft
    if(current?.dirty)await serial(()=>save(current))
    if(page==='#compose')openEditor(blank(boxes[0]?.id))
    else location.hash='compose'
   }catch(e){error(e)}
  }
  if(page==='#compose'){
   if(!boxes.length){grid.innerHTML='<a href="/#mailboxes">Dodaj skrzynkę nadawczą</a>';return}
   if(d.unknown)return uncertain(d)
   if(!boxes.some(b=>b.id===d.mailbox_id)){grid.textContent='Skrzynka niedostępna. Wybierz Napisz, aby utworzyć inny szkic.';return}
   openEditor(d)
  }else cleanup=library(grid,{...s,write,options,lang,languages,doc,size,fileData,warn,error,insert,search},page==='#materials')
 }
 start().catch(e=>{grid.textContent='Nie można otworzyć widoku.';error(e)})
 return ()=>{stopped=true;clearTimeout(timer);cleanup?.();const d=state.draft;if(d?.dirty&&!d.conflict)serial(()=>save(d)).catch(()=>{})}
}
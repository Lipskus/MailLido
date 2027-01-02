import {accountForm,sender} from './box-forms.js'
const tabs={'#boxes':'Skrzynki','#box-add':'Dodaj','#box-sync':'Synchronizacja','#sender':'Nadawca','#domains':'Domeny'}
export const sectionB=h=>Object.hasOwn(tabs,h)?'Skrzynki i domeny':''
const protocols=['smtp','imap']
const domain=b=>b.email.split('@').pop().toLowerCase()
const stamp=t=>t?new Date(t).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—'
export function boxes(area,s,page){
 const {api,esc:e,icon}=s,desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 const top=desk.querySelector('.top4 .go')
 if(top)top.outerHTML=s.admin?'<a class="go" href="#box-add" data-new>'+icon('plus')+' Dodaj skrzynkę</a>':''
 if(!s.admin){area.textContent='Wymagany dostęp administratora.';return}
 const edit=page==='#box-add'&&s.editB
 s.editB=false
 const dns=s.dnsB??=new Map(),checked=new Set()
 area.innerHTML='<nav class="mtabs">'+Object.entries(tabs).map(([h,t])=>`<a href="${h}" ${h===page?'aria-current="page"':''}>${edit&&h===page?'Edytuj':t}</a>`).join('')+'</nav><div class="body7 sales9 ux11 ux12 uxB"><div role="status" class="note9"></div><div class="view12"></div></div>'
 const v=area.querySelector('.view12'),note=t=>area.querySelector('.note9').textContent=t
 const btn=(op,t,go=false)=>`<button type="button" class="${go?'go':''}" data-op="${op}">${t}</button>`
 const field=(k,t)=>`<div class="field11"><b>${k}</b><span>${e(String(t))}</span></div>`
 const pill=(t,good,warn)=>`<span class="pill7 ${good?'p-running':warn?'warn12':''}">${e(t)}</span>`
 const result=t=>!t?pill('Brak'):['passed','ok','success','synchronized','synced','completed','ready'].includes(t.status)?pill('OK',true):pill(['failed','sync_failed','error'].includes(t.status)?'Błąd':t.status,false,true)
 const grid=(title,left,right)=>`<div class="cols11"><section><h2>${title}</h2>${left}</section><aside class="info9">${right}</aside></div>`
 const control=data=>api('mailbox-control/','POST',data)
 let all=[],b,busy=false,dead=false,modal
 const path=()=> 'mailboxes/'+b.id+'/'
 const settings=()=>api(path()+'settings/')
 const matches=t=>t.toLowerCase().includes(search.value.trim().toLowerCase())
 const actions={}
 async function run(fn){
  if(busy||dead)return
  busy=v.inert=search.disabled=true
  v.setAttribute('aria-busy','true')
  note('Proszę czekać…')
  try{await fn()}
  catch(err){
   note(err.code===409?'Dane zmieniły się. Odśwież stronę.':err.code===403?'Brak dostępu lub błędne potwierdzenie.':err.code===400?'Sprawdź dane i stan skrzynki. Aktywacja wymaga dwóch udanych testów z ostatnich 24 godzin.':'Operacja nie powiodła się. Spróbuj ponownie.')
   if(!err.code&&err.message!=='stale')console.error(err)
  }finally{
   busy=v.inert=search.disabled=false
   v.removeAttribute('aria-busy')
   if(area.querySelector('.note9').textContent==='Proszę czekać…')note('')
  }
 }
 function dialog(auth){
  return new Promise(resolve=>{
   modal=document.createElement('dialog')
   modal.className='dialog7 dialog12'
   modal.innerHTML=`<form method="dialog"><h2>Wiadomość testowa</h2><p>Wyślij standardową wiadomość na adres ${e(b.email)} z zapisanymi ustawieniami?</p>${auth?'<label>Hasło<input name="password" type="password" required autocomplete="current-password"></label><label>Kod 2FA, jeśli włączony<input name="token" autocomplete="one-time-code"></label>':''}<div class="buttons10"><button value="cancel" formnovalidate>Anuluj</button><button value="send" class="go">Wyślij</button></div></form>`
   desk.append(modal)
   modal.firstChild.onsubmit=event=>event.stopPropagation()
   modal.onclose=()=>{
    const data=Object.fromEntries(new FormData(modal.firstChild))
    modal.remove()
    resolve(!dead&&modal.returnValue==='send'?data:null)
   }
   modal.showModal()
  })
 }
 actions.message=async()=>{
  if(s.guard){note('Najpierw zapisz zmiany.');return}
  if(!await dialog(false))return
  const data={request_key:crypto.randomUUID(),recipient:b.email,language:v.querySelector('[name=language]')?.value||'pl'}
  const send=()=>api(path()+'test-message/','POST',data)
  try{await send()}catch(err){
   if(err.message!=='reauthenticate')throw err
   const auth=await dialog(true)
   if(!auth)return
   if(!auth.token)delete auth.token
   await api('auth/reauthenticate/','POST',auth)
   if(dead)return
   await send()
  }
  note('Wiadomość testowa w kolejce.')
 }
 function list(){
  const test=(r,p)=>r.tests.find(t=>t.protocol===p)
  const rows=all.filter(r=>matches(r.name+' '+r.email))
  const left='<div class="entry11 heads11"><b>Skrzynka</b><b>SMTP</b><b>IMAP</b></div>'+rows.map(r=>`<div class="rowB"><input type="checkbox" data-mark="${r.id}" aria-label="Zaznacz ${e(r.email)}" ${checked.has(r.id)?'checked':''}><button class="entry11 ${b===r?'active11':''}" data-id="${r.id}" aria-pressed="${b===r}"><span><b>${e(r.email)}</b><small>${e(r.name)}</small></span>${protocols.map(p=>result(test(r,p))).join('')}</button></div>`).join('')+
   (rows.length?'<div class="buttons10">'+btn('batch','Testuj zaznaczone',true)+'</div>':'<p>Brak wyników</p>')
  v.innerHTML=grid('Konta pocztowe',left,`<h2>${e(b.name)} ${pill(b.active?'Aktywna':'Nieaktywna',b.active)}</h2>${field('Adres',b.email)}
   ${protocols.map((p,i)=>field(i?'Odbiór IMAP':'Wysyłka SMTP',({passed:'Działa',failed:'Błąd'})[test(b,p)?.status]||'Brak testu')).join('')}
   ${field('Synchronizacja',stamp(b.sync.map(t=>t.checked_at).filter(Boolean).sort().pop()))}${field('Limit dzienny',b.limit)}
   <div class="buttons10">${b.configured?btn('test',icon('playB')+' Testuj oba',true):''}${btn('edit',icon('pencilB')+' Edytuj')}${!b.active&&b.configured?btn('activate','Aktywuj'):''}</div>
   <h3>Diagnostyka</h3>${protocols.map(p=>{const t=test(b,p);return `<div class="log12"><b>${p.toUpperCase()}</b>${stamp(t?.checked_at)}${result(t)}</div>`+(t?.status==='failed'?`<p>${e(t.code)} · <a href="#box-sync">Synchronizacja i limity</a></p>`:'')}).join('')}
   ${b.active?btn('message','Wiadomość testowa'):''}`)
 }
 async function diagnose(rows){
  const targets=rows.filter(r=>r.configured)
  if(!targets.length)return note('Zaznacz skonfigurowane skrzynki.')
  if(targets.some(r=>r.active)&&!confirm('Nieudany test może wyłączyć aktywną skrzynkę. Kontynuować?'))return
  let errors=0
  for(const r of targets)for(const protocol of protocols){
   if(dead)return
   note(r.email+' · '+protocol.toUpperCase())
   try{Object.assign(r,await control({action:'test',mailbox:r.id,protocol}))
    if(!r.tests.some(t=>t.protocol===protocol&&t.status==='passed'))errors++
   }catch{errors++}
   list()
  }
  note('Testy zakończone. Błędy: '+errors+'. Pominięte skrzynki: '+(rows.length-targets.length)+'.')
 }
 actions.batch=()=>diagnose(all.filter(r=>checked.has(r.id)))
 actions.test=()=>diagnose([b])
 actions.edit=()=>{s.editB=true;location.hash='#box-add'}
 actions.activate=async()=>{
  Object.assign(b,await control({action:'activate',mailbox:b.id,version:b.configuration_version}))
  list();note('Skrzynka aktywna.')
 }
 function domains(){
  const d=domain(b),data=dns.get(d),groups=[...new Set(all.map(domain))]
  const members=name=>all.filter(r=>domain(r)===name)
  const rows=groups.filter(matches).map(name=>{
   const records=dns.get(name)?.records
   return `<button class="entry11 ${name===d?'active11':''}" data-id="${members(name)[0].id}"><span><b>${e(name)}</b></span><span>${members(name).length}</span>${!records?pill('Brak testu'):records.every(r=>r.status==='found')?pill('OK',true):pill('Uwaga',false,true)}</button>`
  })
  const status={found:'Wykryto',missing:'Brak',selector:'Podaj selektor',null_mx:'Brak odbioru',error:'Błąd DNS'}
  v.innerHTML=grid('Domeny nadawców','<div class="entry11 heads11"><b>Domena</b><b>Skrzynki</b><b>Stan</b></div>'+rows.join('')+'<h3>Skrzynki domeny</h3>'+members(d).map(r=>'<div class="mailB">'+icon('conversations')+e(r.email)+'</div>').join(''),
   `<h2>${e(d)}</h2><div class="lineB"><label>DKIM <input id="selectorB" maxlength="63" value="${e(data?.selector??'mail')}" aria-label="Selektor DKIM"></label>${btn('dns','Sprawdź DNS',true)}</div>${field('Ostatni pomiar',stamp(data?.at))}<h3>Rekordy DNS</h3>`+
   (data?data.records.map((r,i)=>`<div class="dnsRow"><details><summary>${r.key} ${pill(status[r.status],r.status==='found',r.status!=='found')}</summary><code>${e([r.name,...r.values].join('\n'))}</code></details>${'<button type="button" data-op="copy'+i+'" aria-label="Kopiuj '+(r.values.length?'wartość':'nazwę')+' '+r.key+'">'+icon('copyB')+'</button>'}</div>`).join('')+
   data.records.filter(r=>r.status==='missing').map(r=>`<p class="warn12">Brak rekordu ${r.key}.</p><code>${e(r.name)}</code>`).join(''):'<p>Podaj selektor DKIM dostawcy i sprawdź obecność rekordów SPF, DKIM, DMARC i MX.</p>'))
  data?.records.forEach((r,i)=>actions['copy'+i]=async()=>{await navigator.clipboard.writeText(r.values.join('\n')||r.name);note('Skopiowano.')})
  actions.dns=async()=>{
   const selector=v.querySelector('#selectorB').value.trim()
   dns.set(d,await control({action:'dns',mailbox:b.id,selector}))
   domains()
  }
 }
 function sync(cfg){
  const used=b.used,remaining=Math.max(0,b.limit-used)
  v.insertAdjacentHTML('beforeend',grid('Synchronizacja',
   '<div class="log12"><b>Folder</b><b>Ostatnia próba</b><b>Stan</b></div>'+
   (b.sync.map(r=>`<div class="log12"><b>${e(r.folder)}</b>${stamp(r.checked_at)}${result(r)}</div>`).join('')||'<p>Brak historii odbioru.</p>')+
   '<div class="buttons10">'+(b.active?btn('sync','Synchronizuj teraz',true):'<a href="#boxes">Aktywuj skrzynkę przed synchronizacją</a>')+'</div><h3>Połączenie</h3>'+
   protocols.map(p=>`<div class="log12"><b>${p.toUpperCase()}</b><span>${e(cfg[p]?.host||'—')}</span>${Number(cfg[p]?.port)||'—'}</div>`).join(''),
   `<h2>Limity wysyłki</h2><label class="field11">Limit dzienny<input type="number" min="1" max="10000" required value="${b.limit}"></label>
   ${field('Wykorzystano',used)}${field('Pozostało',remaining)}
   <div class="lineB"><progress value="${used}" max="${b.limit}"></progress>${Math.round(100*used/b.limit)}%</div>${btn('limit','Zapisz limit',true)}
   <h3>Szkice kampanii</h3>${cfg.draft_usage.map(r=>field(e(r.name),r.languages.join(' ').toUpperCase())).join('')||'Brak szkiców'}`))
  const input=v.querySelector('input')
  input.oninput=dirty
  actions.limit=async()=>{
   if(!input.checkValidity())return note('Wpisz liczbę całkowitą od 1 do 10 000.')
   Object.assign(b,await control({action:'limit',mailbox:b.id,version:b.configuration_version,previous:b.limit,limit:Number(input.value)}))
   if(dead)return
   s.guard=null;await show();note('Zapisano limit.')
  }
  actions.sync=async()=>{
   await api(path()+'sync/','POST',{})
   note('Synchronizacja w kolejce. Wróć tutaj po zakończeniu odbioru.')
  }
 }
 function dirty(){s.guard=()=>confirm('Porzucić niezapisane zmiany?')}
 async function show(){
  if(dead)return
  const ctx={s,v,b,btn,grid,field,result,actions,note,control,run,settings,path,dirty,dead:()=>dead}
  if(page==='#box-add'){
   if(edit&&!b)return note('Skrzynka niedostępna.')
   const cfg=edit?await settings():null
   if(!dead)accountForm(ctx,cfg)
   return
  }
  if(!b)return note('Brak dostępnych skrzynek. Dodaj skrzynkę lub sprawdź uprawnienia.')
  if(page==='#boxes')return list()
  if(page==='#domains')return domains()
  const cfg=await settings()
  if(dead)return
  v.innerHTML='<select aria-label="Skrzynka" class="chooseB">'+all.map(r=>`<option value="${r.id}" ${b===r?'selected':''}>${e(r.email)}</option>`).join('')+'</select>'
  if(page==='#sender')sender(ctx,cfg)
  else sync(cfg)
 }
 function pick(id){b=all.find(r=>r.id===id);s.boxB=id}
 v.onchange=({target:t})=>{
  if(t.matches('[data-mark]'))t.checked?checked.add(t.dataset.mark):checked.delete(t.dataset.mark)
  if(t.matches('.chooseB')){
   if(s.guard&&!s.guard()){t.value=b.id;return}
   s.guard=null;pick(t.value);v.innerHTML='';run(show)
  }
 }
 v.onclick=ev=>{
  const t=ev.target.closest('button')
  if(!t||busy)return
  if(t.dataset.id){
   pick(t.dataset.id);page==='#boxes'?list():domains()
   if(matchMedia('(max-width:899px)').matches)v.querySelector('aside').scrollIntoView()
  }else if(actions[t.dataset.op])run(actions[t.dataset.op])
 }
 if(page==='#boxes'||page==='#domains')search.oninput=()=>{if(b)page==='#boxes'?list():domains()}
 else search.oninput=()=>{
  const q=search.value.trim()
  if(!q)return
  const label=[...v.querySelectorAll('label,h2,h3,.log12,.field11')].find(t=>matches(t.textContent))
  label?.scrollIntoView({block:'center'})
  v.querySelector('.matchB')?.classList.remove('matchB')
  label?.classList.add('matchB')
 }
 if(page==='#box-add')desk.querySelectorAll('[href="#box-add"]').forEach(a=>a.onclick=ev=>{
  ev.preventDefault()
  if(!busy&&(!s.guard||s.guard())){s.guard=null;s.editB=false;location.reload()}
 })
 run(async()=>{
  if(page!=='#box-add'||edit){
   const [controlData]=await Promise.all([api('mailbox-control/'),api('mailboxes/')])
   all=controlData.items
   if(dead)return
   b=all.find(r=>r.id===s.boxB)||(edit?null:all[0])
   if(b)s.boxB=b.id
  }
  await show()
 })
 return ()=>{dead=true;s.guard=null;modal?.close();modal?.remove()}
}

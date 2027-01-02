import {maintenance} from './maintenance.js'
import {COPY,LANGUAGES,ERRORS} from './preferences-copy.js'
const pages={'#network':'Sieć','#tls':'TLS','#unsubscribe':'Rezygnacja','#health':'Stan systemu','#backups':'Kopie','#restore':'Odtwarzanie','#updates':'Aktualizacje'}
export const sectionD=h=>Object.hasOwn(pages,h)?'Usługi i utrzymanie':''
const stamp=t=>t?new Date(t).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—'

export function services(area,s,page){
 const {api,esc:e,user,icon}=s,desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 const top=desk.querySelector('.top4 .go')
 if(!s.admin){top?.remove();area.textContent='Wymagany dostęp administratora.';return}
 const btn=(key,t,go=false)=>`<button type="button" class="${go?'go':''}" data-service="${key}">${t}</button>`
 const field=(k,t)=>`<div class="field11"><b>${k}</b><span>${e(t)}</span></div>`
 const opts=(map,value)=>Object.entries(map).map(([k,t])=>`<option value="${k}" ${value===k?'selected':''}>${t}</option>`).join('')
 const grid=(left,right)=>`<div class="cols11"><section>${left}</section><aside class="info9" tabindex="-1">${right}</aside></div>`
 if(top)top.outerHTML=btn('refresh',icon('sync')+' Odśwież',true)
 const refresh=desk.querySelector('[data-service=refresh]')
 area.innerHTML='<nav class="mtabs">'+Object.entries(pages).map(([h,t])=>`<a href="${h}" ${h===page?'aria-current="page"':''}>${t}</a>`).join('')+`</nav><div class="body7 sales9 ux11 ux12 uxC uxD ${page.slice(1)}"><div role="status" class="note9"></div><div class="view12"></div></div>`
 const view=area.querySelector('.view12'),note=t=>area.querySelector('.note9').textContent=t
 let modal,busy=false,dead=false
 const actions={}
 function focus(){
  if(matchMedia('(max-width:899px)').matches){
   const panel=view.querySelector('aside')
   requestAnimationFrame(()=>{if(panel?.isConnected){panel.focus({preventScroll:true});panel.scrollIntoView()}})
  }
 }
 function dialog(title,content,submit ){
  return new Promise(resolve=>{
   if(dead)return resolve(null)
   const d=modal=document.createElement('dialog')
   d.className='dialog7 dialog12 teamDialog'
   d.innerHTML=`<h2>${e(title)}</h2><form method="dialog">${content}<div class="buttons10"><button value="cancel" formnovalidate>Anuluj</button><button value="save" class="go">${submit}</button></div></form>`
   const f=d.querySelector('form')
   f.onsubmit=ev=>ev.stopPropagation()
   d.onclose=()=>{
    const result=d.returnValue==='save'?Object.fromEntries(new FormData(f)):null
    d.replaceChildren();d.remove();modal=null
    resolve(dead?null:result)
   }
   desk.append(d);d.showModal()
  })
 }
 async function protectedCall(...args){
  try{return await api(...args)}catch(err){
   if(err.message!=='reauthenticate'||dead)throw err
   const auth=await dialog('Potwierdź tożsamość','<label>Hasło<input type="password" autocomplete="current-password" name="password" required></label>'+(user.mfa_enrolled?'<label>Kod 2FA<input name="token" autocomplete="one-time-code" required></label>':''),'Potwierdź')
   if(!auth)throw Error('cancel')
   try{await api('auth/reauthenticate/','POST',auth)}catch{throw Error('auth')}
   if(dead)throw Error('cancel')
   return api(...args)
  }
 }
 async function run(fn){
  if(busy||dead)return
  busy=view.inert=search.disabled=true
  if(refresh)refresh.disabled=true
  view.setAttribute('aria-busy','true');note('')
  try{await fn()}
  catch(err){
   if(dead||err.message==='cancel')return
   if([401,403].includes(err.code)){view.replaceChildren();note('Brak dostępu. Sprawdź sesję i uprawnienia.')}
   else note(err.message==='auth'?'Nie udało się potwierdzić tożsamości.':'Nie udało się potwierdzić wyniku. Sprawdź dane i odśwież stan przed kolejną próbą.')
  }finally{
   busy=view.inert=search.disabled=false
   if(refresh)refresh.disabled=false
   view.removeAttribute('aria-busy')
  }
 }
 const badge=(t,good=true)=>`<span class="pill7 ${good?'p-running':t==='Błąd'?'badD':'alertD'}">${e(t)}</span>`
 const row=(a,b,c,k='',cls='')=>{
  const tag=k?'button':'div'
  return `<${tag} class="rowC ${cls}" ${k?'type="button" data-service="'+k+'"':''}><span>${e(a)}</span><span>${e(b)}</span>${c}</${tag}>`
 }
 const head=(a,b,c='Stan')=>row(a,b,e(c),'','headC')
 const line=(a,v)=>`<div class="boxC"><b>${e(a)}</b>${v}</div>`
 const buttons=(...items)=>'<div class="buttons10">'+items.join('')+'</div>'
 const download=(name,value)=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
  link.download=name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 const filter=()=>{
  const q=search.value.trim().toLowerCase()
  view.querySelectorAll('section .rowC:not(.headC),section .boxC').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q))
 }
 search.oninput=filter
 let d,r,delivery,storage,boxes,tls,target,lang='pl',state=0,checks={}
 const ready=()=>r.configured&&r.initialized&&!r.paused
 const receiver=()=>ready()?'Gotowy':!r.configured?'Brak konfiguracji':!r.initialized?'Do inicjalizacji':'Pauza'
 const sending=()=>delivery.paused?'Pauza':delivery.enabled_by_operator?'Aktywna':'Wyłączona'
 const pulse=()=>stamp(d.heartbeats.find(h=>h.component==='recipient-sync')?.checked_at)
 const service='recipient-service/'
 async function loadData(){
  checks={}
  view.replaceChildren()
  if(page==='#tls')tls=await api('certificates/')
  else if(page==='#health'){
   [d,storage,boxes]=await Promise.all(['system/diagnostics/','system/storage/','mailboxes/'].map(p=>api(p)))
  }else if(page==='#backups')d=await api('system/diagnostics/')
  else [d,r,delivery]=await Promise.all(['system/diagnostics/',service,'system/delivery/'].map(p=>api(p)))
  if(!dead)render()
 }
 actions.refresh=loadData
 async function test(key){
  checks[key]=false
  try{
   const reply=await api(service+key+'/','POST')
   checks[key]=reply.ready?'Dostępne':'Połączono · pauza lub brak inicjalizacji'
  }finally{if(!dead)render()}
 }
 actions.test=()=>test('test')
 actions.https=()=>test('public-test')
 actions.setup=async()=>{
  const init=!r.initialized
  if(!await dialog('Odbiornik',init?'Zainicjalizować usługę publiczną?':'Pobrać zaległe zdarzenia bez wznawiania odbiornika?',init?'Inicjalizuj':'Pobierz'))return
  const result=await protectedCall(service+(init?'initialize/':'retry-paused/'),'POST')
  await loadData()
  note(result.status==='more_events_paused'?'Pozostały zdarzenia. Pobierz kolejną partię.':'Sprawdź aktualny stan odbiornika.')
 }
 function network(){
  const health={current:'Aktualne',disabled:'Wyłączone',not_observed:'Brak danych',stale_or_unavailable:'Nieaktualne'}[r.tracking_health]
  const result=k=>checks[k]===undefined?'—':badge(checks[k]||'Brak potwierdzenia',checks[k]==='Dostępne')
  return grid('<h2>Sieć i usługi publiczne</h2>'+head('Usługa','Typ')+
   row('Panel CRM','Prywatna',badge('Dostępny'))+row('Odbiornik','Publiczna',badge(receiver(),ready()),'','active11')+
   row('Pomiary','Linki',badge(health||'Brak danych',r.tracking_health==='current'))+
   '<h3>Synchronizacja</h3>'+line('Ostatni sygnał',pulse())+line('Wysyłka',badge(sending(),!delivery.paused&&delivery.enabled_by_operator))+line('Niepewne próby',d.uncertain_submissions),
   '<h2>Odbiornik</h2>'+field('Konfiguracja',r.configured?'Gotowa':'Brak')+field('Inicjalizacja',r.initialized?'Tak':'Nie')+
   field('Odbiór zdarzeń',ready()?'Aktywny':'Nieaktywny')+field('Pomiary',r.tracking_enabled?'Włączone':'Wyłączone')+
   buttons(btn('test',icon('sync')+' Test API',true),btn('https',icon('sync')+' Test HTTPS',true),r.configured&&!ready()?btn('setup',r.initialized?'Pobierz zaległości':'Inicjalizuj'):'')+
   '<h3>Wyniki testów</h3>'+line('API',result('test'))+line('HTTPS',result('public-test')))
 }
 const verbs={check:'Kontrola',renew:'Odnowienie',issue:'Wydanie',install:'Instalacja'}
 function certificates(){
  const item=tls.targets.find(x=>x.id===target)||tls.targets[0]
  target=item?.id
  const status=k=>badge(({valid:'Ważny',done:'Gotowe',succeeded:'Gotowe',failed:'Błąd',queued:'W kolejce',running:'W toku',expired:'Wygasł',missing:'Brak'})[k]||k,['valid','done','succeeded'].includes(k))
  return grid('<h2>Certyfikaty TLS</h2>'+head('Host','Metoda')+tls.targets.map((x,i)=>{
   actions['host'+i]=()=>{target=x.id;render();focus()}
   return row(x.hostname,({http01:'HTTP-01',dns_cloudflare:'DNS-01'})[x.method]||x.method,status(x.status),'host'+i,x===item?'active11':'')
  }).join('')+'<h3>Zadania</h3>'+(tls.jobs.map(j=>row(j.target==='core'?'Panel CRM':'Odbiornik',verbs[j.action]||j.action,status(j.status))+(j.error?line('Błąd',e(j.error)):'')).join('')||'Brak zadań'),
  (tls.cleanup_pending?'<p class="alertD">Wymagane usunięcie zaległego wpisu TXT.</p>':'')+(!item?'Brak hostów. Sprawdź konfigurację agenta TLS.':
   '<h2>'+e(item.hostname)+'</h2>'+(item.staging?'<p class="alertD">Środowisko testowe</p>':'')+
   field('Wystawca',item.issuer||'—')+field('Ważny do',item.expires_at?new Date(item.expires_at).toLocaleDateString('pl-PL'):'—')+field('Strefa',item.zone||'—')+
   (item.method==='dns_cloudflare'?field('Token Cloudflare',item.credential_configured?'Ustawiony':'Brak')+field('Wpis TXT',tls.cleanup_pending?'Do sprawdzenia':'Bez zaległości'):'')+
   buttons(btn('check',icon('sync')+' Sprawdź',true),['http01','dns_cloudflare'].includes(item.method)?btn(item.expires_at?'renew':'issue',item.expires_at?'Odnów':'Wydaj'):'')+
   '<h3>Konfiguracja</h3>'+buttons(item.method==='dns_cloudflare'?btn('token','Zmień token',true):'',btn('install','Własny certyfikat'))+
   (item.fingerprint?field('Odcisk',item.fingerprint):'')))
 }
 for(const action of [...Object.keys(verbs),'token'])actions[action]=async()=>{
  const token=action==='token',install=action==='install'
  const extra=action==='check'?{}:await dialog(tls.targets.find(x=>x.id===target).hostname,
   token?'<label>Token Cloudflare<input type="password" name="token" autocomplete="off" minlength="20" maxlength="200" required></label>':
   install?'<label>Certyfikat PEM<textarea name="certificate" maxlength="131072" required></textarea></label><label>Klucz prywatny PEM<textarea name="key" autocomplete="off" spellcheck="false" maxlength="32768" required></textarea></label>':verbs[action]+' certyfikatu TLS',token?'Zapisz':'Potwierdź')
  if(!extra)return
  await protectedCall('certificates/'+(token?'credential/':'jobs/'),'POST',token?{target,...extra}:{target,action,request_key:crypto.randomUUID(),...extra})
  await loadData()
  note(token?'Zapisano token.':'Przyjęto zadanie. Odśwież, aby sprawdzić wynik.')
 }
 function preview(){
  const [prompt,action,saved,already,close]=COPY[lang], [bad,hint]=ERRORS[lang]
  const languages=Object.fromEntries(Object.keys(COPY).map(k=>[k,LANGUAGES[k][0]]))
  return grid('<h2>Rezygnacja</h2><label class="inputD">Język<select name="lang">'+opts(languages,lang)+'</select></label><h3>Stan strony</h3>'+
   ['Pytanie','Potwierdzono','Link nieważny'].map((t,i)=>`<label class="choiceD"><input type="radio" name="state" value="${i}" ${state===i?'checked':''}>${t}</label>`).join('')+
   '<details '+(state>2?'open':'')+'><summary>Więcej stanów</summary>'+[3,4].map(i=>`<label class="choiceD"><input type="radio" name="state" value="${i}" ${state===i?'checked':''}>${i===3?'Już zapisano':'Anulowano'}</label>`).join('')+'</details><h3>Usługa publiczna</h3>'+line('Odbiornik',receiver())+line('Ostatni sygnał',pulse()),
   `<h2>Podgląd odbiorcy</h2><div class="previewD" lang="${lang}">${lang==="pl"?"<h3>Rezygnacja</h3>":""}<strong>${e([prompt,saved,bad,already,LANGUAGES[lang][2]][state])}</strong>${state?'<p>'+e(state===2?hint:close)+'</p>':buttons(btn('accept',e(action),true),btn('cancel',e(LANGUAGES[lang][1])))}</div><center>Podgląd nie zmienia decyzji odbiorcy.${buttons(btn('reset','Resetuj podgląd'))}</center>`)
 }
 actions.accept=()=>{state=1;render()}
 actions.cancel=()=>{state=4;render()}
 actions.reset=()=>{state=0;render()}
 function health(){
  const names={dispatch:'Wysyłka','mailbox-sync':'Skrzynki','recipient-sync':'Odbiornik'}
  const mb=storage.attachment_bytes/1048576,limit=storage.attachment_limit_mb
  const pct=mb*100/limit,errors=d.mailbox_sync.filter(m=>m.status==='sync_failed').length
  actions.report=()=>download('diagnostyka',{heartbeats:d.heartbeats.map(({component,status,checked_at})=>({component,status,checked_at})),uncertain:d.uncertain_submissions,errors,mb,limit})
  actions.settings=async()=>{
   const data=await dialog('Ustawienia zasobów',`<label>Limit załączników (MB)<input name="limit" type="number" min="1" max="1048576" required value="${limit}"></label><label>Retencja kosza (0 lub 7–3650 dni)<input name="days" type="number" min="0" max="3650" required value="${storage.trash_days}"></label>`,'Zapisz')
   if(!data)return
   if(+data.days&&+data.days<7)return note('Wybierz 0 lub co najmniej 7 dni.')
   await protectedCall('system/storage/','PUT',{trash_days:+data.days,attachment_limit_mb:+data.limit})
   await loadData();note('Zapisano ustawienia.')
  }
  return grid('<h2>Stan systemu</h2>'+head('Usługa','Ostatni sygnał')+d.heartbeats.map(h=>row(names[h.component],stamp(h.checked_at),badge(h.status==='current'?'OK':h.status==='stale'?'Opóźnienie':'Brak danych',h.status==='current'))).join('')+
   '<h3>Synchronizacja skrzynek</h3>'+(d.mailbox_sync.map(m=>row(boxes.find(b=>b.id===m.mailbox_id)?.name||'Skrzynka',m.folder,badge(m.status==='synchronized'?'OK':m.status==='sync_failed'?'Błąd':'Brak danych',m.status==='synchronized'))).join('')||'Brak danych'),
   '<h2>Zasoby</h2>'+field('Załączniki',mb.toLocaleString('pl-PL')+' MB')+field('Limit',limit.toLocaleString('pl-PL')+' MB')+
   `<label class="meterD"><progress max="100" value="${pct}"></progress>${pct.toLocaleString('pl-PL',{maximumFractionDigits:1})}%</label><h3>Alerty</h3>`+
   (errors?`<p class="alertD">${icon('warn')} Błędy synchronizacji · ${errors}</p>`:'')+(pct>=100?'<p class="alertD">Limit wyczerpany</p>':'')+field('Niepewne próby',d.uncertain_submissions)+buttons(btn('report',icon('download')+' Pobierz raport',true),user.role==='owner'?btn('settings','Ustawienia'):''))
 }
 function render(){
  if(dead)return
  const fn={'#network':network,'#tls':certificates,'#unsubscribe':preview,'#health':health}[page]
  view.innerHTML=fn?fn():maintenance({page,s,d,delivery,receiver,ready,sending,checks,actions,grid,head,line,row,field,badge,stamp,buttons,btn,dialog,protectedCall,loadData,render,download,note})
  filter()
 }
 view.onchange=ev=>{
  const el=ev.target
  if(el.name==='lang')lang=el.value
  else if(el.name==='state')state=+el.value
  else if(el.type==='file')return run(()=>actions.file(el))
  else return
  render();view.querySelector(el.name==='lang'?'[name=lang]':'input:checked')?.focus({preventScroll:true})
 }
 view.onclick=ev=>{
  const key=ev.target.closest('[data-service]')?.dataset.service
  if(key&&actions[key])run(actions[key])
 }
 if(refresh)refresh.onclick=()=>run(loadData)
 run(loadData)
 return ()=>{dead=true;search.oninput=null;modal?.close();modal?.remove()}
}

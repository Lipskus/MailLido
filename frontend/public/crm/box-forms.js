const protocols=['smtp','imap']
const languages={pl:'Polski',en:'Angielski',de:'Niemiecki',tr:'Turecki',ru:'Rosyjski',lt:'Litewski',lv:'Łotewski',it:'Włoski',fr:'Francuski',es:'Hiszpański',uk:'Ukraiński',nl:'Niderlandzki',cs:'Czeski',sk:'Słowacki',pt:'Portugalski'}

export function accountForm({s,v,b,btn,result,actions,note,control,run,path,dirty,dead},cfg){
 const {esc:e,api}=s
 const input=(key,title,val='',attr='')=>`<label>${title}<input name="${key}" value="${e(String(val))}" ${attr}></label>`
 function panel(p,i){
  const c=cfg?.[p]||{}
  return `<fieldset class="panelB"><h3>${i?'IMAP · odbiór':'SMTP · wysyłka'} <output id="${p}State"></output></h3>
   ${input(p+'host','Serwer',c.host,'required maxlength="253"')}
   <div class="pairB">${input(p+'port','Port',c.port||(i?993:465),'type="number" min="1" max="65535" required')}
   <label>Szyfrowanie<select name="${p}tls"><option value="implicit">TLS</option><option value="starttls" ${c.tls==='starttls'?'selected':''}>STARTTLS</option></select></label></div>
   ${input(p+'username','Login',c.username,'required maxlength="320" autocomplete="off"')}
   ${input(p+'password','Hasło','','type="password" maxlength="4096" autocomplete="new-password" '+(cfg?'placeholder="Bez zmiany"':'required'))}
   ${btn(p,'Testuj '+p.toUpperCase(),true)}</fieldset>`
 }
 v.innerHTML=`<form class="accountB"><h2>${cfg?'Edytuj':'Dodaj'} skrzynkę</h2>
 <div class="pairB">${input('email','Adres e-mail',cfg?.email,'type="email" required maxlength="254"')}${input('labelB','Nazwa',cfg?.name,'required maxlength="160"')}</div>
 <div class="lineB"><span>Dostawca</span> ${['SMTP + IMAP','Google','Microsoft 365'].map((t,i)=>`<label><input type="radio" name="preset" value="${i}" ${!i?'checked':''}> ${t}</label>`).join('')}</div>
 <div class="pairB">${protocols.map(panel).join('')}</div>
 <div class="lineB"><label><input type="checkbox" name="same"> Te same dane logowania</label>${btn('both','Testuj oba')}<button class="go">Zapisz nieaktywną</button></div>
 ${cfg?'<small>Po zmianie połączenia wpisz nowe hasło. Zapis wyłączy skrzynkę do ponownej aktywacji.</small>':''}</form>`
 const f=v.querySelector('form'),el=k=>f.elements.namedItem(k),state=p=>v.querySelector('#'+p+'State')
 function connection(p){
  const login=el('same').checked?'smtp':p
  return {host:el(p+'host').value.trim(),port:Number(el(p+'port').value),tls:el(p+'tls').value,username:el(login+'username').value,password:el(login+'password').value}
 }
 f.oninput=({target:t})=>{
  dirty()
  if(t.name==='preset'){
   const n=Number(t.value)
   for(const [i,p] of protocols.entries()){
    el(p+'host').value=[cfg?.[p]?.host||'',p+'.gmail.com',i?'outlook.office365.com':'smtp.office365.com'][n]
    el(p+'port').value=!n&&cfg?.[p]?.port|| (i?993:n===2?587:465)
    el(p+'tls').value=!n&&cfg?.[p]?.tls||(!i&&n===2?'starttls':'implicit')
    el(p+'password').value=''
   }
   note(n?'Ustawiono parametry serwerów. Wymagane logowanie hasłem obsługiwane przez dostawcę.':'')
  }
  for(const p of protocols){
   if(t.name.startsWith(p)||['same','preset','email'].includes(t.name)||el('same').checked)state(p).textContent=state(p).title=''
   if(t.name==='email'&&(!el(p+'username').value||el(p+'username').value===f.dataset.email))el(p+'username').value=t.value
  }
  f.dataset.email=el('email').value
  for(const k of ['username','password'])el('imap'+k).disabled=el('same').checked
 }
 async function test(protocol){
  const c=connection(protocol)
  if(!c.host||!c.username||!c.password||!el(protocol+'port').checkValidity())return note('Uzupełnij serwer, port, login i hasło do testu '+protocol.toUpperCase()+'.')
  state(protocol).textContent='Test…'
  try{const r=await control({action:'draft',protocol,connection:c})
   state(protocol).innerHTML=r.status==='passed'?'<span class="pill7 p-running">Działa</span>':result(r)
   state(protocol).title=r.status==='failed'?'Sprawdź dane logowania i parametry serwera. '+r.code:''
  }catch(err){state(protocol).textContent='Brak wyniku';throw err}
 }
 for(const p of protocols)actions[p]=()=>test(p)
 actions.both=async()=>{await test('smtp');if(!dead())await test('imap')}
 f.onsubmit=ev=>{
  ev.preventDefault();ev.stopPropagation()
  run(async()=>{
   const data={email:el('email').value,name:el('labelB').value,smtp:connection('smtp'),imap:connection('imap')}
   if(cfg&&el('same').checked&&!data.smtp.password)return note('Wpisz wspólne hasło.')
   if(cfg&&(await api(path()+'settings/')).daily_limit!==cfg.daily_limit)return note('Limit zmienił się w innej sesji. Odśwież formularz.')
   if(dead())return
   const saved=cfg?await api(path()+'settings/','PUT',{...data,configuration_version:cfg.configuration_version,daily_limit:cfg.daily_limit}):await api('mailboxes/','POST',data)
   if(dead())return
   s.guard=null;s.boxB=cfg?b.id:saved.id;f.reset();location.hash='#boxes'
  })
 }
}

export function sender({s,v,b,btn,grid,field,actions,note,settings,path,dirty,dead},cfg){
 const {esc:e,api}=s
 let lang='pl',variants=cfg.signatures
 v.insertAdjacentHTML('beforeend',grid('Nadawca i podpis',
  `<div class="editorB"><label>Język<select name="language">${Object.entries(languages).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>
  <label>Nazwa nadawcy<input maxlength="160"></label><label>Stopka<textarea rows="6" maxlength="10000"></textarea></label>
  <div class="buttons10">${btn('save',s.icon('check')+' Zapisz',true)}${btn('remove',s.icon('trash')+' Usuń wariant')}</div></div>`,
  `<h2>Podgląd wiadomości</h2>${field('Od','')}${field('Język','')}<div class="paperB"></div><h3>Podpis S/MIME <small>${({configured:'Skonfigurowany',invalid:'Nieważny',disabled:'Wyłączony'})[b.signing_status]}</small></h3>${b.active?btn('message','Wiadomość testowa',true):'Skrzynka nieaktywna'}`))
 const select=v.querySelector('[name=language]'),name=v.querySelector('input'),text=v.querySelector('textarea')
 function preview(){
  const [from,language]=v.querySelectorAll('.field11 span')
  from.textContent=(name.value||b.name)+' <'+b.email+'>'
  language.textContent=languages[lang]
  v.querySelector('.paperB').textContent='Dzień dobry,\n\n'+text.value
 }
 function fill(){
  const item=variants.find(r=>r.language===lang)
  name.value=item?.display_name||'';text.value=item?.text||''
  v.querySelector('[data-op=remove]').disabled=!item
  preview()
 }
 select.onchange=()=>{
  if(s.guard&&!s.guard()){select.value=lang;return}
  s.guard=null;lang=select.value;fill()
 }
 name.oninput=text.oninput=()=>{dirty();preview()}
 async function save(remove){
  if(remove&&!confirm('Usunąć stopkę w wybranym języku?'))return
  const fresh=(await settings()).signatures
  if(dead())return
  const selected=items=>JSON.stringify(items.find(r=>r.language===lang))
  if(selected(fresh)!==selected(variants))return note('Wariant zmieniono w innej sesji. Odśwież stronę.')
  const next=fresh.filter(r=>r.language!==lang)
  if(!remove)next.push({language:lang,display_name:name.value,text:text.value})
  variants=await api(path()+'signatures/','PUT',next)
  if(dead())return
  s.guard=null;fill();note(remove?'Usunięto wariant.':'Zapisano podpis.')
 }
 actions.save=()=>save(false);actions.remove=()=>save(true);fill()
}

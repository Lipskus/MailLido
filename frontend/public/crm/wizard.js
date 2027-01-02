const titles=['Nowa kampania','Kwalifikacja odbiorców','Treść i kroki','Zasady kontaktu','Nadawcy i czas','Kontrola i start']
const sections=['Rodzaj','Odbiorcy','Treść','Zasady','Nadawcy i czas','Kontrola']
const types={
 correspondence:['Korespondencja','Uzgodnienia i dokumenty dla istniejących kontaktów.','Dokumenty portowe','przesyłam uzgodnione dokumenty.','Wskaż konkretną sprawę i adresatów.'],
 cold:['Cold mailing','Pierwszy kontakt z potencjalnym klientem.','Pierwszy kontakt','czy możemy porozmawiać o obsłudze portu?','Sam tekst, bez śledzenia. Obowiązują blokady marketingowe i link rezygnacji.'],
 marketing:['Marketing','Promocja oferty, wydarzeń lub nowych usług.','Zaproszenie','zapraszam na pokaz nowych usług.','Sprawdź podstawę kontaktu i możliwość rezygnacji.'],
 newsletter:['Newsletter','Regularne aktualności dla subskrybentów.','Nowości z portu','przesyłam styczniowy przegląd wydarzeń.','Wybierz osoby zapisane na listę i potwierdź ich zgodę.']
}
const languages='pl en de tr ru lt lv it fr es uk nl cs sk pt'.split(' ')
const empty=()=>({subject:'',text:''})
const hour=v=>String(v).padStart(2,'0')+':00'
const checked=v=>v?' checked':''
const disabled=v=>v?' disabled':''
const button=(a,t,go=false,off=false)=>`<button type="button" data-action="${a}" class="${go?'go':''}"${disabled(off)}>${t}</button>`
const route='dispatch/?wizard=1'
export function wizard(area,s,page){
 const {api,esc:e,user,admin}=s
 const [form,id]=page.split('/')
 area.innerHTML='<nav class="mtabs"><a href="#campaigns" aria-current="page">Kampanie</a><a href="#queue">Kolejka wysyłek</a></nav><div class="body7 wizard8"><div role="status">Pobieranie…</div><div class="frame8"></div></div>'
 const $=q=>area.querySelector(q),frame=$('.frame8'),notice=$('[role=status]')
 const top=area.closest('.desk').querySelector('.find5 input')
 top.onfocus=()=>{location.hash='search'}
 let plan={id:crypto.randomUUID(),version:0,revision:0,state:'draft'},x,boxes=[],plans=[],step=0,part=0,lang='pl',contact='',busy=false,dead=false,dirty=false,offset=0,q='',rows=[],total=0,seq=0,timer,testAddress='',testKey='',lastTest='',messages=[]
 const people=new Map(),selected=()=>x.contact_ids.map(k=>people.get(k)).filter(Boolean)
 const frozen=()=>plan.state!=='draft'
 const blocked=p=>!p||p.state!=='active'||p.outbound_blocked||(x.category!=='correspondence'&&p.suppressed)
 const box=()=>boxes.find(b=>b.id===x.mailbox_id)
 const steps=()=>[x,...x.steps]
 const current=()=>steps()[part].variants[lang]
 const message=t=>{notice.textContent=t;if(t)notice.scrollIntoView({block:'nearest'})}
 const changed=()=>{dirty=true;s.guard=()=>!busy&&confirm('Opuścić kreator bez zapisu zmian?');notice.textContent='';messages=[]}
 const fail=err=>message(({403:'Brak uprawnień lub wymagane ponowne potwierdzenie tożsamości.',404:'Szkic lub kontakt jest niedostępny.',409:'Wersja uległa zmianie. Otwórz ponownie aktualny szkic.',422:'Ta nazwa już istnieje. Zmień ją w zakładce Rodzaj.',400:'Sprawdź odbiorców, wersje językowe, zasady i testy skrzynki z ostatnich 24 godzin.'})[err.code]||err.detail||'Nie potwierdzono operacji. Sprawdź stan przed ponowieniem.')
 const options=(values,v,label=k=>k)=>values.map(k=>`<option value="${e(k)}"${v===k?' selected':''}>${e(label(k))}</option>`).join('')
 const line=(a,b)=>`<div class="pair8"><span>${e(a)}</span><b>${e(b)}</b></div>`
 const field=(title,k,max=160)=>`<label>${title}<input name="${k}" value="${e(x[k])}" maxlength="${max}"></label>`
 async function init(){
  if(user.role==='viewer'){message('Kreator wymaga uprawnień do edycji.');return}
  const data=await api(route+(id?'&'+(form==='#plan'?'plan':'campaign')+'='+id:''))
  if(dead)return
  boxes=data.boxes;plans=data.plans
  if(data.plan){
   plan=data.plan;x=plan.payload
  }else if(id){
   const {revision,state,id:campaign,purpose,...values}=await api('campaigns/'+id+'/draft/')
   if(state!=='draft'){location.hash='campaign/'+id;return}
   Object.assign(plan,{revision,campaign,state})
   x={...values,category:purpose,basis:'',confirmed:false}
  }else x={name:'',category:'correspondence',basis:'',confirmed:false,tracking_enabled:false,contact_ids:[],variants:{pl:empty()},steps:[],timezone:'Europe/Warsaw',daily_limit:20,window_start:9,window_end:17,mailbox_id:null,language_mode:'contact',fixed_language:'pl',fallback_language:''}
  if(dead)return
  lang=Object.keys(x.variants)[0]||'pl'
  data.people.forEach(p=>people.set(p.id,p))
  for(const k of x.contact_ids)if(!people.has(k))people.set(k,{id:k,name:'Brak kontaktu',language:'—',state:'missing'})
  if(!['draft','prepared'].includes(plan.state)){location.hash='campaign/'+plan.campaign;return}
  if(dead)return
  if(frozen())step=5
  message('');draw()
 }
 function first(){
  const t=types[x.category]
  return [`<div class="identity8">${field('Nazwa kampanii','name')}<label>Prowadzący<input readonly value="${e(user.username)}"></label></div>
  <h3>Rodzaj kampanii</h3>${Object.entries(types).map(([k,[name,hint]])=>`<label class="type8"><input type="radio" name="category" value="${k}"${checked(k===x.category)}><span><b>${name}</b><small>${hint}</small></span></label>`).join('')}`,
  `<h3>Przykład wiadomości</h3><b>Temat</b><div class="sample8">${t[2]}</div><div class="sample8 copy8">Dzień dobry,\n${t[3]}\n\nPozdrawiam,\n${e(user.username)}</div><hr><h3>Zasady</h3><p>${t[4]}</p><p>Nazwa kampanii będzie widoczna na liście.</p><p>Prowadzący odpowiada za treść i realizację.</p>${plans.length?'<label>Wróć do szkicu<select name="resume"><option value="">Wybierz szkic</option>'+options(plans.map(p=>p.id),'',k=>plans.find(p=>p.id===k).name)+'</select></label>':''}`]
 }
 function audienceSummary(){
  const counts={}
  for(const p of selected())counts[p.language]=(counts[p.language]||0)+1
  const invalid=selected().filter(blocked)
  return `<h3>Wybrani odbiorcy</h3><strong class="big8">${selected().length}</strong><hr><h4>Podział według języka</h4>${Object.entries(counts).map(([k,n])=>line(k.toUpperCase(),n)).join('')}<hr><h4>Wykluczenia na stronie</h4>${line('Blokada wysyłki',rows.filter(p=>p.outbound_blocked).length)+line('Rezygnacja z marketingu',rows.filter(p=>p.suppressed).length)}${invalid.length?button('clean','Usuń niedostępnych · '+invalid.length):''}`
 }
 function results(){
  const eligible=rows.filter(p=>!blocked(p)),all=eligible.length&&eligible.every(p=>x.contact_ids.includes(p.id))
  $('.results8').innerHTML=`<label class="record8"><input type="checkbox" name="all" aria-label="Zaznacz stronę"${checked(all)}${disabled(!eligible.length)}><b>Odbiorca</b><b>Firma</b><b>Język</b><b>Stan</b></label>`+rows.map(p=>{
   const on=x.contact_ids.includes(p.id),off=blocked(p)
   return `<label class="record8"><input type="checkbox" name="person" value="${e(p.id)}"${checked(on)}${disabled(off&&!on)}><span><b>${e(p.name||p.email)}</b><small>${e(p.email)}</small></span><span>${e(p.company||'—')}</span><span>${e(p.language.toUpperCase())}</span><strong class="pill7 ${off?'warn8':on?'p-running':''}">${off?p.suppressed&&!p.outbound_blocked?'Rezygnacja':'Blokada':on?'Wybrano':'Wybierz'}</strong></label>`
  }).join('')+(total>8?`<div class="flex8">${button('prev','‹',false,!offset)} ${offset+1}–${offset+rows.length} z ${total} ${button('more','›',false,offset+8>=total)}</div>`:total?'':'Brak wyników.')
  $('.side8').innerHTML=audienceSummary()
 }
 async function search(){
  if(dead||step!==1)return
  const token=++seq
  const data=await api('contacts/?limit=8&offset='+offset+'&q='+encodeURIComponent(q))
  if(dead||token!==seq||step!==1)return
  rows=data.results;total=data.count
  rows.forEach(p=>people.set(p.id,p));results()
 }
 function audience(){
  return [`<input name="filter" type="search" aria-label="Szukaj kontaktu" placeholder="Szukaj kontaktu" value="${e(q)}"><div class="results8">Pobieranie…</div>`,audienceSummary()]
 }
 const resolve=p=>{
  const code=x.language_mode==='fixed'?x.fixed_language:p?.language
  return steps().every(z=>z.variants[code])?code:x.fallback_language
 }
 function preview(){
  const p=people.get(contact),v=current()
  const render=t=>e(t.replace(/{{\s*(name|email|company)\s*}}/g,(_,k)=>p?.[k]||'⟨brak wartości⟩'))
  return `<h3>Podgląd</h3><select name="to" aria-label="Odbiorca podglądu">${options(x.contact_ids,contact,k=>people.get(k)?.name||people.get(k)?.email||'—')}</select>
  ${line('Temat',v.subject.replace(/{{\s*(name|email|company)\s*}}/g,(_,k)=>p?.[k]||'⟨brak wartości⟩'))}
  ${line('Język',lang.toUpperCase())}<div class="copy8">${render(v.text)}</div>
  ${p&&resolve(p)!==lang?'<small>Wybrano podgląd innego języka niż wersja wysyłkowa.</small>':''}`
 }
 function editor(){
  if(!x.contact_ids.includes(contact))contact=x.contact_ids[0]
  const z=steps()[part],codes=Object.keys(z.variants)
  if(!codes.includes(lang))lang=codes[0]
  const v=current()
  return [`<div class="flex8">${steps().map((a,i)=>button('part-'+i,(i+1)+(i?'　Po '+a.delay_days+' dn.':'　Wiadomość'),i===part)).join('')}${button('add','＋ Dodaj krok',false,part>=5||x.steps.length>=5)}</div>
   ${part?`<div class="flex8">Opóźnienie <input name="delay" aria-label="Opóźnienie w dniach" type="number" min="1" max="30" value="${Number(z.delay_days)}"> dni ${button('remove','Usuń krok')}</div>`:''}
   <hr><div class="flex8">${codes.map(k=>button('lang-'+e(k),e(k.toUpperCase()),k===lang)).join('')}<select name="language" aria-label="Dodaj język"><option value="">＋ Język</option>${options(languages.filter(k=>!codes.includes(k)),'',k=>k.toUpperCase())}</select>${codes.length>1?button('drop','Usuń '+e(lang.toUpperCase())):''}</div>
   <label>Temat<input name="subject" maxlength="200" value="${e(v.subject)}"></label><div class="flex8">Wstaw ${button('var-name','Imię i nazwisko')+button('var-company','Firma')+button('var-email','E-mail')}</div>
   <textarea name="text" aria-label="Treść" maxlength="50000">${e(v.text)}</textarea>
   ${v.html?'<label>Wersja HTML<textarea name="html" maxlength="100000">'+e(v.html)+'</textarea></label>':''}
   <details><summary>Dobór języka · ${x.language_mode==='fixed'?e(x.fixed_language.toUpperCase()):'według kontaktu'}</summary>
    <label>Język wysyłki<select name="mode"><option value="">Według kontaktu</option>${options(languages,x.language_mode==='fixed'?x.fixed_language:'',k=>k.toUpperCase())}</select></label>
    <label>Język zastępczy<select name="fallback_language"><option value="">Zatrzymaj przy braku wersji</option>${options(languages,x.fallback_language,k=>k.toUpperCase())}</select></label></details>`,preview()]
 }
 function rules(){
  const mail=x.category==='correspondence',cold=x.category==='cold'
  return [`<label>Rodzaj kampanii<select name="category">${options(Object.keys(types),x.category,k=>types[k][0])}</select></label>
  <label>${mail?'Sprawa lub zdarzenie':'Podstawa kontaktu'}<textarea name="basis" maxlength="1000">${e(x.basis)}</textarea></label>
  <label class="flex8"><input type="checkbox" name="confirmed"${checked(x.confirmed)}>${mail?'Potwierdzam niemarketingowy charakter wiadomości.':x.category==='newsletter'?'Potwierdzam zapis odbiorców na newsletter.':'Sprawdzono podstawę kontaktu dla wybranych odbiorców.'}</label>
  <hr><h3>Pomiary</h3>${mail||cold?'Śledzenie wyłączone.':`<label class="flex8"><input type="checkbox" name="tracking_enabled"${checked(x.tracking_enabled)}>Włącz śledzenie</label>`}`,
  `<h3>Odpowiedzi i sprzeciw</h3>${line('STOP','Po odpowiedzi ze sprzeciwem sprawdź zakres blokady przed kolejnym kontaktem.')+line('Rezygnacja',mail?'Korespondencja nie zawiera linku rezygnacji.':'Wysyłka marketingowa wymaga aktywnej usługi rezygnacji.')+line('Blokady','Blokada wszystkich wysyłek ma pierwszeństwo. Przed startem system ponownie sprawdzi odbiorców.')+line('Podpis','Podpis skrzynki zostanie dołączony, jeśli istnieje w języku wiadomości.')}`]
 }
 function forecast(){
  const n=selected().length,k=steps().length,cap=Math.min(box()?.daily_limit||0,x.daily_limit)
  const days=Math.max(1+x.steps.reduce((sum,z)=>sum+z.delay_days,0),Math.ceil(n*k/cap))
  return `<h3>Prognoza</h3>${line('Odbiorcy',n)+line('Kroki',k)+line('Wiadomości',n*k)+line('Szacowany czas',cap>0&&n?'od '+days+' dni':'—')}<p>Prognoza zakłada dostępny limit i realizację wszystkich kroków. Odpowiedzi i inne kampanie mogą zmienić wynik.</p>`
 }
 function timing(){
  const hours=Array.from({length:24},(_,i)=>i)
  const zones=[...new Set(['Europe/Warsaw','UTC',x.timezone,...(Intl.supportedValuesOf?.('timeZone')||[])])]
  return [`<h3>Skrzynka nadawcza</h3>${boxes.map(b=>`<label class="box8"><input name="mailbox_id" type="radio" value="${e(b.id)}"${disabled(!b.active)}${checked(b.id===x.mailbox_id)}><b>${e(b.email)}</b><span>${b.active?'Limit dzienny · '+b.daily_limit:'Nieaktywna'}</span></label>`).join('')||'<a href="/#mailboxes">Brak skrzynki z prawem wysyłki. Sprawdź dostęp ›</a>'}
  <h3>Okno wysyłki</h3><div class="hours8"><label>Od<select name="window_start">${options(hours,x.window_start,hour)}</select></label><label>Do<select name="window_end">${options(hours.map(n=>n+1),x.window_end,hour)}</select></label></div>
  <label>Strefa czasowa<select name="timezone">${options(zones,x.timezone)}</select></label>
  <label>Limit dzienny<input type="number" name="daily_limit" min="1" max="500" value="${x.daily_limit}"></label>`,forecast()]
 }
 function problem(){
  if(!x.name.trim())return [0,'Podaj nazwę kampanii.']
  if(!x.contact_ids.length||x.contact_ids.some(k=>blocked(people.get(k))))return [1,'Wybierz aktywnych odbiorców bez blokad.']
  for(const [i,z] of steps().entries()){
   if(i&&(!Number.isInteger(z.delay_days)||z.delay_days<1||z.delay_days>30))return [2,'Krok '+(i+1)+' wymaga opóźnienia od 1 do 30 dni.']
   for(const [k,v] of Object.entries(z.variants)){
    if(!v.subject.trim()||!v.text.trim())return [2,'Uzupełnij krok '+(i+1)+' · '+k.toUpperCase()+'.']
    if(v.html&&x.category==='cold')return [2,'Cold mailing wymaga usunięcia wersji HTML.']
   }
   for(const p of selected()){
    const v=z.variants[resolve(p)],prefix='Krok '+(i+1)+' · '+p.email+' · '
    if(!v)return [2,prefix+'brak wersji '+p.language.toUpperCase()+'.']
    for(const match of [v.text,v.subject,v.html||''].join(' ').matchAll(/{{(.*?)}}/g)){
     const key=match[1].trim()
     if(!['name','email','company'].includes(key)||!p[key])return [2,prefix+'brak pola '+key+'.']
    }
   }
  }
  if(!x.confirmed||!x.basis.trim())return [3,'Uzupełnij i potwierdź zasady kontaktu.']
  if(!box()?.active||!x.timezone||x.window_end<=x.window_start||!Number.isInteger(x.daily_limit)||x.daily_limit<1||x.daily_limit>500)return [4,'Sprawdź skrzynkę, godziny i limit od 1 do 500.']
 }
 function control(){
  const err=problem(),n=x.contact_ids.length
  const check=(i,label,val)=>`<button class="check8" data-action="step-${i}"><i>${err&&err[0]===i?'!':err?'·':'✓'}</i><b>${label}</b><span>${e(val)}</span></button>`
  return [`<h3>Kontrola wersji</h3>${check(1,'Odbiorcy',n)+check(2,'Wersje językowe',Object.keys(x.variants).join('　').toUpperCase())+check(2,'Kroki',steps().length)+check(3,'Zasady kontaktu',types[x.category][0])+check(4,'Skrzynka',box()?.email||'—')+check(4,'Okno',hour(x.window_start)+' – '+hour(x.window_end))}
   <hr><h3>Wiadomość testowa</h3>${admin&&!frozen()?`<div class="flex8"><input type="email" name="test" aria-label="Adres testowy" placeholder="Wpisz adres e-mail" value="${e(testAddress)}">${button('test','Wyślij test',true,!!err)}</div><small>Krok ${part+1} · ${e(lang.toUpperCase())} · adres skrzynki lub adres testowy operatora</small>`:frozen()?'Przygotowana wersja jest zamknięta.':'Test może zlecić administrator.'}`,
  `<h3>Podsumowanie</h3>${line('Kampania',x.name)+line('Wersja',plan.revision||'Szkic')+line('Odbiorcy',n)}${err?'<p class="warn8">'+e(err[1])+'</p>':''}
  ${button('prepare','Przygotuj',!frozen(),!!err||frozen())+button('approve',plan.approved?'Zatwierdzono':'Zatwierdź',frozen()&&!plan.approved,!frozen()||plan.approved||!!err)+button('start','Uruchom',plan.approved,!plan.approved||!!err)}
  ${plan.campaign&&!dirty&&plan.synced?button('preview','Sprawdź wiadomości'):'<small>Przygotowanie zapisze kampanię bez uruchamiania wysyłki.</small>'}`]
 }
 function draw(focus=false){
  if(dead)return
  const [left,right]=[first,audience,editor,rules,timing,control][step]()
  frame.innerHTML=`<div class="crumb7"><a href="#campaigns">‹　Kampanie</a> / <b>${e(x.name||'Nowa kampania')}</b><strong class="pill7">${frozen()?'Gotowa':'Szkic'}</strong><span>${e(user.username)}</span><span>Wersja ${plan.revision||plan.version||1}</span>${frozen()?'<a href="#campaign/'+plan.campaign+'">Przegląd ›</a>':button('save','Zapisz szkic')}</div>
  <nav class="steps8" aria-label="Etapy kampanii">${sections.map((t,i)=>`<button data-action="step-${i}" ${i===step?'aria-current="step"':''}><i>${i+1}</i>${t}</button>`).join('')}</nav>
  <div class="layout8 s${step}"><div class="main8"><h2 tabindex="-1">${titles[step]}</h2><fieldset ${disabled(frozen()&&step!==5&&step!==2)}>${left}</fieldset></div><div class="side8">${right}</div></div>
  <div class="foot8">${button('back','←　Wstecz')}${step<5?button('next','Dalej　→',true):''}</div>`
  if(frozen()&&step===2)frame.querySelectorAll('.main8 input,.main8 textarea,.main8 select,.main8 button:not([data-action^="part-"],[data-action^="lang-"])').forEach(b=>b.disabled=true)
  if(step===1)search().catch(fail)
  if(focus){$('.main8 h2').focus({preventScroll:true});window.scrollTo(0,0)}
 }
 function go(i){message('');step=i;draw(true)}
 function pick(keys,on){
  const next=new Set(x.contact_ids)
  for(const key of keys)if(on)next.add(key);else next.delete(key)
  if(next.size>200){results();message('Maksymalnie 200 osób w partii.');return}
  x.contact_ids=[...next];x.confirmed=false;changed();results()
 }
 frame.oninput=({target:b})=>{
  const k=b.name
  if(k==='filter'){q=b.value;$('.results8').textContent='Pobieranie…';offset=0;seq++;clearTimeout(timer);timer=setTimeout(()=>search().catch(fail),220);return}
  if(k==='test'){testAddress=b.value;return}
  if(frozen())return
  if(['text','html','subject'].includes(k)){current()[k]=b.value;$('.side8').innerHTML=preview()}
  else if(['basis','name'].includes(k)){x[k]=b.value;if(k==='name')$('.crumb7 b').textContent=b.value||'Nowa kampania'}
  else if(k==='delay')steps()[part].delay_days=Number(b.value)
  else if(k==='daily_limit'){x[k]=Number(b.value);$('.side8').innerHTML=forecast()}
  else return
  changed()
 }
 frame.onchange=({target:b})=>{
  const {name:k,value:v}=b
  if(k==='to'){contact=v;$('.side8').innerHTML=preview();return}
  if(frozen())return
  if(k==='resume'){if(v)location.hash='plan/'+v;return}
  if(k==='person'){pick([v],b.checked);return}
  if(k==='all'){pick(rows.filter(p=>!blocked(p)).map(p=>p.id),b.checked);return}
  if(k==='category'){x.category=v;x.confirmed=false;x.basis='';x.tracking_enabled=false}
  else if(k==='language'&&v){lang=v;steps()[part].variants[v]=empty()}
  else if(k==='mode'){x.language_mode=v?'fixed':'contact';x.fixed_language=v||'pl'}
  else if(['window_start','window_end'].includes(k))x[k]=Number(v)
  else if(['mailbox_id','timezone','fallback_language'].includes(k))x[k]=v
  else if(['confirmed','tracking_enabled'].includes(k)){x[k]=b.checked;changed();return}
  else return
  changed();draw()
 }
 async function write(action){
  const result=await api(route,'POST',{id:plan.id,version:plan.version,revision:plan.revision,campaign:plan.campaign||null,action,...(action==='save'?{payload:x}:{})})
  if(dead)throw Error()
  plan=result;x=plan.payload;dirty=false
  if(action==='save')plans=[{id:plan.id,name:x.name},...plans.filter(p=>p.id!==plan.id)]
 }
 async function sendTest(){
  const target='campaigns/'+plan.campaign+'/test/'
  const data={recipient:testAddress.trim(),step:part,language:lang,revision:plan.revision}
  const fingerprint=JSON.stringify(data)
  if(!testKey||fingerprint!==lastTest){testKey=crypto.randomUUID();lastTest=fingerprint}
  data.request_key=testKey
  try{await api(target,'POST',data)}
  catch(err){
   if(err.code!==403||dead)throw err
   const dlg=document.createElement('dialog')
   dlg.className='dialog7'
   dlg.innerHTML='<form method="dialog"><h2>Potwierdź tożsamość</h2><label>Hasło<input type="password" autocomplete="current-password" required></label><label>Kod 2FA, jeśli włączony<input autocomplete="one-time-code"></label><div class="flex8"><button value="cancel" formnovalidate>Anuluj</button><button class="go" value="yes">Potwierdź</button></div></form>'
   dlg.onsubmit=event=>event.stopPropagation();area.append(dlg);frame.inert=true
   await new Promise(resolve=>{dlg.onclose=resolve;dlg.showModal()})
   const [password,token]=dlg.querySelectorAll('input')
   dlg.remove()
   if(dead||dlg.returnValue!=='yes')return
   try{await api('auth/reauthenticate/','POST',{password:password.value,token:token.value})}finally{password.value=token.value=''}
   if(dead)return
   await api(target,'POST',data)
  }
  testKey='';message('Test dodany do kolejki. Sprawdź odbiór wiadomości.')
 }
 async function act(a){
  if(a==='save'&&!x.name.trim()){go(0);message('Podaj nazwę kampanii.');return}
  if(a==='preview'){
   messages=(await api('campaigns/'+plan.campaign+'/preview/')).messages
   if(dead)return
   const dlg=document.createElement('dialog')
   dlg.className='dialog7'
   dlg.innerHTML='<form method="dialog"><button>Zamknij</button></form><h3>Wersje wysyłkowe</h3>'+messages.map(m=>`<details><summary>${e(m.recipient)} · ${m.step+1} · ${e(m.language)}</summary><b>${e(m.subject)}</b><div class="copy8">${e(m.text)}</div></details>`).join('')
   dlg.onsubmit=event=>event.stopPropagation();area.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();return
  }
  if(a==='test'&&(!testAddress.trim()||!$('[name=test]').checkValidity())){message('Wpisz poprawny adres testowy.');return}
  if(a!=='save'&&problem()){message(problem()[1]);return}
  if(a==='test'&&!confirm('Zlecić test kroku '+(part+1)+' do '+testAddress+'?'))return
  if(a==='start'&&!confirm('Uruchomić kampanię „'+x.name+'” dla '+x.contact_ids.length+' osób? Wysyłki będą realizowane zgodnie z harmonogramem.'))return
  if(a==='approve'&&!confirm('Zatwierdzić wersję '+plan.revision+' dla '+x.contact_ids.length+' osób?'))return
  if(a==='prepare'&&!confirm('Przygotować wersje wiadomości? Po przygotowaniu edycja będzie zamknięta.'))return
  if(dirty||!plan.version||a==='save')await write('save')
  if(a==='save'){message('Zapisano szkic na koncie.');return}
  if(!plan.synced)await write('sync')
  if(a==='test'){await sendTest();return}
  await write(a)
  if(a==='start'){location.hash='campaign/'+plan.campaign;return}
  message(a==='prepare'?'Wersja przygotowana. Sprawdź wiadomości przed zatwierdzeniem.':'Zatwierdzono. Start wymaga osobnego potwierdzenia.')
 }
 frame.onclick=async ev=>{
  const b=ev.target.closest('button[data-action]')
  if(!b||busy)return
  const a=b.dataset.action,[cmd,val]=a.split('-')
  if(cmd==='step'){go(+val);return}
  if(a==='back'){if(step)go(step-1);else location.hash='campaigns';return}
  if(a==='next'){go(step+1);return}
  if(a==='prev'||a==='more'){offset+=a==='more'?8:-8;search().catch(fail);return}
  if(['save','test','prepare','approve','start','preview'].includes(a)){
   busy=true;frame.inert=true;s.guard=()=>false
   try{await act(a)}catch(err){if(!dead)fail(err)}
   finally{busy=false;frame.inert=false;if(!dead){if(dirty){const note=notice.textContent;changed();notice.textContent=note}else s.guard=null;draw()}}
   return
  }
  if(cmd==='part'){part=+val;draw();return}
  if(cmd==='lang'){lang=val;draw();return}
  if(a==='clean'){pick(selected().filter(blocked).map(p=>p.id),false);return}
  if(frozen())return
  if(cmd==='var'){
   const t=$('[name=text]');t.setRangeText('{{'+val+'}}',t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input',{bubbles:true}));t.focus();return
  }
  if(a==='add'){x.steps.push({delay_days:3,variants:Object.fromEntries(Object.keys(x.variants).map(k=>[k,empty()]))});part=x.steps.length}
  else if(a==='remove'&&confirm('Usunąć ten krok i jego wersje językowe?')){x.steps.splice(part-1,1);part--}
  else if(a==='drop'&&confirm('Usunąć tę wersję językową?'))delete steps()[part].variants[lang]
  else return
  changed();draw()
 }
 init().catch(fail)
 return ()=>{dead=true;clearTimeout(timer);s.guard=null;area.querySelector('dialog')?.close()}
}

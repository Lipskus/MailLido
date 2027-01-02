const tabs={'#account':'Profil i wygląd','#account-security':'Bezpieczeństwo','#account-sessions':'Sesje'}
export const sectionE=h=>Object.hasOwn(tabs,h)?'Moje konto':''
const densityKey=user=>'crm-density:'+user.username
export function applyDensity(wrap,user){
 try{wrap.classList.toggle('roomE',localStorage.getItem(densityKey(user))==='comfortable')}catch{}
}

export function account(area,s,page){
 const {api,esc:e,user,icon}=s,desk=area.closest('.desk'),wrap=desk.closest('.ux')
 desk.querySelector('.find5')?.remove()
 desk.querySelector('.top4 .go')?.remove()
 const refresh=document.createElement('button')
 refresh.className='go'
 refresh.innerHTML=icon('sync')+' Odśwież'
 desk.querySelector('.top4').append(refresh)
 area.innerHTML='<nav class="mtabs">'+Object.entries(tabs).map(([h,t])=>`<a href="${h}" ${h===page?'aria-current="page"':''}>${t}</a>`).join('')+'</nav><div class="body7 sales9 ux11 ux12 uxC uxE"><div class="note9" role="status"></div><div class="view12"></div></div>'
 const view=area.querySelector('.view12'),note=t=>area.querySelector('.note9').textContent=t
 const field=(k,v)=>`<div class="field11"><b>${k}</b><span>${e(v)}</span></div>`
 const button=(key,t,go=false)=>`<button type="button" class="${go?'go':''}" data-account="${key}">${t}</button>`
 const input=(key,label,attr='')=>`<label>${label}<input type="password" name="${key}" required ${attr}></label>`
 const otp=input('token','Kod weryfikacyjny','autocomplete="one-time-code" inputmode="numeric"')
 const auth=input('password','Hasło','autocomplete="current-password"')+(user.mfa_enrolled?otp:'')
 const panes=(left,right)=>`<div class="cols11"><section>${left}</section><aside class="info9">${right}</aside></div>`
 let sessions=[],dead=false,modal,busy=false
 function prompt(title,content,submit){
  if(dead)return Promise.resolve(null)
  return new Promise(resolve=>{
   const d=modal=document.createElement('dialog')
   d.className='dialog7 dialog12 teamDialog accountDialog'
   d.innerHTML=`<h2>${title}</h2><form method="dialog">${content}<div class="buttons10">${submit?'<button value="save" class="go">'+submit+'</button>':''}<button value="cancel" formnovalidate>${submit?'Anuluj':'Zamknij'}</button></div></form>`
   const f=d.querySelector('form')
   f.onsubmit=ev=>ev.stopPropagation()
   d.onclose=()=>{
    const result=!dead&&d.returnValue==='save'?Object.fromEntries(new FormData(f)):null
    d.replaceChildren();d.remove();modal=null;resolve(result)
   }
   desk.append(d);d.showModal()
  })
 }
 function draw(){
  const density=wrap.classList.contains('roomE')?'comfortable':'compact'
  const choices=(label,name,map,selected)=>`<div class="optionsE"><b>${label}</b><div role="group" aria-label="${label}">${Object.entries(map).map(([k,title])=>`<button data-${name}="${k}" aria-pressed="${k===selected}">${title}</button>`).join('')}</div></div>`
  const profile='<h2>Profil</h2>'+field('Nazwa użytkownika',user.username)+field('Organizacja',user.workspace)+field('Rola',({owner:'Właściciel',admin:'Administrator',member:'Członek',viewer:'Odczyt'})[user.role])+
    '<h3>Wygląd</h3>'+choices('Motyw','theme-choice',{light:'Jasny',dark:'Ciemny',system:'Systemowy'},wrap.querySelector('#theme-picker').value)+
    choices('Gęstość','density',{compact:'Zwarta',comfortable:'Wygodna'},density)
  const security='<h2>Bezpieczeństwo</h2>'+field('Weryfikacja 2FA',user.mfa_enrolled?'Włączona':'Wyłączona')+field('Aktywne sesje',sessions.length)+
   '<div class="buttons10">'+(user.mfa_enrolled?'':button('enroll','Włącz 2FA',true))+button('password','Zmień hasło')+'</div>'
  const shortcuts='<h3>Skróty</h3>'+['Dzisiaj','Poczta','Kontakty'].map((t,i)=>`<div class="shortcutE"><b>${t}</b><kbd>Alt+${i+1}</kbd></div>`).join('')
  const list='<h2>Sesje</h2>'+sessions.map((x,i)=>`<div class="shortcutE"><span>${e(new Date(x.created_at).toLocaleString('pl-PL'))}</span>${x.current?'Ta sesja':button('end'+i,'Zakończ')}</div>`).join('')+
   (sessions.some(x=>!x.current)?'<div class="buttons10">'+button('others','Zakończ pozostałe sesje')+'</div>':'')
  view.innerHTML=page==='#account'?panes(profile,security+shortcuts):page==='#account-security'?panes(security,list):panes(list,security)
 }
 async function load(){
  sessions=await api('security/sessions/')
  if(!dead)draw()
 }
 async function reauthenticate(title){
  const values=await prompt(title,auth,'Potwierdź')
  if(!values)return false
  await api('auth/reauthenticate/','POST',values)
  return !dead
 }
 async function act(key){
  if(key==='password'){
   const content=input('current','Obecne hasło','autocomplete="current-password"')+
    input('replacement','Nowe hasło · minimum 12 znaków','autocomplete="new-password" minlength="12"')+
    input('repeat','Powtórz hasło','autocomplete="new-password" minlength="12"')
   const data=await prompt('Zmień hasło',content,'Zapisz i wyloguj')
   if(!data)return
   if(data.replacement!==data.repeat)return note('Hasła różnią się.')
   await api('auth/password/','POST',data)
   if(!dead)location.reload()
  }else if(key==='enroll'){
   if(!await reauthenticate('Włącz 2FA'))return
   const {secret}=await api('auth/mfa/enroll/','POST')
   const data=await prompt('Dodaj konto w aplikacji','<p>Wpisz klucz w aplikacji uwierzytelniającej i potwierdź kodem czasowym.</p><code>'+e(secret)+'</code>'+otp,'Włącz 2FA')
   if(!data)return
   const {recovery_codes}=await api('auth/mfa/verify/','POST',{token:data.token.replace(/\s/g,''),recovery:false})
   user.mfa_enrolled=true
   if(dead)return
   draw()
   await prompt('Zapisz kody zapasowe','<p>Każdy kod działa raz. Zapisz je bezpiecznie przed zamknięciem.</p><textarea readonly aria-label="Kody zapasowe" rows="8">'+e(recovery_codes.join('\n'))+'</textarea>')
  }else{
   const item=key==='others'?null:sessions[+key.slice(3)]
   if(key!=='others'&&(!item||item.current))return
   if(!await reauthenticate(item?'Zakończ wybraną sesję':'Zakończ pozostałe sesje'))return
   await api(item?'security/sessions/'+item.id+'/':'security/other-sessions/','DELETE')
   await load()
  }
 }
 async function run(fn){
  if(dead||busy)return
  busy=view.inert=refresh.disabled=true;note('')
  try{await fn()}catch(err){
   if(!dead){
    if(err.code===401||err.code===403)view.replaceChildren()
    note('Nie udało się potwierdzić operacji. Sprawdź dane i odśwież widok.')
   }
  }finally{busy=view.inert=refresh.disabled=false}
 }
 view.onclick=ev=>{
  const target=ev.target.closest('button')
  if(!target||busy)return
  const {density,themeChoice,account}=target.dataset
  if(themeChoice){
   const picker=wrap.querySelector('#theme-picker')
   if(picker.disabled)return
   picker.value=themeChoice
   picker.dispatchEvent(new Event('change',{bubbles:true}))
  }else if(density){
   wrap.classList.toggle('roomE',density==='comfortable')
   try{localStorage.setItem(densityKey(user),density);note('Gęstość zapisana w tej przeglądarce.')}catch{note('Zmiana tylko w tej karcie.')}
   draw()
  }else if(account)run(()=>act(account))
 }
 refresh.onclick=()=>run(load)
 run(load)
 return ()=>{dead=true;modal?.close();modal?.remove()}
}

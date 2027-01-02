import {picker} from './appearance.js'

let mode='system'
const media=matchMedia('(prefers-color-scheme: dark)')
const labels={system:'Systemowy',light:'Jasny',dark:'Ciemny'}
function apply(){
 const select=document.querySelector('#guestTheme')
 if(!select)return
 select.value=mode
 document.documentElement.dataset.theme=mode==='system'?(media.matches?'dark':'light'):mode
}
media.addEventListener('change',apply)
const field=(name,title,attrs)=>`<label>${title}<input name="${name}" required ${attrs}></label>`
const username=field('username','Nazwa użytkownika','maxlength="150" placeholder="E-mail lub login" autocomplete="username"')
const passwords=field('password','Hasło','type="password" minlength="12" maxlength="1024" autocomplete="new-password"')+
 '<small>Minimum 12 znaków</small>'+field('repeat','Powtórz hasło','type="password" minlength="12" maxlength="1024" autocomplete="new-password"')
const action=(key,t)=>`<button type="button" class="linkE" data-do="${key}">${t}</button>`
const back=action('backLogin','Wróć do logowania')
const fieldError='<p role="alert"></p>'
const form=(name,body,button)=>`<form id="${name}">${body}${fieldError}<button class="primary">${button}</button></form>`

export function card(root,id,title,body,privatePage=false){
 document.title=title+' · MailLido'
 const theme=privatePage?picker():'<select id="guestTheme" aria-label="Motyw">'+Object.entries(labels).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')+'</select>'
 root.innerHTML=`<div class="accessE screen${id}"><div class="themeE">${theme}</div><section class="cardE">
 <img src="./logo.svg" alt="MailLido"><img src="./logo-dark.svg" alt="MailLido">
 <h1>${title}</h1>${body}</section></div>`
 if(!privatePage){
  root.querySelector('#guestTheme').onchange=ev=>{mode=ev.target.value;apply()}
  apply()
 }
}
export function guest(root,step){
 if(step==='mfa'){
  card(root,62,'Weryfikacja dwuetapowa',form('mfa','<p>Wpisz kod z aplikacji uwierzytelniającej.</p>'+
   field('token','Kod weryfikacyjny','type="password" maxlength="128" autocomplete="one-time-code" inputmode="numeric" placeholder="000 000"')+
   '<label class="checkE"><input type="checkbox" name="recovery"> Kod zapasowy</label>','Potwierdź')+action('logout','Wyloguj'))
  const f=root.querySelector('form')
  f.elements.recovery.onchange=()=>{
   const alt=f.elements.recovery.checked
   f.querySelector('p').textContent=alt?'Użyj jednego z zapisanych kodów zapasowych.':'Wpisz kod z aplikacji uwierzytelniającej.'
   const el=f.elements.token
   el.value='';el.inputMode=alt?'text':'numeric';el.placeholder=alt?'Kod zapasowy':'000 000';el.focus()
  }
 }else if(step==='invite'){
  card(root,64,'Zaproszenie do zespołu',form('join',field('token','Kod zaproszenia','type="password" autocomplete="off" maxlength="128"')+username.replace('placeholder="E-mail lub login"','')+passwords,'Przyjmij zaproszenie')+back)
 }else if(step==='recover'){
  card(root,63,'Odzyskiwanie hasła',form('requestLink','<p>Podaj adres powiązany z kontem.</p>'+field('email','E-mail','type="email" placeholder="adres@firma.pl" autocomplete="email" maxlength="254"'),'Wyślij link')+back)
 }else if(step==='reset'){
  card(root,63,'Ustaw nowe hasło',form('savePassword',passwords,'Zapisz hasło')+action('recover','Poproś o nowy link')+back)
 }else{
  const password='<div class="passwordE"><label for="entryPassword">Hasło</label><input id="entryPassword" name="password" type="password" required autocomplete="current-password"><button type="button" aria-label="Pokaż hasło" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>'
  card(root,61,'Logowanie',form('login',username+password+action('recover','Nie pamiętam hasła'),'Zaloguj się')+action('invite','Mam zaproszenie'))
  const eye=root.querySelector('.passwordE button')
  eye.onclick=()=>{
   const el=root.querySelector('#entryPassword'),show=el.type==='password'
   el.type=show?'text':'password'
   eye.setAttribute('aria-pressed',String(show))
   eye.setAttribute('aria-label',show?'Ukryj hasło':'Pokaż hasło')
  }
 }
}
export function setup(root,s,org){
 const select=(key,label,options)=>`<label>${label}<select name="${key}">${[...new Set([org[key],...options])].map(v=>'<option>'+s.esc(v)+'</option>').join('')}</select></label>`
 const fields='<p>Konfiguracja organizacji</p><div class="switchE"><b>Nowa instalacja</b><a href="#restore">Odtwórz kopię</a></div>'+
  field('name','Organizacja','maxlength="160" value="'+s.esc(org.name)+'"')+
  select('timezone','Strefa czasowa',['UTC',...Intl.supportedValuesOf('timeZone')])+
  select('currency','Waluta','EUR PLN USD GBP CHF CZK SEK NOK DKK CAD AUD'.split(' '))+
  '<p>Właściciel · '+s.esc(s.user.username)+'</p>'
 card(root,60,'Pierwsze uruchomienie',form('workspaceE',fields,'Zapisz i przejdź dalej')+'<a href="#today">Wróć do pulpitu</a>',true)
}
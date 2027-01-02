import {account,sectionE,applyDensity} from './account.js'
import {services,sectionD} from './services.js'
import {team,sectionC} from './team.js'
import {boxes,sectionB} from './boxes.js'
import {connections,section12} from "./connections.js"
import {section11,insights} from './insights.js'
import {isPlan,plan} from './plan.js'
import {isSales,sales} from './sales.js'
import {paths,picker} from './appearance.js'
import {dispatch,isDispatch} from './dispatch.js'
import {studio,studioPages} from './studio.js'
import {mail,folders} from './mail.js'
import {queue} from './queue.js'

const icons={...paths,download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',undo:'M4 10l5-5M4 10l5 5M4 10h10a5 5 0 0 1 0 10H9',link:'M10 14l4-4M7 10l-3 3a5 5 0 0 0 7 7l4-4M9 8l4-4a5 5 0 0 1 7 7l-3 3',shield:'M12 2l9 4v6q0 6-9 10Q3 18 3 12V6zM8 12l3 3 5-6',bell:'M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3zM10 21h4',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',plus:'M4 12h16M12 4v16',check:'M3 13l6 6L21 5',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.5',warn:'M12 2L1 22h22zM12 10v5M12 18v.5',filter:'M2 4h20l-8 9v8l-4-2v-6z',menu:'M3 6h18M3 12h18M3 18h18',sync:'M21 11a9 9 0 0 0-16-5L3 9m0-6v6h6M3 13a9 9 0 0 0 16 5l2-3m0 6v-6h-6',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7z',box:'M2 14l4-9h12l4 9v6H2zM2 14h6l2 3h4l2-3h6',pause:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M10 8v8M14 8v8',clip:'M21 10L11 20a6 6 0 0 1-8-8L13 2a4 4 0 1 1 6 6L9 18a2 2 0 0 1-3-3l9-9'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const initials=s=>String(s||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()
const clock=d=>new Date(d).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
const pages={...studioPages,...Object.fromEntries(Object.keys(folders).map(key=>[key,'Poczta'])),'#today':'Dzisiaj','#search':'Wyszukiwanie i powiadomienia','#first':'Pierwszy dzień'}
export const inDesk=()=>!!sectionE(location.hash)||!!sectionD(location.hash)||!!sectionC(location.hash)||!!sectionB(location.hash)||!!section12(location.hash)||!!section11(location.hash)||isPlan(location.hash)||isSales(location.hash)||isDispatch(location.hash)||Object.hasOwn(pages,location.hash)

export function startDesk(root,user,api,esc){
 const admin=['admin','owner'].includes(user.role)
 const self={user,api,esc,icon,clock,initials,admin,history:[],drafts:new Map(),held:new Map(),checked:new Set()}
 let base,closed=false,dispose,disposePanel,wrap,dialog
 const link=(href,k,name)=>'<a href="'+href+'">'+icon(k)+name+'</a>'
 function render(){
  if(closed)return
  if(self.guard&&location.hash!==base&&location.hash!=="#search"&&!self.guard()){history.replaceState(null,"",base);return}
  if(!inDesk()){
   if(self.drafts.size&&!confirm('Opuścić pulpit i porzucić lokalne szkice?')){
    history.replaceState(null,'',self.page)
    return
   }
   self.drafts.clear()
   location.reload();return
  }
  self.page=location.hash
  const page=location.hash
  if(wrap&&(page===base||page==='#first'||page==='#search')){overlay();return}
  disposePanel?.()
  disposePanel=null
  dialog?.close()
  dialog=null
  dispose?.()
  const isStudio=Object.hasOwn(studioPages,page)
  const isMail=isStudio||Object.hasOwn(folders,page)
  const module11=sectionE(page)||sectionD(page)||sectionC(page)||sectionB(page)||section12(page)||section11(page),planning=isPlan(page),sale=isSales(page),campaign=isDispatch(page)
  base=module11||planning||sale||campaign||isMail?page:'#today'
  const title=module11|| (planning?'Plan':sale?'Sprzedaż':campaign?'Kampanie':pages[base])
  document.title=title+' · MailLido'
  root.innerHTML=`<div class="ux"><nav class="rail" aria-label="Nawigacja główna">
   <a class="brand4" href="/"><img src="./logo.svg" alt="MailLido"><img src="./logo-dark.svg" alt="MailLido"></a>
   ${link('#today','today','Dzisiaj')+link('#mail','conversations','Poczta')+link('#contacts','contacts','Kontakty')+link('#campaigns','campaigns','Kampanie')+link('#sales','sales','Sprzedaż')+link('#plan','tasks','Plan')+link('#rules','rules','Automatyzacje')+link('#reports','reports','Raporty')+link('#integrations','plug','Integracje')+(admin?link('#boxes','server','Skrzynki')+link('#people','team','Zespół')+link('#network','server','Usługi'):'')}
   <details class="who"><summary><i>${esc(initials(user.username))}</i><span><b>${esc(user.username)}</b><small>${esc(user.workspace)}</small></span>⌄</summary>
   <div class="pop">${picker()}<a href="#account">Moje konto</a>${user.role==='owner'?'<a href="#setup">Pierwsze uruchomienie</a>':''}<a href="#first">Pierwszy dzień</a><a href="/#settings">Ustawienia</a><a href="/#reports">Raporty</a><button data-do="logout">Wyloguj</button></div></details>
  </nav><div class="desk"><div class="top4"><button class="toggle" aria-label="Menu" aria-expanded="false">${icon('menu')}</button>
   <div class="title4"><h1>${title}</h1><div>${new Date().toLocaleDateString('pl-PL',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div></div>
   <a class="find4" href="#search" aria-label="Szukaj">${icon('search')}<span>Szukaj</span></a>
   <button class="notify" aria-label="Powiadomienia">${icon('bell')}</button>
   ${user.role==='viewer'?'':`<details class="new4"><summary class="go">${icon('plus')}Nowe</summary><div class="pop"><a href="#contacts">Kontakty</a><a href="#mail">Poczta</a><a href="#wizard">Kampania</a><a href="#plan">Plan</a><a href="#first">Pierwszy dzień</a></div></details>`}
  </div><div role="alert"></div><div class="work4"><p role="status">Ładowanie…</p></div></div></div>`
  wrap=root.firstElementChild
  applyDensity(wrap,user)
  const area=wrap.querySelector('.work4')
  const toggle=wrap.querySelector('.toggle')
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(wrap.classList.toggle('expanded')))
  wrap.onclick=e=>{
   if(e.target.closest('.rail a')&&wrap.classList.contains('expanded'))toggle.click()
   for(const el of wrap.querySelectorAll('.pop'))if(!el.parentNode.contains(e.target))el.parentNode.open=false
   if(wrap.classList.contains('expanded')&&!e.target.closest('.rail,.toggle'))toggle.click()
  }
  wrap.onkeydown=e=>{
   if(e.key!=='Escape'||e.target.closest('dialog'))return
   const menu=wrap.querySelector('details[open] .pop')
   if(menu){menu.parentNode.open=false;menu.parentNode.firstChild.focus()}
   else if(wrap.classList.contains('expanded')){toggle.click();toggle.focus()}
  }
  wrap.querySelector('.notify').onclick=()=>{self.bell=true;location.hash='search'}
  wrap.querySelector('.rail a[href="'+(module11?(sectionE(page)?'#account':sectionD(page)?'#network':sectionC(page)?'#people':sectionB(page)?'#boxes':module11==='Integracje'?'#integrations':module11==='Raporty'?'#reports':'#rules'):planning?'#plan':sale?'#sales':campaign?'#campaigns':isMail?'#mail':'#today')+'"]')?.setAttribute('aria-current','page')
  if(module11||planning||campaign||sale){
   wrap.classList.add('mail5','dispatch7')
   wrap.querySelector('.title4 div').remove()
   wrap.querySelector('.find4').outerHTML='<label class="find5">'+icon('search')+'<input type="search" aria-label="Szukaj" placeholder="Szukaj" maxlength="160"></label>'
   const add=wrap.querySelector('.new4')
   if(add)add.outerHTML='<a class="go" href="#wizard">'+icon('plus')+' Nowa kampania</a>'
   if(sectionE(base))dispose=account(area,self,base)
   else if(sectionD(base))dispose=services(area,self,base)
   else if(sectionC(base))dispose=team(area,self,base)
   else if(sectionB(base))dispose=boxes(area,self,base)
   else if(section12(base))dispose=connections(area,self,base)
   else if(module11)dispose=insights(area,self,base)
   else if(planning)dispose=plan(area,self,base)
   else if(sale){
    const create=wrap.querySelector('.top4 .go')
    if(create)create.outerHTML='<button class="go create9">'+icon('plus')+' Nowa szansa</button>'
    dispose=sales(area,self,base)
   }else dispose=dispatch(area,self,base)
  }else if(isMail){
   wrap.classList.add('mail5')
   wrap.querySelector('.title4 div').remove()
   wrap.querySelector('.find4').outerHTML='<label class="find5">'+icon('search')+'<input type="search" aria-label="Szukaj w poczcie" placeholder="Szukaj w poczcie" maxlength="160"></label>'
   const add=wrap.querySelector('.new4')
   if(add)add.outerHTML='<button class="go write5">'+icon('plus')+'Napisz</button>'
   dispose=isStudio?studio(area,self,base):mail(area,self,folders[base])
  }else dispose=queue(area,self)
  overlay()
 }
 function overlay(){
  disposePanel?.()
  disposePanel=null
  if(dialog){dialog.close();dialog.remove();dialog=null}
  const page=location.hash
  document.title=(isSales(page)?'Sprzedaż':isDispatch(page)?'Kampanie':pages[page])+' · MailLido'
  if(page===base)return
  const menu=wrap.querySelector('details[open] .pop')
  if(menu){menu.parentNode.open=false;menu.parentNode.firstChild.focus()}
  if(wrap.classList.contains('expanded'))wrap.querySelector('.toggle').click()
  dialog=document.createElement('dialog')
  dialog.className=page==='#search'?'lookup4':'start4'
  dialog.setAttribute('aria-labelledby','panelTitle4')
  dialog.innerHTML=`<div class="line4"><h2 id="panelTitle4">${pages[page]}</h2><button aria-label="Zamknij">${icon('close')}</button></div><div class="panelBody4">Ładowanie…</div>`
  wrap.append(dialog)
  const close=()=>{
   history.replaceState(null,'',base)
   render()
  }
  dialog.oncancel=e=>{e.preventDefault();close()}
  dialog.querySelector('button').onclick=close
  dialog.onclick=e=>{
   if(e.target.closest('a[href="#today"]')){e.preventDefault();close()}
   if(e.target!==dialog)return
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
  dialog.showModal()
  // The dialog is a sibling of the live queue, never a replacement for it.
  disposePanel=(page==='#first'?first:search)(dialog.lastElementChild,self)
 }
  function leave(e){if(self.drafts.size||self.guard){e.preventDefault();e.returnValue=true}}
 const shortcut=ev=>{
  if(!ev.altKey||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.repeat||ev.defaultPrevented||root.inert||root.querySelector('dialog[open]')||ev.target.closest?.('input,textarea,select,[contenteditable]'))return
  const hash={Digit1:'today',Digit2:'mail',Digit3:'contacts'}[ev.code]
  if(hash){ev.preventDefault();location.hash=hash}
 }
 window.addEventListener('keydown',shortcut)
 window.addEventListener('beforeunload',leave)
 window.addEventListener('hashchange',render)
 render()
 return ()=>{closed=true;window.removeEventListener('keydown',shortcut);disposePanel?.();dialog?.close();dispose?.();self.drafts.clear();window.removeEventListener('beforeunload',leave);window.removeEventListener('hashchange',render)}
}

function first(area,{api,esc,icon,admin,user}){
 const steps=[
 ['Dodaj kontakt','Utwórz osobę lub zaimportuj listę','contacts','Dodaj pierwszą osobę do katalogu lub zaimportuj kontakty z pliku CSV.','#contacts','Otwórz kontakty'],
 ['Połącz skrzynkę','Dodaj konto pocztowe','conversations','Połącz konto, aby odbierać wiadomości i odpowiadać w MailLido.','/#mailboxes?new=1','Dodaj skrzynkę'],
 ['Sprawdź pocztę','Przetestuj odbiór i wysyłkę','campaigns','Sprawdź połączenia IMAP i SMTP. Test połączenia nie wysyła wiadomości.','/#mailboxes','Sprawdź połączenia'],
 ['Zaproś zespół','Wybierz osoby i role','team','Wybierz rolę i zakres dostępu do skrzynek.','/#settings?section=team','Otwórz ustawienia']
 ]
 async function load(){
  const [setup,members,invites]=await Promise.all([api('system/setup/'),...(admin?[api('team/').catch(()=>null),api('team/invitations/').catch(()=>null)]:[])])
  if(!area.isConnected)return
  const done=[setup.has_contacts,setup.visible_mailboxes>0,setup.verified_mailboxes>0,admin?(members?.length>1||invites?.length>0?true:members&&invites?false:null):null]
  const count=done.filter(Boolean).length
  area.innerHTML=`<div class="split4 onboarding4"><div class="steps4"><div class="line4"><h2>Pierwsze kroki</h2><strong>${count} z 4</strong></div>
  <progress max="4" value="${count}" aria-label="Ukończone kroki"></progress>
  ${steps.map(([name,desc],i)=>`<button class="step4"><i>${done[i]?icon('check'):done[i]===null?'?':i+1}</i><span><b>${name}</b><small>${desc}</small></span>${icon('next')}</button>`).join('')}
  <a href="#today">Pomiń na razie</a></div><div class="card4 intro4"></div></div>`
  const buttons=[...area.querySelectorAll('.step4')],panel=area.querySelector('.intro4')
  function choose(i){
   buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
   const [name,,k,desc,url,cta]=steps[i]
   const permitted=i===0?user.role!=='viewer':admin
   panel.innerHTML=`<i>${icon(k)}</i><h2>${name}</h2><p>${desc}</p>
   ${permitted?'<a class="go" href="'+url+'">'+icon('plus')+cta+'</a>':'<p>Poproś administratora o pomoc.</p>'}
   <div>${icon('info')}${done[i]===null?'Nie można potwierdzić stanu zespołu.':'Możesz korzystać z CRM bez skrzynki.'}</div>`
  }
  buttons.forEach((b,i)=>b.onclick=()=>{choose(i);if(innerWidth<900)panel.scrollIntoView({block:'nearest'})})
  choose(Math.max(0,done.findIndex(x=>!x)))
 }
 load().catch(()=>{area.innerHTML='<p role="alert">Nie udało się pobrać konfiguracji.</p><a href="#today">Dzisiaj</a>'})
}

function search(area,s){
 const {api,icon,esc,initials,clock}=s
 let timer,version=0,tab=0,background=false,seq=0,busy=false
 const kinds=['Wszystkie','Kontakty','Rozmowy','Kampanie']
 area.innerHTML=`<div class="split4 search4"><div class="card4 results4">
 <label>${icon('search')}<input type="search" maxlength="160" aria-label="Szukaj w MailLido" placeholder="Szukaj w MailLido"></label>
 <div class="tabs4">${kinds.map(k=>'<button>'+k+'</button>').join('')}</div>
 <h2>Wyniki wyszukiwania</h2><div class="results-list" aria-live="polite"></div>
 <div class="line4"><h2>Ostatnie wyszukiwania</h2><button class="clear4">Wyczyść</button></div><div class="recent4"></div></div>
 <div class="card4" tabindex="-1" id="alerts4"><h2>${icon('bell')}Powiadomienia</h2>
 <div class="tabs4"><button>Przypomnienia <span></span></button><button>Prace w tle</button></div><div class="notices4"></div></div></div>`
 const $=q=>area.querySelector(q),input=$('input'),out=$('.results-list'),log=$('.recent4'),notes=$('.notices4')
 const buttons=[...area.querySelectorAll('.results4 button:not(.clear4)')]
 function historyList(){
  $('.clear4').disabled=!s.history.length
  log.innerHTML=s.history.map(x=>'<button>'+icon('clock')+esc(x)+'</button>').join('')||'<p>Brak historii w tej sesji.</p>'
  ;[...log.children].forEach((el,i)=>el.onclick=()=>{if(s.history[i]){input.value=s.history[i];input.focus();find()}})
 }
 function remember(){
  const q=input.value.trim()
  if(q.length>=2){s.history=[q,...s.history.filter(x=>x!==q)].slice(0,5);historyList()}
 }
 $('.clear4').onclick=()=>{s.history=[];historyList()}
 function find(){
  clearTimeout(timer)
  const token=++version,term=input.value.trim(),q=encodeURIComponent(term)
  s.term=input.value
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)))
  out.textContent=term.length<2?'Wpisz co najmniej dwa znaki.':'Szukam…'
  if(term.length<2)return
  timer=setTimeout(async()=>{
   const paths=['contacts/?limit=5&q=','conversations/?q=','campaigns/?q=']
   const pages=await Promise.allSettled(paths.map((path,i)=>!tab||tab===i+1?api(path+q):{results:[]}))
   if(version!==token||!area.isConnected)return
   const rows=pages.flatMap((page,i)=>page.status==='rejected'?[]:page.value.results.slice(0,5).map(x=>{
    const title=x.name||x.subject||x.email||'Bez tematu'
    const href=['#contacts/'+encodeURIComponent(x.id),'/#conversations?thread='+encodeURIComponent(x.id),'#campaign/'+encodeURIComponent(x.id)][i]
    return `<a href="${esc(href)}"><i>${i?icon(i===1?'today':'campaigns'):esc(initials(title))}</i><span><b>${esc(title)}</b><small>${esc(!i&&x.email||kinds[i+1])}</small></span>•••</a>`
   }))
   const error=pages.some(p=>p.status==='rejected')
   out.innerHTML=rows.join('')+(error?'<p role="alert">Nie udało się pobrać części wyników. <button>Ponów</button></p>':rows.length?'':'Brak wyników. Zmień filtr lub zapytanie.')
   out.querySelectorAll('a').forEach(a=>a.onclick=remember)
   if(out.querySelector('button'))out.querySelector('button').onclick=find
  },250)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{tab=i;find()})
 input.oninput=find
 input.onkeydown=e=>{if(e.key==='Enter'){remember();out.querySelector('a')?.focus()}}
 input.value=s.term||''
 historyList();find()
 const tabs=[...area.querySelectorAll('#alerts4 button')]
 async function refresh(){
  if(busy)return
  const token=++seq
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(background))))
  try{
   const data=await api(background?'outbox/?offset=0':'reminders/')
   if(token!==seq||!area.isConnected)return
   if(!background)$('#alerts4 span').textContent=data.count
   if(background){
    const labels={accepted:'Przyjęte',queued:'W kolejce',blocked:'Zablokowane',failed:'Błąd',unknown:'Nieznany wynik',rejected:'Odrzucone',submitting:'Przekazywanie'}
    notes.innerHTML='<h3>Kolejka wysyłek</h3>'+data.results.map(x=>'<p>'+esc(x.subject)+' · '+esc(labels[x.state]||x.state)+'</p>').join('')+'<a href="#queue">Otwórz kolejkę</a>'
    return
   }
   const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1)
   notes.innerHTML=data.results.map(x=>{
    const date=new Date(x.due_at)
    return `<div class="note4">${icon('clock')}<div><b>${esc(x.title)}</b><small>${date.toDateString()===yesterday.toDateString()?'Wczoraj':date.toLocaleDateString('pl-PL')}, ${clock(date)}</small>
    <div><button>${icon('check')}Oznacz jako przeczytane</button><button>${icon('clock')}Przypomnij za godzinę</button></div></div></div>`
   }).join('')||'<p>Brak nowych przypomnień.</p>'
   notes.querySelectorAll('button').forEach((b,i)=>b.onclick=async()=>{
    if(busy)return
    busy=true;seq++;notes.inert=true;tabs.forEach(x=>x.disabled=true)
    try{await api('reminders/'+data.results[Math.floor(i/2)].id+'/','POST',{snooze_minutes:i%2?60:0})}
    catch{notes.insertAdjacentHTML('beforeend','<p role="alert">Nie udało się zmienić przypomnienia.</p>');return}
    finally{busy=false;notes.inert=false;tabs.forEach(x=>x.disabled=false)}
    await refresh();tabs[0].focus()
   })
  }catch{if(token===seq)notes.innerHTML='<p role="alert">Nie udało się pobrać listy. Wybierz zakładkę ponownie.</p>'}
 }
 tabs.forEach((el,i)=>el.onclick=()=>{background=!!i;notes.textContent='Ładowanie…';refresh()})
 refresh()
 const target=s.bell?$('#alerts4'):input
 if(s.bell)area.querySelector('.search4').classList.add('notices-first')
 s.bell=false
 setTimeout(()=>{if(target.isConnected)target.focus()},0)
 const poll=setInterval(()=>{if(!document.hidden&&!notes.contains(document.activeElement))refresh()},30000)
 return ()=>{clearInterval(poll);clearTimeout(timer);version++;seq++}
}

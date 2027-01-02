import {auditView} from './team-audit.js'

const pages={'#people':'Osoby','#roles':'Role i uprawnienia','#audit-log':'Dziennik audytu'}
export const sectionC=h=>Object.hasOwn(pages,h)?'Zespół i audyt':''
const roles={member:'Członek',viewer:'Odczyt',admin:'Administrator',owner:'Właściciel'}
const grants={none:'Brak',read:'Odczyt',send:'Wyślij'}
const stamp=t=>t?new Date(t).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—'
const invitePath='team/invitations/'
const rights=(role,extra,active)=>{
 const admin=['admin','owner'].includes(role)
 return [active,active&&role!=='viewer',active&&(admin||role==='member'&&extra),active&&admin,active&&admin]
}
const labels=['Odczyt kontaktów','Edycja kontaktów','Eksport kontaktów','Zarządzanie zespołem','Dziennik audytu']

export function team(area,s,page){
 const {api,esc:e,user,icon}=s,desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 const top=desk.querySelector('.top4 .go')
 if(!s.admin){top?.remove();area.textContent='Wymagany dostęp administratora.';return}
 const btn=(key,t,go=false)=>`<button type="button" class="${go?'go':''}" data-team="${key}">${t}</button>`
 const field=(k,t)=>`<div class="field11"><b>${k}</b><span>${e(t)}</span></div>`
 const pill=(t,good)=>`<span class="pill7 ${good?'p-running':''}">${t}</span>`
 const opts=(map,value)=>Object.entries(map).map(([k,t])=>`<option value="${k}" ${value===k?'selected':''}>${t}</option>`).join('')
 const roleOptions=value=>opts(Object.fromEntries(Object.entries(roles).filter(([r])=>r!=='owner'&&(r!=='admin'||user.role==='owner'))),value)
 const grid=(left,right)=>`<div class="cols11"><section>${left}</section><aside class="info9" tabindex="-1">${right}</aside></div>`
 if(top)top.outerHTML=btn('invite',icon('plus')+' Zaproś osobę',true)
 const invite=desk.querySelector('[data-team=invite]')
 area.innerHTML='<nav class="mtabs">'+Object.entries(pages).map(([h,t])=>`<a href="${h}" ${h===page?'aria-current="page"':''}>${t}</a>`).join('')+`</nav><div class="body7 sales9 ux11 ux12 uxC ${page.slice(1)}"><div role="status" class="note9"></div><div class="view12"></div></div>`
 const view=area.querySelector('.view12'),note=t=>area.querySelector('.note9').textContent=t
 let members=[],person,detail,modal,busy=false,dead=false,cleanup
 const actions={}
 function dirty(on){s.guard=on?()=>confirm('Porzucić niezapisane zmiany?'):null}
 function discard(){return !s.guard||s.guard()}
 function focus(){
  if(matchMedia('(max-width:899px)').matches){
   const panel=view.querySelector('aside')
   requestAnimationFrame(()=>{if(panel?.isConnected){panel.focus({preventScroll:true});panel.scrollIntoView()}})
  }
 }
 function dialog(title,content,submit,secret){
  return new Promise(resolve=>{
   if(dead)return resolve(null)
   const d=modal=document.createElement('dialog')
   d.className='dialog7 dialog12 teamDialog'
   d.innerHTML=`<h2>${e(title)}</h2><form method="dialog">${content}<div class="buttons10"><button value="cancel" formnovalidate>${secret?'Zamknij':'Anuluj'}</button>${secret?btn('copy','Kopiuj kod',true):`<button value="save" class="go">${submit}</button>`}</div></form>`
   const f=d.querySelector('form')
   f.onsubmit=ev=>ev.stopPropagation()
   if(secret){
    const copy=d.querySelector('[data-team=copy]')
    copy.onclick=async()=>{
     try{await navigator.clipboard.writeText(secret);copy.textContent='Skopiowano'}
     catch{d.querySelector('textarea').select();copy.textContent='Skopiuj zaznaczony kod'}
    }
   }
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
  if(invite)invite.disabled=true
  view.setAttribute('aria-busy','true');note('')
  try{await fn()}
  catch(err){
   if(dead||err.message==='cancel')return
   if([401,403,404].includes(err.code)){
    view.replaceChildren();members=[];person=detail=null;dirty(false)
    if(invite)invite.remove();search.oninput=null
    note('Dostęp wygasł lub operacja jest niedostępna. Odśwież stronę.')
   }else note(err.message==='auth'?'Nie potwierdzono tożsamości. Spróbuj ponownie.':err.code===409?'Dane zmieniły się w innej sesji. Odśwież widok przed zapisem.':err.code===400?'Sprawdź dane, rolę i wcześniejsze zaproszenia.':'Nie udało się wykonać operacji. Spróbuj ponownie.')
  }finally{
   busy=view.inert=search.disabled=false
   if(invite)invite.disabled=false
   view.removeAttribute('aria-busy')
  }
 }
 async function create(data){
  const issued=await protectedCall(invitePath,'POST',data)
  if(dead)return
  await dialog('Kod zaproszenia',`<p>${e(data.email)} · ${roles[data.role]}</p><p>Przekaż kod bezpiecznym kanałem. Jest widoczny tylko teraz. Ważny do ${e(stamp(issued.expires_at))}.</p><textarea readonly rows="3" aria-label="Kod zaproszenia">${e(issued.token)}</textarea>`,null,issued.token)
  if(!dead&&page==='#people'&&view.querySelector('.invitesC'))await invitations()
 }
 if(invite)invite.onclick=()=>run(async()=>{
  const data=await dialog('Zaproś osobę',`<label>Adres e-mail<input name="email" type="email" required maxlength="254"></label><label>Rola<select name="role">${roleOptions('viewer')}</select></label><p>Kod przekażesz ręcznie. Ponowne zaproszenie unieważni poprzedni kod. Skrzynki przydzielisz po dołączeniu.</p>`,'Utwórz kod')
  if(data)await create(data)
 })
 async function invitations(){
  const rows=await protectedCall(invitePath)
  if(dead)return
  view.querySelector('.invitesC').innerHTML=rows.map((r,i)=>{
   const state=r.revoked?'Cofnięte':r.accepted_at?'Przyjęte':Date.parse(r.expires_at)<=Date.now()?'Wygasło':'Do '+stamp(r.expires_at)
   const allowed=!r.accepted_at&&!r.revoked&&(r.role!=='admin'||user.role==='owner')
   actions['renew'+i]=()=>{if(confirm('Utworzyć nowy kod dla '+r.email+' i unieważnić poprzedni?'))return create({email:r.email,role:r.role})}
   actions['revoke'+i]=async()=>{
    if(!confirm('Cofnąć zaproszenie dla '+r.email+'?'))return
    await protectedCall(invitePath+r.id+'/','DELETE')
    if(!dead)await invitations()
   }
   return `<div class="inviteC"><span><b>${e(r.email)}</b><br>${roles[r.role]} · ${e(state)}</span>${allowed?btn('renew'+i,'Ponów')+btn('revoke'+i,'Cofnij'):''}</div>`
  }).join('')||'<p>Brak zaproszeń.</p>'
 }
 actions.invitations=invitations
 async function load(id,refresh=true){
  const fresh=refresh?await api('team/'):members
  if(dead)return
  const next=fresh.find(r=>r.id===id)||fresh[0]
  if(!next){view.textContent='Brak osób.';return}
  const access=await api('team-control/?member_id='+next.id)
  if(dead)return
  members=fresh;person=next;detail=access
  s.memberC=person.id
  Object.assign(person,{role:detail.role,active:detail.active,can_export:detail.can_export})
  dirty(false)
  if(page==='#people')people()
  else role()
 }
 function people(){
  const p=person
  const canEdit=detail.editable&&p.active
  const left=`<h2>Zespół</h2><div class="rowC headC"><b>Osoba</b><b>Rola</b><b>Stan</b></div><div class="membersC"></div><h3>Zaproszenia</h3>${btn('invitations','Pokaż zaproszenia',true)}<div class="invitesC"></div>`
  const rows=p.active?detail.boxes.map((box,i)=>{
   const mode=p.role==='viewer'&&box.access==='send'?'read':box.access
   const allowed=p.role==='viewer'?{none:'Brak',read:'Odczyt'}:grants
   return `<label class="boxC"><b>${e(box.email)}</b>${canEdit?`<select data-grant="${i}" data-before="${mode}">${opts(allowed,mode)}</select>`:grants[mode]}</label>`
  }).join(''):''
  view.innerHTML=grid(left,`<h2>${e(p.username)}</h2>${field('Organizacja',user.workspace)}${field('Rola',roles[p.role])}${field('Ostatnie logowanie',stamp(p.last_login))}${field('Skrzynki',p.mailbox_count)}
   <div class="buttons10">${btn('role',icon('pencilB')+(canEdit?' Zmień rolę':' Pokaż prawa'),true)}${detail.editable?btn('toggle',icon('powerC')+(p.active?' Wyłącz konto':' Włącz konto')):''}</div>
   <h3>Dostęp do skrzynek</h3>${rows||'<p>Brak skrzynek do wyświetlenia.</p>'}${canEdit&&rows?'<div class="buttons10">'+btn('grants','Zapisz dostęp',true)+'</div>':''}`)
  function list(){
   const q=search.value.trim().toLowerCase()
   view.querySelector('.membersC').innerHTML=members.filter(r=>(r.username+' '+roles[r.role]).toLowerCase().includes(q)).map(r=>{
    const initials=r.username.split(/[._@ -]+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase()
    actions['person'+r.id]=async()=>{if(discard()){await load(r.id,false);focus()}}
    return `<button type="button" class="rowC ${r===p?'active11':''}" data-team="person${r.id}" aria-pressed="${r===p}"><b><i>${e(initials)}</i>${e(r.username)}</b><span>${roles[r.role]}</span>${pill(r.active?'Aktywne':'Wyłączone',r.active)}</button>`
   }).join('')||'<p>Brak wyników.</p>'
  }
  search.oninput=list;list()
  const changes=()=>[...view.querySelectorAll('[data-grant]')].filter(el=>el.value!==el.dataset.before).map(el=>{
   const box=detail.boxes[el.dataset.grant]
   return {mailbox:box.id,previous:box.access,access:el.value}
  })
  view.onchange=()=>dirty(changes().length>0)
  actions.role=()=>{location.hash='#roles'}
  actions.grants=async()=>{
   const edits=changes()
   if(!edits.length)return note('Nie zmieniono dostępu.')
   if(edits.some(x=>x.previous!=='none'&&x.access!=='send')&&!await review(p,'Ograniczyć dostęp do skrzynek?'))return
   await protectedCall('team-control/','POST',{member_id:p.id,version:detail.version,changes:edits})
   if(dead)return
   dirty(false);await load(p.id);note('Zapisano dostęp.')
  }
  actions.toggle=async()=>{
   if(s.guard)return note('Najpierw zapisz zmiany dostępu lub przywróć poprzednie wartości.')
   if(p.active?!await review(p,'Wyłączyć konto?',true):!confirm('Włączyć konto '+p.username+' bez przywracania skrzynek?'))return
   await update({active:!p.active})
  }
 }
 async function review(p,title,disable=false){
  const now=await api('team-control/?member_id='+p.id)
  if(now.version!==detail.version)throw Object.assign(Error(),{code:409})
  return dialog(title,`<b>${e(p.username)}</b><p>Otwarte zadania: ${now.tasks}. Otwarte szanse: ${now.deals}.</p><p>Przed ograniczeniem dostępu przekaż otwarte sprawy w sprzedaży. Ta operacja nie zmieni ich właściciela.</p>${disable?'<p>Wyłączenie zakończy sesje i usunie uprawnienia do skrzynek.</p>':''}`,disable?'Wyłącz konto':'Kontynuuj')
 }
 async function update(data){
  const id=person.id
  await protectedCall('team/'+id+'/','PATCH',{...data,version:detail.version})
  if(dead)return
  dirty(false);await load(id);note('Zapisano zmiany.')
 }
 function role(){
  const p=person,editable=detail.editable&&p.active
  const picker=`<select aria-label="Osoba" class="pickC">${members.map(r=>`<option value="${r.id}" ${r===p?'selected':''}>${e(r.username)}</option>`).join('')}</select>`
  view.innerHTML=grid(picker+`<h2>Rola w organizacji</h2><label class="roleC">Rola<select name="role" ${editable?'':'disabled'}>${editable?roleOptions(p.role):opts({[p.role]:roles[p.role]},p.role)}</select></label>
  <label class="checkC"><input type="checkbox" name="extra" ${p.can_export?'checked':''}> Dodatkowy eksport</label>
  <div class="changesC" aria-live="polite"></div>${editable?'<div class="buttons10">'+btn('save','Zapisz zmiany',true)+btn('undo','Cofnij')+'</div>':'<p>Tylko podgląd</p>'}`,'')
  const pick=view.querySelector('.pickC'),roleInput=view.querySelector('[name=role]'),extra=view.querySelector('[name=extra]')
  const before=rights(p.role,p.can_export,p.active)
  function preview(){
   const value=roleInput.value
   extra.disabled=!editable||value!=='member'
   const after=rights(value,extra.checked,p.active)
   const changes=labels.map((t,i)=>before[i]===after[i]?'':`<div class="${after[i]?'plusC':'minusC'}">${after[i]?'＋':'−'}　${t}</div>`).join('')
   const sending=detail.boxes.some(x=>x.access==='send')&&(value==='viewer')!==(p.role==='viewer')
   const changed=editable&&(p.role!==value||value==='member'&&p.can_export!==extra.checked)
   dirty(changed)
   view.querySelector('.changesC').innerHTML=changed?`<h3>Zmiany po zapisie</h3>${changes||roles[p.role]+' → '+roles[value]}${sending?'<p>'+(value==='viewer'?'Wysyłka z przydzielonych skrzynek zostanie zablokowana.':'Przydzielone prawa wysyłki staną się aktywne.')+'</p>':''}<p>Zmiana zakończy aktywne sesje tej osoby.</p>`:''
   if(editable)view.querySelectorAll('[data-team]').forEach(t=>t.disabled=!changed)
   const rows=detail.boxes.filter(box=>box.access!=='none'&&p.active)
   view.querySelector('aside').innerHTML=`<h2>${changed?'Prawa po zmianie':'Aktualne prawa'}</h2><div class="rightsC"><b>Uprawnienie</b><b>Dostęp</b><b>Źródło</b></div>`+
    labels.map((t,i)=>`<div class="rightsC"><b>${t}</b>${pill(after[i]?'Tak':'Nie',after[i])}<span>${!p.active?'Konto':i===2&&value==='member'&&after[i]?'Nadanie':'Rola'}</span></div>`).join('')+
    '<h3>Skrzynki</h3>'+rows.map(r=>`<div class="boxC"><b>${e(r.email)}</b>${r.access==='send'&&value!=='viewer'?'Wysyłka':'Odczyt'}</div>`).join('')+
    (rows.length<p.mailbox_count?'<p>Pozostałe skrzynki są poza Twoim zakresem.</p>':!rows.length?'<p>Brak dostępu.</p>':'')
  }
  roleInput.onchange=extra.onchange=preview
  pick.onchange=()=>{
   const next=Number(pick.value);pick.value=p.id
   if(discard())run(()=>load(next,false))
  }
  search.oninput=()=>{
   for(const option of pick.options)option.hidden=!option.text.toLowerCase().includes(search.value.trim().toLowerCase())
  }
  actions.undo=()=>{roleInput.value=p.role;extra.checked=p.can_export;preview()}
  actions.save=async()=>{
   const value=roleInput.value
   if(rights(value,extra.checked,p.active).some((yes,i)=>!yes&&before[i])&&!await review(p,'Ograniczyć uprawnienia?'))return
   await update({role:value,can_export:value==='member'&&extra.checked})
  }
  preview()
 }
 view.onclick=ev=>{
  const key=ev.target.closest('[data-team]')?.dataset.team
  if(key&&Object.hasOwn(actions,key))run(actions[key])
 }
 if(page==='#audit-log')cleanup=auditView({view,search,actions,api,e,icon,grid,field,btn,run,focus,dialog,dead:()=>dead})
 else run(()=>load(s.memberC))
 return ()=>{dead=true;dirty(false);cleanup?.();modal?.close();modal?.remove()}
}

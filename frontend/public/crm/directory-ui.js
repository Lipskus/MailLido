const icons={
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 filter:'M2 3h20l-8 10v7l-4 2v-9z',
 email:'M2 5h20v14H2zM2 6l10 8L22 6',
 company:'M5 22V2h14v20H5M10 22v-5h4v5M9 6h1m4 0h1M9 10h1m4 0h1M9 14h1m4 0h1',
 phone:'M6 3H3Q1 13 12 20q4 2 9 1v-5l-5-2-2 2-6-6 2-2z',
 owner_label:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7z',
 language:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20'
}
function icon(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',icons[key])
 svg.append(path)
 return svg
}
function button(text,label){
 const el=document.createElement('button')
 el.type='button'
 el.textContent=text
 if(label)el.setAttribute('aria-label',label)
 return el
}
function checkbox(label){
 const el=document.createElement('input')
 el.type='checkbox'
 el.setAttribute('aria-label',label)
 return el
}
export function decorateFields(form){
 for(const control of form.querySelectorAll('input,select')){
  if(control.required){
   const caption=document.createElement('span')
   const label=control.closest('label')
   caption.textContent=label.firstChild.textContent
   label.firstChild.replaceWith(caption)
  }
  const key=control.name.replace(/^extra-/,'')
  if(!icons[key])continue
  control.closest('label').classList.add('with-symbol')
  control.after(icon(key))
 }
 const polish=form.querySelector('option[value="pl"]')
 if(polish)polish.textContent='Polski'
}

// Move existing controls without duplicating user state, permissions or event handlers.
export function compactAccount(header,initials){
 if(header.querySelector('.account-menu'))return
 const menu=document.createElement('details')
 menu.className='account-menu'
 const trigger=document.createElement('summary')
 trigger.setAttribute('aria-label','Menu konta')
 const avatar=document.createElement('span')
 avatar.className='initials'
 avatar.textContent=initials
 const caption=document.createElement('span')
 const name=header.querySelector('.theme + strong + span')
 const workspace=header.querySelector('strong')
 const title=document.createElement('b')
 title.textContent=name.textContent
 const sub=document.createElement('small')
 sub.textContent=workspace.textContent
 caption.append(title,sub)
 name.remove()
 workspace.remove()
 trigger.append(avatar,caption)
 const options=document.createElement('div')
 options.append(...header.querySelectorAll('.theme,.profileLinkE,[data-do=sessions],[data-do=team],[data-do=audit],[data-do=logout]'))
 menu.append(trigger,options)
 menu.addEventListener('toggle',()=>{
  if(menu.open)menu.scrollIntoView({block:'nearest'})
 })
 header.append(menu)
 const plan=header.querySelector('[data-do=tasks]')
 plan.setAttribute('aria-label','Zadania')
 plan.lastChild.textContent='Plan'
 header.querySelector('[data-do=companies]').hidden=true
 menu.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.open){
   e.preventDefault()
   menu.open=false
   trigger.focus()
  }
 })
}

// Interpret unambiguous ISO and Polish dates. Unknown text keeps the locale order.
function dateKey(text){
 const parts=/^(\d{1,2}) (sty|lut|mar|kwi|maj|cze|lip|sie|wrz|paź|lis|gru) (\d{4})$/iu.exec(text.trim())
 if(!parts)return text
 const month='sty lut mar kwi maj cze lip sie wrz paź lis gru'.split(' ').indexOf(parts[2].toLowerCase())+1
 return parts[3]+'-'+String(month).padStart(2,'0')+'-'+parts[1].padStart(2,'0')
}
const collator=new Intl.Collator('pl',{numeric:true,sensitivity:'base'})
export function directoryUI(root,contacts){
 const table=root.querySelector('.layout table')
 const search=root.querySelector('#search')
 const submit=search.querySelector('.primary')
 const query=search.elements.q
 const language=search.elements.language
 const clear=search.querySelector('[data-do=clear]')
 query.placeholder='Szukaj'
 query.type='search'
 query.setAttribute('aria-label','Szukaj')
 language.setAttribute('aria-label','Język aktywnych kontaktów')
 language.options[0].textContent='Wszyscy aktywni'
 for(const field of [query,language])field.parentElement.firstChild.remove()
 submit.setAttribute('aria-label','Szukaj')
 submit.replaceChildren(icon('search'))
 query.after(submit)
 search.classList.add('directory-search')
 if(!language.value&&!query.value)clear.hidden=true
 language.addEventListener('change',()=>{
  clear.hidden=false
  submit.classList.add('pending-search')
  submit.title='Zastosuj wybrany język'
 })
 const filter=button('Filtry')
 filter.prepend(icon('filter'))
 filter.setAttribute('aria-expanded','false')
 filter.setAttribute('aria-controls','page-filters')
 search.append(filter)
 const panel=document.createElement('div')
 panel.id='page-filters'
 panel.hidden=true
 const only=checkbox('Tylko zaznaczone')
 const label=document.createElement('label')
 label.append(only,'Tylko zaznaczone')
 const scope=document.createElement('select')
 scope.setAttribute('aria-label','Wysyłka na tej stronie')
 for(const [text,value] of [['Każdy status','all'],['Blokada','blocked'],['Sprzeciw','optout']])scope.add(new Option(text,value))
 const count=document.createElement('output')
 panel.append('Na tej stronie',label,scope,count)
 search.parentElement.after(panel)
 filter.onclick=()=>{
  panel.hidden=!panel.hidden
  filter.setAttribute('aria-expanded',String(!panel.hidden))
 }
 const head=table.tHead.rows[0]
 const all=checkbox('Zaznacz widoczne osoby na tej stronie')
 const first=document.createElement('th')
 first.append(all)
 head.prepend(first)
 const body=table.tBodies[0]
 const rows=Array.from(body.rows,(row,index)=>{
  const person=contacts[index]
  const check=checkbox('Zaznacz '+(person.name||person.email))
  row.insertCell(0).append(check)
  const actions=row.cells[5]
  if(!person.suppressed&&!person.outbound_blocked)actions.replaceChildren()
  else actions.classList.add('restricted')
  const more=button('•••','Opcje dla '+(person.name||person.email))
  more.className='more'
  const extra=document.createElement('div')
  extra.hidden=true
  extra.className='row-extra'
  const link=document.createElement('a')
  link.target='_blank'
  link.rel='noopener'
  link.href='#contacts/'+encodeURIComponent(person.id)
  link.textContent='Otwórz osobno'
  extra.append(person.email,' · ',person.language.toUpperCase(),' · ',link)
  row.cells[1].append(extra)
  more.setAttribute('aria-expanded','false')
  more.onclick=()=>{
   extra.hidden=!extra.hidden
   more.setAttribute('aria-expanded',String(!extra.hidden))
  }
  actions.append(more)
  check.onchange=()=>{
   refresh()
   if(row.hidden)only.focus()
  }
  return {row,check,person}
 })
 function refresh(){
  let visible=0,marked=0,total=0
  for(const {row,person,check} of rows){
   row.hidden=(only.checked&&!check.checked)||(scope.value==='blocked'&&!person.outbound_blocked)||(scope.value==='optout'&&!person.suppressed)
   row.classList.toggle('marked',check.checked)
   if(check.checked)total++
   if(!row.hidden){visible++;if(check.checked)marked++}
  }
  all.disabled=!visible
  all.indeterminate=marked>0&&marked<visible
  all.checked=!!visible&&visible===marked
  count.textContent='Widoczne '+visible+' z '+rows.length+' · zaznaczone '+total
  filter.classList.toggle('applied',only.checked||scope.value!=='all'||total>0)
 }
 all.onchange=()=>{
  for(const item of rows)if(!item.row.hidden)item.check.checked=all.checked
  refresh()
 }
 scope.onchange=only.onchange=refresh
 refresh()
 for(const index of [1,2,3,4]){
  const cell=head.cells[index]
  const sort=button(cell.textContent)
  sort.title='Sortuj na tej stronie'
  sort.className='sort'
  sort.onclick=()=>{
   const asc=cell.getAttribute('aria-sort')!=='ascending'
   for(const item of head.cells)item.removeAttribute('aria-sort')
   cell.setAttribute('aria-sort',asc?'ascending':'descending')
   const key=item=>{
    if(index===1)return item.person.name||item.person.email
    const text=item.row.cells[index].textContent
    return index===4?dateKey(text):text
   }
   rows.sort((a,b)=>(asc?1:-1)*collator.compare(key(a),key(b)))
   body.append(...rows.map(item=>item.row))
  }
  cell.replaceChildren(sort)
 }
 head.cells[5].textContent=''
 head.cells[5].setAttribute('aria-label','Wysyłka i opcje')
}

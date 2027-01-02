export function library(grid,s,files){
 const {api,esc,icon,clock,write,options,lang,languages,doc,size,fileData,warn,error,insert,search}=s
 const kind=files?'file':'template',title=files?'Materiały':'Szablony'
 const url='library/?kind='+kind
 const $=q=>grid.querySelector(q)
 let rows=[],selected,timer,seq=0,detail=0,active=true
 const entries=async path=>{
  const list=[]
  do{
   const result=await api(path+'&offset='+list.length)
   list.push(...result.results)
   if(list.length>=result.count||!result.results.length)break
  }while(active)
  return list
 }
 const folder=x=>x.shared?'Zespół':'Prywatne'
 const mark=x=>files?'<span class="format6 '+(x.name.toLowerCase().endsWith('.pdf')?'pdf6':'')+'">'+esc(x.name.split('.').pop().toUpperCase())+'</span>':doc
 const header='<div class="line6 header6"><h2>'+title+'</h2>'+(write?'<button class="go create6">'+icon('plus')+(files?'Dodaj plik':'Nowy szablon')+'</button>':'')+'</div>'
 grid.className='grid6 catalog6 '+(files?'materials6':'templates6')
 grid.innerHTML=`<div class="left6">${header}<div class="filter6 line6">
 <select aria-label="Folder"><option value="">Wszystkie foldery</option><option>Prywatne</option><option>Zespół</option></select>
 <select aria-label="Język listy"><option value="">Język</option>${lang('')}</select>
 ${files?'<select aria-label="Rodzaj"><option value="">Rodzaj</option><option>PDF</option><option>TXT</option></select>':''}</div>
 ${files?'<div class="columns6"><b>Nazwa</b><b>Język</b><b>Wersja</b><b>Rozmiar</b></div>':''}
 <div class="list6"></div></div><div class="side6"><button class="back6">‹ Wróć do listy</button>${files?'':header}<div class="inspect6"></div></div>`
 const list=$('.list6'),panel=$('.inspect6')
 const back=()=>{grid.classList.remove('inspectOpen');list.querySelector('[aria-pressed=true]')?.focus()}
 $('.back6').onclick=back
 grid.onkeydown=e=>{if(e.key==='Escape'&&!e.target.closest('dialog')){if($('.menu5'))$('.menu5').remove();else back()}}
 const run=async fn=>{warn('');try{await fn()}catch(e){if(active)error(e)}}
 function edit(x,copy=false){
  const dlg=document.createElement('dialog')
  dlg.className='edit6'
  const update=x&&!copy
  const head=rows.find(y=>y.series===x?.series)
  dlg.innerHTML=`<h2>${update?'Nowa wersja':files?'Dodaj materiał':'Nowy szablon'}</h2>
   ${files?'<label>Plik PDF lub TXT · do 5 MB<input type="file" accept=".pdf,.txt"></label>':'<label>Nazwa<input name="name" maxlength="200"></label><label>Temat<input name="subject" maxlength="200"></label>'}
   <label>Język<select name="lang">${lang(x?.language||'pl')}</select></label>
   <label>Folder<select name="shared" ${update||!s.admin?'disabled':''}>${options({private:'Prywatne',team:'Zespół'},update&&x.shared?'team':'private')}</select></label>
   <label>${files?'Opis':'Treść'}<textarea maxlength="50000"></textarea></label>
   <div role="alert"></div><div class="line6"><button>Anuluj</button><button class="go">Zapisz</button></div>`
  grid.append(dlg)
  const field=q=>dlg.querySelector(q)
  if(x){
   if(!files){field('[name=name]').value=x.name+(copy?' – kopia':'');field('[name=subject]').value=x.subject}
   field('textarea').value=x.text
  }
  dlg.onclose=()=>dlg.remove()
  field('button').onclick=()=>dlg.close()
  field('.go').onclick=async()=>{
   dlg.inert=true
   try{
    const body={kind,language:field('[name=lang]').value,shared:field('[name=shared]').value==='team',text:field('textarea').value,...(update?{series:x.series,previous:head.number}:{})}
    if(files){
     const f=field('[type=file]').files[0]
     body.data=await fileData(f);body.name=f.name
    }else{
     body.name=field('[name=name]').value;body.subject=field('[name=subject]').value
    }
    const result=await api('library/','POST',body)
    if(!active)return
    dlg.close();selected=result.series;search.value=''
    grid.querySelectorAll('.filter6 select').forEach(el=>el.value='')
    await run(load)
   }catch(e){field('[role=alert]').textContent=e.code===409?'Ktoś zapisał nowszą wersję. Zachowaj tekst i odśwież.':'Nie zapisano. Sprawdź pola, format i uprawnienia.'}
   finally{dlg.inert=false}
  }
  dlg.showModal()
 }
 grid.querySelectorAll('.create6').forEach(b=>b.onclick=()=>edit())
 async function withdraw(x){
  if(!confirm('Wycofać wszystkie wersje „'+x.name+'”? Niewysłane kopie pliku zostaną zablokowane.'))return
  await api('library/','POST',{withdraw:x.series})
  if(active){back();await load()}
 }
 function paint(){
  const [a,b,c]=grid.querySelectorAll('.filter6 select')
  const visible=rows.filter(x=>(!a.value||a.value===folder(x))&&(!b.value||x.language===b.value)&&(!c?.value||x.name.toUpperCase().endsWith('.'+c.value)))
  list.innerHTML=visible.map(x=>`<div class="entry6"><button class="pick6">${mark(x)}<span><b>${esc(x.name)}</b><small>${files?icon('box')+' '+folder(x):folder(x)+' · '+esc(x.author)}</small></span><span>${esc(x.language.toUpperCase())}</span><span>v${x.number}</span>${files?'<span>'+size(x.size)+'</span>':''}</button><button aria-label="Opcje" class="more6">•••</button></div>`).join('')||'Brak wyników.'
  const current=visible.find(x=>x.series===selected)||visible[0]
  ++detail;panel.replaceChildren()
  list.querySelectorAll('.entry6').forEach((el,i)=>{
   const x=visible[i]
   el.querySelector('.pick6').onclick=()=>show(x,true)
   el.querySelector('.more6').onclick=()=>{
    const old=$('.menu5'),same=old?.parentElement===el;old?.remove()
    if(same)return
    const menu=document.createElement('div')
    menu.className='menu5'
    menu.innerHTML='<button>Podgląd</button>'+(write&&x.mine?'<button data-edit>Nowa wersja</button><button data-withdraw>Wycofaj</button>':'')
    el.append(menu)
    menu.querySelector('button').onclick=()=>{menu.remove();show(x,true)}
    if(menu.querySelector('[data-edit]')){
     menu.querySelector('[data-edit]').onclick=()=>{menu.remove();edit(x)}
     menu.querySelector('[data-withdraw]').onclick=()=>{menu.remove();run(()=>withdraw(x))}
    }
    menu.querySelector('button').focus()
   }
  })
  function show(x,manual){
   selected=x.series
   list.querySelectorAll('.pick6').forEach((el,i)=>el.setAttribute('aria-pressed',String(visible[i]===x)))
   if(manual){grid.classList.add('inspectOpen');if(matchMedia('(max-width:899px)').matches)$('.back6').focus()}
   const token=++detail
   panel.textContent='Pobieranie wersji…'
   run(async()=>{
    const editions=await entries(url+'&series='+encodeURIComponent(x.series))
    if(!active||token!==detail)return
    if(!editions.length){panel.textContent='Wersja niedostępna.';return}
    preview(editions,editions[0])
   })
  }
  if(current)show(current)
  else back()
 }
 grid.onclick=e=>{if(!e.target.closest('.more6,.menu5'))$('.menu5')?.remove()}
 function preview(all,x){
  const date=t=>{const d=new Date(t),y=new Date();y.setDate(y.getDate()-1);return (y.toDateString()===d.toDateString()?'Wczoraj':d.toLocaleDateString('pl-PL'))+', '+clock(d)}
  const use=write?'<button class="go use6">'+icon('campaigns')+(files?'Dołącz do szkicu':'Wstaw do szkicu')+'</button>':''
  if(files){
   panel.innerHTML=`<div class="line6 fileTitle6">${mark(x)}<h2>${esc(x.name)}</h2><strong>Dostępny</strong></div>
    <dl><dt>Folder</dt><dd>${folder(x)}</dd><dt>Autor</dt><dd>${esc(x.author)}</dd><dt>Język</dt><dd>${esc(languages[x.language]||x.language)}</dd><dt>Rozmiar</dt><dd>${size(x.size)}</dd></dl>
    <div class="section6"><h3>Opis</h3>${esc(x.text||'Brak opisu')}</div>
    <div class="section6"><h3>Wersje</h3><div class="versions6">${all.map(v=>'<label><input type="radio" name="version" '+(v===x?'checked':'')+'><b>v'+v.number+'</b><span>'+date(v.created)+'</span>'+size(v.size)+'</label>').join('')}</div></div>
    <div class="line6 note6">${icon('info')} Do wiadomości trafi kopia wybranej wersji.</div>
    <div class="line6">${use}<button class="download6">↓　Pobierz</button></div>`
   panel.querySelectorAll('input').forEach((el,i)=>el.onchange=()=>{preview(all,all[i]);$('.versions6 input:checked').focus()})
   $('.download6').onclick=()=>run(async()=>{
    const result=await api('library/?download='+x.id)
    if(!active)return
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(result.data),c=>c.charCodeAt(0))],{type:'application/octet-stream'}))
    a.download=x.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   })
  }else{
   const versions=all.filter(v=>v.language===x.language)
   panel.innerHTML=`<div class="line6"><h2>${esc(x.name)}</h2>${write&&x.mine?'<button data-edit>✎　Edytuj</button>':''}</div>
    <div class="line6 variants6"><select aria-label="Język wersji">${lang(x.language)}</select><select aria-label="Wersja">${versions.map(v=>'<option '+(x===v?'selected':'')+'>Wersja '+v.number+'</option>').join('')}</select></div>
    <div class="section6"><small>Temat</small><b>${esc(x.subject)}</b></div>
    <div class="section6"><small>Treść</small><div class="text6">${esc(x.text)}</div></div>
    <div class="line6 apply6"><span>${icon('info')} Do szkicu trafi kopia treści.</span>${use}${write?'<button data-copy>'+doc+' Kopiuj</button>':''}</div>`
   const [language,version]=panel.querySelectorAll('select')
   language.onchange=()=>{
    const v=all.find(i=>i.language===language.value)
    if(!v){language.value=x.language;warn('Brak tej wersji językowej. Szkic pozostał bez zmian.');return}
    warn('');preview(all,v)
   }
   version.onchange=()=>preview(all,versions[version.selectedIndex])
   if(panel.querySelector('[data-edit]'))panel.querySelector('[data-edit]').onclick=()=>edit(x)
   if(write)$('[data-copy]').onclick=()=>edit(x,true)
  }
  if(write)$('.use6').onclick=()=>run(async()=>{
   panel.inert=true
   try{await insert(x)}finally{panel.inert=false}
  })
 }
 async function load(){
  const n=++seq
  const data=await entries(url+'&q='+encodeURIComponent(search.value.trim()))
  if(active&&seq===n){rows=data;paint()}
 }
 $('.filter6').onchange=paint
 search.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>run(load),220)}
 run(load)
 return ()=>{active=false;clearTimeout(timer)}
}
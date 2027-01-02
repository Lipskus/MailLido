import {reports,stages} from './reports.js'
const automation={'#rules':'Reguły','#decisions':'Decyzje i wykonania'}
const reporting={'#reports':'Kampanie','#operations':'Operacyjne','#pipeline':'Sprzedaż'}
export const section11=h=>Object.hasOwn(automation,h)?'Automatyzacje':Object.hasOwn(reporting,h)?'Raporty':''
const states={pending:'Do decyzji',approved:'Utworzono zadanie',rejected:'Odrzucono',stale:'Nieaktualna wersja',duplicate:'Zadanie już istnieje',changed:'Warunki niespełnione'}
const stamp=v=>new Date(v).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
export function insights(area,s,page){
 const {api,esc:e,user,admin,icon}=s,auto=Object.hasOwn(automation,page),queue=page==='#decisions'
 const desk=area.closest('.desk'),search=desk.querySelector('.find5 input')
 const button=(act,text,cls='')=>'<button type="button" class="'+cls+'" data-op="'+act+'">'+text+'</button>'
 const options=(set,v)=>Object.entries(set).map(([k,t])=>'<option value="'+e(k)+'" '+(String(v)===k?'selected':'')+'>'+e(t)+'</option>').join('')
 const top=desk.querySelector('.top4 .go')
 if(top)top.outerHTML=auto?(queue?button('task',icon('plus')+' Nowe zadanie','go'):admin?button('add',icon('plus')+' Nowa reguła','go'):''):button('csv','↓　Eksport CSV','go')
 const main=desk.querySelector('.top4 [data-op]')
 area.innerHTML='<nav class="mtabs">'+Object.entries(auto?automation:reporting).map(([k,t])=>'<a href="'+k+'" '+(k===page?'aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav><div class="body7 sales9 ux11"><div role="status" class="note9"></div><div class="view11">Ładowanie…</div></div>'
 const view=area.querySelector('.view11'),note=t=>area.querySelector('.note9').textContent=t
 if(!auto)return reports({area,s,page,view,main,search,button,options,note})
 let data,history=false,selected,current,modal,busy=false,dead=false
 const field=(title,text)=>'<div class="field11"><b>'+title+'</b><span>'+e(text)+'</span></div>'
 const pill=(text,cls)=>'<span class="pill7 '+cls+'">'+e(text)+'</span>'
 function rule(r){
  const deals=Object.fromEntries(data.deals.map(d=>[d.id,d.title+' · '+stages[d.stage]]))
  return '<h2>'+e(r.title)+'</h2>'+field('Zdarzenie',r.stage==='new'?'Nowa szansa lub powrót':'Zmiana etapu')+field('Etap',stages[r.stage])+field('Zadanie',r.task)+field('Termin',r.delay===0?'Od razu':r.delay===1?'Za 1 dzień':'Za '+r.delay+' dni')+field('Wykonawca','Opiekun szansy')+field('Tryb','Po zatwierdzeniu')+
   (admin?'<div class="buttons10">'+button('edit','✎　Edytuj')+button('toggle',r.enabled?'Ⅱ　Wstrzymaj':'▷　Włącz')+button('copy','Kopiuj')+'</div><h2>Symulacja</h2>'+
   (data.deals.length?'<div class="line7"><select aria-label="Przykładowa szansa">'+options(deals,data.deals.find(d=>d.stage===r.stage)?.id)+'</select>'+button('test','Sprawdź','go')+'</div><p role="status"></p>':'Brak szans do sprawdzenia.'):'')+
   '<small>Autor wersji: '+e(r.author)+' · Limit na skanowanie: '+r.limit+'</small>'
 }
 function decision(d){
  return '<h2>'+e(d.name)+pill(states[d.state],history?'':'p-paused')+'</h2>'+field('Reguła',d.title)+field('Wersja',d.version)+field('Zadanie',d.task)+field('Wykonawca',d.owner)+field('Termin',stamp(d.due))+
   '<a href="#deal/'+d.deal+'">Otwórz szansę</a>'+
   (history?field('Rozstrzygnięcie',stamp(d.resolved_at)+' · '+d.actor)+(d.reason?field('Powód',d.reason):''):admin?'<label>Powód odmowy<textarea maxlength="400"></textarea></label><div class="buttons10">'+button('reject','Odrzuć')+button('approve','Zatwierdź','go')+'</div>':'')
 }
 function draw(){
  if(!data||dead)return
  const q=search.value.trim().toLowerCase()
  const pending=data.decisions.filter(d=>d.state==='pending')
  const rows=(queue?(history?data.decisions.filter(d=>d.state!=='pending'):pending):data.rules).filter(r=>[r.title,r.name,r.owner,r.task,stages[r.stage],states[r.state]].join(' ').toLowerCase().includes(q))
  const key=r=>queue?r.id:r.revision
  current=rows.find(r=>key(r)===selected)||rows[0]
  view.innerHTML=(queue?'<div class="tools9"><div class="segment10">'+button('pending','Do zatwierdzenia　'+pending.length,history?'':'chosen11')+button('history','Wykonania',history?'chosen11':'')+'</div>'+(admin?button('scan',icon('sync')+'Sprawdź zdarzenia'):'')+'</div>':'')+
   '<div class="cols11 '+(queue?'dec11':'')+'"><section>'+(queue?'':'<h2>Reguły sprzedaży</h2>')+
   '<div class="entry11 heads11">'+(queue?'<b>Szansa</b><b>Reguła</b><b>'+(history?'Wynik':'Zdarzenie')+'</b>':'<b>Reguła</b><b>Etap</b><b>Stan</b>')+'</div>'+
   (rows.map(r=>button('row:'+key(r),'<span><b>'+e(queue?r.name:r.title)+'</b><small>'+e(queue?r.owner:'Wersja '+r.version)+'</small></span><span>'+e(queue?r.title:stages[r.stage])+'</span>'+
    (queue?'<span>'+e(history?states[r.state]:stamp(r.at).replace(/\.\d{4},/,''))+'</span>':pill(r.enabled?'Włączona':'Wyłączona',r.enabled?'p-running':'')),'entry11'+(r===current?' active11':''))).join('')||'<p class="empty9">'+(q?'Brak wyników.':queue?(history?'Brak wykonań.':'Brak spraw do zatwierdzenia.'):'Brak reguł sprzedaży.')+'</p>')+'</section>'+
   (current?'<aside class="info9">'+(queue?decision(current):rule(current))+'</aside>':'')+'</div>'
 }
 async function load(msg=''){
  view.inert=true
  try{
   data=await api('insights/')
   if(dead)return
   draw();note(msg)
  }catch{if(!dead){data=null;view.innerHTML=button('reload','Spróbuj ponownie');note('Nie można pobrać danych.')}}
  finally{view.inert=false}
 }
 async function command(action,extra={}){
  if(!admin||busy||dead)return
  busy=true;view.inert=true
  if(modal)modal.inert=true
  try{
   const r=await api('insights/','POST',{action,...extra})
   if(dead)return
   if(action==='test'){
    view.querySelector('aside p').textContent=(r.state==='ready'?'Po zatwierdzeniu powstanie zadanie „'+current.task+'” dla '+r.owner+'.':states[r.state]+'.')+' Symulacja nie zapisuje zmian.'
    return
   }
   modal?.close()
   selected=r.revision
   await load(action==='scan'?'Nowe zdarzenia: '+r.count+'.':r.state?states[r.state]:action==='save'?'Zapisano wyłączoną wersję.':'Zmieniono stan reguły.')
  }catch(err){
   if(dead)return
   if(err.code===409){modal?.close();await load('Dane zmieniły się. Sprawdź aktualną wersję.')
    const result=data?.decisions.find(d=>d.id===extra.decision)
    if(result&&result.state!=='pending'){
     history=true;selected=result.id;search.value='';draw()
     note(states[result.state]+' · '+result.actor+' · '+stamp(result.resolved_at))
    }
    return}
   const msg=err.code===403?'Brak uprawnień.':'Nie potwierdzono operacji. Sprawdź dane i odśwież widok.'
   if(modal?.open)modal.querySelector('[role=alert]').textContent=msg
   else note(msg)
  }finally{busy=false;view.inert=false;if(modal)modal.inert=false}
 }
 function editor(r,copy=false){
  if(!admin||busy)return
  modal=document.createElement('dialog');modal.className='dialog7 form9 edit11'
  const input=(key,title,max,fallback,number=false)=>'<label>'+title+'<input required name="'+key+'" value="'+e(r?.[key]??fallback)+'" '+(number?'type="number" min="'+(key==='delay'?0:1)+'" max="'+max+'"':'maxlength="'+max+'"')+'></label>'
  modal.innerHTML='<form><h2>'+(r&&!copy?'Nowa wersja':'Nowa reguła')+'</h2>'+input('title','Nazwa',100,'')+'<label>Gdy szansa trafi do etapu<select name="stage">'+options(stages,r?.stage||'proposal')+'</select></label>'+input('task','Zaproponuj opiekunowi zadanie',160,'Telefon do klienta')+input('delay','Dni od zdarzenia',90,1,true)+input('limit','Limit na skanowanie',100,20,true)+'<p>Zapis wyłącza regułę. '+(r&&!copy?'Oczekujące decyzje tej wersji wygasną.':'Włączenie obejmie tylko nowe zdarzenia.')+'</p><div role="alert"></div><div class="line7"><button type="button">Anuluj</button><button class="go">Zapisz</button></div></form>'
  area.append(modal)
  const el=modal,form=el.querySelector('form')
  el.onclose=()=>el.remove()
  el.oncancel=ev=>{if(busy)ev.preventDefault()}
  form.querySelector('button').onclick=()=>el.close()
  form.onsubmit=ev=>{
   ev.stopPropagation();ev.preventDefault()
   const v=Object.fromEntries(new FormData(form))
   if(r&&!copy)v.revision=r.revision
   search.value='';command('save',v)
  }
  el.showModal()
 }
 view.onclick=ev=>{
  const op=ev.target.closest('[data-op]')?.dataset.op
  if(!op||busy)return
  const [a,k]=op.split(':')
  if(a==='reload')return load()
  if(a==='row'){selected=Number(k);draw();view.querySelector('.active11')?.focus({preventScroll:true});if(innerWidth<900)view.querySelector('aside')?.scrollIntoView({block:'start'});return}
  if(a==='history'||a==='pending'){history=a==='history';selected=null;draw();return}
  if(a==='edit'||a==='copy')return editor(current,a==='copy')
  if(a==='toggle'&&confirm(current.enabled?'Wstrzymać regułę i unieważnić oczekujące decyzje?':'Włączyć dla nowych zdarzeń?'))command(a,{revision:current.revision})
  if(a==='scan')command(a)
  if(a==='test')command(a,{revision:current.revision,deal:view.querySelector('aside select').value})
  if(a==='approve'&&confirm('Utworzyć zadanie „'+current.task+'” dla '+current.owner+'?'))command(a,{decision:current.id})
  if(a==='reject'){
   const field=view.querySelector('textarea')
   if(!field.value.trim()){field.focus();note('Wpisz powód odmowy.');return}
   command(a,{decision:current.id,reason:field.value.trim()})
  }
 }
 if(main)main.onclick=()=>{if(queue){s.newTask11=true;location.hash='plan'}else editor()}
 search.oninput=()=>{if(!busy)draw()}
 load()
 return ()=>{dead=true;modal?.close()}
}

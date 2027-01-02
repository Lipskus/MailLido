const bytes=file=>new Promise((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(reader.result.split(',')[1])
 reader.onerror=reject
 reader.readAsDataURL(file)
})

export function compose(el,s,d,r,boxes){
 const {esc,api,icon,drafts}=s
 const key='mail:'+(r?.id||'new'),to=d?.latest_inbound_sender
 const draft=drafts.get(key)||{id:crypto.randomUUID(),to:to||'',text:'',subject:r?'Re: '+r.subject:'',box:r?.mailbox_id||boxes.find(b=>b.active!==false)?.id,revision:r?.revision}
 const $=q=>el.querySelector(q)
 el.innerHTML=`<div class="editor5">${r?'<span>Odpowiedź do <strong title="'+esc(to)+'">'+esc(r.summary.sender===to&&r.summary.name||to)+'</strong></span>':
 `<select aria-label="Od">${boxes.filter(b=>b.active!==false).map(b=>'<option value="'+esc(b.id)+'">'+esc(b.email||b.name)+'</option>').join('')}</select>
 <input type="email" placeholder="Do" aria-label="Do" required><input type="text" placeholder="Temat" aria-label="Temat" required>`}
 <textarea aria-label="Wiadomość" placeholder="Napisz wiadomość…" required></textarea>
 <div role="status"></div><div class="send5">
 <input hidden type="file"><button aria-label="Dodaj załącznik">${icon('clip')}</button><span></span>
 <button>Anuluj</button><button class="go">${icon('campaigns')}${r?'Wyślij odpowiedź':'Wyślij'}</button>
 </div></div>`
 const [attach,cancel,send]=el.querySelectorAll('button'),status=$('[role=status]'),file=$('[type=file]')
 const remember=()=>drafts.set(key,draft)
 draft.view=el
 for(const [selector,field] of [['textarea','text'],['select','box'],['[type=email]','to'],['[type=text]','subject']]){
  const input=$(selector)
  if(input){input.value=draft[field]??'';input.oninput=()=>{draft[field]=input.value;remember()}}
 }
 const stale=r&&(draft.revision!==r.revision||draft.to!==to)
 function refresh(){
  $('.send5 span').textContent=draft.file?.name||''
  for(const x of el.querySelectorAll('input,textarea,button,select'))x.disabled=!!draft.busy||x!==cancel&&(!!stale||!!draft.uncertain)
  if(stale||draft.uncertain)status.textContent=stale?'Zmieniono wątek. Skopiuj tekst i anuluj poprzedni szkic.':'Sprawdź wysyłkę i szkice przed kolejną próbą.'
  if(draft.busy)status.textContent='Wysyłanie…'
 }
 refresh()
 attach.onclick=()=>file.click()
 file.onchange=()=>{
  const f=file.files[0]
  if(!f)return
  if(!f.size||f.size>5242880){status.textContent='Wybierz niepusty plik do 5 MB.';return}
  draft.file=f;remember();refresh()
 }
 cancel.onclick=()=>{
  if(drafts.has(key)&&!confirm('Porzucić lokalny szkic?'))return
  drafts.delete(key)
  if(r)compose(el,s,d,r,boxes)
  else el.parentElement.querySelector('[data-op=back]').click()
 }
 send.onclick=async()=>{
  for(const x of el.querySelectorAll('[required]'))if(!x.reportValidity())return
  if(!draft.box||!draft.text.trim()||!draft.subject.trim()){status.textContent='Uzupełnij skrzynkę, temat i wiadomość.';return}
  if(!confirm('Wysłać wiadomość do '+draft.to+'?'))return
  draft.busy=true;remember();refresh()
  const payload={recipient:draft.to,subject:draft.subject,mailbox_id:draft.box,cc:[],bcc:[],extra_to:[],text:draft.text,purpose:'correspondence',language:'pl',...(r?{thread_id:r.id}:{})}
  try{
   if(draft.file){
    const path='drafts/'+draft.id+'/'
    const data=await bytes(draft.file)
    draft.saved=await api(path,'PUT',{...payload,revision:0,thread_id:r?.id??null,thread_revision:r?.revision??null})
    draft.saved=await api(path+'files/','POST',{revision:draft.saved.revision,name:draft.file.name,data})
   }
   await api('correspondence/','POST',{...payload,request_key:draft.id,...(r?{revision:r.revision}:{}),...(draft.saved?{draft_id:draft.id,draft_revision:draft.saved.revision}:{})})
   drafts.delete(key)
   draft.view.textContent='Przekazano do wysyłki.'
  }catch(e){
   draft.busy=false;draft.uncertain=!!draft.saved||!e.code||e.code>=500||e.code===409
   if(el!==draft.view&&draft.view.isConnected)compose(draft.view,s,d,r,boxes)
   status.textContent='Nie udało się wysłać wiadomości. Sprawdź dane i uprawnienia.'
   refresh()
  }
 }
}

export function linkPanel(el,{api,esc,icon},r,done){
 el.innerHTML=`<h3>Powiąż rozmowę</h3><div class="types5">${['Osoba','Firma','Szansa'].map(t=>'<button>'+t+'</button>').join('')}</div>
 <label class="find5">${icon('search')}<input type="search" aria-label="Szukaj rekordu" maxlength="100"></label>
 <div class="results5"></div><div role="status"></div>
 <em>Powiązanie nie wznowi kampanii.</em>
 <div class="send5"><button>Anuluj</button><button class="go" disabled>${icon('link')}Powiąż</button></div>`
 const $=q=>el.querySelector(q),input=$('input'),out=$('.results5'),status=$('[role=status]')
 const types=el.querySelectorAll('.types5 button'),[cancel,save]=el.querySelectorAll('.send5 button')
 let type,seq=0,timer,selected
 function search(delay=0){
  const n=++seq
  clearTimeout(timer)
  selected=null;save.disabled=true;out.textContent='Szukam…';status.textContent=''
  timer=setTimeout(async()=>{
   if(!el.isConnected)return
   try{
    const q=encodeURIComponent(input.value.trim())
    const data=await api(['contacts/?limit=20&q=','companies/?q=','sales/opportunities/?q='][type]+q)
    if(seq!==n)return
    const list=data.results||data
    out.innerHTML=list.map(x=>`<label><input type="radio" name="link5"><span><strong>${esc(x.name||x.title)}</strong> ${x.company?' · '+esc(x.company):''}<small>${esc(x.email||x.website||x.stage||'')}</small></span></label>`).join('')||'Brak wyników.'
    out.querySelectorAll('input').forEach((item,i)=>item.onchange=()=>{selected=list[i];save.disabled=false})
   }catch{if(seq===n)out.textContent='Nie udało się pobrać wyników.'}
  },delay)
 }
 types.forEach((b,i)=>b.onclick=()=>{
  type=i
  types.forEach(x=>{x.classList.toggle('go',x===b);x.setAttribute('aria-pressed',String(x===b))})
  input.value='';search()
 })
 input.oninput=()=>search(220)
 cancel.onclick=()=>{input.value='';search();input.focus()}
 save.onclick=async()=>{
  if(!selected||!confirm('Powiązać rozmowę „'+r.subject+'” z rekordem „'+(selected.name||selected.title)+'”?'))return
  el.inert=true
  try{
   await api('conversations/'+encodeURIComponent(r.id)+'/','PATCH',{revision:r.revision,[['person_id','company_id','deal_id'][type]]:selected.id})
   done()
  }catch(e){status.textContent=e.code===409?'Wątek zmienił się. Otwórz ponownie.':'Nie udało się powiązać. Sprawdź dostęp.'}
  finally{el.inert=false}
 }
 types[0].click()
}
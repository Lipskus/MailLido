const date=t=>t?new Date(t).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'}):'—'
export async function review(popup,s,id,reload){
 const {api,icon,esc,admin}=s
 const dlg=popup('Szczegóły wysyłki'),$=q=>dlg.querySelector(q),area=$('.inner7')
 try{
  const {item:x}=await api('dispatch/?queue=1&intent='+encodeURIComponent(id))
  if(!dlg.open)return
  const unknown=x.state==='unknown'
  if(unknown)$('#title7').innerHTML=icon('warn')+'Nieznany wynik wysyłki'
  const facts={Odbiorca:x.recipient,Skrzynka:x.box,Kampania:x.campaign,Próba:date(x.started),'Message-ID':x.message_id,Wynik:x.code||x.state}
  area.innerHTML=(unknown?'<div class="warning7">Brak potwierdzenia od dostawcy.<br>Nie wysyłaj ponownie bez dowodu.</div>':'')+
   '<dl>'+Object.entries(facts).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v||'—')+'</dd>').join('')+'</dl>'
  if(!unknown){
   area.insertAdjacentHTML('beforeend','<h3>'+esc(x.subject)+'</h3><div class="copy7">'+esc(x.text)+'</div>')
   return
  }
  if(x.reviewed||!admin||!x.attempt){
   area.insertAdjacentHTML('beforeend','<p>'+esc(x.evidence||(x.reviewed?'Próba zweryfikowana.':'Sprawdzenie wymaga administratora i zarejestrowanej próby.'))+'</p>')
   return
  }
  area.insertAdjacentHTML('beforeend',`<label>Dowód od dostawcy<textarea maxlength="900" placeholder="Wpisz źródło i wynik weryfikacji"></textarea></label>
   <select aria-label="Decyzja"><option value="">Nadal nie wiem</option><option>Potwierdzono wysłanie</option><option>Potwierdzono brak wysyłki</option><option>Zamknij bez rozstrzygnięcia i ponowienia</option></select>
   <div class="auth7" hidden><label>Potwierdź hasło<input type="password" autocomplete="current-password"></label><label>Kod 2FA, jeśli wymagany<input autocomplete="one-time-code"></label></div>
   <p role="alert"></p><div class="actions7"><button>Anuluj</button><button class="go">Zapisz decyzję</button></div>`)
  $('.actions7 button').onclick=()=>dlg.close()
  const msg=$('[role=alert]'),auth=$('.auth7')
  $('.go').onclick=async()=>{
   const decision=$('select').value,note=$('textarea').value.trim()
   if(!decision){msg.textContent='Wynik pozostaje otwarty. Ponowienie jest zablokowane.';return}
   if(note.length<10){msg.textContent='Opisz weryfikację w co najmniej 10 znakach.';$('textarea').focus();return}
   if(!confirm('Zamknąć weryfikację tej próby? Decyzja zostanie zapisana bez ponowienia wysyłki.'))return
   dlg.inert=true
   try{
    if(!auth.hidden){
     const [password,token]=auth.querySelectorAll('input')
     try{await api('auth/reauthenticate/','POST',{password:password.value,token:token.value})}
     finally{password.value=token.value=''}
    }
    if(!dlg.open)return
    await api('outbox/attempts/'+encodeURIComponent(x.attempt)+'/review/','POST',{note:decision+' · '+note})
    if(dlg.open){dlg.close();await reload()}
   }catch(e){
    if(e.code===403){auth.hidden=false;msg.textContent='Potwierdź tożsamość. Wymagany jest też dostęp do wysyłki ze skrzynki.'}
    else msg.textContent='Nie potwierdzono zapisu. Sprawdź stan próby przed następną decyzją.'
   }finally{dlg.inert=false}
  }
 }catch{area.textContent='Nie można odczytać szczegółów. Sprawdź dostęp do skrzynki.'}
}

export function batch(popup,{api,esc},campaign,people){
 const dlg=popup('Nowa partia'),$=q=>dlg.querySelector(q)
 const chosen=new Set(),existing=new Set(people.map(x=>x.id))
 $('.inner7').innerHTML='<p>'+esc(campaign.name)+' · Wersja '+campaign.revision+'. Powstanie oddzielny szkic bez uruchamiania wysyłki.</p><input type="search" aria-label="Szukaj kontaktu" placeholder="Imię, firma lub adres"><div class="contacts7"></div><p role="alert"></p><div class="actions7"><span></span><button class="go" disabled>Utwórz szkic</button></div>'
 let seq=0,timer
 const list=$('.contacts7'),save=$('.go'),search=$('input'),msg=$('[role=alert]')
 function count(){
  $('.actions7 span').textContent=chosen.size+' / 200'
  save.disabled=!chosen.size||chosen.size>200
 }
 async function load(offset=0){
  const n=++seq
  try{
   const result=await api('contacts/?limit=20&offset='+offset+'&q='+encodeURIComponent(search.value.trim()))
   if(n!==seq||!dlg.open)return
   list.innerHTML=result.results.map(x=>'<label><input type="checkbox" '+(existing.has(x.id)?'disabled':chosen.has(x.id)?'checked':'')+'><span><b>'+esc(x.name||x.email)+'</b>'+esc(x.email)+(existing.has(x.id)?' · w kampanii':'')+'</span></label>').join('')||'Brak wyników.'
   list.querySelectorAll('input').forEach((el,i)=>el.onchange=()=>{
    const id=result.results[i].id
    if(el.checked)chosen.add(id);else chosen.delete(id)
    count()
   })
   for(const next of [offset-20,offset+20])if(next>=0&&next<result.count){
    const b=document.createElement('button');b.textContent=next>offset?'Dalej':'Wstecz';b.onclick=()=>load(next);list.append(b)
   }
   list.scrollTop=0
  }catch{msg.textContent='Nie udało się pobrać kontaktów.'}
 }
 search.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>load(),220)}
 save.onclick=async()=>{
  dlg.inert=true
  try{
   const result=await api('dispatch/','POST',{campaign:campaign.id,revision:campaign.revision,action:'batch',ids:[...chosen]})
   if(dlg.open){dlg.close();location.hash='audience/'+result.id}
  }catch(e){msg.textContent=e.code===400?'Sprawdź, czy osoby są aktywne i nie należą już do innej partii.':'Nie potwierdzono utworzenia. Sprawdź listę partii.'}
  finally{dlg.inert=false}
 }
 dlg.addEventListener('close',()=>clearTimeout(timer))
 count();load();search.focus()
}
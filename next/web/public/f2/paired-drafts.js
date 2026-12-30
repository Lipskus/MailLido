// Explicit, local demo of the two draft types in Marta's conversation.
export function pairedDrafts({state,render,persist,notice,dialog,show,btn,input,area,heading,stack,esc}){
 const key='ml-demo-draft-device'
 const data=()=>({draft:state.draft||'',forward:state.forward||'',forwardTo:state.forwardTo||'',blockedFile:!!state.blockedFile})
 let current=JSON.parse(sessionStorage.getItem(key)||'null'),timer,conflict
 let chain=Promise.resolve()
 function keep(){
  if(current)sessionStorage.setItem(key,JSON.stringify(current))
  else sessionStorage.removeItem(key)
 }
 const request=async(op,code,value,revision)=>{
  const response=await fetch('/__f2/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,code,value,revision})})
  if(!response.ok&&response.status!==409)throw Error('offline')
  return {conflict:response.status===409,...await response.json()}
 }
 function status(msg){
  const el=document.querySelector('[data-draft-status]')
  if(el)el.textContent=msg
 }
 function local(){
  return current?'Zapisano szkice · v'+current.revision+' · '+new Date(current.saved).toLocaleTimeString('pl-PL'):''
 }
 function panel(){
  return stack(heading('Szkice · Marta Nowak'),'Lokalna symulacja na 30 minut. Wyłącznie dane przykładowe. Kod umożliwia odczyt i zmianę obu szkiców.',
   current?stack(input('pairCode','Kod drugiego profilu',current.code,'text','readonly'),btn('refreshDrafts','Sprawdź wersję'),btn('endDrafts','Usuń kopię serwera')):
   stack(btn('newDrafts','Połącz dwa profile'),input('pairCode','Kod z pierwszego profilu'),btn('joinDrafts','Porównaj szkice')),
   '<p data-draft-status>'+esc(local())+'</p>')
 }
 function compare(remote){
  conflict=remote
  show(stack(heading('Wybierz wersję szkiców'), 'Odczyt nie wysyła wiadomości. Wybrana wersja zastąpi drugą.',
   ...[data(),remote.value].map((v,i)=>stack(heading(i?'Drugi profil · v'+remote.revision:'Ten profil'),
     '<pre class="source">'+esc([v.draft,v.forwardTo,v.forward,v.blockedFile?'Kwarantanna':'Bez załącznika'].join('\n'))+'</pre>')),
   btn('takeDrafts','Wczytaj z drugiego profilu'),btn('keepDrafts','Zachowaj tę wersję na obu profilach')))
 }
 function enqueue(callback){
  chain=chain.then(callback).catch(()=>{status('Brak potwierdzenia zapisu');notice('Brak połączenia lub wygasły kod. Zachowano lokalne szkice.')})
  return chain
 }
 async function write(){
  if(!current||conflict)return
  const record=current
  const result=await request('write',current.code,data(),current.revision)
  if(record!==current)return
  if(result.conflict)return compare(result)
  current.revision=result.revision;current.saved=result.saved;keep();status(local())
 }
 function changed(){
  if(!current||conflict)return
  status('Zapisywanie szkiców…')
  clearTimeout(timer)
  timer=setTimeout(()=>enqueue(write),220)
 }
 function forward(commit){
  if(conflict)return compare(conflict)
  if(!current)return commit(data())
  clearTimeout(timer)
  const record=current,initial=data()
  return enqueue(async()=>{
   if(conflict)return compare(conflict)
   if(current!==record||!initial.forward||initial.blockedFile||JSON.stringify(initial)!==JSON.stringify(data()))return
   const cleared={...initial,forward:'',forwardTo:''}
   const result=await request('write',record.code,cleared,record.revision)
   if(current!==record)return
   if(result.conflict)return compare(result)
   current.revision=result.revision;current.saved=result.saved;keep()
   if(JSON.stringify(data())!==JSON.stringify(initial)){
    changed()
    return notice('Szkic zmieniono podczas sprawdzania. Nie przekazano wiadomości.')
   }
   commit(initial)
   status(local())
  })
 }
 function action(a){
  const code=document.querySelector('dialog [name=pairCode]')?.value.trim()
  if(a==='draftDevices')return conflict?compare(conflict):show(panel())
  clearTimeout(timer)
  return enqueue(async()=>{
   if(a==='newDrafts'){
    const created=await request('new')
    current={code:created.code,revision:0}
    await write()
    if(!conflict)show(panel())
   }else if(a==='joinDrafts'||a==='refreshDrafts'){
    const remote=await request('read',code)
    if(!remote.value)return notice('Brak zapisanej wersji.')
    compare({...remote,code})
   }else if(a==='takeDrafts'&&conflict){
    current={code:conflict.code||current.code,revision:conflict.revision,saved:conflict.saved}
    Object.assign(state,conflict.value,{forwarded:false})
    conflict=null;keep();persist();dialog.close();render();notice(local())
   }else if(a==='keepDrafts'&&conflict){
    current={code:conflict.code||current.code,revision:conflict.revision}
    conflict=null
    await write()
    if(!conflict){dialog.close();notice(local())}
   }else if(a==='endDrafts'&&current){
    await request('close',current.code)
    current=null;conflict=null;keep();dialog.close();notice('Kopia serwera usunięta.')
   }
  })
 }
 return {changed,action,forward,reset(){clearTimeout(timer);current=null;conflict=null;keep()}}
}

// The Vite demo exchanges only the existing delegated views and explicitly authorized replies and call outcomes.
// The owner tab still makes all workflow decisions.
const storageKey='ml-f2-profiles'
class Unavailable extends Error{}
async function call(op,code,value,revision){
 const r=await fetch('/__f2/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,code,value,revision})}).catch(()=>{throw new Unavailable()})
 if(r.status>=500)throw new Unavailable()
 if(!r.ok)throw Error('Sesja lokalna niedostępna')
 return r.json()
}
export async function beginProfiles(code){
 const pair=code?await call('join',code):await call('team')
 const entry={room:pair.room,peer:code||pair.peer,owner:pair.owner}
 sessionStorage.setItem(storageKey,JSON.stringify(entry))
 location.replace(location.pathname+'?profiles='+pair.room+(code?'&view=ewa#/zadania':'#/poczta/marta'))
}
export function localTeam(room,delegate,fail){
 const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null')
 if(!saved||saved.room!==room||delegate===!!saved.owner)return null
 const code=saved.owner||saved.peer
 let revision=-1,stopped=false,pending=Promise.resolve()
 function end(){
  stopped=true
  sessionStorage.removeItem(storageKey)
  sessionStorage.removeItem('maillido-f2:'+room+':'+(delegate?'ewa':'adam'))
  location.replace(location.pathname)
 }
 const team={
  remote:true,invite:delegate?'':saved.peer,
  async close(){
   if(!delegate)await call('close',code).catch(()=>{})
   end()
  },
  postMessage(data){
   if(stopped||data.kind==='ready')return
   if(delegate&&data.kind!=='result'&&!(data.kind==='request'&&['send','linkTask'].includes(data.action)))return fail()
   const copy=structuredClone(data)
   pending=pending.then(()=>call('post',code,copy)).then(()=>true).catch(()=>{revision=-1;fail();return false})
   return pending
  }
 }
 async function poll(){
  if(stopped)return
  try{
   const response=await call('poll',code,null,revision)
   if(stopped)return
   for(const data of response.messages){
    team.onmessage({data})
    if(!delegate&&data.kind==='result'&&await pending)await call('ack',code,data.key)
   }
   if(!delegate)await pending
   revision=response.revision
  }catch(error){
   if(stopped)return
   fail()
   // Only the owner holds local drafts. Never expose a stale delegated view.
   if(delegate||!(error instanceof Unavailable)){end();return}
   revision=-1
  }
  if(!stopped)setTimeout(poll,500)
 }
 // A cancelled poll from the outgoing document must not erase the next one's state.
 window.addEventListener('pagehide',()=>{stopped=true},{once:true})
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
 setTimeout(poll,100)
 return team
}

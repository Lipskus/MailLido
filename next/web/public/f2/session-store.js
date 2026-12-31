// The demo stores one workspace per tab. Keep the last serialized snapshot
// to detect writes from another same-origin frame or history entry.
export function openWorkspace(key,initial){
 let state=structuredClone(initial)
 let last,warning
 try{
  last=sessionStorage.getItem(key)
  if(last!==null){
   const saved=JSON.parse(last)
   if(!saved||!Array.isArray(saved.contacts)||!Array.isArray(saved.companies)||
    !saved.fields||typeof saved.fields!=='object'||!saved.log||typeof saved.log!=='object')throw new Error('shape')
   state={...state,...saved}
  }
 }catch{
  const main=document.querySelector('main')
  main.innerHTML='<section class="sessionProblem" role="alert"><h1>Nie można otworzyć sesji demonstracyjnej</h1><p>Nie udało się odczytać danych tej karty. Nie zastąpiono ich przykładowymi rekordami. Sprawdź dostęp przeglądarki do pamięci sesji i spróbuj ponownie.</p><button type="button">Ponów odczyt</button></section>'
  main.querySelector('button').onclick=()=>location.reload()
  return {state,blocked:true,save:()=>false}
 }
 function report(conflict){
  if(!warning){
   warning=document.createElement('section')
   warning.className='sessionProblem saveWarning'
   warning.setAttribute('role','alert')
   warning.innerHTML='<strong></strong><span>Zmiany pozostają w tej karcie do jej odświeżenia. Skopiuj ważne wpisy przed zamknięciem.</span><button type="button">Ponów zapis</button>'
   warning.querySelector('button').onclick=save
   document.body.prepend(warning)
  }
  const message=conflict?'Zapisana wersja zmieniła się. Nie nadpisano jej.':'Nie udało się zapisać zmian w pamięci sesji.'
  const label=warning.querySelector('strong')
  if(label.textContent!==message)label.textContent=message
  return false
 }
 function save(){
  const next=JSON.stringify(state)
  try{
   if(sessionStorage.getItem(key)!==last)return report(true)
   if(next!==last)sessionStorage.setItem(key,next)
  }catch{return report(false)}
  last=next
  warning?.remove()
  warning=null
  return true
 }
 return {state,blocked:false,save}
}

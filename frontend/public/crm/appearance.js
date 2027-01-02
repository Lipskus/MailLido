const media=matchMedia('(prefers-color-scheme: dark)')
const labels={system:'Systemowy',light:'Jasny',dark:'Ciemny'}
let preference='system', pending=false, generation=0
function paint(){
 document.documentElement.dataset.theme=preference==='system'?(media.matches?'dark':'light'):preference
 const picker=document.querySelector('#theme-picker')
 if(picker){picker.value=preference;picker.disabled=pending}
}
media.addEventListener('change',()=>{if(preference==='system')paint()})
export function clearAppearance(){
 generation++
 preference='system'
 pending=false
 delete document.documentElement.dataset.theme
}
export function picker(){
 return '<label class="theme">Motyw<select id="theme-picker" '+(pending?'disabled':'')+'>'+
 Object.entries(labels).map(([v,label])=>'<option value="'+v+'" '+(v===preference?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'
}
export async function syncTheme(api,report,next){
 if(pending)return
 const token=++generation
 pending=true
 paint()
 try{
  const result=await api('account/theme/',next?'PUT':'GET',next?{theme:next}:undefined)
  if(token===generation&&Object.hasOwn(labels,result.theme))preference=result.theme
 }catch{
  if(token===generation)report('Nie udało się zsynchronizować motywu. Wybierz go ponownie.')
 }finally{
  if(token===generation){pending=false;paint()}
 }
}

const paths={
 contacts:'M3 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2z M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 6 M19 15q3 1 3 5',
 companies:'M4 21V3h12v18M16 9h5v12H2 M8 7h1m3 0h1M8 11h1m3 0h1M8 15h1m3 0h1',
 tasks:'M9 5H4v16h16V5h-5 M9 3h6v4H9z M8 14l3 3 5-6',
 sessions:'M3 4h18v13H3z M12 17v4 M7 21h10',
 team:'M15 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 21v-2a6 5 0 0 1 12 0v2 M5 6q-4 3 0 6 M19 6q4 3 0 6 M2 19v-2l2-2 M22 19v-2l-2-2',
 audit:'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4',
 logout:'M10 3H4v18h6 M10 12h12l-5-5 M22 12l-5 5'
}
export function navIcons(header){
 for(const button of header.querySelectorAll('button[data-do]')){
  const path=paths[button.dataset.do]
  if(path)button.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>')
 }
}

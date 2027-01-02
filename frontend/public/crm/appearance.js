const media=matchMedia('(prefers-color-scheme: dark)')
const labels={system:'Systemowy',light:'Jasny',dark:'Ciemny'}
let preference='system', pending=false, generation=0
function paint(){
 document.documentElement.dataset.theme=preference==='system'?(media.matches?'dark':'light'):preference
 document.querySelectorAll('[data-theme-choice]').forEach(button=>{
  button.disabled=pending
  button.setAttribute('aria-pressed',String(button.dataset.themeChoice===preference))
 })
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

export const paths={
 rules:'M3 3h7v6H3z M14 15h7v6h-7z M6 9v9h8 M14 6h7 M18 3l3 3-3 3',
 reports:'M3 3v18h18 M7 17v-6 M12 17V5 M17 17V8',
 playB:'M6 4l13 8-13 8z',
 pencilB:'M4 16L16 4l4 4L8 20H4zM13 7l4 4',
 copyB:'M8 8h12v13H8zM4 16V4h11',
 powerC:'M12 2v10M6 5a9 9 0 1 0 12 0',
 server:'M3 3h18v7H3zM3 14h18v7H3zM6 6h2m-2 11h2',
 plug:'M8 3v6m8-6v6M5 9h14v3a7 7 0 0 1-14 0zM12 19v3',
 today:'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18',
 conversations:'M2 5h20v14H2z M2 6l10 8L22 6',
 campaigns:'M2 10L22 2l-8 20-3-9z M11 13L22 2',
 sales:'M2 18l7-7 5 5 8-10 M16 6h6v6',
 contacts:'M3 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2z M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 6 M19 15q3 1 3 5',
 companies:'M4 21V3h12v18M16 9h5v12H2 M8 7h1m3 0h1M8 11h1m3 0h1M8 15h1m3 0h1',
 tasks:'M9 5H4v16h16V5h-5 M9 3h6v4H9z M8 14l3 3 5-6',
 sessions:'M3 4h18v13H3z M12 17v4 M7 21h10',
 team:'M15 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 21v-2a6 5 0 0 1 12 0v2 M5 6q-4 3 0 6 M19 6q4 3 0 6 M2 19v-2l2-2 M22 19v-2l-2-2',
 audit:'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4',
 logout:'M10 3H4v18h6 M10 12h12l-5-5 M22 12l-5 5'
}
export function navIcons(header){
 const contacts=header.querySelector('[data-do=contacts]')
 for(const [id,title] of [['today','Dzisiaj'],['conversations','Poczta'],['campaigns','Kampanie'],['sales','Sprzedaż']]){
  const link=document.createElement('a')
  link.className='module-link'
  link.href=id==='today'?'#today':id==='conversations'?'#mail':id==='campaigns'?'#campaigns':'#'+id
  link.dataset.module=id
  link.textContent=title
  header.insertBefore(link,['today','conversations'].includes(id)?contacts:header.querySelector('[data-do=companies]'))
 }
 for(const button of header.querySelectorAll('button[data-do],.module-link')){
  const path=paths[button.dataset.do||button.dataset.module]
  if(path)button.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>')
 }
}

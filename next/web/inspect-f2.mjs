// Standalone visual review of synthetic fixtures. Never imported by the application.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const root='evidence/f2/'
const read=name=>JSON.parse(readFileSync(root+name+'.json','utf8'))
const {screens}=read('journeys')
const {variants}=read('independent')
const labels={
 '02-delegated.png':'Delegacja','06-domain.png':'Podobna domena','16-trash.png':'Kosz',
 '34-clash.png':'Konflikt spotkania','60-short.png':'Krótkie hasło','61-filled.png':'Uzupełnione pola',
 '62-error.png':'Błędny kod','63-request.png':'Ponowienie','64-mismatch.png':'Różne hasła'
}
const data=screens.map(({id,name,route,requirement,large,pixels,height})=>({
 id,name,route,requirement,width:pixels/height,height,
 states:[['Widok początkowy','comparison/'+name,large],...variants.filter(v=>v[0]===id)
  .map(([,file,count])=>[labels[file]||file,'states/'+file,count])]
}))
function inspect(items){
 const by=id=>document.getElementById(id)
 const original=by('original'),actual=by('actual'),frame=by('frame')
 const screen=by('screen'),state=by('state'),slider=by('divider')
 const pad=n=>String(n).padStart(2,'0')
 items.forEach(item=>screen.add(new Option(pad(item.id)+' · '+item.route.slice(2),item.id)))
 function split(){
  frame.style.setProperty('--split',slider.value+'%')
  slider.setAttribute('aria-valuetext','Makieta '+slider.value+'%, aplikacja '+(100-slider.value)+'%')
 }
 function draw(){
  const item=items[screen.selectedIndex],entry=item.states[state.selectedIndex]
  actual.src=entry[1]
  by('metrics').textContent=item.requirement+' · '+item.width+' × '+item.height+' · '+(entry[2]*100/item.width/item.height).toFixed(2)+'% pikseli z różnicą kanału > 32'
  by('results').href='journeys.html#screen'+item.id
  by('phone').href='390-'+item.id+'.png'
  frame.style.setProperty('--width',item.width+'px')
  frame.style.aspectRatio=item.width+' / '+item.height
  location.hash='view-'+item.id+'-'+state.selectedIndex
 }
 function select(index,mode=0){
  screen.selectedIndex=index>=0&&index<items.length?index:0
  const item=items[screen.selectedIndex]
  original.src='f1-'+item.name
  state.replaceChildren()
  item.states.forEach(([label],i)=>state.add(new Option(label,i)))
  state.selectedIndex=mode>=0&&mode<item.states.length?mode:0
  state.disabled=item.states.length===1
  by('prev').disabled=item.id===1
  by('next').disabled=item.id===items.length
  draw()
 }
 function openHash(){
  const [,id,mode]=location.hash.split('-')
  select(Number(id)-1,Number(mode))
 }
 screen.onchange=()=>select(screen.selectedIndex)
 state.onchange=draw
 by('prev').onclick=()=>select(screen.selectedIndex-1)
 by('next').onclick=()=>select(screen.selectedIndex+1)
 by('scale').onchange=e=>frame.classList.toggle('native',e.target.checked)
 slider.oninput=split
 for(const button of document.querySelectorAll('[data-split]'))button.onclick=()=>{
  slider.value=button.dataset.split
  split()
 }
 window.onhashchange=()=>{
  if(location.hash!=='#view-'+screen.value+'-'+state.selectedIndex)openHash()
 }
 openHash()
 split()
}
const pagePath=root+'inspect.html'
writeFileSync(pagePath,`<!doctype html><html lang="pl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>MailLido · porównanie F1 i F2</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#e9efed;color:#142532;font:15px system-ui}
header{background:white;border-bottom:1px solid #afc8bf;padding:12px 18px;position:sticky;top:0;z-index:2}
nav,section{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
section{margin-top:10px}a{color:#006641}input{accent-color:#007c4e}
button,select{background:white;color:inherit;font:inherit;border:1px solid #adbbb5;border-radius:6px;padding:.4em .65em;max-width:100%}
button:disabled,select:disabled{color:#626d68;background:#f1f5f4}
button:enabled:hover{background:#d9f6ec;cursor:pointer}
#divider{flex:1;min-width:120px}#metrics{font-variant-numeric:tabular-nums}
main{overflow:auto}#frame{position:relative;width:min(100%,var(--width));margin:auto}
#frame.native{width:var(--width)}img{position:absolute;inset:0;width:100%;height:100%}
#original{clip-path:inset(0 calc(100% - var(--split)) 0 0)}
#frame:after{content:'';position:absolute;top:0;bottom:0;left:var(--split);width:1px;background:#d64100}
</style><header><nav><strong>MailLido · F1 / F2</strong>
<button id="prev" aria-label="Poprzedni ekran">←</button><select id="screen" aria-label="Ekran"></select>
<button id="next" aria-label="Następny ekran">→</button><select id="state" aria-label="Stan"></select>
<label><input id="scale" type="checkbox"> 1 piksel obrazu na piksel CSS</label>
<a id="phone">Telefon</a><a id="results">Scenariusze</a></nav>
<section><button data-split="100">Tylko F1</button>Makieta
<input id="divider" type="range" min="0" max="100" value="50" aria-label="Położenie granicy">
Aplikacja<button data-split="0">Tylko F2</button><button data-split="50">Połowa</button><span id="metrics"></span></section>
</header><main><div id="frame"><img id="actual" alt="Zrzut Chromium"><img id="original" alt="Oryginalna makieta"></div></main>
<script>(${inspect.toString()})(${JSON.stringify(data).replaceAll('<','\\u003c')})</script></html>`)

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto(pathToFileURL(pagePath).href+'#view-2-1')
 const count=await page.evaluate(async()=>{
  const by=id=>document.getElementById(id)
  const screen=by('screen'),state=by('state')
  if(screen.value!=='2'||state.value!=='1')throw Error('State link')
  let count=0
  for(const option of screen.options){
   screen.value=option.value
   screen.dispatchEvent(new Event('change'))
   for(const variant of state.options){
    state.value=variant.value
    state.dispatchEvent(new Event('change'))
    const left=by('original'),right=by('actual')
    await Promise.all([left.decode(),right.decode()])
    if(left.naturalWidth!==right.naturalWidth||left.naturalHeight!==right.naturalHeight)throw Error('Image size on '+option.value)
    count++
   }
  }
  by('prev').click()
  if(screen.value!=='66')throw Error('Previous screen')
  by('next').click()
  by('scale').click()
  document.querySelector('[data-split="0"]').click()
  if(screen.value!=='67'||by('divider').value!=='0'||by('frame').clientWidth!==by('actual').naturalWidth)throw Error('Display controls')
  return count
 })
 if(count!==76||errors.length)throw Error('Comparison viewer: '+count+' '+errors.join(', '))
 console.log('F2 comparison viewer:',count,'pairs decoded in Chromium')
}finally{await browser.close()}

import {readFileSync,writeFileSync} from "node:fs"
const read=path=>JSON.parse(readFileSync('evidence/'+path,'utf8'))
const pad=n=>String(n).padStart(2,'0')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const specs=readFileSync('../../docs/product-pl/f2.md','utf8').split('## Mapa kontroli').at(-1).split('\n').filter(l=>l.startsWith('|['))
const screens=read('f2/comparison/metrics.json').map((screen,index)=>{
 const id=index+1
 const row=specs[index]?.split('|')
 if(!row||!row[1].startsWith('['+id+'](')||!row[1].includes(screen.name)||!row[3].includes(screen.route))throw Error('Missing F2 reference '+id)
 return {id,requirement:row[2],name:screen.name,route:screen.route,large:screen.large,pixels:screen.width*screen.height,height:screen.height,scenarios:[]}
})
if(screens.length!==67||specs.length!==67)throw Error('Missing F2 screens')
const {regions,dividersByScreen}=read("f2/independent.json")
function boundaries(screen){
 const [id,refX,refY,actualX,actualY]=dividersByScreen[screen.id-1]
 if(id!==screen.id)throw Error('Missing divider measurements')
 const list=(name,values)=>'<div>'+name+' '+(values.join(', ')||'—')+'</div>'
 return '<details><summary>Podziały w px</summary>'+list('F1 pionowe',refX)+list('F2 pionowe',actualX)+list('F1 poziome',refY)+list('F2 poziome',actualY)+'</details>'
}
function tiles(screen){
 const [id,...parts]=regions[screen.id-1]
 if(id!==screen.id||parts.length!==9||parts.reduce((a,b)=>a+b,0)!==screen.large)throw Error('Incorrect regions '+id)
 const size=(n,index)=>Math.ceil((index+1)*n/3)-Math.ceil(index*n/3)
 return '<div class="tiles">'+parts.map((count,i)=>{
  const x=i%3,y=Math.floor(i/3)
  const pct=100*count/(size(screen.pixels/screen.height,x)*size(screen.height,y))
  return '<span title="Wiersz '+(y+1)+', kolumna '+(x+1)+' · '+count+' pikseli" style="background:rgba(222,112,38,'+Math.min(.62,pct/75)+')">'+pct.toFixed(1)+'%</span>'
 }).join('')+'</div>'
}
const tests=[]
for(let id=1;id<=59;id++){
 const n=pad(id),path='scenarios/'+n
 const {number,screenIds,status,line}=read(path+'-journey.json')
 const end=Number(read(path+'-360.json').screen)
 const changed=read(path+'-surface.json').changed
 const pixels=read(path+'-settled.json').pixels
 if(number!==n||status!=='passed'||!Number.isInteger(line)||!screenIds.includes(end)||new Set(screenIds).size!==screenIds.length)throw Error('Incomplete journey '+n)
 for(const i of screenIds){
  if(!Number.isInteger(i)||!screens[i-1])throw Error('Invalid screen in '+n)
  screens[i-1].scenarios.push(n)
 }
 tests.push({number,line,screenIds,end,status,changed,pixels})
}
// Compare the published list with actual visits, including redirects and new tabs.
const matrix=readFileSync('../../docs/product-pl/f2-pomiary.md','utf8').split('\n')
 .filter(line=>line.startsWith('|[')&&line.includes(' × '))
const scenarioSource=readFileSync('tests/f2-scenarios.spec.ts','utf8').split('\n')
if(matrix.length!==67)throw Error('Missing scenario matrix')
for(const screen of screens){
 const row=matrix[screen.id-1].split('|')
 const expected=row[4].split(', ')
 const line=Number(specs[screen.id-1].match(/f2-scenarios\.spec\.ts#L(\d+)/)?.[1])
 const assertion=scenarioSource[line-1]?.match(/toHaveAttribute\(['"]data-screen['"],\s*['"](\d+)['"]\)/)
 if(Number(assertion?.[1])!==screen.id||!row[1].startsWith('['+screen.id+']('))throw Error('Stale assertion link for '+screen.id)
 for(const n of expected)if(!screen.scenarios.includes(n))throw Error('Missing visit to '+screen.id+' in '+n)
}
console.log('F2 verified scenario links:',matrix.length)
const sha=process.env.GITHUB_SHA||'local'
writeFileSync('evidence/f2/journeys.json',JSON.stringify({sha,screens,tests},null,2))
const link=(url,title)=>'<a href="'+escape(url)+'">'+escape(title)+'</a>'
const table=(labels,rows)=>'<table><thead><tr>'+labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>'
const row=(id,data)=>'<tr id="'+id+'">'+data.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
const executed=read('f2/executed.json')
const register=readFileSync('../../docs/product-pl/f2-proby.md','utf8')
const links=register.split('\n')
 .filter(line=>line.startsWith('|[')).map((line,i)=>{
  const [,ref,cell]=line.split('|')
  const number=pad(i+1)
  if(!ref.startsWith('['+number+']('))throw Error('Missing scenario '+number)
  const related=[...cell.matchAll(/\[([^\]]+)\]\(\.\.\/\.\.\/next\/web\/tests\/([^#)]+\.spec\.ts)(?:#L(\d+))?\)/g)]
   .map(([,label,file,line])=>({label,file,line:Number(line)||null}))
  if(!related.some(r=>r.line))throw Error('No direct variant link for '+number)
  for(const item of related.filter(r=>r.line)){
   const matches=executed.filter(t=>t.file===item.file&&t.line===item.line)
   if(!matches.length)throw Error('Stale variant location for '+number+' '+item.file+'#L'+item.line)
  }
  return {number,related}
 })
if(links.length!==59)throw Error('Incomplete variant registry')
const files=[...new Set([...register.matchAll(/\(\.\.\/\.\.\/next\/web\/tests\/([^#)]+\.spec\.ts)(?:#L\d+)?\)/g)].map(m=>m[1]))]
const direct=links.flatMap(l=>l.related.filter(r=>r.line).map(r=>({...r,number:l.number})))
console.log('F2 direct variant links:',direct.length,'in',links.length,'scenarios')
const passed=t=>t.outcome==='expected'&&t.results.length>0&&t.results.every(s=>s==='passed')
const missing=files.filter(file=>!executed.some(t=>t.file===file&&passed(t)))
const relatedTests=executed.filter(t=>files.includes(t.file))
const incomplete=relatedTests.filter(t=>!passed(t))
console.log('F2 variants:',links.length,'scenarios,',files.length,'files,',relatedTests.length,'tests, missing:',JSON.stringify(missing),'incomplete:',JSON.stringify(incomplete.map(t=>[t.file,t.line])))
if(missing.length||incomplete.length)throw Error('Expected all linked browser files to run and pass')
const variantTable=table(['Próba','Warianty opisane w rejestrze','Wykonane testy z powiązanych plików'],links.map(({number,related})=>{
 const results=relatedTests.filter(t=>related.some(r=>r.file===t.file))
 const checked=results.filter(t=>related.some(r=>r.file===t.file&&r.line===t.line))
 const source='https://github.com/Lipskus/MailLido/blob/'+sha+'/next/web/tests/'
 return row('variants'+number,[link('#case'+number,number),related.map(r=>link(source+r.file+(r.line?'#L'+r.line:''),r.label)).join(' · '),
  checked.map(t=>'<div>'+link(source+t.file+'#L'+t.line,t.title)+'</div>').join('')+'<details><summary>W powiązanych plikach · '+results.length+'</summary>'+results.map(t=>'<div>'+link(source+t.file+'#L'+t.line,t.title)+'</div>').join('')+'</details>'])
}))
writeFileSync('evidence/f2/variants.json',JSON.stringify({sha,links,tests:relatedTests},null,2))
const title='MailLido · F2 · ekrany i przebiegi'
const intro='<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><style>.tiles{display:grid;grid-template-columns:repeat(3,4.4em);gap:1px;font-size:12px;text-align:right}.tiles span{padding:.2em .35em}body{font:15px/1.5 system-ui;color:#112336;margin:2em auto;padding:0 1em;max-width:1260px}a{color:#00634a;text-underline-offset:.2em}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:.6em;border-bottom:1px solid #dfe7ea}th{position:sticky;top:0;background:#eff4f7}tr:target{background:#d6faeb}tr{scroll-margin:5em}h2{margin-top:2em}</style><h1>'+title+'</h1><p>'+escape(sha)+' · '+link('#cases','Przejdź do prób')+'</p>'
const views=table(['Ekran','Wymaganie','Porównanie','Różnica >32','Obszary 3 × 3','Odwiedzony w próbach'],screens.map(s=>row('screen'+s.id,[
 link('comparison/'+s.name,pad(s.id)+' · '+s.route.slice(2)),escape(s.requirement),
 [link('inspect.html#view-'+s.id+'-0','Porównaj'),link('f1-'+s.name,'F1'),link('comparison/'+s.name,'F2'),link('390-'+s.id+'.png','390'),link('1440-'+s.id+'.png','1440')].join(' · '),
 (100*s.large/s.pixels).toFixed(2)+'%',tiles(s)+boundaries(s),s.scenarios.map(n=>link('#case'+n,n)).join(' ')||'Poza głównymi próbami'
])))
const cases=table(['Próba','Ekrany w kolejności pierwszego otwarcia','Koniec','Stan po odświeżeniu','Zmienione piksele'],tests.map(t=>row('case'+t.number,[
 link('https://github.com/Lipskus/MailLido/blob/'+sha+'/next/web/tests/f2-scenarios.spec.ts#L'+t.line,t.number),
 t.screenIds.map(i=>link('#screen'+i,pad(i))).join(' · '),link('../scenarios/'+t.number+'.png',pad(t.end)),
 t.changed.length?escape(t.changed.join(', ')):'Bez zmian',link('../scenarios/'+t.number+'-settled-before.png','Przed')+' · '+link('../scenarios/'+t.number+'-settled-after.png','Po')+' · '+t.pixels
])))
writeFileSync('evidence/f2/journeys.html',intro+'<p>Odnotowano '+screens.filter(s=>s.scenarios.length).length+' z 67 ekranów w 59 głównych próbach. Otwarcie nie dowodzi sprawdzenia wszystkich działań. Dodatkowe testy wariantów są poza tą tabelą. Kolumna różnicy podaje udział pikseli, w których różnica co najmniej jednego kanału przekracza 32. Dziewięć pól odpowiada częściom obrazu od lewego górnego rogu. Podziały to linie o długości co najmniej 20% szerokości lub 24% wysokości obrazu. Pozycje liczymy od lewej i górnej krawędzi. Przy różnicach treści linie mogą się przesunąć. Każde pole pokazuje odsetek różniących się pikseli w swoim obszarze.</p>'+views+'<h2 id="cases">59 prób w Chromium</h2><p>Stan obejmuje widoczny tekst, pola, działania i panele. Liczba zmienionych pikseli dotyczy powrotu po wygaśnięciu komunikatu.</p>'+cases+'<h2>Warianty</h2><p>Plik testowy może obejmować kilka scenariuszy. Przed rozwinięciem widać testy przypisane do konkretnych linii. Zestawienie sprawdza też wykonanie plików z całego rejestru. Zakres poszczególnych asercji można odczytać z kodu testu.</p>'+variantTable+'</html>')
console.log('F2 journeys:',tests.length,'visited screens:',screens.filter(s=>s.scenarios.length).length)

const missingScreens=screens.filter(s=>!s.scenarios.length).map(s=>s.id)
if(missingScreens.length)throw Error('Missing F2 screens in scenario journeys: '+missingScreens.join(', '))

// Static design study. Run after npm ci in frontend.
const {chromium}=require('../../../frontend/node_modules/playwright')
const icons=require('../../../frontend/node_modules/lucide-react')
const {createElement}=require('../../../frontend/node_modules/react')
const {renderToStaticMarkup}=require('../../../frontend/node_modules/react-dom/server')
const icon=(name,size=18)=>renderToStaticMarkup(createElement(icons[name],{size,strokeWidth:1.75}))
const css=`
*{box-sizing:border-box}body{margin:0;font:15px/1.4 Arial;color:#16252a;--g:#007657;--p:#e3f6ee;--l:#dde5e4;background:#f5f7f8}
.A{padding-left:224px}.C{padding-left:268px;background:white;--g:#00694f}
.row,nav,header,button,.line,.person,.tools{display:flex;align-items:center;gap:12px}
.line{justify-content:space-between} .grow{flex:1;min-width:0}
nav{position:fixed;inset:0 auto 0 0;width:224px;flex-direction:column;align-items:stretch;padding:24px 14px 16px;color:#dce4e6;background:#17232a;gap:6px}
nav img{width:158px;margin:0 12px 34px}nav .row{padding:12px 14px;border-radius:7px;font-weight:600}
nav .on,button.primary{background:var(--g);color:white;border-color:var(--g)}
nav .on{background:#008862}
.B{background:white;--g:#00674e;--p:#e0f4e9}
.B nav{background:#004f40;position:static;width:auto;height:76px;padding:0 40px;flex-direction:row;align-items:center;gap:18px;color:white}
.B nav img{margin:0 30px 0 0}.B nav .on{background:#ffffff21;border-bottom:3px solid #79e5b8;border-radius:0}
.C nav{width:64px;background:#11201f;padding:16px 9px;gap:12px}
.C nav img{width:35px;margin:0 auto 24px}.C nav .on{background:#7de4af;color:#092f23}
aside{position:fixed;inset:0 auto 0 64px;width:204px;background:#f1f5f4;border-right:1px solid var(--l);padding:20px 12px}
aside img{width:146px;margin:0 8px 36px}aside .row{padding:11px;border-radius:6px;font-size:14px}aside .on{background:#ceefde;color:#09553c;font-weight:bold}
header{height:64px;background:white;padding:0 30px;border-bottom:1px solid var(--l);gap:22px}
main{padding:25px 30px}.B main{padding:26px 44px}.C main{padding:20px 24px}
h1,h2,h3,p{margin:0}h1{font-size:31px;letter-spacing:-1px}.B h1{font-size:36px}.C h1{font-size:27px}
h2{font-size:19px;letter-spacing:-.4px}h3{font-size:16px}small,.muted{color:#617174;font-size:14px}
button,.search{background:white;color:#263c3c;padding:10px 15px;border:1px solid #d1dcda;border-radius:7px;font:bold 14px Arial;gap:8px;white-space:nowrap}
.search{font-weight:400;color:#647779;width:455px;background:#f8faf9}
.title{margin-bottom:20px}.title p{margin-top:4px}
.avatar{background:#d8efe5;color:#16624c;height:38px;width:38px;border-radius:50%;display:grid;place-items:center;font:bold 13px Arial;flex:none}
:nth-child(3n)>.avatar{background:#e5eafa;color:#425297}:nth-child(3n+1)>.avatar{background:#f8e9dc;color:#91512d}
.grid{display:grid;gap:18px;align-items:start}.panel{background:white;border:1px solid var(--l);border-radius:10px;overflow:hidden}
.C .panel{border-radius:4px}.C .grid{gap:12px}
.pad{padding:20px}.cap{padding:18px 20px;border-bottom:1px solid var(--l)}
.item{padding:14px 20px;border-bottom:1px solid #e7eceb}.item:last-child{border:0}
a{color:var(--g);font-weight:bold;font-size:14px}
.tag{display:inline-flex;align-items:center;gap:6px;background:var(--p);color:#03694e;padding:4px 9px;font:bold 13px Arial;border-radius:6px;white-space:nowrap}
.gold{background:#fff1d8;color:#93560b}.blue{background:#eaf0ff;color:#365998}
.sub{font-size:13px;color:#617174;margin-top:3px}.eyebrow{font:bold 12px Arial;text-transform:uppercase;letter-spacing:1.2px;color:#617174;margin:10px 10px 14px}
.tabs{gap:28px;border-bottom:1px solid var(--l);margin-bottom:18px}.tabs b{padding:10px 0 14px;color:#526266;font-size:15px}.tabs b.on{color:var(--g);border-bottom:3px solid}
.tools{gap:16px;background:#f6f9f8;padding:12px 15px;border-block:1px solid var(--l)}
.selected,.B .tint{background:var(--p)}.B .tint{border-color:transparent}
.copy{font-size:16px;line-height:1.6}.copy p{margin-bottom:16px}
table{border-collapse:collapse;width:100%;text-align:left;font-size:14px}th{font-size:13px;background:#f6f8f9;color:#465759}td,th{border-bottom:1px solid var(--l);padding:8px 12px;white-space:nowrap}
.C td{padding:7px 10px}.C .item{padding:12px 16px}
hr{border:0;border-top:1px solid var(--l);margin:18px 0}
`
const names=['Anna Nowak','Michael Keller','Julia Schmidt','Piotr Błaszczyk','Lena Krüger','Jan Malinowski','Alicja Kowalska','Hans Schneider','Eva Bauer','Kamil Wiśniewski','Max Weber','Adam Kozak']
const companies=['Northline','Keller GmbH','KlarTech','Baltic Labs','Nordhafen','Marex','Studio Vega','Alpen IT','Bauer AG','ProLog','Westwerk','Vector']
const subjects=['Współpraca w regionie DACH','Termin prezentacji','Pytanie o integrację','Oferta na kolejny kwartał','Materiały po spotkaniu','Re: Warunki współpracy','Wycena dla zespołu','Dostęp do wersji demo']
const times=['10:24','09:47','09:12','08:56','08:41','08:05','Wczoraj','Wczoraj']
const av=i=>'<span class="avatar">'+names[i].split(' ').map(x=>x[0]).join('')+'</span>'
const btn=(n,t,p='')=>'<button class="'+p+'">'+(n?icon(n,17):'')+t+'</button>'
const tag=(t,k='')=>'<span class="tag '+k+'">'+t+'</span>'
const tabs=(list,k=0)=>'<div class="row tabs">'+list.split('|').map((s,i)=>'<b class="'+(i===k?'on':'')+'">'+s+'</b>').join('')+'</div>'
const panel=(t,x,r='',c='')=>'<section class="panel '+c+'"><div class="line cap"><h2>'+t+'</h2><a>'+r+'</a></div>'+x+'</section>'
const row=(x,c='')=>'<div class="row '+c+'">'+x+'</div>'
const grid=(cols,...x)=>'<div class="grid" style="grid-template-columns:'+cols+'">'+x.join('')+'</div>'
const person=(i,t)=>av(i)+'<div class="grow"><b>'+names[i]+'</b><div class="sub">'+t+'</div></div>'
const items=(list,f)=>list.map(f).join('')
const nav=['Dzisiaj','Kontakty','Kampanie','Rozmowy','Sprzedaż','Raporty','Ustawienia']
const search='<div class="row search">'+icon('Search')+'<span class="grow">Szukaj kontaktów, firm i wiadomości</span>Ctrl K</div>'
const profile=icon('Bell')+'<span class="avatar">AD</span><b>Adam</b>'+icon('ChevronDown',16)
function screen(v,k){
const B=v==='B',C=v==='C'
const side=['Przegląd|Do odpowiedzi|Moje zadania|Kalendarz','Wszystkie|Firmy|Grupy|Wykluczenia','Partnerzy DACH|Wszystkie|Szkice|Zaplanowane','Odebrane|Oznaczone|Wysłane|Szkice|Archiwum|Kosz'][k]
const logo='<img src="../../../assets/brand/maillido-'+(C?'mark-emerald':'logo-dark')+'.svg">'
const bar='<nav>'+logo+items(nav,(n,i)=>(i===6?'<div class="grow"></div>':'')+row(icon(['House','Users','Megaphone','MessagesSquare','BriefcaseBusiness','ChartNoAxesCombined','Settings'][i],20)+(C?'':n),i===k?'on':''))+(B?icon('Search')+profile:'')+'</nav>'
const sub=C?'<aside><img src="../../../assets/brand/maillido-logo-light.svg"><div class="eyebrow">'+nav[k]+'</div>'+items(side.split('|'),(x,i)=>row(x,i?'':'on'))+'<hr><div class="eyebrow">Przypięte</div>'+items(['Partnerzy DACH','Bez odpowiedzi','Klienci PL'],x=>row(icon('Bookmark',16)+x))+'</aside>':''
const head=B?'':'<header>'+search+'<div class="grow"></div>'+icon('CircleHelp')+profile+'</header>'
const title='<div class="line title"><div><h1>'+[B?'Dzień dobry, Adam':'Dzisiaj','Kontakty '+tag('1 248'),'Partnerzy DACH '+tag('Szkic','gold'),'Rozmowy'][k]+'</h1><p class="muted">'+['Wtorek, 21 stycznia  ·  Twój plan dnia','Baza kontaktów   /   Wszystkie kontakty','Kampanie   /   Edycja sekwencji   /   148 odbiorców','Wspólna skrzynka   /   hello@maillido.example'][k]+'</p></div>'+row([btn('CalendarDays','Kalendarz'),btn('Upload','Importuj'),btn('Send','Wyślij test'),btn('Filter','Filtry')][k]+btn(k===2?'ArrowRight':'Plus',['Nowa kampania','Dodaj kontakt','Dalej: harmonogram','Nowa wiadomość'][k],'primary'))+'</div>'
const mailList=(n,inbox)=>items(subjects.slice(0,n),(x,i)=>row(person(i,x)+(inbox?'':tag(companies[i],i%2?'blue':''))+'<small>'+times[i]+'</small>','item '+(!i&&inbox?'selected':'')))
const metrics=grid('repeat(3,1fr)',...['Do odpowiedzi','Zadania na dziś','Aktywne kampanie'].map((x,i)=>row('<span style="color:var(--g)">'+icon(['Mail','ListChecks','Megaphone'][i],28)+'</span><div class="grow">'+x+'</div><h1>'+[8,5,3][i]+'</h1>'+icon('ChevronRight'),'panel pad tint')))
const agenda=panel('Plan dnia',items(['Rozmowa z Anną Nowak','Wyślij ofertę do Keller GmbH','Demo dla zespołu Baltic Labs','Sprawdź tłumaczenie kampanii','Podsumowanie tygodnia'],(t,i)=>row('<b>'+['10:30','11:00','12:30','14:00','16:30'][i]+'</b>'+icon('Square',16)+t,'item')),'+ Zadanie')
const campaigns=panel('Aktywne kampanie',items(['Partnerzy PL','Nordic B2B','Integracje IT'],(x,i)=>row('<b class="grow">'+x+'</b><progress style="accent-color:#008461;width:110px" value="'+[72,45,24][i]+'" max="100"></progress>'+[72,45,24][i]+'%','item')),'Wszystkie')
const dash=metrics+'<br>'+grid(B?'1.15fr 1fr 0.8fr':C?'1fr 1fr':'1.32fr 1fr',panel('Wymagają odpowiedzi  '+tag(8),mailList(8,false),'Otwórz rozmowy →'),'<div>'+agenda+'<br>'+campaigns+'</div>',B?panel('Cele miesiąca',items(['Nowe kontakty','Spotkania','Szanse sprzedaży'],(x,i)=>'<div class="pad"><b>'+x+'</b><h1>'+[84,9,4][i]+' <small>/ '+[100,12,6][i]+'</small></h1><progress style="width:100%;accent-color:#008461" value="'+[84,75,67][i]+'" max="100"></progress></div>'),'','tint'):'')
const address=i=>names[i].split(' ')[0].toLowerCase()+'@'+companies[i].split(' ')[0].toLowerCase()+'.example'
const contacts=(C?'':tabs('Osoby|Firmy|Grupy|Wykluczenia'))+row(search+items(['Język','Grupa','Opiekun','Status'],t=>btn('ChevronDown',t))+'<div class="grow"></div>'+btn('SlidersHorizontal','Kolumny'))+'<br>'+grid(C?'1fr':'1fr 236px','<div class="panel"><table><tr><th>'+icon('Square',15)+'</th>'+items(['Kontakt ↑','Firma','Język','Status','Opiekun','Aktywność',''],x=>'<th>'+x+'</th>')+'</tr>'+items(names.slice(0,C?12:10),(x,i)=>'<tr><td>'+icon('Square',15)+'</td><td>'+row(person(i,address(i)))+'</td><td>'+companies[i]+'</td><td>'+(['PL','DE','DE','PL'][i%4])+'</td><td>'+tag(['W rozmowie','Oferta','Nowy'][i%3],['','blue','gold'][i%3])+'</td><td>'+['Adam','Marta'][i%2]+'</td><td>'+(times[i]||'17 sty')+'</td><td>'+icon('Ellipsis')+'</td></tr>')+'</table>'+row('1–'+(C?12:10)+' z 1 248<div class="grow"></div>'+btn('ChevronLeft','')+tag('1')+' 2　3　… '+btn('ChevronRight',''),'item')+'</div>',C?'':panel('Zapisane widoki',items(['Partnerzy DACH','Bez języka','Klienci PL','Do kontaktu'],(x,i)=>row(icon('Bookmark',16)+'<span class="grow">'+x+'</span><b>'+[148,12,86,24][i]+'</b>','item'))+'<div class="pad"><a>+ Zapisz widok</a></div>','','tint'))
const tools='<div class="tools">'+items(['Bold','Italic','Underline','Link','List','Paperclip'],n=>icon(n,17))+'<div class="grow"></div><a>{ } Zmienne</a></div>'
const body=preview=>'<div class="copy pad"><p>Dzień dobry,</p><p>rozwijamy sieć partnerów w regionie DACH. Czy '+(preview?'Northline':tag('{{ firma }}'))+' planuje w tym roku rozszerzyć sprzedaż na rynek niemiecki?</p><p>Chętnie opowiem, jak możemy wspólnie dotrzeć do lokalnych dystrybutorów.</p><p>Czy znajdzie Pani 20 minut na rozmowę w czwartek?</p>Pozdrawiam<br><b>Adam Dąbrowski</b><br>MailLido</div>'
const steps=items(['Pierwsza wiadomość','Przypomnienie','Ostatni kontakt'],(x,i)=>row(tag(i+1)+'<div><b>'+x+'</b><div class="sub">'+['Dzień 1','Po 3 dniach','Po 7 dniach'][i]+'</div></div>',i?'item':'item selected'))
const seq=panel('Sekwencja',steps+'<div class="pad">'+btn('Plus','Dodaj krok')+'</div>','','tint')
const editor=panel('Treść wiadomości','<div class="pad">'+row(tag('PL')+' EN　 DE <div class="grow"></div><a>+ Język</a>')+'<hr><small>Temat</small><h3>'+subjects[0]+'</h3></div>'+tools+body(false)+row('Stopka: Polska '+icon('ChevronDown',15),'item'),'Polski')
const preview=panel('Podgląd',row(person(0,address(0))+icon('ChevronDown'),'pad')+'<div class="item"><small>Od: Adam · hello@maillido.example</small><h3>'+subjects[0]+'</h3></div>'+body(true),icon('Monitor')+'　'+icon('Smartphone'))
const campaign=tabs('1　Odbiorcy|2　Treść|3　Harmonogram|4　Sprawdzenie',1)+(B?grid('1fr 1fr 280px',editor,preview,seq):C?grid('1fr 1fr',editor,preview)+row(steps,'panel'):grid('248px 1fr 1fr',seq,editor,preview))
const reader=panel('Re: '+subjects[0],row(person(0,address(0))+'<small>Dzisiaj, 10:24</small>','pad')+'<div class="copy pad"><p>Dzień dobry,</p><p>dziękuję za wiadomość. Jesteśmy zainteresowani współpracą w regionie DACH. Czy możemy spotkać się w czwartek o 11:00?</p>Pozdrawiam<br>Anna Nowak · Northline</div><div class="pad panel">'+row(icon('Reply')+'<b>Odpowiedz</b>　'+address(0))+'<br>'+tools+'<div class="copy pad">Dzień dobry Pani Anno,<br><br>czwartek o 11:00 mi odpowiada. Za chwilę prześlę zaproszenie i krótką agendę spotkania.<br><br>Pozdrawiam, Adam</div>'+row(icon('Paperclip')+'<small class="grow">Szkic zapisany</small>'+btn('Send','Wyślij','primary'))+'</div>',icon('Archive')+'　'+icon('Trash2'))
const context=panel('Kontakt','<div class="pad">'+row(person(0,'Northline'))+'<hr><small>Status</small><p>'+tag('W rozmowie')+'</p><hr><small>Kampania</small><h3>Partnerzy DACH</h3><br>'+tag('Sekwencja zatrzymana','gold')+'<hr><small>Opiekun</small><h3>Adam Dąbrowski</h3><hr>'+btn('Plus','Utwórz szansę')+'</div>','CRM →','tint')
const inbox=(C?'':tabs('Do odpowiedzi (8)|Wszystkie|Wysłane|Szkice|Archiwum|Kosz'))+grid(C?'340px 1fr':'346px 1fr 266px',panel('Do odpowiedzi',mailList(8,true),icon('Search')),reader,C?'':context)
return '<style>'+css+'</style><body class="'+v+'">'+bar+sub+head+'<main>'+title+[dash,contacts,campaign,inbox][k]+'</main></body>'
}
module.exports={icon,css,names,companies,av,btn,tag,tabs,panel,row,grid,person,items,nav,search,profile,screen}
if(require.main===module)(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:1680,height:1050}})
await page.goto("file://"+__dirname+"/render.cjs")
for(const v of 'ABC')for(const [k,n] of ['today','contacts','campaign','inbox'].entries()){
await page.setContent('<!doctype html><meta charset=utf-8>'+screen(v,k))
console.log(v,n,await page.evaluate(()=>[document.body.scrollHeight,document.body.scrollWidth,...Array.from(document.querySelectorAll('.panel,nav,aside,main,img')).filter(e=>e.scrollWidth>e.clientWidth+1||e.tagName==='IMG'&&!e.naturalWidth).map(x=>x.outerHTML.slice(0,40))]))
await page.screenshot({path:__dirname+'/'+v+'-'+n+'.png'})
}
await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})

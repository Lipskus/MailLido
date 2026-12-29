import {routes,names} from './routes.js'
const $=q=>document.querySelector(q), root=$('main'), dialog=$('dialog')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const url=n=>'#/'+routes[n-1]
const link=(n,label=names[n-1],cls='')=>'<a class="'+cls+'" href="'+url(n)+'">'+label+'</a>'
const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-action="'+a+'">'+t+'</button>'
const input=(k,t,v='',type='text',attrs='')=>'<label>'+t+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+attrs+'></label>'
const area=(k,t,v)=>'<label>'+t+'<textarea name="'+k+'">'+esc(v)+'</textarea></label>'
const select=(k,t,items,val)=>'<label>'+t+'<select name="'+k+'" aria-label="'+(t||k)+'">'+items.map(x=>'<option '+(x===val?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
const check=(k,t,on=false)=>'<label><input name="'+k+'" type="checkbox" '+(on?'checked':'')+'> '+t+'</label>'
const box=(...x)=>'<div class="box stack">'+x.join('')+'</div>'
const mint=x=>'<div class="box mint stack">'+x+'</div>'
const tag=t=>'<span class="tag">'+t+'</span>'
const heading=t=>'<h2>'+t+'</h2>'
const row=(...x)=>'<div class="row">'+x.join('')+'</div>'
const between=(...x)=>'<div class="between">'+x.join('')+'</div>'
const stack=(...x)=>'<div class="stack">'+x.join('')+'</div>'
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.split('|').map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const grid=(a,b,c='')=>'<div class="grid '+c+'"><section class="stack">'+a+'</section><aside class="stack">'+b+'</aside></div>'
const ava=(name,c='')=>'<span class="avatar '+c+'">'+esc(name.split(' ').map(x=>x[0]).slice(0,2).join(''))+'</span>'
const paths={search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 20q2 3 4 0',mail:'M2 5h20v14H2z M2 6l10 7L22 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l4 2',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2q0-5 8-5t8 5v2',archive:'M2 4h20v4H2z M4 8v12h16V8 M10 12h4',bin:'M3 6h18 M5 6l1 15h12l1-15 M9 6V3h6v3 M10 10v7 M14 10v7',send:'M2 10l20-8-8 20-3-9z M11 13L22 2',date:'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18',chat:'M3 4h18v13H9l-5 4v-4H3z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const iconBtn=(a,k,t)=>'<button class="flat" data-action="'+a+'" aria-label="'+t+'" title="'+t+'">'+icon(k)+'</button>'
const adam='Adam Kowalski',ewa='Ewa Lis',marta='Marta Nowak',offer='Wdrożenie Marina Keeper',phone='+48 000 000 123'
const quote='Czy możemy porozmawiać w piątek po 12:00? Chciałabym omówić przesłaną ofertę.'
const people=`Marta Nowak|Port|Re: Wdrożenie Marina Keeper|10:38
Klaus Weber|Hafenlogistik GmbH|Oferta dla portu w Kolonii|10:21
Anna Kowalska|Port Morze Sp. z o.o.|Dostęp dla zespołu portu|09:57
Piotr Nowak|Bałtyk Porty S.A.|Re: Integracja z systemem portowym|09:40
Hans Müller|Nordhafen AG|Harmonogram wdrożenia|09:15
Jan Lis|Port Gdańsk Logistics|Szkolenie dla obsługi|08:56
Lena Meyer|Elbe Ports GmbH|Rozszerzenie licencji|08:37
Baltic Marina|Baltic Marina|Potwierdzenie zamówienia|08:12
Marie Fischer|Ostsee Terminal GmbH|Umowa serwisowa|08:00
Wojciech Szymański|InterPort Sp. z o.o.|Zaproszenie|07:50
Julia Grabowska|Porty Polskie S.A.|Wycena|07:42
Florian Schmidt|Seehafen Bremen GmbH|Dokumentacja|07:32
Dominika Kaczmarek|Maritime Services Sp. z o.o.|Spotkanie|07:21
Michael Braun|Port Solutions GmbH|Raport|07:12
Magdalena Król|Port & Logistyka Sp. z o.o.|Test połączenia|07:00`.split('\n').map(x=>x.split('|'))
const initial={role:adam,task:null,notes:[],draft:'Dzień dobry Pani Marto,\n\nEwa zadzwoni w piątek o 12:30.',sent:'',folder:'Do odpowiedzi',campaign:true,mail:'marta@port.example',phone,language:'Polski',stage:'Oferta',filter:'',page:1,person:0,bulk:[],kind:'Cold mailing',log:{},fields:{},contacts:[],companies:[]}
const s=JSON.parse(sessionStorage.getItem('maillido-f2')||'null')||structuredClone(initial)
const persist=()=>sessionStorage.setItem('maillido-f2',JSON.stringify(s))
let id,toast,listMode=false,taskMode=false
const limited=()=>s.role===ewa
const ids=[4,5,6,1,18,29,32,37]
const active=n=>n===2?5:n===3?18:n<5? n:n<14?[6,7].includes(n)?6:5:n<18?1:n<29?18:n<32?29:n<35?32:n>=37&&n<=39?37:n===66?1:n===67?4:0
function header(){
 return '<header>'+link(4,'<img alt="MailLido" src="logo.svg">')+ids.map(i=>link(i,i===32?'Plan':i===37?'Raporty':i===5?'Kontakty':names[i-1],active(id)===i?'active':'')).join('')+iconBtn('search','search','Szukaj')+btn('new','＋ Nowe','primary')+iconBtn('notify','bell','Powiadomienia')+btn('menu',ava(s.role,'user'),'flat')+'</header>'
}
const title=(t,...actions)=>'<div class="bar"><h1>'+t+'</h1>'+actions.join('')+'</div>'
const spacer='<span class="grow"></span>'
const tabs=items=>'<div class="tabs">'+items.map(x=>link(x[0],x[1]||names[x[0]-1],id===x[0]?'active':'')).join('')+'</div>'
const event=(t,body,time='',on=false)=>'<div class="event"><div class="'+(on?'activeBg':'')+'"><time>'+time+'</time><strong>'+t+'</strong><p>'+body+'</p></div></div>'
const taskLine=()=>s.task?'<strong>Telefon do Marty</strong><p>'+esc(s.task.when)+' · '+esc(s.task.owner)+'</p><p>'+esc(s.task.result||'Do wykonania')+'</p>':'Brak zaplanowanego telefonu'
const taskForm=()=>stack(between('<h3>'+icon('date')+' '+(s.task?'Telefon do Marty':'Nowe zadanie')+'</h3>',btn('closeTask','×','mobile')),input('number','Telefon do Marty',s.task?.number||s.phone,'tel'),select('owner','Przypisane do',[ewa,adam],s.task?.owner),input('when','Termin',s.task?.when||'Piątek, 24.01.2025 12:30'),area('note','Notatka',s.task?.note||'Omówić ofertę.'),'<p class="warn small" id="access">⚠ Ewa nie ma dostępu do wątku</p>',btn('saveTask',s.task?'Zapisz zmiany':'Zapisz zadanie','primary full'))

function inbox(){
 const folders=['Do odpowiedzi','Nieprzypisane','Moje','Czekam na klienta','Czekam na zespół','Odłożone','Odebrane','Wysłane','Szkice','Zaplanowane','Archiwum','Kosz']
 const folder=s.view||s.folder
 const visible=people.slice(0,12).map((_,i)=>i).filter(i=>folder==='Odebrane'||folder==='Wysłane'&&!i&&s.sent||folder==='Szkice'&&!i&&s.draft||folder===(i?'Do odpowiedzi':s.folder)||folder==='Moje'&&!i)
 const info=['Czy możemy porozmawiać w piątek po 12:00?', 'Dziękuję za ofertę, chciałbym poznać szczegóły.','Czy możemy dodać jeszcze dwie osoby?','W załączeniu przesyłam wymagania.','Czy w przyszłym tygodniu jest wolny termin?','Proszę o dostępne terminy szkolenia.','Chcielibyśmy zwiększyć liczbę stanowisk.','Dziękujemy za przesłaną ofertę.']
 const i=visible.includes(s.thread)?s.thread:visible[0], person=people[i]
 const side=folders.map((t,j)=>(j===6?'<hr>':'')+btn('folder:'+j,icon(['chat','user','user','clock','user','clock','mail','send','mail','clock','archive','bin'][j])+' '+t+'<span>'+(j===0?(s.folder===t?12:11):j===8&&s.draft?1:'')+'</span>','flat '+(folder===t?'current':''))).join('')
 const list='<div class="pad">'+between(tag('Porty'),btn('folders',folder+' ▾','flat small'))+'</div>'+visible.map(k=>'<a class="item '+(k===i?'selected':'')+'" href="#/poczta/marta?list='+k+'">'+ava(people[k][0])+'<div class="grow"><time>'+people[k][3]+'</time><strong>'+people[k][0]+'</strong><b class="small">'+people[k][2]+'</b><small>'+(info[k]||people[k][1])+'</small>'+tag('Porty')+'</div></a>').join('')
 const thread=person?'<article class="thread stack"><div class="tools">'+btn('list','←','flat')+iconBtn('archive','archive','Archiwizuj')+iconBtn('delay','clock','Odłóż')+iconBtn('trash','bin','Do kosza')+btn('next','→','flat')+(!i?btn('task','Zadanie','mobile'):'')+'</div><hr>'+between(heading(person[2]),'<small class="warning">'+folder+'</small>')+
 '<details><summary>　'+ava(adam)+'　<strong>Adam Kowalski</strong>　'+(i?'Wczoraj':'21 sty, 10:15')+'</summary><p>'+person[2]+'</p></details><hr>'+
 row(ava(person[0]),'<div><strong>'+person[0]+'</strong><p>'+(i?'kontakt'+i+'@port.example':esc(s.mail))+'</p></div>',spacer,person[3])+
 '<div class="mailtext">Dzień dobry,<br><br>'+(i?info[i]||person[2]:quote)+'<br><br>Pozdrawiam,<br>'+person[0]+'</div>'+
 (i?'':mint(link(3,'Porty')+' · Krok 3 zatrzymany po odpowiedzi')+(s.sent?box('<b>Adam Kowalski · 10:42</b><p>'+esc(s.sent)+'</p>',s.task&&s.folder!=='Czekam na zespół'?btn('wait','Czekam na zespół'):''):'')+
 '<div class="box reply stack">'+between('↩　Odpowiedź',link(14,'Pełny edytor'))+area('draft','',s.draft)+'<div class="tools">'+btn('newReply','Nowa odpowiedź','flat small')+btn('unknown','Brak wyniku','flat small')+btn('send',icon('send')+' Wyślij','primary')+'</div></div>')+'</article>':'<div class="blank">Brak wiadomości w tym folderze. '+btn('inbox','Pokaż odebrane')+'</div>'
 const context=person?row(ava(person[0]),'<div><b>'+person[0]+'</b><p>'+person[1]+'</p></div>',spacer,i?'':link(2,'Otwórz kartę ↗','small')):''
 return title('Poczta',btn('folders','Wszystkie skrzynki　⌄','desk'),'<span class="green desk">✓　10:42</span>',spacer,link(14,'✎　Napisz','primary'))+
 '<div class="grid inbox '+(listMode?'listMode':taskMode?'taskMode':'')+'"><nav class="side">'+side+'</nav><section class="list flush">'+list+'</section>'+thread+'<aside class="task stack">'+context+(!i&&person?'<hr><div class="desk stack">'+between('Szansa',link(31,offer)) +between('Opiekun',adam)+'</div><hr>'+box(taskForm())+(s.task?link(32,'Przejdź do zadania ↗'):''):'')+'</aside></div>'
}
function card(){
 const history=(s.sent?event('Adam Kowalski wysłał odpowiedź',esc(s.sent),'10:42'):'')+(s.task?event('Telefon · '+esc(s.task.owner),taskLine(),'10:41'):'')+event('Marta Nowak odpowiedziała',quote+'<br>'+link(1,'Otwórz wątek ↗'),'10:38',true)+event('Kampania: Porty – wykonano krok 2','Wysłano e-mail: „Oferta – Marina Keeper”.','10:15')+'<b>Wczoraj, 20 stycznia 2025</b>'+event('Dodano plik',link(15,'Oferta_Port_v2.pdf')+' (1,4 MB)','16:27')+event('Notatka sprzedażowa','Marta pozytywnie ocenia ofertę. Potrzebuje potwierdzenia terminu wdrożenia i warunków wsparcia.','15:04')+'<b>17 stycznia 2025</b>'+event('Kampania: Porty – wykonano krok 1','Wysłano e-mail powitalny.','11:20')
 return title(link(5,'←　Kontakty','clean')+' / Marta Nowak',spacer,link(14,'Napisz','primary'),btn('call','Zapisz rozmowę'),btn('task','＋ Zadanie'))+
 '<div class="grid contact"><aside>'+row(ava(marta,'big'),'<div>'+heading(marta)+'Kierowniczka zakupów · Port</div>')+'<br>'+[['E-mail',s.mail],['Telefon',s.phone],['Język',s.language],['Lokalizacja','Polska'],['Opiekun',adam],['Źródło','Polecenie']].map(([k,v])=>'<p style="padding:.32em 0"><span class="label">'+k+'</span>'+esc(v)+'</p>').join('')+'<hr>'+stack(link(7,'Port ↗'),'Zarządzanie portami i marinami','51–200 pracowników','Usługi portowe',tag('Marina')+'　'+tag('PL')+'　'+tag('B2B'))+'<hr>'+stack(link(5,'Edytuj kontakt'),link(34,'Zaplanuj spotkanie'),link(21,'Dodaj do kampanii'))+'<hr><b>Inne kontakty w firmie (2)</b><br><br>'+row(ava('Tomasz Lewandowski'),'Tomasz Lewandowski')+'<br>'+row(ava('Ewa Przybylska'),'Ewa Przybylska')+'</aside><section class="stack">'+tabs([[2,'Przegląd'],[1,'Poczta'],[3,'Kampanie'],[15,'Pliki']])+row('<input class="grow" name="memo" placeholder="Dodaj notatkę…" aria-label="Notatka">',btn('note','Zapisz notatkę'))+'<h3>Dzisiaj, 21 stycznia 2025</h3><div>'+s.notes.map(n=>event(adam,esc(n))).join('')+history+'</div></section><aside class="stack">'+mint('<b>'+icon('date')+' Najbliższe działanie</b><div>'+taskLine()+'</div>'+link(32,'Zobacz zadania'))+'<hr><b>Szansa sprzedaży</b>'+heading(link(31,offer,'clean'))+'<h2 class="green">12 000 EUR</h2><p>Etap　　 <b>'+esc(s.stage)+'</b></p><progress value="3" max="5"></progress>Właściciel　　 '+adam+'<hr>'+link(3,'Kampania · Porty')+'<p class="warning">Krok 3 zatrzymany · odpowiedź</p><p>✓　Krok 1: Wysłany (17 stycznia)</p><p>✓　Krok 2: Wysłany (21 stycznia)</p><hr><b>Dokumenty</b><p>'+link(15,'Oferta_Port_v2.pdf')+'</p></aside></div>'
}
const campaignTabs=()=>tabs([[20,'Przegląd'],[3,'Odbiorcy'],[22,'Przygotowanie'],[26,'Realizacja'],[37,'Wyniki']])
const audience=Array.from({length:200},(_,i)=>{
 const [name,company]=people[i]||['Odbiorca '+(i+1),'Marina '+(i+1)]
 const status=[0,6,16,30,50].includes(i)?'Odpowiedź':i>=80?'Zaplanowano':i===8?'Zwrot':i===4?'Pauza':'Wysłano'
 return {i,name,company,lang:i%2?'DE':'PL',status}
})
function results(){
 const rows=audience.filter(x=>(x.name+' '+x.company).toLowerCase().includes(s.filter.toLowerCase())&&(!s.status||s.status===x.status)&&(!s.lang||x.lang===s.lang))
 const visible=rows.slice((s.page-1)*15,s.page*15)
 const x=visible.find(x=>x.i===s.person)||visible[0]
 const data=table(' |Odbiorca|Firma|Język|Krok|Stan|Następna akcja',visible.map(r=>[check('bulk'+r.i,'',s.bulk.includes(r.i)),btn('person:'+r.i,ava(r.name)+r.name,'flat'),r.company,r.lang,r.i>=80?'0/3':'2/3',r.status,['Wysłano','Zaplanowano'].includes(r.status)&&s.campaign?'Środa, 14:30':'Zatrzymano']))
 const detail=!x?'Brak wyników':stack(row(ava(x.name,'big'),heading(x.name),spacer,x.i?'':link(2,'Karta klienta ↗')),x.company,'<hr><h3>Przebieg wysyłki</h3>',x.i?tag(x.status):event('Krok 1 — Wysłano','17.01.2025 · 11:20')+event('Krok 2 — Wysłano','21.01.2025 · 10:15')+event('Odpowiedź','10:38<br>„'+quote+'”')+event('Krok 3 — Zatrzymano','Po odpowiedzi'),'<hr><p>Zwykły tekst</p><p>Śledzenie wyłączone</p>',x.i?'':taskLine(),x.i?'':link(1,'Otwórz rozmowę ↗'))
 return title(link(18,'← Kampanie','clean')+' / Porty',tag(s.campaign?'Aktywna':'Wstrzymana'),'Cold mailing　 ·　 Adam Kowalski',spacer,btn('pause',s.campaign?'Ⅱ Wstrzymaj':'Wznów'),link(21,'＋ Nowa partia','primary'))+campaignTabs()+
 '<div class="bar stats"><b>Wersja 2　·　200 odbiorców</b><div>Rozpoczęto　80 / 200<progress value="80" max="200"></progress></div><span>Odpowiedziało　5 / 80 · 6,25%</span>'+link(25,'Szkic zmian +20　Sprawdź partię →')+'</div>'+
 grid('<div class="tools"><input class="grow" type="search" aria-label="Szukaj odbiorcy" placeholder="Szukaj odbiorcy" name="search" value="'+esc(s.filter)+'">'+select('status','',['Wszystkie stany','Odpowiedź','Zaplanowano','Wysłano','Zwrot','Pauza'],s.status)+select('lang','',['PL + DE','PL','DE'],s.lang)+btn('clear','Wyczyść')+'</div>'+(visible.length?data.replaceAll('<tr><td><label><input name="bulk'+x.i+'"','<tr class="selected"><td><label><input name="bulk'+x.i+'"'):'Brak wyników')+between('<span>'+(visible.length?(s.page-1)*15+1+'–'+((s.page-1)*15+visible.length):0)+' z '+rows.length+' · Wybrano '+s.bulk.length+'</span>',row(s.page>1?btn('prev','←'):'','Strona '+s.page,s.page*15<rows.length?btn('more','→'):'')),detail,'results')
}
function tasks(){
 return title('Plan / Zadania',spacer,btn('role','Widok: '+s.role),link(33,'Kalendarz'))+tabs([[32,'Zespół'],[4,'Dzisiaj']])+grid(heading('Nadchodzące')+(s.task&&(!limited()||s.task.owner===ewa)?box(taskLine(),esc(s.task.note),esc(s.task.number),limited()?'Bez dostępu do korespondencji':link(1,'Otwórz wątek')):'Brak przydzielonych zadań'),limited()?(s.task?.owner===ewa?box(heading('Wynik telefonu'),area('outcome','Wynik',s.task.result||''),btn('result','Przekaż Adamowi','primary')):'Brak zadania'):taskForm())
}
function show(html){dialog.innerHTML=stack(between('<b>MailLido</b>',btn('close','Zamknij ×')),html);if(!dialog.open)dialog.showModal()}
let timer
function notice(msg){clearTimeout(timer);$('[role=status]').textContent=msg;timer=setTimeout(()=>$('[role=status]').textContent='',3500)}
const field=k=>document.querySelector((dialog.open?'dialog ':'main ')+'[name="'+k+'"]')
const val=k=>field(k)?.value.trim()||''
function render(){
 id=routes.indexOf(location.hash.slice(2).split('?')[0])+1||1
 if(id===66)taskMode=true
 const denied=limited()&&![32,59,61,62,63,64,53].includes(id)
 root.className=id===67||s.dark?'dark':''
 const auth=id===53||id>=60&&id<=64
 root.innerHTML=(auth?'':header())+(denied?'<div class="blank">Brak dostępu · '+link(32,'Moje zadania')+'</div>':id===1||id===66?inbox():id===2?card():id===3?results():id===32?tasks():screen(id))
 document.title=names[id-1]+' · MailLido F2'
 persist()
}
function navigate(){dialog.close();taskMode=false;listMode=false;s.thread=Number(new URLSearchParams(location.hash.split('?')[1]).get('list')||0);if(!s.thread&&location.hash.startsWith(url(1)))s.view='Odebrane';render();root.tabIndex=-1;root.focus({preventScroll:true})}
window.onhashchange=navigate
function action(a,k){
 switch(a){
 case 'close':return dialog.close()
 case 'menu':return show(btn('role','Widok: '+s.role)+' '+btn('reset','Resetuj symulację')+'<hr><div class="navList">'+names.map((n,i)=>link(i+1,(i+1)+' · '+n)).join('')+'</div>')
 case 'reset':Object.assign(s,structuredClone(initial));location.hash=url(1);break
 case 'role':s.role=limited()?adam:ewa;location.hash=url(32);break
 case 'new':return show(stack(link(14,'Wiadomość'),link(5,'Kontakt'),link(19,'Kampania'),link(34,'Spotkanie')))
 case 'search':case 'notify':location.hash=url(58);break
 case 'folders':return show($('.side').innerHTML)
 case 'folder':s.view=['Do odpowiedzi','Nieprzypisane','Moje','Czekam na klienta','Czekam na zespół','Odłożone','Odebrane','Wysłane','Szkice','Zaplanowane','Archiwum','Kosz'][+k];s.thread=0;listMode=true;break
 case 'inbox':s.view='Odebrane';s.thread=0;break
 case 'list':listMode=true;taskMode=false;break
 case 'next':location.hash=url(1)+'?list='+((s.thread||0)+1)%12;break
 case 'task':if(id===2)return show(taskForm());taskMode=true;break
 case 'closeTask':taskMode=false;break
 case 'saveTask':
   if(!val('when')||!val('number'))return notice('Uzupełnij termin i numer telefonu.')
   s.task={number:val('number'),when:val('when'),owner:val('owner'),note:val('note'),result:s.task?.result}
   taskMode=false;notice('Zadanie zapisane · '+s.task.owner);break
 case 'result':if(!val('outcome'))return notice('Opisz wynik rozmowy.');s.task.result=val('outcome');s.folder='Do odpowiedzi';notice('Wynik przekazany Adamowi');break
 case 'wait':s.folder=s.view='Czekam na zespół';break
 case 'archive':case 'trash':case 'delay':
   if(s.thread)return notice('Wariant dostępny dla rozmowy Marty.')
   s.folder=s.view={archive:'Archiwum',trash:'Kosz',delay:'Odłożone'}[a];break
 case 'newReply':s.changed=true;notice('Nadeszła odpowiedź. Przeczytaj ją przed wysłaniem.');break
 case 'unknown':s.unknown=true;location.hash=url(27);break
 case 'send':
   if(s.unknown){location.hash=url(27);break}
   if(s.changed)return show('Marta: Proszę o potwierdzenie godziny.'+btn('ack','Przeczytano'))
   if(!s.draft.trim())return notice('Wpisz treść odpowiedzi.')
   s.sent=s.draft;s.draft='';notice('Symulacja · wiadomość przyjęta');break
 case 'ack':s.changed=false;break
 case 'call':return show(area('memo','Wynik rozmowy','')+btn('note','Zapisz'))
 case 'note':if(!val('memo'))return notice('Wpisz notatkę.');s.notes.unshift(val('memo'));break
 case 'pause':s.campaign=!s.campaign;break
 case 'person':s.person=+k;break
 case 'more':case 'prev':s.page+=a==='more'?1:-1;break
 case 'clear':s.filter=s.lang=s.status='';s.bulk=[];s.page=1;break
 default:return extra(a,k)
 }
 dialog.close();render()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-action]'),anchor=e.target.closest('a')
 if(anchor){dialog.close();if(anchor.hash===location.hash){listMode=false;render()}return}
 if(button)action(...button.dataset.action.split(':'))
})
document.addEventListener('input',e=>{
 const {name,value,checked}=e.target
 if(name==='draft')s.draft=value
 if(name==='owner'&&$('#access'))$('#access').hidden=value!==ewa
 if(name?.startsWith('bulk')){const i=+name.slice(4);s.bulk=checked?[...s.bulk,i]:s.bulk.filter(n=>n!==i);render()}
 if(id===3&&['search','lang','status'].includes(name)){
 s[name==='search'?'filter':name]=e.target.selectedIndex===0?'':value;s.page=1;s.bulk=[]
 const pos=e.target.selectionStart;render();field(name).focus();if(pos!=null)field(name).setSelectionRange(pos,pos)
 }
 persist()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&taskMode){taskMode=false;render()}})


render()

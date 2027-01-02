// The browser reads manifests only. Archive operations stay with the host operator.
const label={core:'Panel CRM',public:'Odbiornik'}
function validate(m,role){
 return m?.schema===1&&m.role===role&&typeof m.pair==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(m.pair)&&
  typeof m.version==='string'&&/^\d+\.\d+\.\d+$/.test(m.version)&&Number.isSafeInteger(m.size)&&m.size>0&&
  typeof m.sha256==='string'&&/^[a-f0-9]{64}$/.test(m.sha256)
}
export function maintenance(ctx){
 const {page,s,d,delivery,receiver,ready,sending,checks,actions,grid,head,line,row,field,badge,stamp,buttons,btn,dialog,protectedCall,loadData,render,download,note}=ctx
 const pair=(s.pairD ??= {}), {core,public:pub}=pair
 const match=core&&pub&&core.version===pub.version&&core.pair===pub.pair&&core.sha256!==pub.sha256
 const {backup,offsite,restore}=d.recovery
 const uncertain=d.uncertain_submissions
 const warn=t=>'<p class="alertD">'+s.icon('warn')+' '+t+'</p>'
 if(page==='#backups'){
  actions.file=async el=>{
   const role=el.name,file=el.files[0]
   delete pair[role]
   try{
    if(!file||file.size>4096)throw Error()
    const m=JSON.parse(await file.text())
    if(!validate(m,role))throw Error()
    pair[role]={pair:m.pair,version:m.version,sha256:m.sha256}
   }catch{note('Nieprawidłowy manifest dla tej roli. Wybierz JSON do 4 KB.')}
   render()
  }
  actions.clear=()=>{s.pairD={};render()}
  actions.guide=()=>dialog('Instrukcja kopii','<p>Ustal wspólny identyfikator pary. Kopia zatrzymuje procesy zapisu. Klucze odzyskiwania przechowuj osobno. W oknie serwisowym na obu hostach wykonaj szyfrowaną kopię i wygeneruj manifest. Podstaw własne wartości.</p><code>python3 installer/maintenance.py backup --directory DIR --backup FILE --age-recipient KEY</code><code>python3 installer/backup_manifest.py --directory DIR --pair ID &gt; manifest.json</code><p>Sprawdź odtwarzanie w izolacji. Do panelu wybierz wyłącznie manifesty.</p>','Rozumiem')
  const history=(name,t)=>row(name,stamp(t),badge(t?'Zapisano':'Brak danych',!!t))
  const file=role=>`<label class="inputD">Manifest ${role==='core'?'CRM':'odbiornika'}<span class="fileD">Wybierz plik<input type="file" name="${role}" accept=".json,application/json"></span></label>`
  return grid('<h2>Kopie zapasowe</h2>'+head('Operacja','Ostatni zapis')+history('Kopia CRM',backup)+history('Transfer',offsite)+history('Odtworzenie',restore)+
   '<h3>Archiwa</h3>'+Object.keys(label).map(k=>line(label[k],pair[k]?badge(pair[k].pair+' · '+pair[k].version):badge('Brak manifestu',false))).join(''),
   '<h2>Sprawdź parę</h2>'+file('core')+file('public')+'<p>Pliki pozostają na urządzeniu.</p><h3>Wynik</h3>'+
   (match?badge('Zgodne metadane')+'<p>Sprawdź podpisy i odtworzenie na hostach.</p>':warn(core&&pub?'Niezgodne identyfikatory, wersje lub powtórzone archiwum.':core?'Brakuje manifestu odbiornika.':pub?'Brakuje manifestu CRM.':'Wybierz oba manifesty.'))+
   buttons(btn('guide','Instrukcja kopii',true),core||pub?btn('clear','Wyczyść'):'',match?'<a href="#restore">Odtwarzanie</a>':''))
 }
 actions.pause=async()=>{
  if(!await dialog('Wstrzymaj wysyłkę','Wstrzymać teraz wysyłkę globalną i wszystkie aktywne kampanie? Kampanie trzeba wznowić osobno.','Wstrzymaj'))return
  await protectedCall('system/delivery/','POST',{paused:true})
  await loadData()
 }
 if(page==='#restore'){
  const blocked=!match?'Brak zgodnej pary manifestów.':!delivery.paused?'Wstrzymaj wysyłkę przed odtworzeniem.':uncertain?'Rozstrzygnij niepewne próby wysyłki.':!ready()?'Uzgodnij stan odbiornika.':checks.test!=='Dostępne'?'Sprawdź połączenie z API.':''
  const checklist=['Próba odtworzenia zakończona','Rezygnacje uzgodnione','Wysyłki uzgodnione']
  return grid('<h2>Odtwarzanie</h2>'+line('1.　Para archiwów',badge(match?'Zgodne metadane':'Do sprawdzenia',!!match))+line('2.　Pauza wysyłki',badge(delivery.paused?'Włączona':'Wyłączona',delivery.paused))+
   line('3.　Odbiornik',badge(receiver(),ready()))+line('4.　Niepewne próby',uncertain)+
   '<h3>Ostatnie operacje</h3>'+line('Kopia CRM',stamp(backup))+line('Odtworzenie',stamp(restore))+
   '<details><summary>Procedura operatora</summary>Najpierw wykonaj próbę w izolacji. Na każdym hoście zweryfikuj archiwum i klucze, następnie użyj <code>python3 installer/maintenance.py restore --directory DIR --backup FILE --age-identity KEYFILE</code>. Pozostaw pauzę do uzgodnienia obu usług.</details>',
   '<h2>Kontrola przed wznowieniem</h2>'+(blocked?warn(blocked):'')+
   checklist.map(t=>`<label class="choiceD"><input type="checkbox" ${blocked?'disabled':''}>${t}</label>`).join('')+
   buttons('<a class="go" href="#backups">Sprawdź kopie</a>',btn('test','Test API'),delivery.paused?'':btn('pause','Wstrzymaj wysyłkę'))+
   (checks.test!==undefined?field('API',checks.test||'Brak potwierdzenia'):'')+
   '<p class="gateD">'+(blocked?'Wznowienie zablokowane w panelu.':'Po kontroli właściciel wznawia wysyłkę osobno.')+'</p>')
 }
 actions.plan=()=>{
  const form=document.querySelector('.uxD .planD')
  if(![...form.elements].every(el=>el.reportValidity()))return
  const {version,start,duration}=Object.fromEntries([...form.elements].map(el=>[el.name,el.value]))
  const parts=v=>v.split('.').map(Number)
  const diff=parts(version).map((v,i)=>v-parts(delivery.version)[i]).find(n=>n!==0)
  if(!(diff>0)||new Date(start)<=new Date())return note('Wybierz nowszą wersję i przyszły termin. Sprawdź wersję CRM.')
  download('plan-aktualizacji',{current:delivery.version,version,start:new Date(start).toISOString(),minutes:+duration,
   tasks:['Sprawdź podpis wydania i plan-update na obu hostach','Wstrzymaj wysyłkę i uzgodnij próby','Wykonaj i sprawdź obie kopie','Zaktualizuj usługi w oknie serwisowym','Sprawdź API, HTTPS i rezygnacje przed wznowieniem']})
  note('Pobrano lokalny plan. Operator odpowiada za wykonanie.')
 }
 return grid('<h2>Aktualizacje</h2>'+head('Składnik','Wersja')+row('Panel CRM',delivery.version,badge('Dostępny'))+row('Odbiornik','—',badge(receiver(),ready()))+
  '<h3>Kontrola wstępna</h3>'+line('Kopia CRM',stamp(backup))+line('Transfer',stamp(offsite))+line('Niepewne próby',uncertain)+line('Wysyłka',badge(sending(),delivery.enabled_by_operator&&!delivery.paused))+
  '<details><summary>Kontrola wydania na hoście</summary><code>python3 installer/maintenance.py check-releases --directory DIR</code><code>python3 installer/maintenance.py plan-update --directory DIR --release RELEASE --backup FILE</code>Jeśli kontrola zawiedzie, przerwij instalację.</details>',
  '<h2>Okno aktualizacji</h2><fieldset class="planD"><label class="inputD">Wersja docelowa<input name="version" placeholder="x.y.z" pattern="[0-9]{1,6}[.][0-9]{1,6}[.][0-9]{1,6}" required></label><label class="inputD">Początek<input type="datetime-local" name="start" required></label><label class="inputD">Czas (min)<input type="number" name="duration" value="30" min="1" max="1440" required></label></fieldset>'+
  buttons(btn('plan','Pobierz plan',true),delivery.paused?'':btn('pause','Wstrzymaj wysyłkę'))+
  '<p>Plan nie uruchamia instalacji ani pauzy.</p><h3>Powrót</h3>Zachowaj poprzednią wersję oraz obie kopie.')
}

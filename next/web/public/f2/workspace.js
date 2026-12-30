// Empty organizations have a separate data set, including the simulated teammate.
export function workspace({w,id,url,issueDemoInvite,firstSteps,contactReady,link,title,btn,tag,grid,heading,stack,row,input,area,table,esc,notice,val,field,refresh}){
 const org=w.orgs[w.selected]
 const owner=w.agent?w.agent:w.owner
 const mailbox=w.agent?w.agentMail:w.ownerMail
 const tasks=w.orgs.flatMap(o=>o.jobs.map(j=>[o,j]))
 const pick=(o)=>btn('org:'+w.orgs.indexOf(o),esc(o.name))
 const jobs=items=>table('Firma|Zadanie|Termin|Osoba|Stan',items.map(([o,j])=>[pick(o),esc(j.name),esc(j.date),esc(j.owner),j.done?'Zakończone':btn('done:'+w.orgs.indexOf(o)+'-'+o.jobs.indexOf(j),'Zakończ')]))
 const act=(key,label)=>btn(key,label,'primary')
 const newContact=stack(heading('Dodaj kontakt'),input('name','Nazwa'),input('phone','Telefon'),input('email','Adres e-mail','','email'),act('save','Dodaj kontakt'))
 const boxForm=stack(heading('Skrzynka · symulacja'),input('sender','Adres nadawcy',mailbox,'email'),act('connect','Połącz skrzynkę'))
 const summary=stack(heading('Stan organizacji'),esc(w.team)+' · '+esc(w.zone),'Kontakty: '+w.people.length,'Firmy: '+w.orgs.length,'Szanse: '+w.orgs.filter(o=>o.deal).length,'Kampanie: 0',mailbox?esc(mailbox):link(44,'Połącz skrzynkę'),link(48,'Zespół'))
 function view(){
 const nav='<button class="skipNavigation" type="button">Przejdź do treści</button><header>'+link(4,'<img alt="MailLido" src="logo.svg">')+[[4,'Dzisiaj'],[5,'Kontakty'],[6,'Firmy'],[32,'Zadania'],[29,'Sprzedaż'],[33,'Kalendarz'],[43,'Skrzynki'],[48,'Zespół']].map(([n,t])=>link(n,t,n===id?'active':'')).join('')+tag(esc(owner))+btn('demo','Wróć do demonstracji')+'</header>'
 const page=(name,left,right=summary)=>nav+title(name,tag('Symulacja'))+grid(left,right,'module')
 if(id===65)return nav+firstSteps(w)
 if([4,67,32].includes(id))return page(id===32?'Zadania':'Dzisiaj',stack(heading('Otwarte zadania · '+tasks.filter(([,j])=>!j.done).length),tasks.length?jobs(tasks):'Nie masz jeszcze zadań.',link(6,'Zaplanuj kontakt z firmą'),link(5,'Dodaj kontakt')))
 if(id===5)return page('Kontakty',stack(table('Nazwa|Telefon|E-mail',w.people.map(p=>p.map(esc))),link(6,'Adres ogólny? Dodaj go bezpośrednio do firmy.')),newContact)
 if(id===48)return page('Zespół',stack(heading('Właściciel · '+esc(w.owner)),w.member?btn('switch',w.agent?'Pracuj jako właściciel':'Pracuj jako '+esc(w.member)):w.invitation?stack(heading('Zaproszenie dla '+esc(w.invitation.member)),esc(w.invitation.invite),
  '<a class="invitePreview" href="'+url(64)+'?invitation='+encodeURIComponent(w.invitation.code)+'">Otwórz próbnie</a>',btn('cancelInvitation','Wycofaj zaproszenie')):
  stack(input('member','Osoba w zespole'),input('memberAddress','E-mail do zaproszenia','','email'),act('sendInvitation','Utwórz zaproszenie próbne'),btn('invite','Dodaj do symulacji bez zaproszenia'))))
 if([43,44].includes(id))return page('Skrzynki',boxForm)
 if(id===6)return page('Firmy',table('Firma|Telefon|Adres ogólny',w.orgs.map(o=>[pick(o),esc(o.phone),esc(o.email)])),stack(heading('Nowa firma'),input('company','Nazwa'),input('phone','Telefon'),input('general','Adres ogólny','','email'),act('company','Zapisz firmę')))
 if([29,33].includes(id))return page(id===29?'Sprzedaż':'Kalendarz',table('Firma|Szansa|Spotkanie|Wynik',w.orgs.filter(o=>id===29?o.deal:o.meeting).map(o=>[pick(o),esc(o.deal),esc(o.meeting),esc(o.result)])))
 if(!org||![7,14,31,34].includes(id))return page('Organizacja',stack(heading('Brak wybranego rekordu'),link(6,'Przejdź do firm')))
 const o=org,back=link(7,'Wróć do firmy')
 if(id===14&&mailbox&&o.email)return page('Korespondencja',stack(back,esc(mailbox)+' → '+esc(o.email),area('body','Zwykły tekst',''),'Kontrola za 3 dni · bez śledzenia i linku rezygnacji',act('letter','Wyślij')),letters(o))
 if(id===31&&!o.deal)return page('Nowa szansa',stack(back,esc(o.name),input('deal','Przedmiot'),act('deal','Utwórz szansę')))
 if(id===34&&o.deal&&!o.meeting)return page('Spotkanie',stack(back,esc(o.deal),input('meeting','Termin','','datetime-local'),act('meeting','Zapisz bez zaproszenia')))
 return page(esc(o.name),stack(heading('Historia firmy'),...o.events.map(esc),jobs(tasks.filter(([firm])=>firm===o)),heading('Rozmowa telefoniczna'),area('memo','Ustalenia',''),row(input('step','Następny krok'),input('date','Termin','','date')),act('call','Zapisz rozmowę'),mailbox?letters(o):'Brak połączonej skrzynki'),stack(heading('Centrala'),esc(o.phone),input('general','Adres ogólny',o.email,'email'),btn('address','Zapisz adres'),mailbox&&o.email?link(14,'Napisz wiadomość'):link(43,'Skrzynki'),heading('Sprzedaż'),!o.deal?link(31,'Dodaj szansę'):stack(esc(o.deal),!o.meeting?link(34,'Zaplanuj spotkanie'):stack(esc(o.meeting),o.result?'Zamknięta · '+esc(o.result):!o.invited?mailbox&&o.email?btn('sendInvite','Wyślij zaproszenie'):'Potrzebny adres i skrzynka':!o.accepted?o.invited===mailbox?btn('accept','Symuluj przyjęcie zaproszenia'):'Zaproszenie wysłane':stack('Przyjęto zaproszenie',input('result','Wynik'),act('closeDeal','Zapisz wynik i zamknij'))))))
 }
 function letters(o){
 return stack(heading('Wysłane'),...o.letters.map((l,i)=>l.from===mailbox&&l.user===owner?stack(esc(l.to),esc(l.body),l.reply?'Odpowiedź · kontrola wygaszona':row('Kontrola: '+esc(l.when),btn('receive:'+i,'Symuluj odpowiedź'))):''))
 }
 function action(a,k){
 const o=org, email=key=>val(key)&&field(key).validity.valid
 let next=id
 switch(a){
 case 'focusContact':field('name').focus();return
 case 'save':
  if(!contactReady([...w.people.map(p=>p[2]),...w.orgs.map(o=>o.email)]))return
  w.people.push([val('name'),val('phone'),val('email')]);next=5;break
 case 'connect':
  if(!email('sender')||val('sender')===(w.agent?w.ownerMail:w.agentMail))return notice('Sprawdź adres i przypisanie skrzynki.')
  w[w.agent?'agentMail':'ownerMail']=val('sender');next=43;break
 case 'cancelInvitation':
  delete w.invitation;break
 case 'sendInvitation':{
  const invite=val('memberAddress').toLowerCase()
  if(!val('member')||val('member')===owner||!email('memberAddress')||invite===w.ownerAddress)return notice('Podaj inną osobę i jej adres e-mail.')
  w.invitation=issueDemoInvite({invite,member:val('member'),role:'Członek zespołu',access:false})
  break
 }
 case 'invite':
  if(!val('member')||val('member')===owner)return notice('Podaj inną osobę.')
  w.member=val('member');break
 case 'switch':w.agent=w.agent?'':w.member;next=4;break
 case 'company':
  if(!val('company')||w.orgs.some(x=>x.name.toLowerCase()===val('company').toLowerCase())||!field('general').validity.valid)return notice('Sprawdź nazwę i adres firmy.')
  w.selected=w.orgs.push({name:val('company'),phone:val('phone'),email:val('general'),events:[],jobs:[],letters:[]})-1;next=7;break
 case 'org':w.selected=+k;next=7;break
 case 'call':
  if(!val('memo')||val('step')&&!val('date'))return notice('Podaj ustalenia i termin zadania.')
  o.events.unshift(owner+' · '+val('memo'))
  if(val('step'))o.jobs.push({name:val('step'),date:val('date'),owner})
  break
 case 'done':{
  const [i,j]=k.split('-');w.orgs[i].jobs[j].done=true;break
 }
 case 'address':
  if(!email('general'))return notice('Sprawdź adres.')
  o.email=val('general');break
 case 'letter':{
  if(!mailbox||!o.email||!val('body'))return notice('Uzupełnij treść i adresy.')
  const date=new Date();date.setDate(date.getDate()+3)
  o.letters.unshift({user:owner,from:mailbox,to:o.email,body:val('body'),when:date.toLocaleDateString('pl-PL')});next=7;break
 }
 case 'receive':o.letters[k].reply=true;break
 case 'deal':case 'meeting':
  if(!val(a))return notice('Uzupełnij dane.')
  o[a]=val(a);next=7;break
 case 'sendInvite':o.invited=mailbox;break
 case 'accept':o.accepted=true;break
 case 'closeDeal':
  if(!val('result'))return notice('Podaj wynik.')
  o.result=val('result');break
 default:return
 }
 refresh(next)
 }
 return {view,action}
}

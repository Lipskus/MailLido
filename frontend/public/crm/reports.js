import {shift,pretty} from './plan-time.js'
export const stages={new:'Nowe',qualified:'Kwalifikacja',proposal:'Oferta',negotiation:'Negocjacje',won:'Wygrane',lost:'Przegrane'}
const keys=Object.keys(stages)
const percent=(n,d)=>d?(100*n/d).toLocaleString('pl-PL',{maximumFractionDigits:2})+'%':'Brak podstaw'
const number=n=>n.toLocaleString('pl-PL',{maximumFractionDigits:2}).replaceAll('\u00a0',' ')
const money=items=>{
 const cents=items.reduce((sum,t)=>sum+BigInt(Math.round(Number(t.value)*100)),0n)
 return number(cents/100n)+(cents%100n?','+String(cents%100n).padStart(2,'0'):'')
}
function download(rows,name){
 const quote=v=>{
  const t=String(v??'')
  return '"'+(/^[\s]*[=+@-]/.test(t)?"'":'')+t.replaceAll('"','""')+'"'
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.download='MailLido-'+name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function reports({area,s,page,view,main,search,button,options,note}){
 const {api,esc:e,icon}=s
 const sales=page==='#pipeline',campaign=page==='#reports',kind=sales?'sales':campaign?'campaign':'operations'
 const today=new Date().toISOString().slice(0,10)
 const filters={view:kind,start:shift(today,-14),end:today,campaign:'',step:'',mailbox:'',author:'',owner:'',currency:''}
 let d,boxes=[],offset=0,dead=false,busy=false,modal
 const names=(arr,key='id',text='name')=>Object.fromEntries(arr.map(o=>[o[key],o[text]]))
 const select=(k,label,set)=>'<select aria-label="'+label+'" name="'+k+'">'+options({'':label,...set},filters[k])+'</select>'
 const metric=(title,val,op='')=>op?button(op,title+'<b>'+e(val)+'</b>'):'<div>'+title+'<b>'+e(val)+'</b></div>'
 const table=(headers,rows)=>'<div class="scroll11"><table><thead><tr>'+headers.map(v=>'<th>'+e(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 const dateInput=(k,label)=>'<input aria-label="'+label+'" type="date" name="'+k+'" value="'+filters[k]+'" required>'
 const matches=t=>t.toLowerCase().includes(search.value.trim().toLowerCase())
 function toolbar(){
  const controls=sales?select('currency','Wszystkie waluty',Object.fromEntries(d.rows.map(t=>[t.currency,t.currency])))+select('owner','Wszyscy opiekunowie',names(d.rows,'owner_id','owner__username')):
   dateInput('start','Od')+dateInput('end','Do')+select('campaign','Wszystkie kampanie',names(d.campaigns))+select('mailbox','Wszystkie skrzynki',Object.fromEntries(boxes.map(b=>[b.id,b.email||b.name])))+
    (campaign?select('step','Wszystkie kroki',Object.fromEntries(d.steps.map(n=>[n,'Krok '+n]))):select('author','Wszyscy autorzy',names(d.authors,'intent__campaign__created_by_id','intent__campaign__created_by__username')))
  return '<form class="tools9 filters11">'+controls+'<button>'+icon('sync')+(sales?'Odśwież':'Pokaż')+'</button></form>'
 }
 function chart(){
  const metric=campaign?'accepted':'attempts'
  const width=Math.ceil(d.daily.length/31),bins=[]
  for(let i=0;i<d.daily.length;i+=width){
   const slice=d.daily.slice(i,i+width)
   bins.push({first:slice[0].day,last:slice.at(-1).day,count:slice.reduce((n,r)=>n+r[metric],0)})
  }
  const max=Math.max(1,...bins.map(b=>b.count))
  const interval=Math.max(1,Math.ceil(max/5)),ceiling=interval*5
  return '<h2>'+(campaign?'Przyjęte wysyłki':'Próby wysyłki')+' · UTC'+(width>1?' · grupy po '+width+' dni':'')+'</h2><div class="bars11 '+(campaign?'accepted11':'')+'">'+
   '<div class="scale11">'+Array.from({length:6},(_,i)=>'<small>'+number((5-i)*interval)+'</small>').join('')+'</div>'+
   bins.map((b,i)=>'<button data-op="bin:'+i+'" title="'+pretty(b.first)+' – '+pretty(b.last)+' · '+b.count+'" aria-label="'+pretty(b.first)+', '+b.count+'"><svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><rect x="22" y="'+(200-200*b.count/ceiling)+'" width="56" height="'+200*b.count/ceiling+'"/></svg><small>'+pretty(b.first).slice(0,5)+'</small></button>').join('')+'</div>'
 }
 const dailyHeaders=['Dzień','Próby','Przyjęte','Z odpowiedzią']
 const dailyRows=arr=>arr.map(t=>[pretty(t.day),t.attempts,t.accepted,t.replies])
 const stepHeaders=['Krok','Przyjęte','Udziały','Odpowiedzi','Zwroty']
 const stepRows=arr=>arr.map(t=>['Krok '+(t.intent__step+1),t.accepted,t.accepted,t.replies,t.bounces])
 function report(){
  const tracking=n=>n===null?'Nie mierzono':number(n)
  const metrics=campaign?metric('Udziały',number(d.people),'definition')+metric('Przyjęte',number(d.accepted),'days')+metric('Odpowiedzi',number(d.replies),'definition')+metric('Odsetek',percent(d.replies,d.people),'definition'):
   metric('Próby',number(d.attempts),'days')+metric('Przyjęte',number(d.accepted),'days')+metric('Błędy',number(d.failed))+metric('Nieznany wynik',number(d.unknown))
  const header=(d.partial?'<p role="status">Dane niepełne · okres nadal trwa lub część prób nie ma wyniku.</p>':'')+'<div class="numbers7">'+metrics+'</div>'+chart()
  if(campaign){
   const rows=stepRows(d.breakdown).filter(r=>matches(r.join(' ')))
   return header+'<div class="tracking11"><span>Otwarcia　'+tracking(d.open)+'</span><span>Kliknięcia　'+tracking(d.click)+'</span></div>'+
    table(stepHeaders,rows.map(r=>[button('step:'+r[0].split(' ')[1],r[0]),...r.slice(1)]))+
    '<p class="caption11">Odpowiedzi na przyjęte wysyłki do końca okresu. Jeden udział na osobę i kampanię. Unikalni odbiorcy: '+d.unique+'.</p>'
  }
  const all=dailyRows([...d.daily].reverse()).filter(r=>matches(r.join(' ')))
  return header+table(dailyHeaders,all.slice(offset,offset+5))+
   '<div class="pager7"><span>'+(all.length?offset+1:0)+'–'+Math.min(offset+5,all.length)+' z '+all.length+'</span>'+button('prev','‹')+button('next','›')+'</div><p class="caption11">Daty rozpoczęcia prób w UTC. Przyjęcie przez serwer nie potwierdza doręczenia.</p>'
 }
 const subset=(stage='',currency='')=>d.rows.filter(t=>(!filters.currency||t.currency===filters.currency)&&(!filters.owner||String(t.owner_id)===filters.owner)&&matches(t.title+' '+t.owner__username+' '+stages[t.stage])&&
   (!stage||(stage==='active'?!['won','lost'].includes(t.stage):stage==='closed'?['won','lost'].includes(t.stage):t.stage===stage))&&(!currency||t.currency===currency))
 function pipeline(){
  const rows=subset(),won=subset('won').length,lost=subset('lost').length
  const currencies=[...new Set(rows.map(t=>t.currency))].sort((a,b)=>a==='PLN'?-1:b==='PLN'?1:a.localeCompare(b))
  const totals='<div class="numbers7">'+metric('Otwarte',rows.length-won-lost,'deals:active')+metric('Wygrane',won,'deals:won')+metric('Przegrane',lost,'deals:lost')+metric('Skuteczność',percent(won,won+lost),'deals:closed')+'</div>'
  if(!rows.length)return totals+'<p class="empty9">Brak szans w tym zakresie.</p>'
  const cur=currencies[0],amounts=keys.map(k=>subset(k,cur).reduce((a,t)=>a+Number(t.value),0)),max=Math.max(1,...amounts)
  return totals+'<h2>Wartość szans · '+e(cur)+'</h2><div class="pipeline11">'+keys.map((k,i)=>button('deals:'+k+':'+cur,'<span>'+stages[k]+'</span><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect width="'+100*amounts[i]/max+'" height="10"/></svg><span>'+money(subset(k,cur))+' '+e(cur)+'</span>',k)).join('')+'</div>'+
  table(['Etap','Szanse',...currencies.map(c=>'Wartość '+c)],keys.map(k=>[button('deals:'+k,stages[k],k),subset(k).length,...currencies.map(c=>button('deals:'+k+':'+c,money(subset(k,c))+' '+e(c)+'　›'))]))+
  '<p class="caption11">Stan bieżący. Każda szansa jest liczona raz. Wykres pokazuje jedną walutę. Wybierz inną w filtrze.</p>'
 }
 function show(title,html){
  const el=document.createElement('dialog')
  modal=el;el.className='dialog7 ux11'
  el.innerHTML='<div class="line7"><h2>'+e(title)+'</h2><button aria-label="Zamknij">'+icon('close')+'</button></div>'+html
  area.append(el);el.querySelector('button').onclick=()=>el.close();el.onclose=()=>el.remove();el.showModal()
 }
 function csv(){
  if(sales)return download([['Stan bieżący','Szansa','Opiekun','Etap','Wartość','Waluta','Powód utraty'],...subset().map(t=>[t.id,t.title,t.owner__username,stages[t.stage],t.value,t.currency,t.lost_reason])],'sprzedaz')
  const rows=campaign?stepRows(d.breakdown):dailyRows([...d.daily].reverse())
  const scope=[d.start,d.end,filters.campaign||'wszystkie',filters.mailbox||'wszystkie',filters.step||'wszystkie',filters.author||'wszyscy',d.partial?'Niepełne':'Zakończony okres',search.value]
  download([['Od UTC','Do UTC','Kampania','Skrzynka','Filtr kroków','Autor','Zakres','Szukaj',...(campaign?stepHeaders:dailyHeaders)],...rows.filter(r=>matches(r.join(' '))).map(r=>[...scope,...r])],kind)
 }
 function draw(){
  if(!dead&&d){
   view.innerHTML=toolbar()+(sales?pipeline():report())
   if(!sales&&!campaign){
    view.querySelector('[data-op=prev]').disabled=!offset
    view.querySelector('[data-op=next]').disabled=offset+5>=dailyRows(d.daily).filter(r=>matches(r.join(' '))).length
   }
   if(main)main.hidden=!d.export
  }
 }
 async function load(exporting=false){
  if(busy||dead)return
  busy=true;view.inert=true;note('')
  if(main)main.disabled=true
  try{
   if(!sales&&!boxes.length)boxes=await api('mailboxes/')
   if(dead)return
   const params=new URLSearchParams(Object.entries(filters).filter(([k,v])=>v&&!['owner','currency'].includes(k)))
   if(exporting)params.set('csv','1')
   d=await api('insights/?'+params)
   if(dead)return
   offset=0;draw()
   if(exporting&&d.export)csv()
  }catch(err){
   if(!dead){d=null;view.innerHTML=button('reload','Wyczyść filtry');note(err.code===403?'Brak dostępu do raportu lub eksportu.':'Sprawdź zakres dat (1–366 dni) i połączenie.')}
  }finally{busy=false;view.inert=false;if(main)main.disabled=!d}
 }
 function apply(exporting){
  const form=view.querySelector('form')
  if(!form?.reportValidity())return
  const v=Object.fromEntries(new FormData(form))
  if(v.mailbox&&v.campaign&&!d.campaigns.some(c=>c.id===v.campaign&&c.mailbox_id===v.mailbox))v.campaign=''
  if(v.author&&(v.mailbox!==filters.mailbox||v.start!==filters.start||v.end!==filters.end)&&v.author===filters.author)v.author=''
  Object.assign(filters,v)
  load(exporting)
 }
 view.onsubmit=ev=>{ev.preventDefault();ev.stopPropagation();apply(false)}
 view.onchange=ev=>{
  if(sales)return apply(false)
  const form=ev.target.form
  if(ev.target.name==='campaign'&&form.mailbox.value&&form.campaign.value)form.mailbox.value=d.campaigns.find(c=>c.id===form.campaign.value)?.mailbox_id||''
 }
 view.onclick=ev=>{
  const op=ev.target.closest('[data-op]')?.dataset.op
  if(!op||busy)return
  const [a,k,c]=op.split(':')
  if(a==='reload'){Object.assign(filters,{start:shift(today,-14),end:today,mailbox:'',author:'',campaign:'',step:''});load()}
  if(a==='prev'||a==='next'){offset+=a==='next'?5:-5;draw()}
  if(a==='step'){filters.step=k;load()}
  if(a==='definition')show('Odpowiedzi na kampanię','<p>'+d.replies+' / '+d.people+' · '+percent(d.replies,d.people)+'</p><p>Odbiorca z przyjętą wysyłką liczy się raz w kampanii. Kolejne odpowiedzi na jej kroki nie zwiększają wyniku.</p>'+table(stepHeaders,stepRows(d.breakdown)))
  if(a==='days'||a==='bin'){
   const n=Math.ceil(d.daily.length/31)
   show('Próby wysyłki · UTC',table(dailyHeaders,dailyRows(a==='days'?d.daily:d.daily.slice(k*n,(Number(k)+1)*n))))
  }
  if(a==='deals')show(stages[k]||'Szanse sprzedaży',subset(k,c).map(t=>'<a class="detail11" href="#deal/'+t.id+'"><b>'+e(t.title)+'</b>'+e(t.owner__username)+' · '+number(Number(t.value))+' '+e(t.currency)+(t.lost_reason?' · '+e(t.lost_reason):'')+'</a>').join('')||'<p>Brak szans.</p>')
 }
 if(main){main.disabled=true;main.onclick=()=>apply(true)}
 search.oninput=()=>{if(!busy){offset=0;draw()}}
 search.placeholder=sales?'Szukaj szansy':'Szukaj w tabeli'
 load()
 return ()=>{dead=true;modal?.close()}
}

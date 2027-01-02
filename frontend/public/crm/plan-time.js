// Calendar days use ISO keys. Only instants carry a time zone.
export const shift=(key,n)=>new Date(Date.parse(key)+n*86400000).toISOString().slice(0,10)
export const monday=key=>shift(key,-((new Date(key).getUTCDay()+6)%7))
export const pretty=key=>key.split('-').reverse().join('.')
export const end=t=>Date.parse(t.due_at)+t.duration_minutes*60000
export function calendar(zone){
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const local=time=>fmt.format(new Date(time)).replace(' ','T')
 // Check offsets on both sides of the day to catch skipped and repeated wall times.
 function parse(wall){
  const utc=Date.parse(wall+'Z')
  const candidates=new Set()
  for(const sample of [utc-86400000,utc,utc+86400000]){
   const instant=utc+sample-Date.parse(local(sample)+'Z')
   if(local(instant)===wall)candidates.add(instant)
  }
  if(candidates.size!==1)throw Error('Godzina nie istnieje lub jest niejednoznaczna po zmianie czasu. Wybierz inną godzinę albo strefę UTC.')
  return [...candidates][0]
 }
 const day=time=>local(time).slice(0,10)
 return {local,parse,day,clock:time=>local(time).slice(11),stamp:time=>pretty(day(time))+', '+local(time).slice(11),
  includes:(t,key)=>day(t.due_at)<=key&&day(t.duration_minutes?end(t)-1:t.due_at)>=key}
}
export function ics(t){
 const date=v=>new Date(v).toISOString().replace(/[-:]|\.\d{3}/g,'')
 const escape=v=>v.replace(/([\\;,])/g,'\\$1').replace(/\r\n?|\n/g,'\\n')
 const encoder=new TextEncoder()
 const fold=line=>{
  let result='',length=0
  for(const ch of line){
   const n=encoder.encode(ch).length
   if(length+n>75){result+='\r\n ';length=1}
   result+=ch;length+=n
  }
  return result
 }
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MailLido//Plan//PL','BEGIN:VEVENT',
  'UID:'+t.id+'@maillido','SEQUENCE:'+t.revision,'DTSTAMP:'+date(Date.now()),
  'DTSTART:'+date(t.due_at),'DTEND:'+date(end(t)),'SUMMARY:'+escape(t.title),
  'LOCATION:'+escape(t.location||''),'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n')
}

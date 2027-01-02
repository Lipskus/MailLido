// Only return intervals. Never forward the source, descriptions or participants.
function instant(line){
 const match=/^DT(?:START|END)(?:;VALUE=(?:DATE|DATE-TIME))?(?:;TZID=([^:;]+))?:(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?$/i.exec(line)
 if(!match)throw Error()
 const [,zone,y,m,d,h='00',minute='00',sec='00',utc]=match
 const iso=y+'-'+m+'-'+d+'T'+h+':'+minute+':'+sec
 const ms=Date.parse(iso+'Z')
 if(new Date(ms).toISOString().slice(0,19)!==iso)throw Error()
 if(utc&&!zone)return ms
 if(utc)throw Error()
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:zone||undefined,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
 const local=t=>Date.parse(fmt.format(t).replace(' ','T')+'Z')
 let result=ms
 for(let i=0;i<3;i++)result+=ms-local(result)
 if(local(result)!==ms||local(result-3600000)===ms||local(result+3600000)===ms)throw Error()
 return result
}
export function intervals(text){
 const lines=text.replace(/\r?\n[ \t]/g,'').trim().split(/\r?\n/)
 if(lines[0]!=='BEGIN:VCALENDAR'||lines.at(-1)!=='END:VCALENDAR')throw Error()
 let event=null
 const slots=new Map()
 for(const line of lines){
  if(line==='BEGIN:VEVENT'){
   if(event)throw Error()
   event={}
  }else if(event){
   if(line==='END:VEVENT'){
    if(!event.skip){
     if(!(event.end>event.start))throw Error()
     slots.set(event.start+'-'+event.end,[new Date(event.start).toISOString(),new Date(event.end).toISOString()])
    }
    event=null
   }else if(/^(RRULE|RDATE|EXDATE|RECURRENCE-ID)[:;]/i.test(line))throw Error()
   else if(/^(TRANSP:TRANSPARENT|STATUS:CANCELLED)$/i.test(line))event.skip=true
   else if(/^DTSTART[:;]/i.test(line))event.start=instant(line)
   else if(/^DTEND[:;]/i.test(line))event.end=instant(line)
  }
 }
 if(event||!slots.size||slots.size>500)throw Error()
 return [...slots.values()].sort()
}
export function conflicts(item,items){
 const result=new Map()
 for(const other of items){
  if(other.id===item.id)continue
  const sorted=other.slots.map(pair=>pair.map(Date.parse)).sort((a,b)=>a[0]-b[0])
  let index=0
  for(const slot of item.slots){
   const [start,end]=slot.map(Date.parse)
   while(index<sorted.length&&sorted[index][1]<=start)index++
   if(index<sorted.length&&sorted[index][0]<end){
    if(!result.has(slot))result.set(slot,[])
    result.get(slot).push(other.name)
   }
  }
 }
 return result
}

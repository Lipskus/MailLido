import {randomUUID} from 'node:crypto'

// Vite localhost fixture only. No disk, production routes or external transports.
export function demoSessions(){
 const sessions=new Map()
 const mount=server=>server.middlewares.use('/__f2/session',async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json')
  const reply=(status,data={})=>{res.statusCode=status;res.end(JSON.stringify(data))}
  const host=req.headers.host||''
  if(req.method!=='POST'||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)||
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)||req.headers.origin!=='http://'+host||
    req.headers['content-type']!=='application/json')return reply(403)
  try{
   let raw=''
   req.setEncoding('utf8')
   for await(const part of req){raw+=part;if(raw.length>64000)return reply(413)}
   const {op,code,revision,value}=JSON.parse(raw)
   const now=Date.now()
   for(const [key,item] of sessions)if(item.expires<=now)sessions.delete(key)
   if(op==='team'){
    if(sessions.size>=62)return reply(429)
    const owner=randomUUID(),peer=randomUUID(),room=randomUUID()
    const pair={peer,room,revision:0,results:[],expires:now+1800000}
    sessions.set(owner,{pair,owner:true,expires:pair.expires})
    sessions.set(peer,{pair,owner:false,expires:pair.expires})
    return reply(201,{owner,peer,room})
   }
   if(op==='new'){
    if(sessions.size>=64)return reply(429)
    const code=randomUUID()
    sessions.set(code,{revision:0,expires:now+1800000})
    return reply(201,{code})
   }
   const entry=sessions.get(code)
   if(!entry)return reply(404)
   if(entry.pair){
    const pair=entry.pair
    if(pair.request&&now>=pair.requestUntil)delete pair.request
    if(op==='join'&&!entry.owner)return reply(200,{room:pair.room})
    if(op==='close'&&entry.owner){sessions.delete(pair.peer);sessions.delete(code);return reply(200)}
    if(op==='post'&&entry.owner&&['tasks','snapshot'].includes(value?.kind)){
     if(value.kind==='snapshot'&&value.locked){delete pair.tasks;pair.results=[]}
     if(value.kind!=='tasks'||!pair.snapshot?.locked)pair[value.kind]=value
     if(value.kind==='snapshot'){
      if(value.locked||(!value.canReply&&pair.request?.action==='send'))delete pair.request
      if(value.locked||(!value.canReply&&pair.receipt?.action==='send'))delete pair.receipt
     }
     pair.revision++
     return reply(200)
    }
    if(op==='post'&&!entry.owner&&value?.kind==='result'&&!pair.snapshot?.locked){
     const item=pair.tasks?.items?.find(x=>x.i===value.i&&x.task.key===value.key)
     if(!item||item.task.result||typeof value.value!=='string'||!value.value.trim()||value.value.length>2000)return reply(403)
     if(!pair.results.some(r=>r.key===value.key))pair.results.push({kind:'result',key:value.key,i:item.i,value:value.value})
     return reply(200)
    }
    if(op==='post'&&!entry.owner&&value?.kind==='request'&&value.action==='linkTask'){
     const item=pair.tasks?.items?.find(x=>x.i===0&&x.task.key===value.key)
     if(!pair.snapshot||pair.snapshot.locked||!item||item.task.result||item.task.rule!=='pending'||
       pair.results.some(r=>r.key===value.key)||typeof value.token!=='string'||!value.token||value.token.length>64)return reply(403)
     if(pair.request)return reply(409)
     pair.requestUntil=now+3000
     pair.request={kind:'request',action:'linkTask',token:value.token,key:item.task.key}
     delete pair.receipt
     return reply(200)
    }
    if(op==='post'&&!entry.owner&&value?.kind==='request'&&value.action==='send'){
     if(!pair.snapshot?.canReply||pair.snapshot.locked||!pair.snapshot.access||
       typeof value.body!=='string'||!value.body.trim()||value.body.length>12000||
       !Number.isSafeInteger(value.version)||typeof value.token!=='string'||value.token.length>64)return reply(403)
     if(pair.request)return reply(409)
     pair.requestUntil=now+3000
     pair.request={kind:'request',action:'send',token:value.token,body:value.body,version:value.version}
     delete pair.receipt
     return reply(200)
    }
    if(op==='post'&&entry.owner&&value?.kind==='receipt'){
     if(pair.request&&pair.request.token===value.token){
      pair.receipt={kind:'receipt',action:pair.request.action,token:value.token,message:value.message}
      delete pair.request
      pair.revision++
     }
     return reply(200)
    }
    if(op==='poll'){
     if(entry.owner)return reply(200,{messages:pair.request?[...pair.results,pair.request]:pair.results})
     return reply(200,{revision:pair.revision,messages:revision===pair.revision?[]:[pair.snapshot,pair.tasks,pair.receipt].filter(Boolean)})
    }
    if(op==='ack'&&entry.owner){pair.results=pair.results.filter(r=>r.key!==value);return reply(200)}
    return reply(403)
   }
   if(op==='close'){sessions.delete(code);return reply(200)}
   if(op==='read')return reply(200,entry)
   if(op!=='write'||!value||typeof value.blockedFile!=='boolean')return reply(400)
   const fields=['draft','forward','forwardTo']
   if(fields.some(k=>typeof value[k]!=='string'||value[k].length>12000))return reply(400)
   if(entry.revision!==revision)return reply(409,entry)
   entry.value={draft:value.draft,forward:value.forward,forwardTo:value.forwardTo,blockedFile:value.blockedFile}
   entry.revision++
   entry.saved=now
   return reply(200,entry)
  }catch{return reply(400)}
 })
 return {name:'local-f2-session',configureServer(server){mount(server)},configurePreviewServer(server){mount(server)}}
}

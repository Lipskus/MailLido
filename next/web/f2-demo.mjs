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
   if(op==='new'){
    if(sessions.size>=64)return reply(429)
    const code=randomUUID()
    sessions.set(code,{revision:0,expires:now+1800000})
    return reply(201,{code})
   }
   const entry=sessions.get(code)
   if(!entry)return reply(404)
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

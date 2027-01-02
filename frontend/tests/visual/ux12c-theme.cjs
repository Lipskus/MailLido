const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
  const p=await b.newPage({viewport:{width:1584,height:993}})
  await p.setContent('<html data-theme="light"><body><div class="app"><aside class="sidebar"><span class="brand">MailLido</span><div class="profile"><small>Właściciel</small></div></aside><div class="workspace"><main><h1>Ustawienia</h1><section class="panel">Dane</section></main></div></div></body></html>')
  for(const name of ['styles','workspaces','appearance']){
   const css=fs.readFileSync('src/'+name+'.css','utf8').replace('@import "tailwindcss";','')
   await p.addStyleTag({content:css})
  }
  const sample=()=>p.evaluate(()=>['.sidebar','.brand','.profile small','h1','.panel'].map(q=>{
   const style=getComputedStyle(document.querySelector(q))
   return [style.color,style.backgroundColor]
  }))
  const light=await sample()
  const toggle=theme=>p.evaluate(theme=>{document.documentElement.dataset.theme=theme},theme)
  await toggle('dark')
  await p.waitForTimeout(300)
  const dark=await sample()
  assert.notDeepEqual(light,dark)
  for(const theme of ['light','dark','light','dark']){
   await toggle(theme)
   for(let i=0;i<12;i++){
    assert.deepEqual(await sample(),theme==='light'?light:dark)
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(resolve)))
   }
  }
  console.log('48 frame checks OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

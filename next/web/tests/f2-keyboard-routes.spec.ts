import {test,expect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'

test('27 · keyboard entry on all 67 routes with a narrow work area',async({page})=>{
 test.setTimeout(120000)
 await page.setViewportSize({width:720,height:450})
 const errors:string[]=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('/f2/')
 await page.locator('header [data-action=menu]').click()
 const routes=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')!))
 expect(routes).toHaveLength(67)
 await page.keyboard.press('Escape')
 const report=[]
 for(const [index,route] of routes.entries()){
  const screen=index+1
  await page.goto('/f2/'+route)
  const main=page.locator('main')
  await expect(main).toHaveAttribute('data-screen',String(screen))
  await expect(main.getByRole('checkbox',{name:'',exact:true}),'checkbox labels '+screen).toHaveCount(0)
  await main.focus()
  await page.keyboard.press('Tab')
  if(await main.locator(':scope > header').count()){
   await expect(page.locator('.skipNavigation')).toBeFocused({timeout:2000})
   await page.keyboard.press('Enter')
  }
  const state=await main.evaluate(el=>{
   const focus=document.activeElement
   const rect=focus?.getBoundingClientRect()
   return {
    active:focus?.tagName,
    inContent:!!focus&&focus!==el&&el.contains(focus)&&!focus.closest('header,.skipNavigation'),
    visible:!!rect&&rect.width>0&&rect.height>0&&rect.bottom>0&&rect.top<innerHeight&&rect.right>0&&rect.left<innerWidth,
    width:document.documentElement.scrollWidth
   }
  })
  report.push({screen,route,...state})
  expect.soft(state.inContent,'entry '+screen).toBe(true)
  expect.soft(state.visible,'visible focus '+screen).toBe(true)
  expect.soft(state.width,'width '+screen).toBeLessThanOrEqual(720)
 }
 mkdirSync('evidence/f2',{recursive:true})
 writeFileSync('evidence/f2/keyboard-720.json',JSON.stringify(report,null,2))
 expect(errors).toEqual([])
})

test('13 · confirmation stays in the first desktop viewport and nested side controls remain accessible on phones',async({page})=>{
 await page.setViewportSize({width:1440,height:900})
 await page.goto('/f2/#/scalanie-duplikatow')
 for(const locator of ['.mergeActions [name=confirm]','.mergeActions [data-action=merge]']){
  await expect(page.locator(locator)).toBeInViewport({ratio:1})
 }
 await page.setViewportSize({width:360,height:720})
 for(const slug of ['grupy-segmenty-i-tagi','scalanie-duplikatow','do-powiazania','tresc-i-kroki','zasady-kontaktu','szablony','raporty-operacyjne']){
  await page.goto('/f2/#/'+slug)
  await page.waitForFunction(path=>location.hash==='#/'+path,slug)
  const panel=page.locator('.workspace>.side>.stack').first()
  await expect(panel,slug).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),slug).toBeLessThanOrEqual(360)
 }
 await page.goto('/f2/#/scalanie-duplikatow')
 await page.locator('[data-action="duplicateRow:208"]').click({timeout:5000})
 await expect(page.locator('main')).toHaveAttribute('data-screen','10')
})

test('22 · direct routes deny the local task role without exposing workspace shortcuts or owner preferences',async({page})=>{
 test.setTimeout(90000)
 const errors:string[]=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('/f2/#/moje-konto')
 const main=page.locator('main')
 await main.locator('[name=name]').fill('Adam prywatny')
 await main.locator('[name=dark]').check()
 await main.locator('[data-action=save]').click()
 await page.locator('header [data-action=menu]').click()
 const routes=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')!))
 expect(routes).toHaveLength(67)
 await page.keyboard.press('Escape')
 await main.locator('[data-action=role]').click()
 await expect(main).toHaveAttribute('data-screen','32')
 await expect(main.locator('header [data-action=new],header [data-action=search]')).toHaveCount(0)
 await page.locator('header [data-action=menu]').click()
 await expect(page.locator('dialog a')).toHaveCount(2)
 await page.keyboard.press('Escape')
 const denied=[]
 for(const [index,route] of routes.entries()){
  const screen=index+1
  if([32,53,59,61,62,63,64].includes(screen))continue
  await page.goto('/f2/'+route)
  await expect(main).toHaveAttribute('data-screen',String(screen))
  await expect(main.locator('.blank')).toContainText('Brak dostępu')
  await expect(main.locator('input,textarea,table')).toHaveCount(0)
  const links=await main.locator('a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')))
  expect(links.every(link=>link===routes[31]||link===routes[58])).toBe(true)
  denied.push(screen)
 }
 expect(denied).toHaveLength(60)
 await page.goto('/f2/#/moje-konto')
 await expect(main.locator('[name=name]')).toHaveValue('Ewa Lis')
 await expect(main.locator('[name=dark]')).not.toBeChecked()
 await main.locator('[name=name]').fill('Ewa zadania')
 await main.locator('[data-action=save]').click()
 await page.reload()
 await main.locator('[data-action=role]').click()
 await expect(main).toHaveAttribute('data-screen','32')
 await page.goto('/f2/#/moje-konto')
 await expect(main.locator('[name=name]')).toHaveValue('Adam prywatny')
 await expect(main.locator('[name=dark]')).toBeChecked()
 expect(errors).toEqual([])
 mkdirSync('evidence/f2',{recursive:true})
 writeFileSync('evidence/f2/task-role.json',JSON.stringify({denied},null,2))
})

test('A0 · fifteen complete rows in directory lists and campaign at 1440 × 900',async({page})=>{
 await page.setViewportSize({width:1440,height:900})
 const measurements=[]
 for(const [screen,route] of Object.entries({3:'kampanie/porty',5:'kontakty-i-edycja-osoby',6:'firmy'})){
  await page.goto('/f2/#/'+route)
  await expect(page.locator('main')).toHaveAttribute('data-screen',screen)
  const rows=page.locator('main :is(.results,.crmList)>section tbody tr')
  await expect(rows.nth(14)).toBeVisible()
  const bounds=await rows.evaluateAll(items=>items.slice(0,15).map(row=>{
   const {top,bottom}=row.getBoundingClientRect()
   return {top,bottom}
  }))
  expect(bounds,route).toHaveLength(15)
  expect(bounds.every(r=>r.top>=0&&r.top<r.bottom&&r.bottom<=900),route).toBe(true)
  measurements.push({route,bounds})
 }
 mkdirSync('evidence/f2',{recursive:true})
 writeFileSync('evidence/f2/density-1440.json',JSON.stringify(measurements,null,2))
})

test('03/09 · keyboard labels identify recipients and source columns after filtering',async({page})=>{
 await page.goto('/f2/#/kampanie/porty')
 await page.getByLabel('Język odbiorców',{exact:true}).selectOption('DE')
 await page.getByLabel('Stan odbiorcy',{exact:true}).selectOption('Wysłano')
 const first=page.getByRole('checkbox',{name:'Wybierz odbiorcę: Klaus Weber · Hafenlogistik GmbH'})
 await first.focus()
 await page.keyboard.press('Space')
 await expect(first).toBeChecked()
 await expect(first).toBeFocused()
 await page.goto('/f2/#/import-i-mapowanie')
 for(const field of ['Imię','Firma','E-mail','Język','Kraj']){
  await expect(page.getByRole('combobox',{name:'Pole docelowe: '+field,exact:true})).toHaveValue(field)
 }
})

for(const mode of ['quota','conflict']){
 test('27 · zapis sesji na 67 trasach i powrót do szkicu · '+mode,async({page})=>{
  test.setTimeout(120000)
  const errors:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/f2/#/poczta/marta')
  await page.locator('header [data-action=menu]').click()
  const routes=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')!))
  expect(new Set(routes).size).toBe(67)
  await page.keyboard.press('Escape')
  const original=await page.evaluate(mode=>{
   const key='maillido-f2'
   const previous=sessionStorage.getItem(key)
   if(mode==='conflict')sessionStorage.setItem(key,'{"version":"other"}')
   else{
    const set=Storage.prototype.setItem
    Storage.prototype.setItem=function(this:Storage,name:string,value:string){
     if(this===sessionStorage&&name===key)throw new DOMException('Full','QuotaExceededError')
     return set.call(this,name,value)
    }
    Object.assign(window,{restoreStorage:()=>{Storage.prototype.setItem=set}})
   }
   return previous
  },mode)
  const draft=page.locator('main [name=draft]').first()
  const value='Robocza odpowiedź bez wysyłki · '+mode
  await draft.fill(value)
  const warning=page.locator('.saveWarning')
  await expect(warning).toContainText(mode==='conflict'?'Nie nadpisano':'Nie udało się zapisać')
  const retry=warning.getByRole('button',{name:'Ponów zapis'})
  await page.setViewportSize({width:360,height:780})
  const report=[]
  for(const [index,route] of routes.entries()){
   await page.goto('/f2/'+route)
   await expect(page.locator('main')).toHaveAttribute('data-screen',String(index+1))
   await retry.focus()
   await retry.press('Enter')
   await expect(retry).toBeFocused()
   const state=await retry.evaluate(el=>{
    const rect=el.getBoundingClientRect()
    return {visible:rect.left>=0&&rect.right<=innerWidth&&el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)),saved:sessionStorage.getItem('maillido-f2')}
   })
   expect(state.visible,'Retry on screen '+(index+1)).toBe(true)
   expect(state.saved).toBe(mode==='conflict'?'{"version":"other"}':original)
   report.push({screen:index+1,visible:state.visible,unchanged:true})
  }
  await page.goto('/f2/#/poczta/marta')
  await page.setViewportSize({width:1440,height:900})
  await expect(draft).toHaveValue(value)
  await page.evaluate(({original,mode})=>{
   if(mode==='quota')(window as Window & typeof globalThis & {restoreStorage:()=>void}).restoreStorage()
   else if(original===null)sessionStorage.removeItem('maillido-f2')
   else sessionStorage.setItem('maillido-f2',original)
  },{original,mode})
  await retry.click()
  await expect(warning).toHaveCount(0)
  await expect(page.locator('main')).toBeFocused()
  await page.reload()
  await expect(draft).toHaveValue(value)
  expect(errors).toEqual([])
  mkdirSync('evidence/f2',{recursive:true})
  writeFileSync('evidence/f2/retry-'+mode+'.json',JSON.stringify(report))
 })
}

import {test,expect} from '@playwright/test'

test('27 · 67 routes keep working during a storage failure and retry preserves the agenda note',async({page})=>{
 test.setTimeout(150000)
 const errors:string[]=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.addInitScript(()=>{
  const write=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   if(key==='maillido-f2'&&!document.documentElement.hasAttribute('data-storage-ready')){
    throw new DOMException('storage full','QuotaExceededError')
   }
   write.call(this,key,value)
  }
 })
 await page.setViewportSize({width:360,height:800})
 await page.goto('/f2/')
 await page.locator('header [data-action=menu]').click()
 const routes=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')!))
 expect(routes).toHaveLength(67)
 await page.keyboard.press('Escape')
 const warning=page.locator('.saveWarning')
 for(const [index,route] of routes.entries()){
  await page.goto('/f2/'+route)
  await expect(page.locator('main')).toHaveAttribute('data-screen',String(index+1))
  await expect(warning).toContainText('Nie udało się zapisać')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),route).toBeLessThanOrEqual(360)
  expect(await page.evaluate(()=>sessionStorage.getItem('maillido-f2'))).toBeNull()
 }
 await page.goto('/f2/#/dzisiaj')
 const note=page.locator('[name=agendaNote]')
 await note.fill('Stara przystań')
 await page.evaluate(()=>document.documentElement.setAttribute('data-storage-ready',''))
 await warning.getByRole('button').click()
 await expect(warning).toHaveCount(0)
 await page.reload()
 await expect(note).toHaveValue('Stara przystań')
 expect(errors).toEqual([])
})

test('27 · conflict and unreadable session never replace the other saved copy',async({page})=>{
 const errors:string[]=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('/f2/#/dzisiaj')
 const note=page.locator('[name=agendaNote]')
 await note.fill('Wspólna wersja')
 const saved=await page.evaluate(()=>{
  const key='maillido-f2'
  const other=JSON.parse(sessionStorage.getItem(key)!)
  other.dailyDrafts[0]='Nowsza wersja'
  sessionStorage.setItem(key,JSON.stringify(other))
  return JSON.stringify(other)
 })
 await note.fill('Zmiana w toku')
 const warning=page.locator('.saveWarning')
 await expect(warning).toContainText('Nie nadpisano')
 await warning.getByRole('button').click()
 await expect(note).toHaveValue('Zmiana w toku')
 expect(await page.evaluate(()=>sessionStorage.getItem('maillido-f2'))).toBe(saved)
 await page.reload()
 await expect(note).toHaveValue('Nowsza wersja')
 for(const malformed of ['{broken','{}']){
  await page.evaluate(raw=>sessionStorage.setItem('maillido-f2',raw),malformed)
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Nie można otworzyć sesji')
  await page.goto('/f2/#/poczta/marta')
  await expect(page.locator('main')).not.toContainText('Marta Nowak')
  expect(await page.evaluate(()=>sessionStorage.getItem('maillido-f2'))).toBe(malformed)
  await page.evaluate(raw=>sessionStorage.setItem('maillido-f2',raw),saved)
  await page.getByRole('button',{name:'Ponów odczyt'}).click()
  await expect(page.locator('main')).toHaveAttribute('data-screen','1')
  await page.goto('/f2/#/dzisiaj')
  await expect(note).toHaveValue('Nowsza wersja')
 }
 expect(errors).toEqual([])
})

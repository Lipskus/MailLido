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

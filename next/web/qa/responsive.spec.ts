import {test, expect} from '@playwright/test'
import {inspectControls} from '../tests/f2-controls'

const widths=[320,375,720,761,900,901,980,1024,1050,1051,1199,1200,1280,1300,1301,1366,1536,1586,1680]
const screenCount=67
for(let first=1;first<=screenCount;first+=8){
 const last=Math.min(first+7,screenCount)
 test('F2 · widoki '+first+'–'+last+' na '+widths.length+' szerokościach',async({page})=>{
  test.setTimeout(240000)
  const errors:string[]=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto('/f2/')
  await page.locator('header [data-action=menu]').click()
  const routes=await page.locator('#viewResults a').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')!))
  expect(new Set(routes).size).toBe(screenCount)
  expect(routes).toHaveLength(screenCount)
  await page.keyboard.press('Escape')
  const measurements=[]
  for(let id=first;id<=last;id++){
   await page.evaluate(()=>sessionStorage.clear())
   await page.goto('about:blank')
   await page.goto('/f2/'+routes[id-1])
   const view=page.locator('main[data-screen="'+id+'"]')
   await expect(view).toBeVisible()
   for(const width of widths){
    await page.setViewportSize({width,height:width<600?800:1000})
    const {flags,positions,visible}=await view.evaluate(inspectControls)
    const extent=await page.evaluate(()=>document.documentElement.scrollWidth)
    measurements.push({id,width,extent,visible,flags,positions})
   }
  }
  await test.info().attach('Pomiary '+first+'–'+last,{body:JSON.stringify(measurements),contentType:'application/json'})
  expect(measurements).toHaveLength((last-first+1)*widths.length)
  expect(measurements.filter(row=>row.extent>row.width||!row.visible||row.flags.length)).toEqual([])
  expect(errors).toEqual([])
 })
}

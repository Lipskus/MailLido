import {test,expect} from '@playwright/test'

test('11 · reload preserves inbox scroll without passing it to another conversation',async({page})=>{
 await page.setViewportSize({width:1440,height:620})
 await page.goto('/f2/#/poczta/marta')
 const thread=page.locator('.inbox>.thread')
 const list=page.locator('.inbox>.list')
 const scroll=async()=>Promise.all([thread,list].map(el=>el.evaluate(node=>node.scrollTop)))
 for(const el of [thread,list])await el.evaluate(node=>node.scrollTop=170)
 const before=await scroll()
 expect(Math.min(...before)).toBeGreaterThan(30)
 await page.reload()
 await expect.poll(scroll).toEqual(before)
 await page.goto('/f2/#/poczta/marta?list=1')
 await expect(thread).toContainText('Klaus Weber')
 await page.reload()
 await expect.poll(()=>thread.evaluate(node=>node.scrollTop)).toBe(0)
})

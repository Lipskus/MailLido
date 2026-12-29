import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('F2: wymiary, błędy i zrzuty widoków', async ({page})=>{
 const errors:string[]=[]
 page.on('pageerror',err=>errors.push(err.message))
 mkdirSync('evidence/f2',{recursive:true})
 await page.goto('/f2/')
 await page.locator('[data-action="menu"]').click()
 const links=await page.locator('dialog a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')!))
 expect(links).toHaveLength(67)
 await page.keyboard.press('Escape')
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:width===1440?900:844})
  for(const n of links.map((_,i)=>i+1)){
   await page.goto('/f2/'+links[n-1])
   await page.waitForFunction(hash=>location.hash===hash,links[n-1])
   await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   await expect(page.locator('main')).not.toBeEmpty()
   expect.soft(await page.locator('main').innerText()).not.toContain('undefined')
   await page.screenshot({path:'evidence/f2/'+width+'-'+n+'.png',fullPage:true})
   expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth),'width '+width+' screen '+n).toBeLessThanOrEqual(width)
   if(n===3&&width===1440){
    const row=await page.locator('tbody tr').nth(14).boundingBox()
    expect.soft(row!.y+row!.height).toBeLessThanOrEqual(900)
   }
  }
 }
 expect(errors).toEqual([])
})

test('F2: przekazanie bez kopii wątku, osobna odpowiedź i powrót',async({page})=>{
 await page.goto('/f2/')
 const click=async(a:string)=>page.locator('[data-action="'+a+'"]:visible').first().click()
 const draft=page.locator('[name=draft]')
 await draft.fill('Potwierdzam termin telefonu.')
 await click('saveTask')
 await expect(draft).toHaveValue('Potwierdzam termin telefonu.')
 await page.getByText('Otwórz kartę',{exact:false}).click()
 await expect(page.getByText('Telefon · Ewa Lis')).toBeVisible()
 await expect(page.getByText('Adam Kowalski wysłał odpowiedź')).toHaveCount(0)
 await page.getByText('Otwórz wątek',{exact:false}).click()
 await expect(draft).toHaveValue('Potwierdzam termin telefonu.')
 await click('send')
 await click('wait')
 await page.getByText('Przejdź do zadania',{exact:false}).click()
 await click('role')
 await expect(page.locator('main')).not.toContainText('Potwierdzam termin')
 await page.locator('[name=outcome]').fill('Telefon zakończony')
 await click('result')
 await page.goto('/f2/#/poczta/marta')
 await expect(page.locator('main')).toContainText('Brak dostępu')
 await page.goto('/f2/#/zadania')
 await click('role')
 await expect(page.locator('main')).toContainText('Telefon zakończony')
})

test('F2: podgląd nie zmienia wyboru zbiorczego',async({page})=>{
 await page.goto('/f2/#/kampanie/porty')
 await page.locator('[data-action="person:1"]').click()
 await expect(page.locator('aside')).toContainText('Klaus Weber')
 await expect(page.locator('input:checked')).toHaveCount(0)
 await page.locator('[name=bulk1]').check()
 await page.locator('[name=search]').fill('Marta')
 await expect(page.locator('tbody tr')).toHaveCount(1)
 await expect(page.locator('main')).toContainText('Wybrano 0')
})
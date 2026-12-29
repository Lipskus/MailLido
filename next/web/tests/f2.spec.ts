import { test, expect } from '@playwright/test'
import { mkdirSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs'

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
   await expect(page.locator('main')).toHaveAttribute('data-screen',String(n))
   if(n===1&&width===1440)await expect(page.locator('[data-action=send]')).toBeInViewport({ratio:1})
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
 const refs=Array.from(readFileSync('../../docs/product-pl/f2.md','utf8').matchAll(/\(f1\/([\w.-]+\.png)\)/g),m=>m[1])
 expect(refs).toHaveLength(links.length)
 const pairs=refs.map((png,i)=>{
  const n=i+1
  const url='f1-'+png
  copyFileSync('../../docs/product-pl/f1/'+png,'evidence/f2/'+url)
  return '<section id="s'+n+'"><h2><a href="'+url+'">'+png+'</a> · <a href="1440-'+n+'.png">Desktop</a> · <a href="390-'+n+'.png">Telefon</a></h2><div><img loading="lazy" src="'+url+'" alt="F1: otwórz link powyżej"><img loading="lazy" src="1440-'+n+'.png"><img loading="lazy" src="390-'+n+'.png"></div></section>'
 })
 writeFileSync('evidence/f2/index.html','<!doctype html><meta charset="utf-8"><title>MailLido F1 / F2</title><style>body{font:14px system-ui}div{display:grid;grid-template-columns:44% 44% 12%;align-items:start}img{width:100%}a{color:#196652}</style><h1>F1 · F2 desktop · F2 telefon</h1>'+pairs.join(''))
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
test('F2: sprzeciw blokuje wyjątek, wyłączony tracking to brak pomiaru',async({page})=>{
 await page.goto('/f2/#/do-powiazania')
 await page.locator('[data-action=stop]').click()
 await expect(page.locator('tbody')).toContainText('STOP')
 await page.goto('/f2/#/kwalifikacja-odbiorcow')
 await page.locator('[name=exception]').check()
 await page.locator('[name=reason]').fill('Aktywna szansa')
 await page.locator('[data-action=save]').click()
 await expect(page.getByRole('status')).toContainText('nie można ominąć')
 await page.goto('/f2/#/raport-kampanii')
 await expect(page.getByText('Nie mierzono')).toHaveCount(2)
})
test('F2: odbiór i nieznany wynik nie pozwalają na automatyczny start',async({page})=>{
 await page.goto('/f2/#/dodaj-skrzynke')
 await page.locator('[data-action=inactive]').click()
 await expect(page.locator('tbody')).toContainText('Błąd')
 await page.goto('/f2/#/kontrola-i-start')
 await page.locator('[data-action=sample]').click()
 await page.locator('[data-action=approve]').click()
 await expect(page.getByRole('status')).toContainText('odbiór')
 await page.goto('/f2/#/poczta/marta')
 await page.locator('[data-action=unknown]').click()
 await expect(page.getByRole('button',{name:'Ponów',exact:true})).toBeDisabled()
 await page.locator('[data-action=resolve]').click()
 await expect(page.getByRole('status')).toContainText('ustalenia')
})
test('F2: nowa organizacja, błąd hasła, kontakt bez poczty',async({page})=>{
 await page.goto('/f2/#/pierwsze-uruchomienie')
 await page.locator('[data-action=register]').click()
 await expect(page.getByRole('alert')).toContainText('12 znaków')
 for(const name of ['password','repeat'])await page.locator('[name='+name+']').fill('Example-only-12')
 await page.locator('[data-action=register]').click()
 await expect(page.locator('main')).toHaveAttribute('data-screen','65')
 await page.locator('[name=name]').fill('Nowy kontakt bez poczty')
 await page.locator('[name=phone]').fill('000000000')
 await page.locator('[data-action=save]').click()
 await expect(page.locator('tbody')).toContainText('Nowy kontakt bez poczty')
})

test('F2: etap zmienia sumę i położenie karty',async({page})=>{
 await page.goto('/f2/#/sprzedaz')
 const columns=page.locator('.board > div')
 await expect(columns.nth(2)).toContainText('43 000 EUR')
 await page.goto('/f2/#/szansa-sprzedazy')
 await page.locator('[data-action=won]').click()
 await page.goto('/f2/#/sprzedaz')
 await expect(columns.nth(2)).toContainText('31 000 EUR')
 await expect(columns.nth(4)).toContainText('34 000 EUR')
 await expect(page.locator('.board a[href="#/szansa-sprzedazy"]')).toHaveCount(1)
})
test('F2: segment łączy kraj i język',async({page})=>{
 await page.goto('/f2/#/grupy-segmenty-i-tagi')
 await page.locator('[name=country]').selectOption({label:'DE'})
 await page.locator('[name=language]').selectOption({label:'PL'})
 const rows=page.locator('tbody tr:visible')
 await expect(rows.first()).toBeVisible()
 for(const row of await rows.all()){
  await expect(row.locator('td').nth(2)).toHaveText('DE')
  await expect(row.locator('td').nth(3)).toHaveText('PL')
 }
})

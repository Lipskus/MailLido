import {execFileSync} from 'node:child_process'
import {test,expect,type Page} from '@playwright/test'

const hit=(page:Page,key:string)=>page.locator('[data-action="'+key+'"]').first().click()
type Captured={to:string,body:string,html?:string,files:[string,string][]}
const capture=(messages:string[]):Captured[]=>JSON.parse(execFileSync('python3',['tests/smtp_capture.py'],{
 input:JSON.stringify(messages),encoding:'utf8',timeout:12000
}))
const campaign='/f2/#/nowa-kampania'

for(const language of ['PL','DE'])test('59 · '+language+' plain original and STOP after changing sender',async({page})=>{
 await page.goto(campaign)
 await hit(page,'kind:1')
 await page.locator('[name=language]').selectOption(language)
 await page.locator('[name=basis]').check()
 await hit(page,'signBatch')
 await hit(page,'runBatch')
 const files=page.locator('a[download$=".eml"]')
 await expect(files).toHaveCount(1)
 const raw=decodeURIComponent((await files.first().getAttribute('href'))!.split(',')[1])
 const [head,encoded]=raw.split('\r\n\r\n')
 expect(head).toContain('To: marta@port.example')
 expect(head).toContain('Content-Type: text/plain; charset=UTF-8')
 expect(head).not.toMatch(/text\/html|multipart|List-Unsubscribe/i)
 const body=Buffer.from(encoded,'base64').toString('utf8')
 expect(capture([raw])).toEqual([{to:'marta@port.example',body,files:[]}])
 expect(body).toContain(language==='DE'?'Guten Tag':'Dzień dobry')
 expect(body).toContain('Adam Kowalski')
 expect(body).toContain('STOP')
 expect(body).toContain('https://link.zespol.example/r/demo')
 expect(body).not.toMatch(/<img|<html|utm_/i)
 await expect(page.locator('[name=subscription]')).not.toBeChecked()
 await page.goto('/f2/#/do-powiazania')
 await hit(page,'stop')
 await expect(page.locator('main')).toHaveAttribute('data-screen','12')
 await page.goto(campaign)
 await page.locator('[name=testSender]').selectOption('biuro@zespol.example')
 for(const kind of [1,2,3]){
  await hit(page,'kind:'+kind)
  await hit(page,'signBatch')
  await expect(page.getByRole('status')).toContainText('Sprzeciw')
  await hit(page,'runBatch')
 }
 await page.reload()
 await expect(files).toHaveCount(1)
})

test('31 · old office link does not unsubscribe an unrelated personal address',async({page})=>{
 await page.goto('/f2/#/blokady-i-archiwum')
 await page.getByText('Stary link · biuro@marina.example').click()
 const main=page.locator('main')
 await expect(main).toHaveAttribute('data-screen','53')
 await expect(main).not.toContainText('@')
 await hit(page,'unsubscribe')
 await expect(main).toContainText('Rezygnacja zapisana')
 await page.goto('/f2/#/blokady-i-archiwum')
 await expect(page.getByRole('row').filter({hasText:'biuro@marina.example'})).toContainText('Blokada')
 await page.goto(campaign)
 await hit(page,'kind:2')
 await page.locator('[name=basis]').check()
 await expect(main).toContainText('Dopuszczony do dalszej kontroli')
 await expect(main).toContainText('Odbiornik lokalny · 0')
})

test('59 · global hold blocks every kind and a direct reply without losing the draft',async({page})=>{
 await page.goto(campaign)
 await page.locator('[name=all]').check()
 for(const n of [0,1,2,3]){
  await hit(page,'kind:'+n)
  await hit(page,'runBatch')
  await expect(page.getByRole('status')).toContainText('Zakaz całej wysyłki')
 }
 await expect(page.locator('main')).toContainText('Odbiornik lokalny · 0')
 await page.goto('/f2/#/poczta/marta')
 const draft=page.locator('.thread [name=draft]')
 await draft.fill('Proszę o kontakt')
 await hit(page,'send')
 await expect(page.getByRole('status')).toContainText('Wysyłka zablokowana')
 await expect(draft).toHaveValue('Proszę o kontakt')
})

test('41 · policy and qualification agree after a conversation supersedes an exception',async({page})=>{
 const policy='/f2/#/zasady-kontaktu'
 const qualification='/f2/#/kwalifikacja-odbiorcow'
 const result=page.locator('#policyDecision')
 await page.goto(policy)
 await expect(result).toHaveText('Czeka na decyzję')
 await page.goto(qualification)
 await page.locator('[name=exception]').check()
 await page.locator('[name=reason]').fill('Kontynuacja rozmowy')
 await page.locator('[name=reviewBase]').check()
 await hit(page,'save')
 await page.goto(policy)
 await expect(result).toHaveText('Brak indywidualnej treści')
 await page.goto('/f2/#/poczta/marta')
 await hit(page,'human')
 await page.goto(policy)
 await page.reload()
 await expect(result).toHaveText('Pomiń · pauza')
 await page.goto(qualification)
 await page.locator('[name=exception]').check()
 await page.locator('[name=reason]').fill('Powtórne zatwierdzenie')
 await hit(page,'save')
 await expect(page.getByRole('status')).toContainText('Blokady nie można ominąć')
 await page.goto(policy)
 await expect(result).toHaveText('Pomiń · pauza')
})

test('59 · independent offline correspondence envelopes and replay after reload',async({page})=>{
 await page.goto(campaign)
 await hit(page,'kind:0')
 for(const field of ['offline','second'])await page.locator('[name='+field+']').check()
 await hit(page,'signBatch')
 await hit(page,'runBatch')
 await page.reload()
 await hit(page,'signBatch')
 await hit(page,'runBatch')
 const files=page.locator('a[download$=".eml"]')
 await expect(files).toHaveCount(2)
 const addresses=['marta@port.example','biuro@marina.example']
 await expect(page.locator('.proofAttachment summary')).toHaveText(['Załącznik: Ustalenia.txt','Załącznik: Ustalenia.txt'])
 const originals=await Promise.all([0,1].map(async i=>decodeURIComponent((await files.nth(i).getAttribute('href'))!.split(',')[1])))
 const delivered=capture(originals)
 expect(delivered).toHaveLength(2)
 for(const [i,address] of addresses.entries()){
  const header=originals[i].split('\r\n\r\n')[0]
  const {to,body,files:attachments}=delivered[i]
  expect(header).toContain('To: '+address)
  expect(header).toContain('multipart/mixed')
  expect(to).toBe(address)
  const content=header+body+JSON.stringify(attachments)
  expect(content).not.toContain(addresses[1-i])
  expect(content).not.toMatch(/unsubscribe|STOP|https?:|<img|rezygn/i)
  expect(body).toContain('uzgodniony dokument')
  expect(attachments).toEqual([['Ustalenia.txt','Plan spotkania\r\n1. Zakres wdrożenia\r\n2. Harmonogram prac']])
 }
 for(const i of [1,2,3]){
  await hit(page,'kind:'+i)
  await hit(page,'signBatch')
  await expect(page.getByRole('status')).toContainText('Kontrola publiczna niedostępna')
 }
 await expect(files).toHaveCount(2)
})

test('59 · withdrawing A before launch cancels approval, B stays independent',async({page})=>{
 await page.goto(campaign)
 const list=page.locator('[name=listChoice]')
 const subscription=page.locator('[name=subscription]')
 const status=page.getByRole('status')
 await hit(page,'kind:3')
 await page.locator('[name=basis]').check()
 await subscription.check()
 await list.selectOption('B')
 await expect(subscription).not.toBeChecked()
 await hit(page,'signBatch')
 await expect(status).toContainText('Brak zapisu na listę B')
 await list.selectOption('A')
 await expect(subscription).toBeChecked()
 await hit(page,'signBatch')
 await expect(status).toContainText('zero prób')
 await subscription.uncheck()
 await page.reload()
 await hit(page,'runBatch')
 await expect(status).toContainText('Brak zapisu na listę A')
 await subscription.check()
 await hit(page,'runBatch')
 await expect(status).toContainText('zatwierdź ponownie')
 await expect(page.locator('a[download$=".eml"]')).toHaveCount(0)
})

test('59 · ordinary response does not subscribe or unsubscribe a person',async({page})=>{
 await page.goto(campaign)
 await hit(page,'kind:2')
 await hit(page,'signBatch')
 await expect(page.getByRole('status')).toContainText('Niepotwierdzona dopuszczalność')
 await page.locator('[name=basis]').check()
 await hit(page,'signBatch')
 await hit(page,'runBatch')
 await expect(page.locator('[name=subscription]')).not.toBeChecked()
 await page.goto('/f2/#/poczta/marta')
 await hit(page,'human')
 await page.goto('/f2/#/zasady-kontaktu')
 await expect(page.locator('#policyDecision')).toHaveText('Pomiń · pauza')
 await page.goto(campaign)
 await hit(page,'kind:3')
 await hit(page,'signBatch')
 await expect(page.getByRole('status')).toContainText('Brak zapisu na listę A')
 await expect(page.locator('a[download$=".eml"]')).toHaveCount(1)
})

test('45 · decode the PL sample subject and both greetings from EML and block DE',async({page})=>{
 await page.goto('/f2/#/tresc-i-kroki')
 const files=page.locator('.variantSamples a[download]')
 await hit(page,'variantCheck')
 await expect(files).toHaveCount(2)
 const letters=await files.evaluateAll(nodes=>nodes.map(a=>decodeURIComponent(a.getAttribute('href')!.split(',')[1])))
 const captured=capture(letters)
 expect(captured.map(item=>item.to)).toEqual(['marta@port.example','biuro@marina.example'])
 expect(captured[0].body).toContain('Pani Marto')
 expect(captured[1].body).toMatch(/^Dzień dobry,/)
 expect(captured[1].body).not.toContain('Marto')
 for(const [i,raw] of letters.entries()){
  const subject=raw.split('\r\nSubject: ')[1].split('\r\nMIME-Version:')[0]
  const decoded=subject.split('\r\n ').map(part=>Buffer.from(part.slice(10,-2),'base64').toString('utf8')).join('')
  expect(decoded).toBe('Wdrożenie Marina Keeper')
  expect(captured[i].body).toContain('STOP')
  expect(captured[i].body).not.toMatch(/\{\{|\[\[|\$\{/)
 }
 await page.locator('[name=version]').first().selectOption('DE')
 await expect(files).toHaveCount(0)
 await hit(page,'variantCheck')
 await page.reload()
 await expect(files).toHaveCount(0)
 await expect(page.locator('main')).toContainText('Brak pola w DE')
})

for(const kind of [2,3])test('59 · switching to HTML cannot bypass contact basis or approval · '+kind,async({page})=>{
 await page.goto(campaign)
 const files=page.locator('a[download$=".eml"]')
 const format=page.locator('[name=richSample]')
 const status=page.getByRole('status')
 await hit(page,'kind:'+kind)
 if(kind===3)await page.locator('[name=subscription]').check()
 for(const rich of [false,true]){
  await format.setChecked(rich)
  for(const action of ['signBatch','runBatch']){
   await hit(page,action)
   await expect(status).toContainText('Niepotwierdzona dopuszczalność')
   await expect(files).toHaveCount(0)
  }
 }
 await format.uncheck()
 await page.locator('[name=basis]').check()
 await hit(page,'signBatch')
 await format.check()
 await hit(page,'runBatch')
 await expect(status).toContainText('zatwierdź ponownie')
 await expect(files).toHaveCount(0)
 await hit(page,'signBatch')
 await hit(page,'runBatch')
 await page.reload()
 await hit(page,'runBatch')
 await expect(files).toHaveCount(1)
 const raw=decodeURIComponent((await files.first().getAttribute('href'))!.split(',')[1])
 expect(raw).toContain('multipart/alternative')
 const [copy]=capture([raw])
 for(const part of [copy.body,copy.html]){
  expect(part).toContain('Adam Kowalski')
  expect(part).toContain('https://link.zespol.example/r/demo')
  expect(part).not.toMatch(/<img|utm_|<script/i)
 }
 expect(copy.html).toContain('<a href=')
 expect(copy.body).not.toContain('<a')
 await hit(page,'kind:1')
 await expect(format).toHaveCount(0)
})

test('59 · localized samples keep matching plain and HTML bodies across all fifteen languages',async({page})=>{
 test.setTimeout(80000)
 const languages=[
  ['PL','Dzień dobry','Informacje zespołu','Zrezygnuj'],
  ['EN','Hello','Team news','Unsubscribe'],
  ['DE','Guten Tag','Informationen des Teams','Abmelden'],
  ['TR','Merhaba','Ekipten haberler','Abonelikten çık'],
  ['RU','Здравствуйте','Новости команды','Отписаться'],
  ['LT','Laba diena','Komandos naujienos','Atsisakyti prenumeratos'],
  ['LV','Labdien','Komandas jaunumi','Atteikties no abonementa'],
  ['IT','Buongiorno','Novità dal team','Annulla iscrizione'],
  ['FR','Bonjour','Actualités de l’équipe','Se désabonner'],
  ['ES','Buenos días','Noticias del equipo','Cancelar suscripción'],
  ['UK','Добрий день','Новини команди','Відписатися'],
  ['NL','Goedendag','Teamnieuws','Afmelden'],
  ['CS','Dobrý den','Novinky týmu','Odhlásit odběr'],
  ['SK','Dobrý deň','Novinky tímu','Odhlásiť odber'],
  ['PT','Bom dia','Notícias da equipa','Cancelar subscrição']
 ]
 await page.goto(campaign)
 await hit(page,'kind:1')
 await page.locator('[name=basis]').check()
 for(const kind of [1,2]){
  if(kind===2){
   await hit(page,'kind:2')
   await page.locator('[name=richSample]').check()
  }
  for(const [code] of languages){
   await page.locator('[name=language]').selectOption(code)
   await hit(page,'signBatch')
   await hit(page,'runBatch')
  }
 }
 await page.reload()
 const files=page.locator('a[download$=".eml"]')
 await expect(files).toHaveCount(languages.length*2)
 const messages=await files.evaluateAll(nodes=>nodes.map(node=>decodeURIComponent(node.getAttribute('href')!.split(',')[1])))
 const originals=capture(messages)
 for(const [i,[code,greeting,news,cancel]] of languages.entries()){
  const cold=originals[i],marketing=originals[i+languages.length]
  expect(cold.body,code).toContain(greeting)
  expect(cold.body,code).toContain('STOP')
  expect(cold.html).toBeUndefined()
  for(const part of [marketing.body,marketing.html]){
   expect(part,code).toContain(news)
   expect(part,code).toContain(cancel)
   expect(part,code).toContain('https://link.zespol.example/r/demo')
  }
 }
})

test('59 · full hold checks forwarding before clearing either draft',async({page})=>{
 await page.goto(campaign)
 await page.locator('[name=all]').check()
 await page.goto('/f2/#/poczta/marta')
 const to=page.locator('main [name=forwardTo]').first()
 const body=page.locator('main [name=forward]').first()
 await to.fill('MARTA@port.example')
 await body.fill('Własna treść')
 await hit(page,'forwardMail')
 await expect(page.getByRole('status')).toContainText('Wysyłka zablokowana')
 await expect(page.locator('[data-forwarded]')).toHaveCount(0)
 await page.reload()
 await expect(body).toHaveValue('Własna treść')
 await expect(to).toHaveValue('MARTA@port.example')
 await to.fill('kolega@firma.example')
 await hit(page,'forwardMail')
 await expect(page.locator('[data-forwarded]')).toBeVisible()
})

test('23/59 · podpis i Reply-To odpowiadają parze skrzynki i języka w obu częściach EML',async({page})=>{
 await page.goto('/f2/#/nadawca-i-podpis')
 await page.locator('[name=locale]').selectOption('DE')
 await page.locator('[name=signature]').fill('Team <Nord> & Hafen')
 await page.locator('[name=reply]').fill('biuro@zespol.example')
 await hit(page,'save')
 await page.goto(campaign)
 await hit(page,'kind:2')
 await page.locator('[name=basis]').check()
 await page.locator('[name=language]').selectOption('DE')
 await page.locator('[name=richSample]').check()
 const preview=page.locator('.source').first()
 await expect(preview).toContainText('Team <Nord> & Hafen')
 await hit(page,'signBatch')
 await hit(page,'runBatch')
 await page.locator('[name=testSender]').selectOption('biuro@zespol.example')
 await expect(preview).not.toContainText('Team <Nord> & Hafen')
 await hit(page,'runBatch')
 const files=page.locator('a[download$=".eml"]')
 await expect(files).toHaveCount(1)
 await hit(page,'signBatch')
 await hit(page,'runBatch')
 await page.reload()
 await expect(files).toHaveCount(2)
 const raw=await files.evaluateAll(links=>links.map(el=>decodeURIComponent(el.getAttribute('href')!.split(',')[1])))
 expect(raw[0]).toContain('Reply-To: biuro@zespol.example')
 const [one,two]=capture(raw)
 expect(one.body).toContain('Team <Nord> & Hafen')
 expect(one.html).toContain('Team &lt;Nord&gt; &amp; Hafen')
 expect(two.body).not.toContain('Nord')
 expect(two.html).not.toContain('Nord')
})

test('31 · po scaleniu i ponownym wejściu stary link blokuje obie serie osobiste',async({page})=>{
 const go=(name:string)=>page.goto('/f2/#/'+name)
 await go('scalanie-duplikatow')
 await page.locator('[name=confirm]').first().check()
 await hit(page,'merge')
 await go('rezygnacja')
 await hit(page,'unsubscribe')
 await page.reload()
 await expect(page.locator('main')).not.toContainText('@')
 await go('blokady-i-archiwum');await page.locator('[data-archive-contact]').click()
 await hit(page,'archivePerson')
 await hit(page,'archivePerson')
 for(const action of ['resumeDE','resumePerson']){
  await page.reload()
  await hit(page,action)
  await expect(page.getByRole('status')).toContainText('Blokada kontaktu')
 }
 await go('kolejka-wysylek')
 await expect(page.locator('.dispatchRows aside')).toContainText('Sprzeciw')
 await expect(page.locator('[data-action=reserveContact]')).toHaveCount(0)
})

test('41/59 · bezwzględna blokada wyprzedza wyjątek w zasadach i kwalifikacji',async({page})=>{
 await page.goto(campaign)
 await page.locator('[name=all]').check()
 await page.goto('/f2/#/zasady-kontaktu')
 await expect(page.locator('#policyDecision')).toHaveText('Blokada')
 await expect(page.locator('.policyDesk aside')).toContainText('Zakaz całej wysyłki')
 await page.goto('/f2/#/kwalifikacja-odbiorcow')
 await page.locator('[name=exception]').check()
 await page.locator('[name=reason]').fill('Otwarta szansa')
 await hit(page,'save')
 await expect(page.getByRole('status')).toContainText('Blokady nie można ominąć')
 await page.reload()
 await expect(page.locator('[name=exception]')).not.toBeChecked()
})

for(const office of [true,false])test('31 · zapisane porównanie a aktualna blokada po rezygnacji, biuro='+office,async({page})=>{
 const merge='/f2/#/scalanie-duplikatow'
 await page.goto(merge)
 await page.locator('[name=confirm]').first().check()
 await hit(page,'merge')
 const live=page.locator('[data-current-restriction]')
 await expect(live).toHaveText('Obecnie · Blokada marketingowa · scalenie')
 const history=await page.locator('.mergeReview table').innerText()
 if(office){
  await page.goto('/f2/#/blokady-i-archiwum')
  await page.getByText('Stary link · biuro@marina.example').click()
 }else await page.goto('/f2/#/rezygnacja')
 await expect(page.locator('main')).toHaveAttribute('data-screen','53')
 await hit(page,'unsubscribe')
 await expect(page.locator('main')).toContainText('Rezygnacja zapisana')
 await page.goto(merge)
 await page.reload()
 await expect(live).toHaveText(office?'Obecnie · Blokada marketingowa · scalenie':'Obecnie · Rezygnacja z wiadomości')
 expect(await page.locator('.mergeReview table').innerText()).toBe(history)
 await expect(page.locator('[data-action=merge]')).toHaveCount(0)
})

for(const lang of ['PL','DE'])test('59 · jeden list przez treść, zasady, kontrolę i STOP · '+lang,async({page})=>{
 const main=page.locator('main')
 const on=async(n:number)=>expect(main).toHaveAttribute('data-screen',String(n))
 await page.goto(campaign)
 await on(19)
 await hit(page,'kind:1')
 await page.locator('[name=language]').selectOption(lang)
 await page.locator('[name=basis]').check()
 await hit(page,'reviewCold')
 await on(22)
 const preview=main.locator('.coldReview pre')
 await expect(preview).toContainText('STOP')
 const body=(await preview.innerText()).replace(/\r?\n/g,'\r\n')
 await main.getByText('Sprawdź zasady kontaktu').click()
 await on(23)
 await expect(main).toContainText('Brak zapisu')
 await main.locator('.coldReview a.primary').click()
 await on(25)
 const control=page.url()
 await expect(main).toContainText('Odbiornik lokalny · 0')
 await hit(page,'approveCold')
 await page.reload()
 await hit(page,'launchCold')
 const files=main.locator('a[download$=".eml"]')
 await expect(files).toHaveCount(1)
 const raw=decodeURIComponent((await files.first().getAttribute('href'))!.split(',')[1])
 expect(raw).not.toMatch(/text\/html|multipart|List-Unsubscribe/i)
 expect(capture([raw])).toEqual([{to:'marta@port.example',body,files:[]}])
 await main.getByText('Sprawdź odpowiedź').click()
 await on(17)
 await hit(page,'stop')
 await on(12)
 await expect(main).toContainText('STOP')
 await page.goto(control)
 await page.reload()
 await expect(main).toContainText('Kolejny krok zablokowany · Sprzeciw')
 await expect(main.locator('[data-action=launchCold]')).toHaveCount(0)
 await expect(files).toHaveCount(1)
 await main.getByText('Wróć do ustawień próby').click()
 await on(19)
 await expect(page.locator('[name=subscription]')).not.toBeChecked()
 await expect(files).toHaveCount(1)
})

for(const change of ['sender','stop'])test('59 · zmiana po zatwierdzeniu nie uruchamia próby · '+change,async({page})=>{
 await page.setViewportSize({width:360,height:800})
 await page.goto(campaign)
 await hit(page,'kind:1')
 await page.locator('[name=basis]').check()
 await hit(page,'reviewCold')
 const main=page.locator('main')
 for(const n of [22,23]){
  await expect(main).toHaveAttribute('data-screen',String(n))
  await expect(main.locator('.coldReview a.primary')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await main.locator('.coldReview a.primary').click()
 }
 await expect(main).toHaveAttribute('data-screen','25')
 const control=page.url()
 await hit(page,'approveCold')
 await expect(main.locator('[data-action=launchCold]')).toBeVisible()
 if(change==='sender'){
  await main.getByText('Wróć do ustawień próby').click()
  await page.locator('[name=testSender]').selectOption('biuro@zespol.example')
 }else{
  await page.goto('/f2/#/do-powiazania')
  await hit(page,'stop')
  await expect(main).toHaveAttribute('data-screen','12')
 }
 await page.goto(control)
 await page.reload()
 await expect(main).toContainText(change==='sender'?'Próba wymaga ponownego przeglądu':'Kolejny krok zablokowany · Sprzeciw')
 await expect(main.locator('[data-action=launchCold]')).toHaveCount(0)
 await main.getByText('Wróć do ustawień próby').click()
 await expect(main).toContainText('Odbiornik lokalny · 0')
 await expect(main.locator('a[download$=".eml"]')).toHaveCount(0)
})

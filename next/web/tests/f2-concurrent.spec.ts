import {test,expect,type Page} from '@playwright/test'
const base='/f2/?room=test-session'
const go=(page:Page,path:string,peer=false)=>page.goto(base+(peer?'&view=ewa':'')+'#/'+path)
const click=(page:Page,key:string)=>page.locator('[data-action="'+key+'"]').click({timeout:5000})
async function pair(page:Page){
 const peer=await page.context().newPage()
 await go(page,'role-i-uprawnienia')
 await go(peer,'poczta/marta',true)
 await expect(peer.locator('main')).toContainText('Brak dostępu')
 await click(page,'grantMail')
 await expect(peer.locator('[name=peerDraft]')).toBeVisible()
 return peer
}
test('04/22: odwołanie aktywnej sesji i cofnięcie dostępu do dawnego linku',async({page})=>{
 const peer=await pair(page)
 await peer.locator('[name=peerDraft]').fill('Prywatny tekst')
 await go(page,'moje-konto')
 await click(page,'lockPeer')
 await expect(peer.locator('main')).toContainText('Sesja odwołana')
 await expect(peer.locator('main')).not.toContainText('Prywatny tekst')
 await click(page,'lockPeer')
 await expect(peer.locator('[name=peerDraft]')).toHaveValue('Prywatny tekst')
 await go(page,'role-i-uprawnienia')
 await click(page,'grantMail')
 await expect(peer.locator('main')).toContainText('Brak dostępu')
 for(const route of ['materialy','wyszukiwanie-i-powiadomienia','kontakty/marta','poczta/marta']){
  await go(peer,route,true)
  await expect(peer.locator('main')).toContainText('Brak dostępu')
 }
})
test('11: pierwsza odpowiedź wygrywa, przestarzały szkic nie tworzy drugiej',async({page})=>{
 const peer=await pair(page)
 await go(page,'poczta/marta')
 await peer.locator('[name=peerDraft]').fill('Druga próba')
 await page.locator('[name=draft]').fill('Pierwsza odpowiedź')
 await click(page,'send')
 await expect(peer.locator('main')).toContainText('Pierwsza odpowiedź')
 await click(peer,'peerSend')
 await expect(peer.getByRole('status')).toContainText('Rozmowa zmieniona')
 await page.reload()
 await expect(page.locator('.messageBody')).toHaveCount(1)
 await expect(peer.locator('[name=peerDraft]')).toHaveValue('Druga próba')
})
test('33: nierozliczona próba jest wspólna dla dwóch kart',async({page})=>{
 const peer=await pair(page)
 await peer.locator('[name=peerDraft]').fill('Nie wysyłaj')
 await go(page,'poczta/marta')
 await click(page,'unknown')
 await page.reload()
 await expect(peer.locator('main')).toContainText('#P-1042')
 await click(peer,'peerSend')
 await expect(peer.getByRole('status')).toContainText('Nieznany wynik')
 await go(page,'poczta/marta')
 await expect(page.locator('.messageBody')).toHaveCount(0)
})
test('09: konflikt etykiety zachowuje szkic drugiej osoby',async({page})=>{
 const peer=await pair(page)
 await go(page,'pola-wlasne')
 await go(peer,'pola-wlasne',true)
 await peer.locator('[name=sharedName]').fill('Nabrzeża')
 await page.locator('[name=sharedName]').fill('Stanowiska')
 await click(page,'renameField')
 await click(peer,'renameField')
 await expect(peer.getByRole('status')).toContainText('Konflikt edycji')
 await expect(peer.locator('[name=sharedName]')).toHaveValue('Nabrzeża')
 await click(peer,'refreshField')
 await expect(peer.locator('[name=sharedName]')).toHaveValue('Stanowiska')
})
test('29/35: dopasowanie bez wysyłki i cofnięcie delegacji przed pobraniem',async({page})=>{
 const peer=await pair(page)
 await go(page,'kontakty/marta')
 await page.locator('[name=external]').fill('List od klienta')
 await click(page,'external')
 await go(peer,'kontakty/marta',true)
 await click(peer,'peerMatch:0')
 await expect(page.locator('main')).toContainText('Dopasowano do poczty')
 await go(page,'kontrola-importu-i-eksport')
 await go(peer,'role-i-uprawnienia',true)
 await click(peer,'peerWithdraw')
 await expect(peer.getByRole('status')).toContainText('Delegacja cofnięta')
 await click(page,'downloadRows')
 await expect(page.getByRole('status')).toContainText('zablokowany')
})

for(const ready of [false,true]){
 test('35: odwołanie eksportu w drugim oknie, gotowy='+ready,async({page})=>{
  const peer=await pair(page)
  await go(page,'kontrola-importu-i-eksport')
  await go(peer,'role-i-uprawnienia',true)
  await page.locator('[name=scope]').selectOption({label:'Kandydaci'})
  await click(page,'planExport')
  await expect(peer.locator('main')).toContainText('Eksport: Zaplanowany')
  if(ready){
   await click(page,'prepareExport')
   await expect(page.locator('[data-action=fetchExport]')).toBeVisible()
   await expect(peer.locator('main')).toContainText('Eksport: Gotowy')
  }
  await expect(peer.locator('main')).not.toContainText('test220@port.example')
  await click(peer,'peerWithdraw')
  await expect(peer.locator('main')).toContainText('pauza z powodu utraty praw')
  await expect(page.locator('main')).toContainText('Plik niedostępny')
  await page.reload()
  await expect(page.locator('[data-action=fetchExport],[data-action=prepareExport]')).toHaveCount(0)
  await click(page,'downloadRows')
  await expect(page.getByRole('status')).toContainText('Eksport zablokowany')
  await go(page,'dziennik-audytu')
  const row=page.locator('.auditDesk section tbody tr').filter({hasText:'Cofnięcie delegacji'})
  await expect(row).toHaveCount(1)
  await expect(row).toContainText('Ewa Lis')
  await expect(page.locator('.changePair')).toContainText(ready?'Gotowy':'Zaplanowany')
  await page.getByRole('link',{name:'Wstrzymany eksport'}).click()
  await expect(page.locator('main')).toContainText('Plik niedostępny')
 })
}

test('39 · wznowienie odbioru, licznik Ewy i ograniczony odczyt archiwum',async({page})=>{
 const peer=await page.context().newPage()
 try{
  await go(page,'role-i-uprawnienia')
  await go(peer,'skrzynki',true)
  await expect(peer.locator('main')).toContainText('Brak dostępu')
  await click(page,'grantSchedule')
  await expect(peer.locator('main')).toContainText('0 / 1200')
  const work=peer.locator('.between').filter({hasText:'Do odpowiedzi'}).last().locator('span').last()
  const before=await work.innerText()
  expect(before).toMatch(/^\d+$/)
  await go(page,'synchronizacja-i-limity')
  await click(page,'fetchHistory')
  await expect(peer.locator('main')).toContainText('300 / 1200')
  await page.reload()
  for(let i=2;i<=4;i++){
   await click(page,'fetchHistory')
   await expect(peer.locator('main')).toContainText((300*i)+' / 1200')
  }
  await expect(work).toHaveText(before)
  await expect(page.locator('[data-action=fetchHistory]')).toHaveCount(0)
  await go(peer,'poczta/marta',true)
  await expect(peer.locator('main')).toContainText('Brak dostępu')
  await go(page,'role-i-uprawnienia')
  await click(page,'grantMail')
  await peer.locator('.sharedArchive summary').click()
  await expect(peer.locator('.sharedArchive')).toContainText('Proszę o przesłanie warunków')
  await expect(peer.locator('main')).not.toContainText('Dziękujemy za dokumentację')
  await click(page,'grantMail')
  await expect(peer.locator('.sharedArchive')).toHaveCount(0)
  await expect(peer.locator('main')).toContainText('Brak dostępu')
  await go(page,'zadania')
  await expect(page.locator('main')).toContainText('Telefony · 0')
 }finally{await peer.close()}
})

async function delayRequest(peer:Page,action:string){
 await peer.evaluate(action=>{
  const original=BroadcastChannel.prototype.postMessage
  BroadcastChannel.prototype.postMessage=function(this:BroadcastChannel,data){
   if(data?.kind!=='request'||data.action!==action)return original.call(this,data)
   BroadcastChannel.prototype.postMessage=original
   window.addEventListener('release-f2-request',()=>original.call(this,data),{once:true})
  }
 },action)
}
async function releaseRequest(peer:Page){
 await peer.evaluate(()=>{window.dispatchEvent(new Event('release-f2-request'))})
}

test('29 · opóźniona decyzja dotyczy właściwego listu po dodaniu nowszego',async({page})=>{
 const peer=await pair(page)
 await go(page,'kontakty/marta')
 const add=async(body:string)=>{
  await page.locator('[name=external]').fill(body)
  await click(page,'external')
 }
 await add('Pierwszy wpis 29')
 await go(peer,'kontakty/marta',true)
 await delayRequest(peer,'match')
 await click(peer,'peerMatch:0')
 await add('Nowszy wpis 29')
 await expect(peer.locator('main')).toContainText('Nowszy wpis 29')
 await releaseRequest(peer)
 await expect(peer.getByRole('status')).toContainText('Dopasowano do poczty')
 for(const client of [peer,page]){
  const records=client.locator('main .box').filter({hasText:'Pierwszy wpis 29'})
  await expect(records.last()).toContainText('Dopasowano do poczty')
  await expect(client.locator('main .box').filter({hasText:'Nowszy wpis 29'}).last()).not.toContainText('Dopasowano do poczty')
 }
})

test('33 · potwierdzenie pierwszej odpowiedzi nie usuwa nowszego szkicu',async({page})=>{
 const peer=await pair(page)
 const draft=peer.locator('[name=peerDraft]')
 await draft.fill('Pierwsza treść 33')
 await delayRequest(peer,'send')
 await click(peer,'peerSend')
 await draft.fill('Nowy prywatny szkic 33')
 await releaseRequest(peer)
 await expect(peer.getByRole('status')).toContainText('Nowszy szkic zachowany')
 await expect(draft).toHaveValue('Nowy prywatny szkic 33')
 await peer.reload()
 await expect(draft).toHaveValue('Nowy prywatny szkic 33')
 await go(page,'poczta/marta')
 await expect(page.locator('.messageBody')).toHaveCount(1)
 await expect(page.locator('.messageBody')).toContainText('Pierwsza treść 33')
 await expect(page.locator('.box:has(.messageBody)').last()).toContainText('Ewa Lis · Wysłano')
 await go(page,'kontakty/marta')
 await expect(page.locator('main')).toContainText('Ewa Lis wysłała odpowiedź')
 await expect(page.locator('main')).not.toContainText('Nowy prywatny szkic 33')
})

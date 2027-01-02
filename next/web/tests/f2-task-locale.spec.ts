import {test,expect} from '@playwright/test'

test('27 · German task form, narrow viewport, dark theme and long address',async({page})=>{
 await page.setViewportSize({width:360,height:800})
 await page.goto('/f2/#/moje-konto')
 await page.locator('[name=taskLanguage]').selectOption('Deutsch')
 await page.locator('[name=dark]').check()
 await page.locator('[data-action=save]').first().click()
 await page.goto('/f2/#/kontakty-i-edycja-osoby')
 const address='kundenbetreuung-international@veranstaltungen-hafenverwaltung.example'
 await page.locator('[name=mail]').fill(address)
 await page.locator('[data-action=save]').first().click()
 await page.goto('/f2/#/poczta/marta')
 await expect(page.locator('.thread')).toContainText(address)
 const task=page.locator('.thread [data-action=task]')
 await task.focus()
 await page.keyboard.press('Enter')
 const panel=page.locator('.inbox>.task')
 await expect(panel).toContainText('Zugewiesen an')
 await expect(panel.locator('[name=number]')).toBeFocused()
 const save=panel.locator('[data-action=saveTask]')
 await expect(save).toHaveText('Aufgabe speichern')
 await expect(page.locator('main')).toHaveClass(/dark/)
 await page.keyboard.press('Escape')
 await expect(task).toBeFocused()
 await page.keyboard.press('Enter')
 await panel.locator('[name=note]').fill('Angebot besprechen')
 await save.focus()
 await page.keyboard.press('Enter')
 await expect(task).toBeFocused()
 await page.reload()
 await task.click()
 await expect(panel.locator('[name=note]')).toHaveValue('Angebot besprechen')
 await expect(save).toHaveText('Änderungen speichern')
 for(const width of [720,1440,1920]){
  await page.setViewportSize({width,height:900})
  await expect(save).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1)
 }
})

test('27 · keyboard navigation at 720 × 450 CSS pixels with double density',async({browser,baseURL})=>{
 const page=await browser.newPage({baseURL,viewport:{width:720,height:450},deviceScaleFactor:2})
 try{
  await page.goto('/f2/#/poczta/marta')
  const trigger=page.locator('.thread [data-action=task]')
  await trigger.focus({timeout:7000})
  await page.keyboard.press('Enter')
  const panel=page.locator('.inbox>.task')
  await expect(panel.locator('[name=number]')).toBeFocused()
  const save=panel.locator('[data-action=saveTask]')
  for(let i=0;i<20&&!await save.evaluate(el=>el===document.activeElement);i++)await page.keyboard.press('Tab')
  await expect(save).toBeFocused()
  await expect(save).toBeInViewport({ratio:0.95})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(721)
  await page.screenshot({path:'evidence/f2/states/27-keyboard.png',animations:'disabled'})
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
 }finally{await page.close()}
})

test('27 · etykieta i gwiazdka jednej rozmowy nie zmieniają telefonu ani innych wątków',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('/f2/#/widok-mobilny')
 const hit=(key:string)=>page.locator('[data-action="'+key+'"]:visible').first().click({timeout:5000})
 const note=page.locator('.task [name=note]')
 await note.fill('Szkic rozmowy bez zapisu')
 const star=page.locator('.thread [data-action=markStar]')
 await star.click({timeout:5000})
 await expect(star).toHaveAttribute('aria-pressed','true')
 await hit('markLabel')
 const label=page.locator('dialog [name=threadLabel]')
 await label.fill('<Port> i oferta')
 await hit('markSave:0')
 await expect(note).toHaveValue('Szkic rozmowy bez zapisu')
 await expect(page.locator('.threadMarkText')).toContainText('<Port> i oferta')
 await page.setViewportSize({width:1440,height:950})
 await page.goto('/f2/#/poczta/marta?list=1')
 await expect(page.locator('.threadMarkText')).toBeEmpty()
 await expect(star).toHaveAttribute('aria-pressed','false')
 await page.goto('/f2/#/poczta/marta?list=0')
 await page.reload()
 await expect(star).toHaveAttribute('aria-pressed','true')
 await expect(page.locator('[data-inbox-mark="0"]')).toContainText('<Port> i oferta')
 await hit('markLabel')
 await label.fill('')
 await hit('markSave:0')
 await star.click()
 await page.reload()
 await expect(page.locator('.threadMarkText')).toBeEmpty()
})

test('27 · znak MailLido i brak menu CRM na stronach dostępu oraz rezygnacji',async({page})=>{
 await page.goto('/f2/#/moje-konto')
 await page.locator('[name=dark]').check()
 await page.locator('[data-action=save]').first().click()
 const main=page.locator('main')
 await expect(main).toHaveClass(/dark/)
 await page.locator('header [data-action=menu]').click()
 const links=await page.locator('#viewResults a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')))
 expect(links).toHaveLength(67)
 await page.keyboard.press('Escape')
 for(const n of [53,60,61,62,63,64]){
  await page.goto('/f2/'+links[n-1])
  await expect(main).toHaveAttribute('data-screen',String(n))
  await expect(main.locator('header,[data-action=menu]')).toHaveCount(0)
  const mark=main.getByRole('img',{name:'MailLido'})
  await expect(mark).toHaveAttribute('src','logo-dark.svg')
  expect(await mark.evaluate(async(el:HTMLImageElement)=>{await el.decode();return el.naturalWidth})).toBeGreaterThan(0)
 }
})

import {inspectControls} from './f2-controls'

test('27 · położenie menu F1 i znak produktu we wszystkich 67 widokach',async({page})=>{
 test.setTimeout(120000)
 await page.setViewportSize({width:1586,height:992})
 await page.goto('/f2/')
 await page.locator('header [data-action=menu]').click()
 const routes=await page.locator('#viewResults a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')!))
 expect(new Set(routes).size).toBe(67)
 await page.keyboard.press('Escape')
 for(const [index,route] of routes.entries()){
  const n=index+1
  await page.goto('/f2/'+route)
  const main=page.locator('main')
  await expect(main).toHaveAttribute('data-screen',String(n))
  const header=main.locator(':scope > header')
  const standalone=[53,60,61,62,63,64].includes(n)
  await expect(header).toHaveCount(standalone?0:1)
  await expect((standalone?main:header).getByRole('img',{name:'MailLido'})).toHaveAttribute('src',n===67?'logo-dark.svg':'logo.svg')
  if(!standalone)expect(await header.evaluate(outsideHeader),'belka '+n).toEqual([])
  if(standalone||n===66)continue
  const centers=await header.locator(':scope > a:not(:first-child)').evaluateAll(nodes=>nodes.map(a=>{const r=a.getBoundingClientRect();return r.x+r.width/2}))
  expect(centers,'ekran '+n).toHaveLength(8)
  const reference=[302,421,537,644,773,912,1025,1134]
  centers.forEach((value,i)=>expect(Math.abs(value-reference[i]),'ekran '+n+' link '+i).toBeLessThanOrEqual(2))
 }
})

for(const width of [768,1051])test('27 · czytelne przyciski i listy przy '+width+' px',async({page})=>{
 await page.setViewportSize({width,height:1000})
 await page.goto('/f2/')
 await page.locator('header [data-action=menu]').click()
 const routes=await page.locator('#viewResults a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')!))
 await page.keyboard.press('Escape')
 for(const n of [5,13,14,18,21,25,27,59]){
  await page.goto('/f2/'+routes[n-1])
  const main=page.locator('main')
  await expect(main).toHaveAttribute('data-screen',String(n))
  const audit=await main.evaluate(inspectControls)
  expect(audit.flags,'ekran '+n).toEqual([])
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1)
  if(n===27)expect(await main.locator('[data-action=sortAttempts]').first().evaluate(el=>el.clientWidth)).toBeGreaterThan(70)
 }
})

function outsideHeader(header:Element){
 const frame=header.getBoundingClientRect()
 return Array.from(header.querySelectorAll(':scope > a,:scope > button,img')).filter(node=>{
  const r=node.getBoundingClientRect()
  return r.width>0&&(r.top<frame.top-.5||r.bottom>frame.bottom+.5||
   r.left<frame.left-.5||r.right>frame.right+.5||node.scrollWidth>node.clientWidth+1)
 }).map(node=>node.getAttribute('aria-label')||node.textContent||node.tagName)
}

test('27 · podkreślenie i aktywne obszary pozostają wewnątrz belki',async({page})=>{
 await page.goto('/f2/#/kampanie')
 const header=page.locator('main>header')
 const campaigns=header.getByRole('link',{name:'Kampanie'})
 await expect(campaigns).toHaveAttribute('aria-current','page')
 for(const width of [1051,1280,1300,1301,1366,1440,1536,1586,1680,1920]){
  await page.setViewportSize({width,height:992})
  await expect(campaigns).toBeVisible()
  expect(await header.evaluate(outsideHeader),'szerokość '+width).toEqual([])
 }
 await header.getByRole('link',{name:'Plan'}).click()
 await expect(header.getByRole('link',{name:'Plan'})).toHaveAttribute('aria-current','page')
 await header.locator('[data-action=menu]').click()
 await page.locator('dialog [data-action=role]').click()
 await expect(header).toHaveClass(/restrictedNav/)
 await expect(header.getByRole('link',{name:'Moje zadania'})).toHaveAttribute('aria-current','page')
 await header.getByRole('link',{name:'Konto'}).click()
 await expect(header.locator('[aria-current]')).toHaveText('Konto')
})

test('27 · etykiety kontaktu, dokumentów i sortowania na granicach układów',async({page})=>{
 for(const [route,widths] of [
  ['kontakty/marta',[320,360]],
  ['materialy',[901,940,980,1024]],
  ['wyszukiwanie-i-powiadomienia',[1200,1280,1300,1301]]
 ] as const){
  await page.goto('/f2/#/'+route)
  const main=page.locator('main[data-screen]')
  await expect(main).toBeVisible()
  for(const width of widths){
   await page.setViewportSize({width,height:900})
   const audit=await main.evaluate(inspectControls)
   expect(audit.flags,route+' '+width).toEqual([])
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
 }
})

test('27 · format daty konta obejmuje tydzień na granicy miesięcy, listę i dzień',async({page})=>{
 await page.goto('/f2/#/moje-konto')
 await page.locator('[name=datePattern]').selectOption('MM/DD/RRRR')
 await page.locator('main [data-action=save]').click()
 await page.goto('/f2/#/kalendarz')
 const range=page.locator('.planner section [aria-live=polite]')
 await expect(range).toHaveText('Tydzień 01/20/2025 – 01/26/2025')
 await page.locator('[data-action="week:7"]').click()
 await page.reload()
 await expect(range).toHaveText('Tydzień 01/27/2025 – 02/02/2025')
 await page.locator('[data-action="plannerMode:list"]').click()
 await expect(range).toHaveText('Tydzień 01/27/2025 – 02/02/2025')
 await page.locator('[data-action="plannerMode:day"]').click()
 await expect(range).toHaveText('01/27/2025')
})

import {inspectContrast} from './f2-contrast'

test('27 · czytelność inicjałów, podglądu PDF, śladu SMTP i błędów w obu motywach',async({page})=>{
 await page.setViewportSize({width:1440,height:960})
 for(const dark of [false,true]){
  await page.goto('/f2/#/moje-konto')
  await page.locator('[name=dark]').setChecked(dark)
  await page.locator('main [data-action=save]').click()
  for(const [route,selectors] of [
   ['poczta/marta',['.thread>details .avatar','.thread>.row>.avatar']],
   ['kontakty/marta',['.contact aside .big']],
   ['materialy',['.fileRows button.current small','.offerSheet .mint .between span','.offerSheet>small']],
   ['kwalifikacja-odbiorcow',['main>.metrics small']],
   ['tresc-i-kroki',['.current small','#copyStatus']],
   ['integracje',['.integrationOption.selected small']],
   ['nieznany-wynik-wysylki',['.smtpTrace li:first-child span']],
   ['dziennik-audytu',['.auditDesk section .tag.mailProblem']]
  ] as const){
   await page.goto('/f2/#/'+route)
   await expect(page.locator('main')).toBeVisible()
   expect(await page.locator('main').evaluate(el=>el.classList.contains('dark'))).toBe(dark)
   for(const selector of selectors){
    const labels=page.locator(selector)
    await expect(labels.first()).toBeVisible()
    const scores=await labels.evaluateAll(inspectContrast)
    expect(scores).toHaveLength(await labels.count())
    expect(Math.min(...scores.map(item=>item.ratio)),route+' '+selector+' dark='+dark).toBeGreaterThanOrEqual(4.5)
   }
  }
 }
})

test('27 · główne podziały pulpitów odpowiadają szerokościom makiet F1',async({page})=>{
 // Reference x-coordinates in the original PNGs. For centered forms use
 // their axis instead of the left edge. Allow the border and pixel rounding.
 const references:[number,string,string,number,'center'?][]=[
  [1,'poczta/marta','.inbox>:nth-child(2)',232],
  [1,'poczta/marta','.inbox>:nth-child(3)',597],
  [1,'poczta/marta','.inbox>:nth-child(4)',1195],
  [2,'kontakty/marta','.contact>:nth-child(2)',388],
  [2,'kontakty/marta','.contact>:nth-child(3)',1104],
  [3,'kampanie/porty','.results>:nth-child(2)',1077],
  [4,'dzisiaj','.todayDesk>:nth-child(2)',812],
  [5,'kontakty-i-edycja-osoby','.crmList>aside',1090],
  [6,'firmy','.crmList>aside',1104],
  [7,'karta-firmy','.workspace>.module',363],
  [7,'karta-firmy','.module>aside',1198],
  [8,'grupy-segmenty-i-tagi','.workspace>:nth-child(2)',290],
  [8,'grupy-segmenty-i-tagi','.workspace>.module>:nth-child(2)',1234],
  [9,'import-i-mapowanie','.mappingDesk>:nth-child(2)',1142],
  [10,'kontrola-importu-i-eksport','.importDesk>:nth-child(2)',427],
  [10,'kontrola-importu-i-eksport','.importDesk>:nth-child(3)',1160],
  [11,'pola-wlasne','.definitionDesk>:nth-child(2)',888],
  [12,'blokady-i-archiwum','.restrictions>aside',1058],
  [13,'scalanie-duplikatow','.mergeDesk>.module>:nth-child(2)',1055],
  [14,'nowa-wiadomosc','.letterDesk>aside',879],
  [14,'nowa-wiadomosc','.letterHistory',1195],
  [15,'materialy','.triple>:nth-child(2)',274],
  [15,'materialy','.triple>:nth-child(3)',1093],
  [16,'kosz-i-archiwum','.archiveGrid>:nth-child(2)',254],
  [16,'kosz-i-archiwum','.archiveGrid>:nth-child(4)',1221],
  [17,'do-powiazania','.matchDesk>:nth-child(2)',401],
  [17,'do-powiazania','.matchDesk>.module>:nth-child(2)',1102],
  [18,'kampanie','.campaignDirectory>:nth-child(2)',1120],
  [19,'nowa-kampania','.newCampaignDesk>:nth-child(2)',726],
  [20,'porty-przeglad','.overview>.module',365],
  [20,'porty-przeglad','.overview .module>aside',1091],
  [21,'kwalifikacja-odbiorcow','.qualification>:nth-child(2)',301],
  [21,'kwalifikacja-odbiorcow','.qualification>:nth-child(3)',1156],
  [22,'tresc-i-kroki','.workspace>.module',374],
  [22,'tresc-i-kroki','.module>aside',1042],
  [23,'zasady-kontaktu','.policyDesk>.module',365],
  [23,'zasady-kontaktu','.policyDesk .module>aside',1085],
  [24,'nadawcy-i-czas','.scheduleDesk>aside',1129],
  [25,'kontrola-i-start','.batchDesk>aside',973],
  [26,'kolejka-wysylek','.dispatchRows>:nth-child(2)',1103],
  [27,'nieznany-wynik-wysylki','.attempts>:nth-child(2)',930],
  [28,'szablony','.templates>.module',268],
  [28,'szablony','.templates .module>aside',907],
  [29,'sprzedaz','.salesBoard>:nth-child(2)',316],
  [29,'sprzedaz','.salesBoard>:nth-child(3)',637],
  [29,'sprzedaz','.salesBoard>:nth-child(4)',956],
  [29,'sprzedaz','.salesBoard>:nth-child(5)',1269],
  [30,'szanse-lista-i-etapy','.dealList>:nth-child(2)',1148],
  [31,'szansa-sprzedazy','.triple>:nth-child(2)',470],
  [31,'szansa-sprzedazy','.triple>:nth-child(3)',1091],
  [32,'zadania','.grid>:nth-child(2)',1013],
  [33,'kalendarz','.planner>:nth-child(2)',338],
  [34,'spotkanie-i-zaproszenia','.meeting>:nth-child(2)',860],
  [35,'automatyzacje','.triple>:nth-child(2)',610],
  [35,'automatyzacje','.triple>:nth-child(3)',1188],
  [36,'decyzje-i-wykonania','.decisionDesk>:nth-child(2)',711],
  [37,'raport-kampanii','.performance>:nth-child(2)',1254],
  [38,'raporty-operacyjne','.workspace>:nth-child(2)',228],
  [39,'raport-sprzedazy','.salesDesk>:nth-child(2)',924],
  [40,'integracje','.integrationDesk>:nth-child(2)',489],
  [40,'integracje','.hookData>aside',1074],
  [41,'dostep-api','.apiDesk>:nth-child(2)',1093],
  [42,'kalendarze-zewnetrzne','.calendarDesk>:nth-child(2)',425],
  [42,'kalendarze-zewnetrzne','.calendarDesk>.module>:nth-child(2)',1124],
  [43,'skrzynki','.workspace>:nth-child(2)',260],
  [44,'dodaj-skrzynke','.workspace>:nth-child(2)',366],
  [45,'synchronizacja-i-limity','.limitsDesk>:nth-child(2)',1010],
  [46,'nadawca-i-podpis','.identities>:nth-child(2)',390],
  [46,'nadawca-i-podpis','.identities>.module>:nth-child(2)',1039],
  [47,'domeny','.domainDesk>:nth-child(2)',1071],
  [48,'organizacja-i-zespol','.teamDesk>:nth-child(2)',463],
  [49,'role-i-uprawnienia','.roleDesk>:nth-child(2)',329],
  [49,'role-i-uprawnienia','.roleDesk>:nth-child(3)',1186],
  [50,'dziennik-audytu','.auditDesk>:nth-child(2)',1046],
  [51,'siec-i-uslugi-publiczne','.grid.module>:nth-child(2)',1029],
  [52,'certyfikaty-tls','.tlsDesk>:nth-child(2)',247],
  [52,'certyfikaty-tls','.tlsDesk>:nth-child(3)',695],
  [52,'certyfikaty-tls','.tlsDesk>:nth-child(4)',1286],
  [53,'rezygnacja','.auth',793,'center'],
  [54,'stan-systemu','.systemDesk>:nth-child(2)',708],
  [55,'kopie-zapasowe','.backupDesk>:nth-child(2)',392],
  [56,'odtwarzanie','.restoreDesk>:nth-child(2)',516],
  [57,'aktualizacje','.releaseDesk>:nth-child(2)',555],
  [57,'aktualizacje','.releaseDesk>:nth-child(3)',1089],
  [58,'wyszukiwanie-i-powiadomienia','.searchDesk>:nth-child(2)',1119],
  [59,'moje-konto','.accountSettings>section>.stack',31],
  [59,'moje-konto','.accountSettings>aside>.stack',693],
  [60,'pierwsze-uruchomienie','.setup>:nth-child(2)',793],
  [61,'logowanie','.auth',793,'center'],
  [62,'weryfikacja-dwuetapowa','.auth',793,'center'],
  [63,'odzyskiwanie-hasla','.auth',793,'center'],
  [64,'zaproszenie-do-zespolu','.auth',793,'center'],
  [65,'pierwszy-dzien','.steps>aside',572],
  [66,'widok-mobilny','.phoneConversation',0],
  [67,'tryb-ciemny','.nightDesk>:nth-child(2)',324],
  [67,'tryb-ciemny','.nightDesk>:nth-child(3)',1126]
 ]
 // Vertical bounds measured independently of the column dividers.
 // The second coordinate is the first data row when the PNG shows a clear rule.
 const tables:Record<number,[string,number,number?][]>={
  3:[['.results>section table',374,411]],
  5:[['.crmList>section table',300,348]],
  9:[['.mappingDesk table:has([name=map0])',365,421]],
  13:[['.mergeReview table',225]],
  25:[['.batchChecks table',339]],
  26:[['.weekPlan table',270,328],['.dispatchRows>section table',609,645]],
  30:[['.dealList>section table',229,267]],
  39:[['.salesDesk>section .scroll:not(:has([data-action^="salesAmount:"])) table',490]],
  43:[['.accountDesk>.stack>.scroll table',254,315]],
  51:[['.networkDesk .module>section .scroll:has(th:text-is("Godzina")) table',246,289],['.networkDesk .module>section .scroll:has(th:text-is("Test")) table',609,651]],
  52:[['.tlsDesk>section table',250,294]],
  55:[['.pairArchive:first-child table',193,229],['.pairArchive+.pairArchive table',530,565]],
  67:[['.nightDesk>section:nth-child(2) table',253,299]]
 }
 // F1 native pixels. Measure text starts after checkboxes, not the cell border.
 const headings:Record<string,number[]>={
  '.dispatchRows>section table':[71,229,462,656,745,886],
  '.dealList>section table':[69,241,386,640,736,840,906,1004],
  '.pairArchive:first-child table':[440,665,797,1022,1219],
  '.pairArchive+.pairArchive table':[442,665,797,1021,1219],
  '.nightDesk>section:nth-child(2) table':[395,652,829,926,1039]
 }
 expect(new Set(references.map(([id])=>id)).size).toBe(67)
 await page.emulateMedia({reducedMotion:'reduce'})
 let current=0
 for(const [id,route,selector,x,axis] of references){
  if(current!==id){
   const size=id===55?[1587,991]:id===66?[992,1586]:[1586,992]
   await page.setViewportSize({width:size[0],height:size[1]})
   await page.goto('/f2/#/'+route)
   await expect(page.locator('main')).toHaveAttribute('data-screen',String(id))
   current=id
   for(const [table,top,first] of tables[id]||[]){
    const grid=page.locator('main '+table)
    await expect(grid).toBeVisible()
    if(headings[table]){
     const xs=await grid.locator('thead th').evaluateAll(cells=>cells.map(cell=>{
      const walker=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT)
      for(let node=walker.nextNode();node;node=walker.nextNode()){
       const offset=node.textContent?.search(/\S/)??-1
       if(offset<0)continue
       const range=document.createRange()
       range.setStart(node,offset)
       range.setEnd(node,offset+1)
       return Math.round(range.getBoundingClientRect().left)
      }
      return -1
     }))
     headings[table].forEach((x,index)=>{
      expect.soft(Math.abs(xs[index]-x),route+' heading '+index+' at '+xs[index]+' vs '+x).toBeLessThanOrEqual(4)
     })
    }
    if(id===13){
     const rows=await grid.locator('tbody tr').evaluateAll(rows=>rows.slice(0,5).map(r=>Math.round(r.getBoundingClientRect().top)))
     ;[309,351,392,449,490].forEach((y,index)=>{
      expect.soft(Math.abs(rows[index]-y),route+' comparison row '+index+' at '+rows[index]+' vs '+y).toBeLessThanOrEqual(3)
     })
    }
    const ys=await grid.evaluate(node=>[node,node.querySelector('tbody tr')!].map(e=>Math.round(e.getBoundingClientRect().top)))
    expect.soft(Math.abs(ys[0]-top),route+' '+table+' top '+ys[0]+' vs '+top).toBeLessThanOrEqual(3)
    if(first!==undefined)expect.soft(Math.abs(ys[1]-first),route+' '+table+' first row '+ys[1]+' vs '+first).toBeLessThanOrEqual(3)
   }
  }
  const divider=page.locator('main '+selector)
  await expect(divider).toBeVisible()
  const pos=await divider.evaluate((el,center)=>{
   const box=el.getBoundingClientRect()
   return Math.round(box.left+(center?box.width/2:0))
  },axis==='center')
  expect.soft(Math.abs(pos-x),route+' '+selector+' at '+pos+' vs '+x).toBeLessThanOrEqual(3)
 }
})

test('27 · pełne wiersze duplikatów, partii, szans i agendy w wymiarach F1',async({page})=>{
 await page.setViewportSize({width:1586,height:992})
 const lists=[
  ['scalanie-duplikatow','.mergePair',8,790],
  ['kolejka-wysylek','.dispatchRows tr:has([name=queueChoice])',7,941],
  ['szanse-lista-i-etapy','.dealList>section tbody tr',10,890],
  ['tryb-ciemny','.nightDesk tr[data-agenda-group]',12,945]
 ] as const
 for(const [route,selector,minimum,bottom] of lists){
  await page.goto('/f2/#/'+route)
  const rows=page.locator(selector)
  await expect(rows.nth(minimum-1)).toBeVisible()
  await page.evaluate(()=>document.fonts.ready)
  const bounds=await rows.evaluateAll((items,n)=>items.slice(0,n).map(item=>{
   const box=item.getBoundingClientRect()
   return {top:box.top,bottom:box.bottom}
  }),minimum)
  expect(bounds,route).toHaveLength(minimum)
  expect(bounds.at(-1)!.bottom,route).toBeLessThanOrEqual(bottom)
  for(const [i,row] of bounds.entries())if(i)expect(row.top,route).toBeGreaterThanOrEqual(bounds[i-1].bottom-1)
 }
 const detail=page.locator('.agendaContact')
 const last=page.locator('.nightDesk tr[data-agenda-group]').last()
 await expect(last.locator('.agendaName')).toHaveText('Florian Schmidt')
 await expect(last.locator('.agendaCompany')).toHaveText('Seehafen Bremen GmbH')
 await last.locator('[data-action^="agendaItem:"]').press('Enter')
 await expect(detail).toContainText('Florian Schmidt')
 await expect(detail).toContainText('Seehafen Bremen GmbH')
 await page.goto('/f2/#/dzisiaj')
 await expect(page.locator('tr.chosen [data-agenda]')).toHaveAttribute('data-agenda','11')
})

test('26 · obie tabele rozdzielają dzień i godzinę oraz czas utworzenia i transferu',async({page})=>{
 await page.setViewportSize({width:1587,height:991})
 await page.goto('/f2/#/kopie-zapasowe')
 const rows=page.locator('.pairArchive tr:has([aria-pressed=true])')
 await expect(rows.locator('td:first-child button')).toHaveText(['28.12.2026, 02:00','28.12.2026, 02:00'])
 await expect(rows.locator('td:nth-child(3)')).toHaveText(['28.12.2026, 02:06','28.12.2026, 02:04'])
 await page.locator('[data-action="pickPair:20261227"]').last().press('Enter')
 await page.reload()
 await expect(rows.locator('td:nth-child(3)')).toHaveText(['27.12.2026, 02:06','27.12.2026, 02:04'])
 await expect(page.locator('.pairSummary')).toContainText('CRM-20261227')
 await expect(page.locator('.pairSummary')).toContainText('EDGE-20261227')
})

test('22 · history shows the recorded permissions only for the selected change',async({page})=>{
 await page.goto('/f2/#/dziennik-audytu')
 const lists=page.locator('.changePair .auditGrants')
 await expect(lists).toHaveCount(2)
 await expect(lists.first().locator('.denied')).toHaveCount(5)
 await expect(lists.last().locator('.allowed')).toHaveText(['Tak · Firmy · odczyt'])
 await page.locator('.auditRelated button').filter({hasText:'Utworzenie konta Ewy'}).click()
 await page.reload()
 await expect(lists).toHaveCount(0)
 await expect(page.locator('.changePair')).toContainText('Aktywne konto')
})

test('10 · archive and objection retain independent dates without dating the generic address',async({page})=>{
 await page.clock.install({time:new Date('2025-01-21T11:00:00Z')})
 await page.goto('/f2/#/do-powiazania')
 await page.locator('[data-action=stop]').first().click()
 const facts=page.locator('.restrictionFacts')
 await expect(facts).toContainText('Brak daty')
 await page.clock.fastForward(86400000)
 await page.locator('[data-archive-contact]').click()
 await page.locator('[data-action=archivePerson]').click()
 await page.getByRole('link',{name:'← Blokady i archiwum'}).click()
 await page.locator('[data-action="pickBlock:archive"]').click()
 await expect(facts).toContainText('22.01.2025')
 await page.locator('[data-action="pickBlock:person"]').click()
 await page.reload()
 await expect(facts).toContainText('21.01.2025')
 await expect(facts).not.toContainText('22.01.2025')
})

test('07 · history displays Warsaw time across the year boundary after reload',async({page})=>{
 await page.clock.install({time:new Date('2025-12-31T23:15:00Z')})
 await page.goto('/f2/#/kontrola-importu-i-eksport')
 await page.locator('[data-action=process]').click()
 await page.reload()
 const time=page.locator('.importDesk section').first().locator('time')
 await expect(time).toHaveAttribute('datetime',/^2025-12-31T23:15:/)
 await expect(time).toContainText('01.01.2026')
 await expect(time).toContainText('00:15')
})

test('38 · pełny przedział godzin planu jest widoczny bez podpowiedzi także na telefonie',async({page})=>{
 await page.goto('/f2/#/kolejka-wysylek')
 const hours=page.locator('.weekPlan .planHours')
 for(const width of [320,390,720,980,1051,1200,1301,1440,1586,1920]){
  await page.setViewportSize({width,height:992})
  await expect(hours).toHaveText([...Array(4).fill('09:00–11:00'),'09:00–10:00'])
  const overflow=await hours.evaluateAll(nodes=>nodes.filter(node=>{
   const range=node.getBoundingClientRect(),box=node.closest('button')!.getBoundingClientRect()
   return range.left<box.left||range.right>box.right||range.bottom>box.bottom
  }).map(node=>node.textContent))
  expect(overflow,String(width)).toEqual([])
 }
 await page.goto('/f2/#/nadawcy-i-czas')
 await page.locator('[data-action=advanceDay]').click()
 await page.goto('/f2/#/kolejka-wysylek')
 await page.reload()
 await expect(hours.first()).toHaveText('—')
 await expect(hours.nth(1)).toHaveText('09:00–11:00')
})

test('27 · kontekst propozycji i opis dotyczą tylko bieżącej sprawy agendy',async({page})=>{
 await page.setViewportSize({width:1586,height:992})
 await page.goto('/f2/#/tryb-ciemny')
 const details=page.locator('.nightDesk>aside')
 const offer=details.locator('.agendaOffer')
 await expect(offer).toHaveText('Wdrożenie Marina Keeper')
 await expect(details.locator('.agendaContact')).toContainText('Ewa Lis')
 await expect(details.locator('.agendaDescription')).toContainText('piątek')
 await page.locator('[data-action="agendaItem:1"]').click()
 await page.reload()
 await expect(offer).toHaveCount(0)
 await expect(details.locator('.agendaDescription')).not.toContainText('piątek po 12:00')
 await page.locator('[data-action="agendaItem:0"]').click()
 await expect(offer).toHaveText('Wdrożenie Marina Keeper')
 await details.locator('[data-action=focusDailyNote]').click()
 await expect(details.locator('[name=agendaNote]')).toBeFocused()
})

import {test,expect} from '@playwright/test'
test('38 · zgodność okresu i skrzynki w wykresie, tabeli i CSV',async({page})=>{
 await page.goto('/f2/#/raporty-operacyjne')
 await page.locator('[name=opsDays]').selectOption('7 dni')
 const chart=page.locator('.volumes>div')
 await expect(chart).toHaveCount(7)
 const before=await chart.first().getAttribute('title')
 await page.locator('[name=sender]').selectOption('biuro@zespol.example')
 await page.reload()
 await expect(chart).toHaveCount(7)
 await expect(chart.first()).not.toHaveAttribute('title',before!)
 const csv=decodeURIComponent((await page.locator('.ops [download]').getAttribute('href'))!.split(',')[1]).split('\r\n')
 expect(csv).toHaveLength(9)
 await page.locator('.ops summary').click()
 const rows=await page.locator('.ops details tbody tr').evaluateAll(nodes=>nodes.map(tr=>Array.from(tr.querySelectorAll('td'),td=>td.textContent).join(';')))
 expect(csv.slice(1,-1)).toEqual(rows)
 const counts=[1,2,3,4].map(i=>rows.reduce((sum,row)=>sum+Number(row.split(';')[i]),0))
 const total=counts.reduce((sum,n)=>sum+n,0)
 expect(csv.at(-1)).toBe(['Razem',...counts].join(';'))
 const table=page.locator('.opsChart section table')
 await expect(table.locator('th')).toHaveText(['Rodzaj','Liczba','Udział'])
 const labels=['Przychodzące','Przyjęte','Odrzucone','Nieznane']
 for(const [i,count] of counts.entries()){
  const share=(100*count/total).toLocaleString('pl-PL',{maximumFractionDigits:1})+'%'
  const cells=table.locator('tbody tr').filter({hasText:labels[i]}).locator('td')
  await expect(cells).toHaveText([labels[i],String(count),share])
 }
 await expect(table.locator('tbody tr').last().locator('td')).toHaveText(['Razem',String(total),'100%'])
})

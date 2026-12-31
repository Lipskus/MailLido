import {test,expect} from '@playwright/test'

for(const [type,host,issue] of [
 ['SFTP','archiwum.example','odcisk klucza hosta'],
 ['FTPS','pliki.example','certyfikat FTPS'],
 ['S3','s3.example','Certyfikat niezgodny'],
 ['S3 zgodny','obiekty.example','Certyfikat niezgodny']
]){
 test('26 · '+type+' · bad host, partial transfer and recheck before retry',async({page})=>{
  const hit=(key:string)=>page.locator('[data-action="'+key+'"]:visible').click()
  const check=async(error?:string)=>{
   await hit('testStorage')
   if(error)await page.locator('dialog [name="'+error+'"]').check()
   await hit('runProbe')
  }
  const probe=page.locator('#backupProbe')
  await page.goto('/f2/#/kopie-zapasowe')
  await page.locator('[name=storage]').selectOption(type)
  await hit('save')
  await expect(probe).toHaveText('Cel niesprawdzony')
  await check('probeTrust')
  await expect(probe).toContainText(issue)
  await hit('makePair')
  await expect(page.locator('.pairSummary')).not.toContainText('DEMO-')
  await check('probeWrite')
  await expect(probe).toContainText('Pominięto odczyt')
  await check()
  await hit('makePair')
  await expect(page.locator('.pairSummary')).toContainText(host)
  await hit('partialTransfer')
  await check('probeRead')
  await hit('transferPair')
  await expect(page.locator('.pairSummary')).toContainText('Błąd transferu')
  await page.reload()
  await expect(probe).toContainText('Błąd odczytu')
  await check()
  await hit('transferPair')
  await expect(page.locator('.pairSummary')).not.toContainText('Błąd transferu')
  await expect(page.locator('.pairSummary')).toContainText('Nie sprawdzono')
  await expect(page.locator('.pairArchive [aria-pressed=true]')).toHaveCount(2)
 })
}

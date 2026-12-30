import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {createInterface} from 'node:readline'
import {test,expect} from '@playwright/test'

test('42 · real directory window protects two tabs, revoked rights and local drafts',async({page,context})=>{
 test.setTimeout(90000)
 const password=randomUUID()
 const server=spawn('../backend/.venv/bin/python',['tests/f3/policy_fixture.py'],{
  env:{...process.env,PILOT_PASSWORD:password},stdio:['ignore','pipe','inherit']
 })
 try{
  let origin
  for await(const line of createInterface({input:server.stdout})){
   if(line.startsWith('PILOT_URL=')){origin=line.slice(10);break}
  }
  expect(origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  const endpoint=origin+'/api/v2/contact-window/'
  const auth=async(action,username)=>{
   const {csrfToken}=await (await context.request.get(origin+'/api/v1/auth/csrf/')).json()
   const response=await context.request.post(origin+'/api/v1/auth/'+action+'/',{
    headers:{'X-CSRFToken':csrfToken},data:username?{username,password}:{}
   })
   expect(response.ok()).toBeTruthy()
  }
  await auth('login','owner')
  const peer=await context.newPage()
  const open=async tab=>{
   await tab.goto(origin+'/f2/#/organizacja-i-zespol')
   await tab.locator('[data-action=contactPeriod]').click()
   await expect(tab.locator('dialog [name=contactDays]')).toBeEnabled()
  }
  const save=async(tab,value,status)=>{
   await tab.locator('dialog [name=contactDays]').fill(String(value))
   const response=tab.waitForResponse(r=>r.url()===endpoint&&r.request().method()==='PUT')
   await tab.locator('[data-action=savePeriod]').click()
   expect((await response).status()).toBe(status)
  }
  await open(page)
  await open(peer)
  await save(page,21,200)
  await expect(page.locator('[data-action=contactPeriod]')).toContainText('21 dni')
  await save(peer,28,409)
  await expect(peer.locator('dialog [role=alert]')).toContainText('innej karcie')
  await expect(peer.locator('dialog [name=contactDays]')).toHaveValue('28')
  await peer.getByText('Pobierz bieżące ustawienia').click()
  await expect(peer.locator('dialog [name=contactDays]')).toHaveValue('21')
  await save(peer,28,200)
  expect(await (await context.request.get(endpoint)).json()).toEqual({days:28,revision:3})
  await open(page)
  await auth('logout')
  await auth('login','viewer')
  await save(page,35,403)
  await expect(page.locator('dialog [role=alert]')).toContainText('Brak prawa')
  await auth('logout')
  await auth('login','owner')
  expect(await (await context.request.get(endpoint)).json()).toEqual({days:28,revision:3})
 }finally{server.kill()}
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {intervals,conflicts} from '../../public/crm/ical.js'

const event=(from,to,extra='')=>['BEGIN:VEVENT','DTSTART'+from,'DTEND'+to,extra,'END:VEVENT'].join('\r\n')
const calendar=(...events)=>['BEGIN:VCALENDAR',...events,'END:VCALENDAR'].join('\r\n')
const warsaw=';TZID=Europe/Warsaw:'
const busy=event(':20270115T090000Z',':20270115T100000Z','SUMMARY:private')

test('skip cancellations and transparent blocks and deduplicate by interval',()=>{
 const slots=intervals(calendar(busy,busy,event(':20270116T090000Z',':20270116T100000Z','STATUS:CANCELLED'),event(':20270117T090000Z',':20270117T100000Z','TRANSP:TRANSPARENT')))
 assert.deepEqual(slots,[['2027-01-15T09:00:00.000Z','2027-01-15T10:00:00.000Z']])
})
test('resolve Warsaw offsets on both sides of daylight saving time',()=>{
 const slots=intervals(calendar(event(warsaw+'20270328T013000',warsaw+'20270328T033000')))
 assert.deepEqual(slots,[['2027-03-28T00:30:00.000Z','2027-03-28T01:30:00.000Z']])
 for(const date of ['20270328','20271031']){
  assert.throws(()=>intervals(calendar(event(warsaw+date+'T023000',warsaw+date+'T040000'))))
 }
})
test('a calendar may not conflict with itself or a touching interval',()=>{
 const a={id:1,slots:intervals(calendar(busy))}
 const b={id:2,name:'B',slots:intervals(calendar(event(':20270115T080000Z',':20270115T090000Z'),event(':20270115T100000Z',':20270115T101500Z')))}
 assert.equal(conflicts(a,[a,b]).size,0)
 const c={id:3,name:'C',slots:intervals(calendar(event(':20270115T093000Z',':20270115T094500Z')))}
 const d={...c,id:4,name:'D'}
 const hits=conflicts(a,[a,b,c,d])
 assert.equal(hits.size,1)
 assert.deepEqual(hits.get(a.slots[0]),['C','D'])
})
test('reject invalid dates, reversed intervals, recurrence and excessive input',()=>{
 for(const bad of [event(':20270230T100000Z',':20270304T120000Z'),event(':20270101T120000Z',':20270101T100000Z'),busy.replace('SUMMARY:private','RRULE:FREQ=DAILY')]){
  assert.throws(()=>intervals(calendar(busy,bad)))
 }
 const at=n=>':'+new Date(Date.UTC(2027,0,1,0,n)).toISOString().replaceAll(/[-:]/g,'').replace('.000','')
 const entries=Array.from({length:501},(_,n)=>event(at(n),at(n+1)))
 assert.throws(()=>intervals(calendar(...entries)))
 assert.equal(intervals(calendar(...entries.slice(0,500))).length,500)
})

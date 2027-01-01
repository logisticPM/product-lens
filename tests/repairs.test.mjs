import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {apply} from '../index.mjs'
import {repairs} from '../repairs.mjs'

function setup(t) {
  let tool
  apply({on:(_,close)=>t.after(close),tools:{register:x=>tool=x}})
  const spec=JSON.parse(readFileSync(new URL('../examples/panels.json',import.meta.url))).checkout
  const run=(args,id='local')=>tool.execute(args,{agent:{id}})
  const fix=(id,patch,user)=>run({id,fixes:JSON.stringify(patch)},user)
  return {spec,run,fix}
}

test('partial corrections keep the original values and never invent missing money',async t=>{
  const {spec,run,fix}=setup(t)
  const input=structuredClone(spec)
  input.orders[0].coupon='N/A'
  input.orders[2].qty='?'
  const ticket=await run({spec:JSON.stringify(input)})
  assert.equal(ticket.status,'needs_input')
  const patch={'orders[2].qty':'33'}
  await assert.rejects(fix(ticket.id,patch,'another'))
  await assert.rejects(fix(ticket.id,{...patch,'orders[1].price':'USD 2'}))
  const next=await fix(ticket.id,patch)
  assert.equal(next.status,'needs_input')
  assert.deepEqual(next.fields.map(f=>f.path),['orders[0].coupon'])
  await assert.rejects(fix(ticket.id,patch))
  await assert.rejects(fix(next.id,{'orders[0].coupon':756}))
  const money={'orders[0].coupon':'USD 7.56'}
  const opened=await fix(next.id,money)
  await assert.rejects(fix(next.id,money))
  const {origin,hash}=new URL(opened.url)
  const res=await fetch(origin+'/lens',{method:'POST',headers:{origin,'content-type':'application/json'},
    body:JSON.stringify({token:hash.slice(1),action:'view'})})
  spec.orders[0].coupon=756
  spec.orders[2].qty=33
  assert.deepEqual((await res.json()).spec,spec)
})

test('expired repairs and ambiguous requests fail closed',async t=>{
  const {spec,run}=setup(t)
  spec.orders[0].qty='?'
  const store=repairs(0)
  const {id}=store.issue('local',spec)
  assert.throws(()=>store.apply('local',id,{'orders[0].qty':1},()=>true))
  await assert.rejects(run({spec:JSON.stringify(spec),fixes:'{}'}))
  await assert.rejects(run({id,actual:'[]',fixes:'{}'}))
})

test('a unique checkout retry preserves bounds, independent previews remain independent',async t=>{
  const {spec,run}=setup(t)
  const bad=structuredClone(spec)
  for (const c of bad.controls) if(c.key==='percent'){ c.max=70; c.value=null }
  const send=(input,extra={},user)=>run({spec:JSON.stringify(input),...extra},user)
  const ticket=await send(bad)
  assert.equal(ticket.status,'needs_input')
  assert.equal((await send(spec,{fresh:true})).note,undefined)
  assert.equal((await send(spec,{},'other')).note,undefined)
  const changed=structuredClone(spec)
  changed.orders[0].qty++
  assert.equal((await send(changed)).note,undefined)
  const retry=await send(spec)
  assert.match(retry.note,/bounds/)
  const {origin,hash}=new URL(retry.url)
  const res=await fetch(origin+'/lens',{method:'POST',headers:{origin,'content-type':'application/json'},
    body:JSON.stringify({token:hash.slice(1),action:'view'})})
  assert.equal((await res.json()).spec.controls.find(c=>c.key==='percent').max,70)
  assert.equal((await send(spec)).note,undefined)
})

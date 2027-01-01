import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {apply} from '../index.mjs'

const fixtures=JSON.parse(readFileSync(new URL('../examples/panels.json',import.meta.url)))
async function setup(t,kind='checkout'){
  let tool
  apply({on:(_,close)=>t.after(close),tools:{register:x=>tool=x}})
  const run=(args,id='demo')=>tool.execute(args,{agent:{session:{id}}})
  const open=()=>run({spec:JSON.stringify(fixtures[kind])})
  const original=await open()
  const revise=(changes,id=original.id,user)=>run({id,changes:JSON.stringify(changes)},user)
  return {original,open,run,revise}
}
async function post({url},action,value){
  const {origin,hash}=new URL(url)
  const res=await fetch(origin+'/lens',{method:'POST',headers:{origin,'content-type':'application/json'},
    body:JSON.stringify({token:hash.slice(1),action,value})})
  assert.equal(res.status,200)
  return res.json()
}
const selected={minimum:9,percent:15,stack:true}
test('revisions use real selections, preserve orders and require fresh confirmation',async t=>{
  const {original,run,revise}=await setup(t)
  await assert.rejects(revise({minimum:7}))
  await post(original,'confirm',selected)
  const first=await run({id:original.id})
  first.selected.stack=false
  const next=await revise({minimum:7})
  assert.deepEqual(next.receipt.changed,['minimum'])
  assert.deepEqual(next.receipt.controls,{...selected,minimum:7})
  const {spec}=await post(next,'view')
  assert.deepEqual(spec.orders,fixtures.checkout.orders)
  assert.deepEqual(Object.fromEntries(spec.controls.map(c=>[c.key,c.value])),next.receipt.controls)
  assert.equal((await run({id:next.id})).status,'pending')
  await post(next,'confirm',{...selected,minimum:8})
  await assert.rejects(revise({stack:false}),/Stale/)
  assert.deepEqual((await run({id:original.id})).selected,selected)
  const last=await revise({stack:false},next.id)
  assert.deepEqual(last.receipt.controls,{minimum:8,percent:15,stack:false})
})

test('one writer wins, cancellation releases the parent and independent creation stays available',async t=>{
  const {original,open,revise}=await setup(t,'layout')
  await post(original,'confirm',{width:222})
  const both=await Promise.allSettled([revise({width:240}),revise({width:250})])
  assert.equal(both.filter(x=>x.status==='fulfilled').length,1)
  const next=both.find(x=>x.status==='fulfilled').value
  assert.notEqual((await open()).id,next.id)
  await post(next,'cancel')
  assert.equal((await revise({width:220})).status,'pending')
})

test('reject cross-session access, unexpected fields, invalid types and mixed operations',async t=>{
  const {original,run,revise}=await setup(t)
  await post(original,'confirm',selected)
  for(const patch of [{},{stack:1},{width:121},{percent:101},{minimum:0},{orders:[]},{constructor:2},[]])
    await assert.rejects(revise(patch))
  await assert.rejects(revise({stack:false},original.id,'other'))
  await assert.rejects(run({id:original.id,changes:'{"stack":false}',actual:'[]'}))
  await assert.rejects(run({id:original.id,changes:'{"stack":false}',fixes:'{}'}))
  assert.equal((await revise({stack:false})).status,'pending')
})

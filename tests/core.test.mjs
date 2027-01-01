import test from 'node:test'
import assert from 'node:assert/strict'
import {serve,prepare} from '../lens.mjs'
const sample = {title:'Shipping',keep:[{input:'$60',expected:'Free'}],scenes:[
  {input:' $60 ',current:'Free',options:['A','B','C']},
  {input:'$45',current:'$5',options:['A','A']},
  {input:'$55 minus $10',current:'$5',options:['Free','$5']}
]}
test('skip pinned and duplicate outcomes',()=>{
  assert.equal(prepare(sample).input,'$55 minus $10')
  assert.throws(()=>prepare({...sample,scenes:sample.scenes.slice(0,2)}))
})
for (const action of ['confirm','cancel']) test(action,async t=>{
  const s = await serve()
  t.after(()=>s.close())
  const {id,url} = s.open('me',sample)
  const {origin,hash} = new URL(url)
  const post = (op,token=hash.slice(1),from=origin) => fetch(origin+'/lens',{method:'POST',headers:{origin:from,'content-type':'application/json'},body:JSON.stringify({token,action:op,value:'$2 运费'})})
  assert.throws(()=>s.read('other',id))
  assert.equal((await post(action,id)).status,400)
  assert.equal((await post(action,undefined,'https://other.example')).status,400)
  assert.equal(s.read('me',id).status,'pending')
  assert.ok((await post(action)).ok)
  assert.equal((await post(action)).status,400)
  if (action==='confirm') {
    assert.equal(s.read('me',id,['$2 运费','Free']).status,'matched')
    assert.equal(s.read('me',id,['$2 运费','$5']).mismatches[0].input,'$60')
  } else assert.equal(s.read('me',id).status,'cancelled')
})
test('expiry',async t=>{
  const s = await serve(0)
  t.after(()=>s.close())
  assert.throws(()=>s.read('me',s.open('me',sample).id))
})
import {panel,observe} from '../panels.mjs'
import {readFileSync} from 'node:fs'
const fixtures=JSON.parse(readFileSync(new URL('../examples/panels.json',import.meta.url)))
for(const [kind,raw] of Object.entries(fixtures))test(kind+' is lossless through the HTTP and DSH boundary',async t=>{
  const s=await serve()
  t.after(()=>s.close())
  const {id,url}=s.open('agent',raw)
  const {origin,hash}=new URL(url)
  const value=Object.fromEntries(raw.controls.map(c=>[c.key,c.value]))
  const post=(action,value)=>fetch(origin+'/lens',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({token:hash.slice(1),action,value})})
  assert.equal((await post('confirm',{...value,extra:true})).status,400)
  const live=(await (await post('preview',value)).json()).live
  assert.equal(s.read('agent',id).status,'pending')
  assert.deepEqual(live,observe(panel(raw),value))
  assert.ok((await post('confirm',value)).ok)
  const result=s.read('agent',id)
  assert.deepEqual(JSON.parse(JSON.stringify(result)),result)
  assert.deepEqual(result.selected,value)
})
test('reject out of bounds, injected keys and invalid input',()=>{
  assert.throws(()=>observe(panel(fixtures.layout),{width:-1}))
  assert.throws(()=>observe(panel(fixtures.checkout),{minimum:1,percent:15,stack:'true'}))
  assert.throws(()=>panel({...fixtures.layout,controls:[{key:'__proto__'}]}))
  assert.throws(()=>observe(panel(fixtures.copy),{result:' '}))
})

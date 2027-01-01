import {checkout} from './examples/shop.mjs'

const bounds = {width:[100,500],minimum:[1,100],percent:[0,100]}
function ok(x) { if (!x) throw Error('Invalid panel. Check preview, keys, integer bounds, orders or choices.') }
function label(x,n=120) {
  ok(typeof x==='string' && x.trim() && x.length<=n)
  return x
}
function int(x,min,max) { ok(Number.isInteger(x) && x>=min && x<=max); return x }

export function panel({title,input,preview,controls,orders}) {
  const keys = new Map([['layout',['width']],['checkout',['minimum','percent','stack']],['copy',['result']]]).get(preview)
  ok(keys && Array.isArray(controls) && controls.length===keys.length)
  const seen = new Set()
  const items = controls.map(({key,label:name,type,min,max,value,choices})=>{
    ok(keys.includes(key) && !seen.has(key))
    seen.add(key)
    const c = {key,label:label(name),type,value}
    if (key==='result') {
      ok(['cards','select'].includes(type) && Array.isArray(choices) && choices.length>=2 && choices.length<=4)
      c.choices = choices.map(x=>label(x,800))
      ok(new Set(c.choices).size===choices.length && choices.includes(value))
    } else if (key==='stack') {
      ok(['toggle','select'].includes(type) && typeof value==='boolean')
    } else {
      ok(['range','number'].includes(type))
      const [low,high] = bounds[key]
      c.min=int(min,low,high-1)
      c.max=int(max,min+1,high)
      int(value,min,max)
    }
    return c
  })
  const s={title:label(title),input:label(input,800),preview,controls:items}
  if (preview==='checkout') {
    ok(Array.isArray(orders) && orders.length>=2 && orders.length<=8)
    s.orders=orders.map(o=>({qty:int(o.qty,1,1000),price:int(o.price,1,1000000),coupon:int(o.coupon,0,1000000)}))
  }
  return s
}

export function observe(s,values) {
  ok(values && typeof values==='object' && Object.keys(values).length===s.controls.length)
  const selected={}
  const original={}
  for (const c of s.controls) {
    const x=values[c.key]
    original[c.key]=c.value
    if(c.key==='stack') ok(typeof x==='boolean')
    else if(c.key==='result') label(x,800)
    else int(x,c.min,c.max)
    selected[c.key]=x
  }
  const rows=s.orders?.map(o=>({...o,before:checkout(original,o),after:checkout(selected,o)}))
  return {preview:s.preview,selected,...(rows ? {rows} : {})}
}

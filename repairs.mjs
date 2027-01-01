import {isDeepStrictEqual} from 'node:util'
import {randomUUID} from 'node:crypto'

// Only these server-generated paths can be changed. Never infer missing amounts.
function validate(ok) {
  if (!ok) throw Error('Fix only the listed fields with their specified units')
}
function repairFields(spec) {
  const {preview,controls,orders}=spec ?? {}
  if (!['layout','checkout'].includes(preview) || !Array.isArray(controls) || controls.length>3) return []
  const required=preview==='layout'?['width']:['minimum','percent','stack']
  if (required.length!==controls.length || !required.every(key=>controls.some(c=>c?.key===key))) return []
  if (preview==='checkout' && (!Array.isArray(orders) || orders.length<2 || orders.length>8 || orders.some(o=>!o || typeof o!=='object' || Array.isArray(o)))) return []
  const fields=[]
  function add(target,key,path,rule,accept) {
    if (accept(target[key])) return
    const money=key==='price'||key==='coupon'
    function decode(value) {
      if (!money && key === 'qty' && typeof value === 'string' && /^(?:0|[1-9][0-9]*)$/.test(value)) value = Number(value)
      if (money) {
        validate(typeof value==='string' && /^(?:USD [0-9]{1,5}(?:\.[0-9]{1,2})?|cents [0-9]{1,7})$/.test(value))
        const [unit,amount]=value.split(' ')
        const [whole,part='']=amount.split('.')
        value=unit==='USD'?Number(whole)*100+Number(part.padEnd(2,'0')):Number(whole)
      }
      validate(accept(value))
      return value
    }
    const source=money?'Copy the original '+(key==='coupon'?'coupon amount':'unit price')+' with unit as "USD <amount>" or "cents <integer>"':rule
    fields.push({path,rule:source,decode,set:value=>{target[key]=value}})
  }
  const integer=(min,max)=>n=>Number.isInteger(n)&&min<=n&&n<=max
  for (const c of controls) {
    if (c?.key==='stack') add(c,'value','stack.value','boolean',v=>typeof v==='boolean')
    for (const [key,low,high] of [['percent',0,100],['minimum',1,100],['width',100,500]]) {
      if (c?.key!==key) continue
      for (const prop of ['min','max','value']) {
        add(c,prop,key+'.'+prop,'integer '+low+'..'+high,integer(low,high))
      }
    }
  }
  if (preview==='checkout' && Array.isArray(orders) && orders.length<=8) {
    for (const [i,o] of orders.entries()) {
      if (!o || typeof o!=='object' || Array.isArray(o)) return []
      for (const [key,min,max,unit] of [['qty',1,1000,'items'],['price',1,1000000,'cents per item'],['coupon',0,1000000,'cents']]) {
        add(o,key,'orders['+i+'].'+key,'integer '+min+'..'+max+' '+unit,integer(min,max))
      }
    }
  }
  return new Set(fields.map(f=>f.path)).size===fields.length ? fields : []
}


export function repairs(ttl) {
  const tickets = new Map()
  const purge = () => {
    for (const [id, record] of tickets) if (record.expires <= Date.now()) tickets.delete(id)
  }
  function issue(owner, spec, expires = Date.now()+ttl) {
    purge()
    const fields = repairFields(spec).map(({path,rule})=>({path,rule}))
    if (!fields.length || tickets.size >= 32) return
    const id = randomUUID()
    tickets.set(id,{owner,spec,expires})
    return {status:'needs_input',id,fields,
      instruction:'Use id and fixes. Supply only verified values. Ask for missing data. No preview has been created.'}
  }
  return {
    issue, purge,
    // A model may retry with a rebuilt checkout instead of sending fixes.
    // Reuse only a unique value-only repair in this session. Explicit fresh
    // requests and unrelated previews never inherit pending data.
    retry(owner,input,open) {
      purge()
      if (input?.preview!=='checkout' || !Array.isArray(input.controls)) return
      const candidates = [...tickets].filter(([,t])=>t.owner===owner && t.spec.preview==='checkout')
      if (candidates.length!==1) return
      const [id,ticket] = candidates[0]
      const draft = structuredClone(ticket.spec)
      const fields = repairFields(draft)
      if (!fields.every(f=>f.path.endsWith('.value'))) return
      if (draft.controls.length!==input.controls.length) return
      const normalized = structuredClone(input)
      for (const field of fields) {
        const index = draft.controls.findIndex(c=>c.key+'.value'===field.path)
        const replacement = normalized.controls[index]
        if (!replacement || replacement.key!==draft.controls[index].key) return
        try { field.set(field.decode(replacement.value)) } catch { return }
        if (replacement.key!=='stack') {
          replacement.min=draft.controls[index].min
          replacement.max=draft.controls[index].max
        }
      }
      if (!isDeepStrictEqual(draft,normalized)) return
      const result=open(owner,draft)
      tickets.delete(id)
      return {...result,note:'Retained the original checkout bounds during repair. Use fresh with spec for an independent preview.'}
    },
    clear:()=>tickets.clear(),
    apply(owner,id,values,open) {
      purge()
      const record = tickets.get(id)
      validate(record && record.owner === owner)
      validate(values && typeof values==='object' && !Array.isArray(values) && Object.keys(values).length)
      // Validate a copy before consuming the ticket, including mixed valid/invalid patches.
      const draft = structuredClone(record.spec)
      const fields = repairFields(draft)
      for (const [path,value] of Object.entries(values)) {
        const field = fields.find(f=>f.path===path)
        validate(field)
        field.set(field.decode(value))
      }
      const remaining = repairFields(draft)
      if (!remaining.length) {
        const result = open(owner,draft)
        tickets.delete(id)
        return result
      }
      tickets.delete(id)
      return issue(owner,draft,record.expires)
    }
  }
}

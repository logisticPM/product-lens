import {repairs} from './repairs.mjs'
import http from 'node:http'
import {panel,observe} from './panels.mjs'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'

function check(ok) {
  if (!ok) throw Error('Invalid or expired Lens request')
}
function field(s, max = 800) {
  check(typeof s === 'string' && s.trim() && s.length <= max)
  return s
}
export function prepare({title, keep = [], scenes}) {
  check(Array.isArray(keep) && keep.length <= 6 && Array.isArray(scenes) && scenes.length <= 8)
  const known = keep.map(k => ({input: field(k.input), expected: field(k.expected)}))
  const key = s => s.trim().toLowerCase().replace(/\s+/g,' ')
  const seen = new Set(known.map(k => key(k.input)))
  check(seen.size === known.length)
  let best
  for (const s of scenes) {
    const input = field(s.input)
    if (seen.has(key(input))) continue
    check(Array.isArray(s.options) && s.options.length <= 4)
    const options = [...new Set(s.options.map(x => field(x).trim()))]
    if (options.length >= 2 && (!best || best.options.length < options.length))
      best = {input, current: field(s.current), options}
  }
  if (!best) throw Error('No new distinct alternatives. Skip the Lens or supply a different case.')
  return {title:field(title,140),keep:known,...best}
}

export async function serve(ttl = 1800000) {
  const fixes = repairs(ttl)
  const records = new Map()
  const files = new Map(['index.html','style.css','ui.js','panel.js'].map((name,i) =>
    [i ? '/'+name : '/', [ ['text/html','text/css'][i] ?? 'text/javascript', readFileSync(new URL('./ui/'+name,import.meta.url)) ]]))
  function lookup(id) {
    const r = records.get(id)
    check(r && r.expires > Date.now())
    return r
  }
  const server = http.createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    try {
      check(req.headers.host === host)
      if (req.method === 'GET' && files.has(req.url)) {
        const [mime,body] = files.get(req.url)
        res.setHeader('Content-Type',mime+'; charset=utf-8')
        return res.end(body)
      }
      check(req.method === 'POST' && req.url === '/lens' && req.headers.origin === origin && req.headers['content-type'] === 'application/json')
      let size = 0
      const chunks = []
      for await (const chunk of req) {
        check((size += chunk.length) <= 16384)
        chunks.push(chunk)
      }
      const {token,action,value} = JSON.parse(Buffer.concat(chunks).toString())
      const r = lookup(token)
      check(token !== r.id)
      let live
      if (action !== 'view') {
        check(r.status === 'pending')
        if (action === 'preview' && r.spec.preview) {
          live = observe(r.spec,value)
        } else if (action === 'confirm') {
          r.expected = r.spec.preview ? observe(r.spec,value) : field(value)
          r.status = 'confirmed'
        } else {
          check(action === 'cancel')
          r.status = 'cancelled'
        }
      }
      res.setHeader('Content-Type','application/json')
      res.end(JSON.stringify(live ? {live} : {id:r.id,status:r.status,spec:r.spec,expected:r.expected}))
    } catch {
      res.writeHead(400).end('Unavailable')
    }
  })
  await new Promise((resolve,reject) => server.once('error',reject).listen(0,'127.0.0.1',resolve))
  const host = '127.0.0.1:'+server.address().port
  const origin = 'http://'+host
  const purge = () => { fixes.purge(); for (const [k,r] of records) if (r.expires <= Date.now()) records.delete(k) }
  const timer = setInterval(purge,60000)
  timer.unref()
  return {
    requestRepair: fixes.issue,
    retry(owner,input) { return fixes.retry(owner,input,this.open) },
    repair(owner,id,patch) { return fixes.apply(owner,id,patch,this.open) },
    open(owner,spec) {
      purge()
      check(owner && records.size < 128)
      const id = randomUUID(), token = randomUUID()
      const r = {id,owner,spec:spec.preview ? panel(spec) : prepare(spec),status:'pending',expires:Date.now()+ttl}
      records.set(id,r)
      records.set(token,r)
      return {status:'pending',id,url:origin+'/#'+token}
    },
    revise(owner,id,changes) {
      const parent = lookup(id)
      check(parent.id===id && parent.owner===owner && parent.status==='confirmed')
      check(['layout','checkout'].includes(parent.spec.preview))
      check(changes && typeof changes==='object' && !Array.isArray(changes))
      const selected = parent.expected.selected
      const keys = Object.keys(changes)
      check(keys.length && keys.every(k=>Object.hasOwn(selected,k)))
      const prior = parent.child && records.get(parent.child)
      if (prior?.status==='confirmed') throw Error('Stale revision. Use the latest confirmed panel.')
      if (prior?.status==='pending' && prior.expires>Date.now())
        throw Error('A revision is pending. Confirm or cancel it before retrying.')
      const next = structuredClone(parent.spec)
      const values = {...selected,...changes}
      observe(next,values)
      for (const control of next.controls) control.value = values[control.key]
      // Synchronous validation and publication prevent competing drafts.
      const result = this.open(owner,next)
      parent.child = result.id
      return {...result,receipt:{from:id,changed:keys.filter(k=>values[k]!==selected[k]),controls:values}}
    },
    read(owner,id,actual) {
      const r = lookup(id)
      check(owner === r.owner && id === r.id)
      if (r.status !== 'confirmed') return {status:r.status}
      if (r.spec.preview) {
        check(actual===undefined)
        return {status:r.status,input:r.spec.input,...structuredClone(r.expected),scope:'Apply selected settings only. For copy infer a reusable instruction from the edited example. Independently verify in the project.'}
      }
      const examples = [{input:r.spec.input,expected:r.expected},...r.spec.keep]
      if (actual === undefined) return {status:r.status,scope:'Examples only. Do not assume a global rule.',examples}
      check(Array.isArray(actual) && actual.length === examples.length && actual.every(v => typeof v === 'string'))
      const mismatches = examples.filter((x,i) => x.expected !== actual[i])
      return {status:mismatches.length ? 'mismatch' : 'matched',source:'agent-reported outputs',mismatches}
    },
    close() { clearInterval(timer); fixes.clear(); records.clear(); server.close(); server.closeAllConnections() }
  }
}

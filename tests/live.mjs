// Opt-in, metered integration test. No project files outside the example are passed to the model.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdtempSync,copyFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import * as plugin from '../index.mjs'
import {app} from '../examples/app.mjs'
import {panel} from '../panels.mjs'

export async function exercise({auth,bin,playwright,root=tmpdir(),tasks=['layout','checkout','copy']}) {
  const {chromium}=await import(pathToFileURL(resolve(playwright)))
  const req=createRequire(resolve(bin))
  const {Context}=req('@deepseek-ai/cordis')
  const ds=n=>req('@deepseek-ai/dsh-'+n)
  const {DeepSeekAdapter,resolveAdapterOptions}=ds('llm-deepseek')
  const {LlmAdapter,createUserMessage}=ds('llm')
  const model='deepseek-flash'
  const user=randomUUID()
  const adapter=new DeepSeekAdapter({options:()=>resolveAdapterOptions({}),resolveUserId:()=>user,prepareExtensions:async()=>({fields:{},accept:async()=>{}}),resolveAuth:auth})
  const dir=mkdtempSync(join(root,'lens-run-'))
  console.log('Run folder',dir)
  const notes='Rae sent the draft. Bo is waiting for a quote. No launch date was agreed.'
  const intents={
    layout:'The notebook navigation takes too much space. Let me adjust it visually.',
    checkout:'I want to reward larger baskets but I am unsure when, how much or whether coupons should combine. Let me see the totals as I adjust.',
    copy:'My team recaps are hard to scan. Let me try different ways of reading them and edit one. Notes: '+notes
  }
  const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
  const page=await browser.newPage({viewport:{width:1200,height:950}})
  page.setDefaultTimeout(6000)
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
  let failed=false
  for(const task of tasks) {
    const ctx=new Context()
    const file=join(dir,task+'.json')
    copyFileSync(new URL('../examples/settings.json',import.meta.url),file)
    const read=()=>JSON.parse(readFileSync(file,'utf8'))
    const before=read()
    const report={task,model,calls:0,tools:[],usage:[],verified:false}
    let opened,confirmed,h,saved=false,revision
    async function* stream(messages,tools) {
      assert.ok(++report.calls<=(opened?11:3),'model budget')
      const opts={messages,tools,provider:'deepseek',model,maxTokens:1800,reasoningEffort:'off',signal:AbortSignal.timeout(80000)}
      for await (const e of adapter.stream(opts)) {
        if(e.type==='usage') report.usage.push(e.usage)
        if(e.type==='error') console.error('provider error',e.error?.code)
        yield e
      }
    }
    async function generate(prompt) {
      let output=''
      for await(const e of stream([createUserMessage({content:[{type:'text',text:prompt}],source:{kind:'user'}})],[]))
        if(e.type==='text-delta')output+=e.text
      assert.ok(output.trim())
      return output
    }
    try {
      for(const name of ['llm','session-store','session-data-persisted','session-projection','system-prompt','tools','tool-registry-native','agent','agent-loop']){
        const p=ds(name)
        await ctx.plugin(p.default??p,name==='agent-loop'?{maxParallelToolCalls:1}:{})
      }
      await ctx.plugin(plugin,{})
      class Relay extends LlmAdapter {
        async *stream(o) {
          try { yield* stream(o.messages,o.tools) }
          catch(e){console.error('stream',e.name,e.code,String(e.message).replace(/sk-[\w-]+/g,'***').slice(0,160));throw e}
        }
      }
      ctx.llm.registerAdapter(['deepseek'],new Relay())
      const lens=ctx.tools.get('product_lens'), execute=lens.execute.bind(lens)
      lens.execute=async (args,exec)=>{
        report.tools.push('product_lens')
        const r=await execute(args,exec)
        if (r.url && args.changes !== undefined) {
          assert.ok(saved && confirmed && task==='checkout')
          revision=r
          return {...r,url:'[link delivered locally]'}
        }
        if(r.url){
          const s=panel(JSON.parse(args.spec))
          assert.equal(s.preview,task)
          if(task!=='copy')assert.deepEqual(Object.fromEntries(s.controls.map(c=>[c.key,c.value])),before[task])
          report.spec=s
          opened=r
          return {...r,url:'[link delivered locally]'}
        }
        if(r.status==='confirmed'&&args.id===opened?.id) confirmed=r
        return r
      }
      ctx.tools.register(ds('tools').defineTool({
        name:'write_settings',host:'independent',description:'Write the current section of settings.json after product_lens confirmation. For copy write {"instruction":"..."} with a reusable generation policy. For other sections write selected exactly.',
        parameters:{json:{type:'string',required:true,description:'JSON text of this section only'}},
        output:{schema:{type:'object',properties:{},additionalProperties:true},render:(_,v)=>[{type:'text',text:JSON.stringify(v)}]},
        async execute({json}) {
          report.tools.push('write_settings')
          assert.ok(confirmed && !saved)
          const change=JSON.parse(json)
          if(task==='copy'){
            assert.deepEqual(Object.keys(change),['instruction'])
            assert.ok(typeof change.instruction==='string' && change.instruction.trim() && change.instruction.length<=1200 && !/Rae|Bo\b/.test(change.instruction))
          } else assert.deepEqual(change,confirmed.selected)
          writeFileSync(file,JSON.stringify({...before,[task]:change},null,2))
          saved=true
          return {saved:true}
        }
      }))
      h=await ctx.agents.create({sessionId:randomUUID(),agentOptions:{provider:'deepseek',model}})
      async function turn(prompt){
        await h.agent.followup(createUserMessage({content:[{type:'text',text:prompt}],source:{kind:'user'}}))
        await h.agent.whenIdle()
        console.log(task,report.calls,report.tools)
      }
      const extra=task==='checkout'?readFileSync(new URL('../examples/shop.mjs',import.meta.url),'utf8'):task==='layout'?'Sidebar capped at 45% of viewport.':''
      await turn(intents[task]+' Use the interactive product_lens preview format. Design the controls yourself in English. Current settings.json section '+task+' = '+JSON.stringify(before[task])+'. '+extra+' Open once then stop. The test host handles links and verification.')
      if(!opened)await turn('Open product_lens now with preview '+task+' and valid controls using exact current settings, no scenes.')
      assert.ok(opened,'No interactive preview')
      await page.goto(opened.url)
      await page.waitForSelector('#panel:visible')
      const s=report.spec
      const set=async (key,n)=>page.locator('#'+key).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},n)
      if(task==='layout'){
        const grip=await page.locator('aside button').boundingBox()
        await page.mouse.move(grip.x+4,grip.y+8)
        await page.mouse.down()
        await page.mouse.move(grip.x-50,grip.y+8,{steps:6})
        await page.mouse.up()
        report.width=Number(await page.inputValue('#width'))
        assert.ok(report.width<260)
        assert.equal((await page.locator('aside').boundingBox()).width,report.width)
      } else if(task==='checkout'){
        for(const c of s.controls){
          if(c.key==='stack') {
            if(c.type==='toggle')await page.check('#stack')
            else await page.selectOption('#stack','true')
          }else await set(c.key,Math.max(c.min,Math.min(c.max,c.key==='percent'?15:8)))
        }
        await page.waitForSelector('#confirm:enabled')
        report.totals=await page.locator('tr td:last-child').allTextContents()
        assert.ok(await page.locator('tr.changed').count()>0)
      } else {
        const choice=s.controls[0].choices.find(v=>v!==s.controls[0].value)
        if(s.controls[0].type==='cards')await page.getByRole('button',{name:choice,exact:true}).click()
        else await page.selectOption('.options',choice)
        assert.equal(await page.inputValue('#result'),choice)
        const edit='Done: Rae sent the draft.\nPending: Bo is waiting for a quote. No launch date agreed.'
        await page.fill('#result',edit)
        assert.equal(await page.locator('.preview').textContent(),edit)
        report.edit=edit
      }
      await page.screenshot({path:join(dir,task+'.png'),fullPage:true})
      await page.click('#confirm')
      await page.waitForSelector('#done:visible')
      await turn('Continue with product_lens id '+opened.id+'. Collect then call write_settings now. Preserve exact headings for edited text. The host tests after your turn.')
      if(!saved) await turn('Please collect the confirmed result and use write_settings with only this section now.')
      assert.ok(saved && confirmed)
      report.selected=confirmed.selected
      const current=read()
      for(const key of Object.keys(before)) if(key!==task)assert.deepEqual(current[key],before[key])
      const project=app(file)
      if(task==='layout'){
        await page.goto('data:text/html;charset=utf-8,'+encodeURIComponent(project.page()))
        for(const width of [1200,360,723]){
          await page.setViewportSize({width,height:900})
          const w=(await page.locator('nav').boundingBox()).width
          report.measured??={}
          report.measured[width]=w
          assert.ok(Math.abs(w-Math.min(report.width,width*.45))<0.1,'measured '+w+' for viewport '+width)
        }
        await page.setViewportSize({width:1200,height:950})
      }else if(task==='checkout'){
        const {minimum,percent,stack}=confirmed.selected
        assert.deepEqual(report.totals,s.orders.map(o=>'$'+(project.total(o)/100).toFixed(2)))
        let count=0
        for(const qty of [minimum-1,minimum,minimum+1,27].filter(x=>x>0))for(const coupon of [0,225,99999]){
          const full=qty*655
          const sale=qty<minimum?0:Math.floor((full*percent+50)/100)
          assert.equal(project.total({qty,price:655,coupon}),Math.max(0,full-(stack?sale+coupon:Math.max(sale,coupon))))
          count++
        }
        report.checks=count
        // Isolate a post-confirmation revision from the original project edit.
        const rate=s.controls.find(c=>c.key==='percent')
        const next=rate.min<=12 && rate.max>=12 && percent!==12 ? 12 : percent===rate.min ? rate.max : rate.min
        await turn('Use product_lens with confirmed id '+opened.id+' and changes to try only '+next+'% off. Keep everything else. Show a new preview and wait. Do not write settings.')
        if (!revision) await turn('Retry with product_lens. Send only id '+opened.id+' and changes as a JSON string containing the percent key set to '+next+'.')
        assert.ok(revision?.url,'Missing revision preview')
        const expected={minimum,percent:next,stack}
        assert.deepEqual(revision.receipt.controls,expected)
        assert.deepEqual(revision.receipt.changed,['percent'])
        await Promise.all([page.waitForEvent('load'),page.goto(revision.url)])
        await page.waitForSelector('#confirm:enabled')
        assert.equal(Number(await page.inputValue('#minimum')),minimum)
        assert.equal(Number(await page.inputValue('#percent')),next)
        await page.click('#confirm')
        await page.waitForSelector('#done:visible')
        const checked=await execute({id:revision.id},{agent:h.agent})
        assert.deepEqual(checked.selected,expected)
        assert.deepEqual(checked.rows.map(({qty,price,coupon})=>({qty,price,coupon})),s.orders)
        assert.deepEqual(read(),current)
        report.revision=checked.selected
      }else{
        report.outputs=[]
        for(const [sample,a,b] of [[notes,'Rae','Bo'],['Mira shipped the guide. Jules is waiting for legal review.','Mira','Jules'],['Nia finished QA. Theo still needs to sign off.','Nia','Theo']]){
          const output=await generate(project.prompt(sample))
          report.outputs.push(output)
          assert.ok(new RegExp('Done:.*'+a+'.*Pending:.*'+b,'is').test(output),output)
          if(a!=='Rae')assert.doesNotMatch(output,/Rae|\bBo\b/)
        }
      }
      report.verified=true
      console.log('PASS',task,report.selected,report.outputs??report.totals??'')
    }catch(e){
      failed=true
      console.error('FAIL',task,String(e.message).replace(/sk-[\w-]+/g,'[redacted]').slice(0,250))
    }finally{
      writeFileSync(join(dir,task+'-report.json'),JSON.stringify(report,null,2))
      await h?.dispose()
      await ctx.lifecycle?.stop?.()
    }
  }
  await browser.close()
  return !failed
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.ok(process.env.DEEPSEEK_API_KEY && process.env.DSH_BIN && process.env.PW_PATH)
  const success=await exercise({auth:(_,url)=>{
    assert.equal(url,'https://api.deepseek.com/anthropic')
    return {headers:{'x-api-key':process.env.DEEPSEEK_API_KEY}}
  },bin:process.env.DSH_BIN,playwright:process.env.PW_PATH})
  process.exit(success?0:1)
}

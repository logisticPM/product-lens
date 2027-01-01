import {fork} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import {createInterface} from 'node:readline'
import {pathToFileURL} from 'node:url'
const {chromium} = await import(process.env.PW_PATH ? pathToFileURL(resolve(process.env.PW_PATH)) : 'playwright-core')
const home = mkdtempSync(join(tmpdir(),'lens-test-'))
const env = {DSH_HOME:home}
for(const k of ['PATH','WINDIR','SYSTEMROOT','TEMP','TMP','USERPROFILE','LOCALAPPDATA','APPDATA','COMSPEC','PATHEXT','HOME']) env[k]=process.env[k]
const child = fork(resolve(process.argv[2]),['web','--patch',resolve(process.argv[3]||'local.yml'),'--patch',resolve('tests/probe.yml'),'--no-open','--host','127.0.0.1','--port','47476'],{cwd:home,env,silent:true})
const lines = createInterface({input:child.stdout})[Symbol.asyncIterator]()
child.stderr.on('data',d=>console.error(String(d).replace(/http\S+/g,'[local]').slice(0,300)))
const timeout = setTimeout(()=>child.kill(),45000)
async function receive(){
  for (;;) {
    const {value,done} = await lines.next()
    if(done) throw Error('DSH ended before test')
    if(value.includes('LENS_TEST')) return JSON.parse(value.split('LENS_TEST')[1])
    console.log(value.replace(/http\S+/g,'[local]').slice(0,160))
  }
}
let browser
try {
  const {url} = await receive()
  browser = await chromium.launch({channel:'chrome',chromiumSandbox:true})
  const page = await browser.newPage({viewport:{width:390,height:844}})
  page.setDefaultTimeout(6000)
  await page.goto(url)
  await page.click('#choices button')
  assert.equal(await page.inputValue('#edit'),'Free')
  await page.fill('#edit','$2')
  await page.click('#confirm')
  await page.waitForSelector('#summary:visible')
  const response = receive()
  const {r,v} = await response
  assert.equal(r.examples[0].expected,'$2')
  assert.equal(r.examples[1].expected,'Free')
  assert.equal(v.status,'matched')
  await page.goto(pathToFileURL(resolve('product-lens-demo.html')).href)
  await page.waitForSelector('#result')
  assert.equal(await page.locator('#versions button').count(),4)
  await page.fill('#result','My fifth option')
  await page.click('#example')
  await page.click('#confirm')
  await page.waitForSelector('#proof article')
  await page.click('#back')
  await page.click('.recover')
  assert.equal(await page.inputValue('#result'),'My fifth option')
  await page.click('#confirm')
  assert.equal(await page.isVisible('#proof'),false)
  assert.match(await page.inputValue('#manual'),/My fifth option/)
  await page.click('[data-case="checkout"]')
  await page.waitForSelector('#stack')
  const last=page.locator('tr:last-child td:last-child')
  assert.equal(await last.textContent(),'$108.00')
  await page.check('#stack')
  await page.waitForFunction(()=>document.querySelector('tr:last-child td:last-child').textContent==='$99.00')
  for(const k of ['layout','checkout','copy']) {
    await page.click('[data-case="'+k+'"]')
    await page.waitForSelector('#confirm:enabled')
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
    if(k==='checkout') {
      await page.check('#stack')
      await page.waitForSelector('tr.changed')
    }
    if(k==='copy') await page.fill('#result','My own version')
    await page.click('#confirm')
    await page.waitForSelector('#summary:visible')
  }
  await page.click('[data-case="shipping"]')
  await page.waitForSelector('#choices button')
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await page.click('#cancel')
  await page.waitForSelector('#reset:visible')
  await page.goto(pathToFileURL(resolve('product-lens-demo-zh.html')).href)
  await page.waitForSelector('#result')
  assert.equal(await page.locator('#versions button').count(),4)
  await page.fill('#result','My fifth option')
  await page.click('#example')
  await page.click('#confirm')
  await page.waitForSelector('#proof article')
  await page.click('#back')
  await page.click('.recover')
  assert.equal(await page.inputValue('#result'),'My fifth option')
  await page.click('#confirm')
  assert.equal(await page.isVisible('#proof'),false)
  assert.match(await page.inputValue('#manual'),/My fifth option/)
  await page.click('[data-case="checkout"]')
  await page.waitForSelector('#stack')
  assert.equal(await last.textContent(),'$108.00')
  await page.check('#stack')
  await page.waitForFunction(()=>document.querySelector('tr:last-child td:last-child').textContent==='$99.00')
  for(const [id,value] of [['percent','15'],['minimum','8']]){
    await page.locator('#'+id).fill(value)
  }
  await page.waitForFunction(()=>document.querySelector('tr:last-child td:last-child').textContent==='$93.00')
  assert.equal(await page.locator('tr:nth-child(4) td:last-child').textContent(),'$30.00')
  await page.click('#confirm')
  assert.match(await page.innerText('#summary'),/15%/)
  for(const key of ['layout','copy','shipping']){
    await page.click('[data-case="'+key+'"]')
    await page.waitForSelector(key==='copy'?'#result':'#work:visible')
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
    if(key==='shipping')await page.click('#choices button')
    await page.click('#confirm')
    await page.waitForSelector('#summary:visible')
    assert.match(await page.innerText('#summary'),/[\u4e00-\u9fff]/)
  }
  console.log('PASS: DSH Web, mobile Chrome, custom answer, preserved example, matched, offline demo')
} finally {clearTimeout(timeout);child.kill();await browser?.close()}

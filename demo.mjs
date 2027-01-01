import { readFileSync,writeFileSync } from 'node:fs'
import { prepare } from './lens.mjs'
import { panel } from './panels.mjs'
import { checkout } from './examples/shop.mjs'
import { chineseDemo } from './demo-zh.mjs'
const spec = prepare({
  title:'Should this order still ship free?',
  keep:[{input:'$60 order without a coupon',expected:'Free shipping'}],
  scenes:[{input:'Free shipping starts at $50. A shopper uses a $10 coupon on a $55 order. They now owe $45 before shipping.',current:'$5 shipping',options:['Free shipping','$5 shipping']}]
})
const read = name => readFileSync(new URL('./ui/'+name,import.meta.url),'utf8')
const demos = JSON.parse(readFileSync(new URL('./examples/panels.json', import.meta.url)))
const data = {layout:panel(demos.layout),checkout:panel(demos.checkout),copy:panel(demos.copy),shipping:spec}
const init = `
const samples=${JSON.stringify(data).replaceAll('<','\\u003c')}
const chosen=new URLSearchParams(location.search).get('try')
const tab=Object.hasOwn(samples,chosen)?chosen:'checkout'
window.demoSpec=samples[tab]
if(tab==='checkout'){
  window.demoSpec.title='Should coupons stack with discounts?'
  window.demoSpec.input='Try combining offers. Watch the $120 basket with a $9 coupon.'
  document.querySelector('.label').textContent='CHECKOUT   /   TRY A RULE'
}
document.querySelector('[data-case="'+tab+'"]').setAttribute('aria-current','page')
${checkout.toString()}
window.previewDemo=(s,value)=>{
  const start=Object.fromEntries(s.controls.map(c=>[c.key,c.value]))
  return {rows:s.orders.map(o=>({...o,before:checkout(start,o),after:checkout(value,o)}))}
}
`
const html = read('index.html').replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+read('style.css')+'</style>')
  .replace('</header>','</header><nav><a href="?try=checkout" data-case="checkout">Discounts</a><a href="?try=layout" data-case="layout">Layout</a><a href="?try=copy" data-case="copy">AI writing</a><a href="?try=shipping" data-case="shipping">Compare</a></nav>')
  .replace('<script src="./panel.js"></script><script src="./ui.js"></script>',()=>'<script>'+init+'\n'+read('panel.js')+'\n'+read('ui.js')+'</script>')
writeFileSync('product-lens-demo.html',html)
writeFileSync('product-lens-demo-zh.html',chineseDemo(html))
console.log('Open product-lens-demo.html or product-lens-demo-zh.html in your browser.')

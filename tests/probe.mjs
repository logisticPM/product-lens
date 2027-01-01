// Only loaded by tests/smoke.mjs in its disposable DSH process.
export const inject = ['tools']
export function apply(ctx) {
  setTimeout(async () => {
    const tool = ctx.tools.get('product_lens')
    const exec = {agent:{id:'test-session'}}
    const spec = JSON.stringify({title:'Shipping',keep:[{input:'$60',expected:'Free'}],scenes:[
      {input:'$55 minus $10',current:'$5',options:['Free','$5']}
    ]})
    const {id,url} = await tool.execute({spec},exec)
    console.log('LENS_TEST'+JSON.stringify({url}))
    const tick = setInterval(async () => {
      const r = await tool.execute({id},exec)
      if (r.status === 'pending') return
      clearInterval(tick)
      const v = await tool.execute({id,actual:'["$2","Free"]'},exec)
      console.log('LENS_TEST'+JSON.stringify({r,v}))
      setTimeout(()=>process.exit(0),1000)
    },200)
  },4000)
}

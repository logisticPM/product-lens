function mountPanel(s,request) {
  const el=(tag,parent,content='')=>{
    const node=document.createElement(tag)
    node.textContent=content
    parent.append(node)
    return node
  }
  const state={}
  const box=$('panel')
  box.className=s.preview
  box.hidden=false
  text('mode',demo?'Offline demo':s.preview==='copy'?'Editable sample':'Example simulator')
  text('input',s.input)
  $('current').parentElement.querySelector('p').hidden=true
  $('simple').hidden=true
  const result=el('div',box)
  result.className='preview'
  const group=el('div',box)
  group.className='controls'
  if(s.preview==='checkout'){
    el('h2',group,'Discount rule')
    result.setAttribute('aria-live','polite')
  }
  if(s.preview==='checkout')el('p',box,'Discount applies to the entire basket at the item threshold. Savings are rounded to cents. Totals stop at zero. This example excludes shipping and tax.')
  const signals=[]
  let version=0
  function render(){
    const ticket=++version
    $('confirm').disabled=true
    $('error').textContent=''
    for(const f of signals) f()
    if(![...group.querySelectorAll('input,textarea')].every(c=>c.validity.valid)) return
    if(s.preview==='layout'){
      result.style.setProperty('--rail',state.width+'px')
      const measured=result.querySelector('aside').getBoundingClientRect().width
      text('current',state.width+'px requested · '+Math.round(measured)+'px rendered · 45% cap')
    }
    if(s.preview==='copy') {
      result.textContent=state.result
      text('current','Sample output · edit below')
      if(!state.result.trim()) return
    }
    if(s.preview!=='checkout') { $('confirm').disabled=false; return }
    text('current','Updating totals…')
    result.setAttribute('aria-busy','true')
    request({...state}).then(({rows})=>{
      if(ticket!==version) return
      result.replaceChildren()
      const table=el('table',result)
      const head=el('tr',table)
      for(const label of ['Sample basket','Before','Now']) el('th',head,label)
      const money=n=>'$'+(n/100).toFixed(2)
      for(const r of rows){
        const tr=el('tr',table)
        const order=el('td',tr,r.qty+' × '+money(r.price))
        if(r.coupon)el('small',order,money(r.coupon)+' coupon')
        el('td',tr,money(r.before))
        el('td',tr,money(r.after))
        if(r.before!==r.after) tr.className='changed'
      }
      text('current',state.percent+'% off from '+state.minimum+' items · '+(state.stack?'add coupon':'best offer only'))
      result.removeAttribute('aria-busy')
      $('confirm').disabled=false
    }).catch(()=>{if(ticket===version) text('error','Preview unavailable. Refresh this page.')})
  }
  if(s.preview==='layout'){
    result.classList.add('split')
    const sidebar=el('aside',result,'Notebook\n\nDrafts\n\nArchive')
    el('div',result,'Field notes\n\nA wider writing pane leaves space to think.')
    const grip=el('button',sidebar,'⋮')
    grip.type='button'
    grip.setAttribute('aria-label','Drag sidebar edge or use arrow keys')
    const c=s.controls[0]
    const move=n=>{
      const input=$('width')
      input.value=Math.max(c.min,Math.min(c.max,Math.round(n)))
      input.oninput()
    }
    grip.onpointerdown=e=>grip.setPointerCapture(e.pointerId)
    grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId))move(e.clientX-result.getBoundingClientRect().left)}
    grip.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)) move(state.width+(e.key==='ArrowRight'?1:-1))}
  }
  for(const c of s.controls) {
    state[c.key]=c.value
    const label=el('label',group,c.label)
    label.htmlFor=c.key
    const tag=c.type==='select'?'select':'input'
    if(c.key==='result'){
      const options=el(c.type==='cards'?'div':'select',group)
      options.className='options'
      const edit=el('textarea',group)
      edit.id=c.key
      edit.rows=4
      edit.maxLength=800
      edit.value=c.value
      edit.oninput=()=>{state.result=edit.value;render()}
      for(const v of c.choices){
        const item=el(c.type==='cards'?'button':'option',options,v)
        item.value=v
        if(c.type==='cards'){
          item.onclick=()=>{edit.value=v;edit.oninput()}
          signals.push(()=>item.setAttribute('aria-pressed',String(state.result===v)))
        }
      }
      if(c.type==='select') {
        options.setAttribute('aria-label','Generated alternatives')
        options.onchange=()=>{edit.value=options.value;edit.oninput()}
        signals.push(()=>options.value=state.result)
      }
      continue
    }
    const input=el(tag,group)
    input.id=c.key
    if(c.key==='stack') {
      if(tag!=='select') {
        label.className='switch'
        label.prepend(input)
      }
      if(tag==='select'){
        for(const x of [true,false]) el('option',input,x?'Allow':'Best only').value=String(x)
        input.value=String(c.value)
      } else { input.type='checkbox'; input.checked=c.value }
      input.oninput=()=>{state.stack=tag==='select'?input.value==='true':input.checked;render()}
    } else {
      Object.assign(input,{type:c.type,min:c.min,max:c.max,step:1,required:true,value:c.value})
      const out=el('output',label)
      signals.push(()=>out.textContent='  ·  '+state[c.key])
      input.oninput=()=>{state[c.key]=input.valueAsNumber;render()}
    }
  }
  render()
  return state
}

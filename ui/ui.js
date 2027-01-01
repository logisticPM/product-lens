const $ = id => document.getElementById(id)
const demo = window.demoSpec
let selection
const token = location.hash.slice(1)
// Each revision has its own fragment. Navigating to it in this tab keeps the old document alive.
if (!demo) window.addEventListener('hashchange', () => {
  if (location.hash.slice(1) !== token) location.reload()
})
const text = (id,s) => { $(id).textContent = s }
if (demo) {
  text('mode','Offline demo')
  text('confirm','Review my choice →')
  text('cancel','Skip')
  $('work').querySelector('footer + p').textContent='Explore freely. This demo never changes your code.'
}
async function update(action) {
  try {
    const value = selection ?? $('edit').value
    const r = demo ? {spec:demo,expected:value,status:({view:'pending',confirm:'confirmed',cancel:'cancelled'})[action]}
      : await fetch('/lens',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,value,token})}).then(r => r.json())
    const s = r.spec
    text('title',s.title)
    $('work').hidden = r.status !== 'pending'
    $('done').hidden = !$('work').hidden
    if (r.status === 'pending') {
      if(s.preview){
        selection=mountPanel(s,async value=>{
          if(demo) return window.previewDemo(s,value)
          const response=await fetch('/lens',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,action:'preview',value})})
          return (await response.json()).live
        })
        return
      }
      text('input',s.input)
      text('current',s.current)
      for (const candidate of s.options) {
        const b = document.createElement('button')
        b.textContent = candidate
        b.onclick = () => {
          $('edit').value = candidate
          $('edit').oninput()
          $('edit').focus()
        }
        $('choices').append(b)
      }
      text('keep',s.keep.map(k => 'Keep unchanged   ·   '+k.input+' → '+k.expected).join('\n'))
      return
    }
    const confirmed = r.status === 'confirmed'
    const result = !confirmed ? 'Skipped. No change requested.' : s.preview ?
      [s.preview==='checkout'?'Your checkout rule':s.input,...Object.entries(r.expected.selected??r.expected).map(([key,v])=>s.controls.find(c=>c.key===key).label+' → '+(key==='stack'?(v?'Yes':'No'):key==='percent'?v+'%':v))].join('\n') :
      [s.input+' → '+r.expected,...s.keep.map(k=>'Keep: '+k.input+' → '+k.expected)].join('\n')
    text('summary',result)
    const follow = demo ? 'Implement the following choice and test it on boundary cases. Preserve unrelated behavior.\n'+result+(s.preview==='checkout'?'\nApply the discount to the whole basket at or above the threshold. Round savings to cents. If combining is off, use the larger saving. Never charge less than zero.':'') : 'Continue with product_lens id '+r.id+'. Collect the outcome, implement it and verify the change.'
    if(demo && confirmed)text('copy','Copy for my agent')
    text('next',demo ? (confirmed?'Copy your choice into your coding chat. Ask the agent to apply it and test the result.':'No changes made.') : 'Paste this into the same Harness chat to continue.\n'+follow)
    $('copy').hidden = !confirmed
    $('copy').onclick = async () => {
      try { await navigator.clipboard.writeText(follow); text('copy','Copied') }
      catch { text('next',follow) }
    }
    $('reset').hidden = !demo
    $('reset').onclick = () => location.reload()
  } catch { text('error','Cannot reach this Lens. Refresh or ask the agent for a fresh link.') }
}
$('edit').oninput = () => {
  $('confirm').disabled = !$('edit').value.trim()
  for (const b of $('choices').children) b.setAttribute('aria-pressed',String(b.textContent === $('edit').value))
}
$('confirm').onclick = () => update('confirm')
$('cancel').onclick = () => update('cancel')
update('view')

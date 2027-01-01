// Only used by the bundled demo. All user input stays in the page.
function firstRun(spec,record) {
  const zh=document.documentElement.lang==='zh-CN'
  const t=(en,cn)=>zh?cn:en
  const el=id=>document.getElementById(id)
  const main=document.querySelector('main')
  main.classList.add('intro')
  el('mode').textContent=t('Interactive demo · Local only','交互演示 · 仅在本地运行')
  const base='https://github.com/logisticPM/product-lens'
  const nav=main.querySelector('nav')
  if(location.protocol==='https:'){
    const lang=document.createElement('a')
    lang.href=zh?'./index.html':'./zh.html'
    lang.textContent=zh?'English':'简体中文'
    lang.className='locale'
    nav.append(lang)
  }
  const root=document.createElement('section')
  main.replaceChildren(main.querySelector('header'),nav,root)
  root.innerHTML='<h1></h1><p id="brief"></p><div id="stage"><section id="variants"><h2></h2><div id="versions"></div></section><section id="draft"><label for="result"></label><textarea id="result" rows="5" maxlength="800"></textarea><div class="actions"><button id="example"></button><button id="confirm"></button></div><p id="hint"></p></section></div><section id="review" hidden><article id="summary"></article><div class="actions"><button id="back"></button><button id="copy"></button></div><p id="next" role="status"></p><textarea id="manual" hidden readonly rows="7"></textarea><div id="proof" hidden></div></section><footer><a id="source"></a><a id="guide"></a></footer>'
  const heading=root.querySelector('h1')
  const editor=el('result')
  const buttons=el('versions')
  const sample=t(record.selected.result,'已完成：小芮发出了初稿。\n待跟进：小博还在等报价，发布日期未定。')
  const title=t('Know what feels wrong, but can’t explain the fix?','知道哪里不对，却说不清怎么改？')
  heading.textContent=title
  el('brief').textContent=t('Edit a report, drag a sidebar or test a business rule. Show your coding agent the result you want.','改一条周报、拖动侧栏，或切换业务规则看谁受影响。把你想要的结果直接展示给编程助手。')
  root.querySelector('h2').textContent=t('Which tasks still need follow-up?','看完周报，哪些事还需要跟进？')
  root.querySelector('label').textContent=t('Your version','你的版本')
  el('example').textContent=t('Try Done / Pending','试试「已完成 / 待跟进」')
  el('back').textContent=t('← Keep editing','← 继续编辑')
  el('copy').textContent=t('Copy for my agent','复制给编程助手')
  el('manual').setAttribute('aria-label',t('Copy this handoff','复制这段指令'))
  el('source').href=base+'/blob/main/evidence/copy.json'
  el('source').textContent=t('Inspect the test record ↗','查看测试记录 ↗')
  el('guide').href=base+(zh?'/blob/main/README.zh-CN.md':'#launch-with-deepseek-harness')
  el('guide').textContent=t('Get the DSH plugin ↗','安装 DSH 插件 ↗')
  function refresh(){
    const exact=editor.value===sample
    el('confirm').disabled=!editor.value.trim()
    el('confirm').textContent=exact?t('Replay next report →','回看下一份周报 →'):t('Review my edit →','查看我的修改 →')
    el('hint').textContent=exact?t('This edit matches a recorded test. See how the app handled new notes.','这条修改与实测样例相同，可以回看软件处理新记录的结果。'):t('Try the example to replay a real test, or edit freely. No model runs here.','用示例回看真实测试，或自由改写。此页不调用模型。')
    for(const b of buttons.children)b.setAttribute('aria-pressed',String(b.textContent===editor.value))
  }
  let draft=''
  let own=''
  function fill(v){
    draft=v
    editor.value=v
    refresh()
  }
  for(const choice of spec.controls[0].choices){
    const b=document.createElement('button')
    b.textContent=choice
    b.onclick=()=>fill(choice)
    buttons.append(b)
  }
  editor.oninput=()=>{own=editor.value;refresh()}
  el('example').onclick=()=>fill(sample)
  const recover=document.createElement('button')
  recover.textContent=t('Restore my draft','恢复我的草稿')
  recover.className='recover'
  recover.hidden=true
  recover.onclick=()=>{fill(own);recover.hidden=true}
  el('hint').after(recover)
  editor.addEventListener('input',()=>{recover.hidden=true})
  root.addEventListener('click',e=>{
    if(e.target===el('example')||buttons.contains(e.target))recover.hidden=!own||own===draft
  })
  fill(spec.controls[0].value)
  el('confirm').onclick=()=>{
    const value=editor.value
    const exact=value===sample
    el('stage').hidden=true
    el('review').hidden=false
    el('brief').hidden=true
    heading.textContent=exact?t('New notes. Would the rule hold?','换一批记录，软件还会这样写吗？'):t('Ready to show your agent?','把你的例子交给编程助手')
    el('summary').textContent=value
    el('manual').hidden=true
    el('next').textContent=t('Paste into your coding chat to apply and test. The demo has not changed any files.','粘贴到编程对话中，让助手修改并测试。本页没有改动文件。')
    el('manual').value=t('I am building a team recap tool. Use this input and my edited output as data. Infer a reusable instruction, preserve unrelated behavior, flag assumptions and verify on new notes. Do not hardcode the names.','我在做团队周报工具。请把以下输入和改写当作示例数据，提炼可复用的生成指令，保留其他行为，说明未经确认的假设，并用全新记录验证。不要写死姓名。')+'\n'+JSON.stringify({input:spec.input,desired:value},null,2)
    const proof=el('proof')
    proof.hidden=!exact
    proof.replaceChildren()
    if(exact){
      const add=(name,text)=>{const n=document.createElement(name);n.textContent=text;proof.append(n)}
      add('h2',t('Recorded DeepSeek run · example app','DeepSeek 实测回放 · 中文译文'))
      add('p',t('In this earlier test the agent was asked to keep the headings and wrote a reusable instruction into the app.','在这次测试中，脚本要求保留栏目名称，编程助手将生成规则写入了示例应用。'))
      add('p',t('New notes → Mira shipped the guide. Jules is waiting for legal review.','新记录 → 米拉发布了指南。朱尔斯还在等法务审核。'))
      add('article',t(record.outputs[1],'已完成：米拉发布了指南。\n待跟进：朱尔斯还在等法务审核。'))
      add('p',t('One decision remains. The agent chose to omit empty sections. Would you want “Nothing pending” instead?','还有个细节。助手自行决定隐藏空栏目。你希望它明确写出「暂无待跟进事项」吗？'))
      el('summary').after(proof)
    }
    scrollTo(0,0)
  }
  el('back').onclick=()=>{
    heading.textContent=title
    el('review').hidden=true
    el('stage').hidden=false
    el('brief').hidden=false
    editor.focus()
  }
  el('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(el('manual').value);el('next').textContent=t('Copied. Paste into your coding chat.','已复制，粘贴到编程对话即可。')}
    catch{el('manual').hidden=false;el('manual').select();el('next').textContent=t('Copy the selected text manually.','请手动复制选中的文字。')}
  }
}

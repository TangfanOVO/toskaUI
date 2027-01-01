import {createPlayer} from './herbarium/src/player.js'

// The catalog stays searchable while the 3D renderer is being loaded.
window.createCollection = function createCollection({groups,items}, {buildToc,store,playBtn,getNight,onNight}) {
  const $ = selector => document.querySelector(selector)
  const host=$('#herbs'), side=$('#plantSide'), byNumber=new Map(items.map(item=>[item.n,item]))
  const path = n => '#herbarium'+(n?'/'+n:'')
  const flags = {branches:store.get('branches')==='1',mono:store.get('mono')==='1',slow:false}
  const settings = slot => {
    const options={...flags,night:getNight()}
    const lane=Number(slot?.dataset.lane)
    if(slot && ['branches','night','mono'].includes(compare))options[compare]=!!lane
    return options
  }
  let compare=''
  const player=createPlayer(host,settings,byNumber,paintTheme)
  const alternates=[]
  const play=label=>playBtn(label).outerHTML
  const numbered = text => text.replace(/^(\d)([a-z]?)$/,'0$1$2')
  const normalize = text => text.normalize('NFKC').replace(/\s+/g,'').toLowerCase()
  const names = items.filter(x=>x.n===x.root)
  const sections = groups.map((label,i)=>({label,id:'herbs-group-'+i,rows:items.filter(x=>x.group===i)}))
  const modes=[['branches','形态','标准','枝叶'],['night','主题','白天','黑夜'],['mono','风格','上色','极简'],['slow','速度','原速','慢放']]
  let current, engine, loaded, cleanupCover, observer, renderId=0
  let lastCard
  const mounted=new Map()
  // Match the smoke catalogue's lookup categories without changing the
  // seven playback programmes, which group related gestures together.
  const index=[
    ['动作 · Action',[1,2,15,76]],
    ['表单 · Form',[70,59,43,72,99,100,84,64,101,66,58,21,35,6,5,85,65]],
    ['颜色 · Color',[22,87,88,89,104,105]],
    ['日期 · Dates',[32,90,91,93,94,92,74,86,95,96,97,98]],
    ['通用 · General',[3,50,60,9,69,81,77,25,78,75,26,68,83,102,109]],
    ['编辑 · Editing',[53,10,11,12,13,14,16,36,44,73,108]],
    ['选择与调节 · Controls',[4,18,7,62,17,24,19,20,23]],
    ['卡片 · Cards',[27,28,29,30,31,33,34,42,56,61,63]],
    ['反馈 · Feedback',[37,38,39,40,41,45,46,52,55,82]],
    ['导航 · Navigation',[8,47,48,49,51,54,57,67,71,79,80,103,106,107]]
  ]
  const titles=new Set(names.map(x=>x.title).filter((t,i,all)=>all.indexOf(t)!==i))
  const link = n => {
    const x=byNumber.get(numbered(String(n)))
    const plant=titles.has(x.title)?`<small>${x.plant}</small>`:''
    return `<a href="${path(x.n)}" data-n="${x.n}">${x.title}${plant}</a>`
  }
  const small=matchMedia('(max-width: 860px)')
  // Like 烟云, keep one flat list. Only the outer directory folds on mobile.
  side.innerHTML='<a class="ov" href="#herbarium">全部组件</a>'+index.map(([title,ids])=>
    `<h2>${title}</h2>${ids.map(link).join('')}`
  ).join('')
  function revealCurrent(){
    const active=side.querySelector('[aria-current]')
    const rail=small.matches?side:$('#sidewrap')
    if(!active||side.hidden||!$('#sidewrap').open)return
    const y=active.getBoundingClientRect().top-rail.getBoundingClientRect().top
    if(y<0||y+active.offsetHeight>rail.clientHeight)rail.scrollTop+=y-rail.clientHeight*.36
  }
  function selectIndex(active){
    side.querySelector('[aria-current]')?.removeAttribute('aria-current')
    active.setAttribute('aria-current','page')
    if(!small.matches)requestAnimationFrame(revealCurrent)
  }
  $('#sidewrap').addEventListener('toggle',revealCurrent)

  const controls = (single=false) => `<div class="plant-options">${single?'<div class="plant-knobs">':''}${modes.map(([key,title,...labels])=>
    `<div role="group" aria-label="${title}" data-choices="${key}">${labels.map((label,value)=>{
      const active=(key==='night'?getNight():flags[key])===!!value
      return `<button type="button" data-mode="${key}" aria-pressed="${active}" data-val="${value}">${label}</button>`
    }).join('')}</div>`).join('')}${single?'</div>'+play('自动播放'):''}</div>`
  const stage=(x,lane=0)=>`<div class="plant-stage"><div class="plant-slot" data-plant="${x.n}" data-lane="${lane}"></div></div>`
  function search(t){
    t=numbered(normalize(t))
    const exact=byNumber.get(t)
    const rows=items.filter(x=>x!==exact && (x.root===t||x.n.startsWith(t)||
      normalize(x.plant+x.title+x.type+x.note).includes(t)||engine?.matches(engine.catalog.find(y=>y.id===x.key),t)))
    return (exact?[exact,...rows]:rows).slice(0,9).map(x=>({slug:path(x.n).slice(1),zh:x.n+'　'+x.title,reka:x.plant}))
  }
  function load(){
    if (engine) return Promise.resolve(engine)
    return loaded ||= new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='herbarium/herbarium.js'
      script.onload=()=>resolve(window.JingtingHerbarium)
      script.onerror=()=>reject(Error('请检查组件文件是否齐全'))
      document.head.append(script)
    }).then(api=>{
      engine=api.create(settings())
      engine.linkTheme(onNight,()=>compare!=='night')
      return engine
    }).catch(error=>{loaded=null;throw error})
  }
  function setNight(night){
    for(const button of host.querySelectorAll('[data-mode=night]')){
      button.setAttribute('aria-pressed',String(night===(button.dataset.val==='1')))
    }
    if(compare!=='night'){
      engine?.configure({night})
      alternates.forEach(garden=>garden.configure({night}))
      player.setNight(night)
    }
    refreshCode()
  }
  // The two theme switches can invert their individual samples. A comparison
  // never propagates these changes back to the page or the saved preference.
  function paintTheme(slot,night){
    if(compare!=='night')return
    const panel=slot.closest('figure')
    if(!panel)return
    panel.dataset.night=String(night??mounted.get(slot)?.value??settings(slot).night)
    panel.querySelector('figcaption').textContent=panel.dataset.night==='true'?'黑夜':'白天'
  }
  function card(x){
    return `<article class="plant-card">
      ${stage(x)}
      <a href="${path(x.n)}" aria-label="${x.n} ${x.plant} · ${x.title}">
       <span><small>${x.n}</small>${x.title}</span><em>${x.plant}</em>
      </a></article>`
  }
  function overview(){
    return `<div class="garden-intro">
      <div><h1>百草集<span>静汀</span></h1><p>${names.length} 个组件　·　${items.length-names.length} 款异稿</p></div>
      <div id="cover"></div></div>${controls()}${sections.map(g=>
        `<section id="${g.id}" class="plant-group"><h2>${g.label} <small>${g.rows.length}</small>${play("播放这一组")}</h2>
        <div class="plant-cards">${g.rows.map(card).join('')}</div></section>`).join('')}`
  }
  function detail(x){
    const [category]=index.find(([,ids])=>ids.includes(Number(x.root)))
    const family=items.filter(y=>y.root===x.root)
    const alternatives=family.map(y=>`<a href="${path(y.n)}" ${x===y?'aria-current="page"':''}>${y.n}　${y.plant}</a>`).join('')
    const i=items.indexOf(x)
    return `<div class="plant-detail">
      <a class="eyebrow" href="#herbarium">全部组件</a>　/　${category}
      <div class="head"><h1>${x.title}</h1><span>${x.n}　${x.plant}</span></div>
      <p class="lede">${x.note}</p>
      <section id="plant-demo">
        <div class="plant-views">
          ${family.length>1?`<nav class="plant-variants" aria-label="同号样式">${alternatives}</nav>`:''}
          <div class="plant-axis" role="group" aria-label="并排对照" hidden>
            ${family.length>1?'<button type="button" data-axis="design">多设计</button>':''}
            <button type="button" data-axis="branches">标准与枝叶</button>
            <button type="button" data-axis="night">白天与黑夜</button>
            <button type="button" data-axis="mono">上色与极简</button>
          </div>
          <button class="plant-compare" type="button" aria-expanded="false" aria-controls="plant-results">
            <svg width="17" height="16" viewBox="0 0 17 16" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><rect x="1" y="2" width="6" height="12" rx="1.4"/><rect x="10" y="2" width="6" height="12" rx="1.4"/></svg>
            <span>并排播放</span>
          </button>
        </div>
        ${controls(true)}
        <div id="plant-results"><div class="plant-preview">${stage(x)}</div></div>
      </section>
      <section class="sec" id="plant-install">
        <h2>怎么用</h2>
        <p>下载独立 HTML，双击即可离线试玩。接入已有项目时，把仓库里 <code>docs/herbarium</code> 整个目录放在页面旁，再复制代码。</p>
        <div class="plant-actions">
          <button type="button" data-export="file">下载 HTML</button>
          <button type="button" data-export="code">复制代码</button>
          <button type="button" data-export="prompt">复制 Prompt</button>
          <output aria-live="polite"></output>
        </div>
        <pre tabindex="0"></pre>
      </section>
      <nav class="plant-neighbours" aria-label="按编号浏览">
      ${i?`<a href="${path(items[i-1].n)}">← ${items[i-1].n}　${items[i-1].plant}</a>`:'<span></span>'}
      ${i+1<items.length?`<a href="${path(items[i+1].n)}">${items[i+1].n}　${items[i+1].plant} →</a>`:''}
      </nav></div>`
  }
  function present(axis){
    player.stop()
    const view=$('#plant-results'),nav=$('.plant-variants'),toggle=$('.plant-compare')
    const tabs=$('.plant-axis')
    for(const slot of view.querySelectorAll('.plant-slot')){
      observer?.unobserve(slot)
      unmount(slot)
    }
    compare=axis
    const sideBySide=!!axis
    if(nav)nav.hidden=sideBySide
    tabs.hidden=!sideBySide
    toggle.setAttribute('aria-expanded',String(sideBySide))
    toggle.querySelector('span').textContent=sideBySide?'收起对照':'并排播放'
    for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.axis===axis))
    for(const controls of host.querySelectorAll('[data-choices]')){
      controls.hidden=controls.dataset.choices===axis
    }
    view.dataset.axis=axis
    const x=current
    const list=axis==='design'?items.filter(y=>y.root===x.root).map(y=>[y,y.n+'　'+y.plant,0]):
      (modes.find(([key])=>key===axis)?.slice(2)??[]).map((label,i)=>[x,label,i])
    view.dataset.count=sideBySide?list.length:1
    view.dataset.root=x.root
    view.innerHTML=sideBySide?list.map(([y,label,lane])=>`<figure class="plant-preview"${axis==='night'?' data-night="'+!!lane+'"':''}>
      <figcaption>${label}</figcaption>${stage(y,lane)}</figure>`).join(''):`<div class="plant-preview">${stage(x)}</div>`
    // On a narrow display keep the chosen design among the visible cards.
    if(axis==='design'&&list.at(-1)[0]===x)view.scrollLeft=view.scrollWidth
    else view.scrollLeft=0
    for(const slot of view.querySelectorAll('.plant-slot'))observer?.observe(slot)
    if(sideBySide)player.start(view,$('.plant-options .play'))
    else engine.configure(settings())
  }
  function controller(slot){
    const lane=Number(slot.dataset.lane)
    if(!lane)return engine
    if(!alternates[lane]) {
      const garden=alternates[lane]=window.JingtingHerbarium.create()
      garden.linkTheme(onNight,()=>compare!=='night')
    }
    return alternates[lane]
  }
  // Keep measurements and live state when releasing an offscreen Vue root.
  function mount(slot) {
    if(!slot.isConnected||mounted.has(slot))return
    const item=byNumber.get(slot.dataset.plant)
    slot.style.minHeight=''
    const garden=controller(slot)
    garden.configure(settings(slot))
    const local=compare==='night'&&['camellia','b12'].includes(item.key)
    mounted.set(slot,garden.mount(slot,item.key,local?{onChange:v=>paintTheme(slot,v)}:{}))
    slot.classList.add('is-ready')
  }
  function unmount(slot){
    if(!mounted.has(slot))return
    slot.style.minHeight=slot.offsetHeight+'px'
    slot.classList.remove('is-ready')
    mounted.get(slot).unmount()
    mounted.delete(slot)
  }
  function leave(){
    player.stop()
    compare=''
    renderId++
    observer?.disconnect()
    cleanupCover?.()
    cleanupCover=null
    for(const slot of mounted.keys())unmount(slot)
    host.replaceChildren()
    current=null
  }
  function show(number){
    const returning=!!current
    leave()
    const id=renderId
    const x=current=byNumber.get(numbered(number.toLowerCase()))
    const title=x?x.title+' · '+x.plant:'百草集'
    document.title=title+' · toskaUI'
    $('#sumCur').textContent=x?x.title:'全部组件'
    const active=side.querySelector(x?'[data-n="'+x.root+'"]':'.ov')
    selectIndex(active)
    host.innerHTML=(x?detail(x):overview())
    refreshCode()
    buildToc(x?[{id:'plant-demo',label:'预览'},{id:'plant-install',label:'怎么用'}]:sections)
    const anchor = returning && !x && lastCard && host.querySelector('[data-plant="'+lastCard.n+'"]')
    const anchorTop=lastCard?.top
    let restoring=!!anchor
    if(anchor){
      // Measure the same card, not the document height of the previous route.
      window.scrollBy(0,anchor.getBoundingClientRect().top-anchorTop)
    }else window.scrollTo(0,0)
    if(!x)lastCard=null
    host.setAttribute('aria-busy','true')
    for(const b of host.querySelectorAll('.play,.plant-compare'))b.disabled=true
    load().then(garden=>{
      if(id!==renderId)return
      garden.configure(settings())
      const branch=$('#cover')
      if(branch)cleanupCover=garden.cover(branch)
      observer=new IntersectionObserver(rows=>{
        if(id!==renderId)return
        for(const row of rows){
          if(row.isIntersecting)mount(row.target)
          else if(!row.target.matches(':focus-within') && !row.target.shadowRoot?.querySelector('dialog[open]'))unmount(row.target)
        }
        // Calendar rows are taller than the empty slots. Compensate once,
        // synchronously, after mounting the visible neighbours.
        if(restoring && mounted.has(anchor)){
          restoring=false
          window.scrollBy(0,anchor.getBoundingClientRect().top-anchorTop)
        }
      },{rootMargin:'380px 0px'})
      for(const slot of host.querySelectorAll('.plant-slot'))observer.observe(slot)
      for(const b of host.querySelectorAll('.play,.plant-compare'))b.disabled=false
      host.removeAttribute('aria-busy')
    }).catch(err=>{
      if(id!==renderId)return
      console.error(err)
      host.removeAttribute('aria-busy')
      host.insertAdjacentHTML('afterbegin','<button class="retry" type="button">组件读取失败，点此重新加载</button>')
      $('.retry').onclick=()=>show(number)
    })
  }
  function snippet(x,options){
    return `<div id="plant"></div>
<script src="./herbarium/herbarium.js"></script>
<script>
  const garden = JingtingHerbarium.create(${JSON.stringify(options,null,2).replaceAll('\n','\n  ')})
  const plant = garden.mount('#plant', ${JSON.stringify(x.n===x.root?+x.n:x.n)})
</script>`
  }
  function refreshCode(){
    const pre=host.querySelector('pre')
    if(pre&&current)pre.textContent=snippet(current,settings())
  }
  async function standalone(x,options) {
    const files=['herbarium','frames']
    if(x.n==='83')files.push('portraits')
    const assets=await Promise.all(files.map(async file=>{
      const res=await fetch('herbarium/'+file+'.js')
      if(!res.ok)throw Error(file)
      return res.text()
    }))
    const output=snippet(x,options).replace('<script src="./herbarium/herbarium.js"></script>',()=>'<script>'+
      assets.join('\n').replace(/<\/script/gi,'<\\/script')+'</script>')
    const page=`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${x.title} · ${x.plant}</title><style>body{margin:0;min-height:100svh;display:grid;place-items:center;background:${options.night?'#090909':'#f5f5f2'}}#plant{width:min(90vw,340px)}</style><body>${output}
<script>document.querySelector('#plant').addEventListener('baicao-change',e=>{if(['camellia','b12'].includes(e.detail.id))document.body.style.background=e.detail.value?'#090909':'#f5f5f2'})</script></body></html>`
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}))
    a.download=x.n+'-'+x.plant+'.html'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  host.addEventListener('click',async e=>{
    const card=e.target.closest('.plant-card')
    if(card && e.target.closest('a')){
      const slot=card.querySelector('.plant-slot')
      lastCard={n:slot.dataset.plant,top:slot.getBoundingClientRect().top}
    }
    const b=e.target.closest('button')
    if(!b)return
    if(b.classList.contains('play')){
      if(b.getAttribute('aria-pressed')==='true')player.stop()
      else player.start(b.closest('.plant-group')||$('#plant-results'),b)
    }else if(b.classList.contains('plant-compare')){
      present(compare?'':$('.plant-variants')?'design':'branches')
    }else if(b.dataset.axis){
      if(compare!==b.dataset.axis)present(b.dataset.axis)
      else if(!player.playing())player.start($('#plant-results'),$('.plant-options .play'))
    }else if(b.dataset.mode){
      if(b.getAttribute('aria-pressed')==='true')return
      const key=b.dataset.mode
      for(const other of b.parentNode.children)other.setAttribute('aria-pressed',String(other===b))
      if(key==='night')return onNight(b.dataset.val==='1',b)
      flags[key]=b.dataset.val==='1'
      if(key!=='slow')store.set(key,b.dataset.val)
      if(!compare)engine?.configure(settings())
      else for(const slot of mounted.keys())controller(slot).configure(settings(slot))
      player.refresh()
      refreshCode()
    }else if(b.dataset.export){
      const status=host.querySelector('output'),x=current,kind=b.dataset.export
      const text=kind==='prompt'?`设计一个「${x.plant}」${x.title}，使用${flags.branches?'枝叶':'标准'}版、${getNight()?'黑夜':'白天'}主题和${flags.mono?'极简':'上色'}风格。${x.note} 让模型姿态跟随操作进度。保持触控和键盘可用，支持中途反向和减弱动态。`:snippet(x,settings())
      b.disabled=true
      if(kind==='file'){
        status.textContent='正在准备…'
        try{await standalone(x,settings());status.textContent='已生成 HTML'}
        catch{status.textContent='请从网站打开后下载'}
      }else{
        try{await navigator.clipboard.writeText(text);status.textContent='已复制'}
        catch{
          const pre=host.querySelector('pre')
          if(!pre||current!==x)return
          pre.textContent=text;pre.focus();getSelection().selectAllChildren(pre)
          status.textContent='已选中，请手动复制'
        }
      }
      b.disabled=false
    }
  })
  return {show,leave,setNight,search}
}

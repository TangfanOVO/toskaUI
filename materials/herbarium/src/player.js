import {early} from './demo-early.js'
import {mid} from './demo-mid.js'
import {late} from './demo-late.js'

export const score = {...early,...mid,...late}

function step(scene) {
  const {root,handle,number}=scene
  const el=(selector,index=0)=>{
    const node=root.querySelectorAll(selector)[index]
    if(!node)throw Error(`${number} 缺少演示目标 ${selector} [${index}]`)
    return node
  }
  const actions=score[number]
  actions[scene.beat++ % actions.length]({
    root, value:handle.value, set:handle.set,
    tap:(selector,i)=>el(selector,i).click(),
    key:(selector,key,i)=>el(selector,i).dispatchEvent(
      new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true})),
    input(selector,text,i){
      const field=el(selector,i)
      field.value=text
      field.dispatchEvent(new Event('input',{bubbles:true}))
    }
  })
}

// Each duplicate of the same model needs a separate state store. Different
// numbers share one controller. Reuse the WebGL contexts across replays.
export function createPlayer(host,options,byNumber,paintTheme){
  const pool=[],scenes=new Map(),controllers=new Map()
  let scope,button,clock,visible,stopButton,round,inView
  const playing=()=>!!scope
  const hide=slot=>{
    const scene=scenes.get(slot)
    if(!scene)return
    scene.handle.unmount()
    scene.layer.remove()
    if(scene.theme)paintTheme(slot)
    slot.parentElement.classList.remove('performing')
    scenes.delete(slot)
  }
  function reveal(slot){
    if(scenes.has(slot)||!slot.isConnected)return
    const number=slot.dataset.plant
    const theme=number==='03'||number==='50'
    const lane=Number(slot.dataset.lane||0)
    // A theme gesture must never recolour another example in a group.
    const i=theme&&!slot.closest('.plant-detail')?(number==='03'?1:2):lane
    if(!controllers.has(i)){
      const garden=pool[i]??=window.JingtingHerbarium.create()
      garden.prepareDemo(options(slot))
      controllers.set(i,garden)
    }
    const layer=document.createElement('div')
    layer.className='plant-movie'
    layer.inert=true
    layer.setAttribute('aria-hidden','true')
    layer.dataset.demo=number
    slot.after(layer)
    if(theme&&!slot.closest('[data-axis="night"]'))layer.classList.add('local-theme')
    const handle=controllers.get(i).mount(layer,byNumber.get(number).key,
      theme?{onChange:v=>paintTheme(slot,v)}:{})
    // Different default selections in the catalogue should not put the
    // two editions of the reading cards a full gesture out of phase.
    if(number==='62a'||number==='60a')handle.set({index:0})
    slot.parentElement.classList.add('performing')
    scenes.set(slot,{layer,theme,number,handle,root:layer.shadowRoot,beat:/^(05|09|14)/.test(number)?round:0})
  }
  function tick(){
    if(!scope||document.hidden||!inView)return
    round++
    for(const scene of scenes.values()){
      try{step(scene)}catch(error){
        console.error('演示出错',scene.number,error)
        stop()
        return
      }
    }
    // One clock for every variant, even on a busy frame. No queued gestures
    // to catch up on when the tab becomes visible again.
    if(scenes.size)clock=setTimeout(tick,options().slow?4000:1650)
  }
  function stop(){
    clearTimeout(clock)
    visible?.disconnect()
    for(const slot of scenes.keys())hide(slot)
    controllers.clear()
    button?.setAttribute('aria-pressed','false')
    stopButton?.remove()
    scope=button=stopButton=visible=null
  }
  function start(container,trigger){
    stop()
    inView=true
    round=0
    scope=container
    button=trigger
    button.setAttribute('aria-pressed','true')
    const slots=scope.querySelectorAll('.plant-slot')
    if(scope.classList.contains('plant-group')){
      // A section heading can be the very last thing visible at the fold.
      if(trigger.getBoundingClientRect().bottom>innerHeight-175){
        scope.scrollIntoView({block:'start',behavior:'instant'})
      }
      stopButton=button.cloneNode(true)
      stopButton.classList.add('floating-stop')
      stopButton.setAttribute('aria-label','停止播放这一组')
      stopButton.hidden=true
      stopButton.onclick=stop
      scope.append(stopButton)
    }
    // Compare all versions on the same beat. In the long directory, only
    // animate the cards visible on screen, including new rows as we scroll.
    const observer=visible=new IntersectionObserver(entries=>{
      if(scope!==container||visible!==observer)return
      const wasEmpty=!scenes.size
      for(const row of entries){
        if(row.target===trigger){stopButton.hidden=row.isIntersecting;continue}
        if(row.target===container){
          clearTimeout(clock)
          inView=row.isIntersecting
          if(inView)clock=setTimeout(tick,320)
          continue
        }
        if(row.isIntersecting)reveal(row.target)
        else hide(row.target)
      }
      if(!scenes.size)clearTimeout(clock)
      else if(wasEmpty&&stopButton)clock=setTimeout(tick,320)
    })
    if(stopButton){
      visible.observe(button)
      for(const slot of slots)visible.observe(slot)
    }else{
      for(const slot of slots)reveal(slot)
      visible.observe(container)
    }
  }
  function takeOver(e){
    if(scope && e.isTrusted && e.target.closest?.('.plant-slot'))stop()
  }
  for(const event of ['pointerdown','focusin','click'])host.addEventListener(event,takeOver,true)
  window.addEventListener('keydown',e=>{if(scope&&e.key==='Escape')stop()},true)
  document.addEventListener('visibilitychange',()=>{
    clearTimeout(clock)
    if(!document.hidden&&scope&&scenes.size)clock=setTimeout(tick,450)
  })
  function setNight(night){
    for(const garden of controllers.values())garden.configure({night})
  }
  return {start,stop,playing,setNight,refresh(){
    if(scope)start(scope,button)
  }}
}

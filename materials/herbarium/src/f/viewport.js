import {watch,nextTick} from 'vue'

// The sticky gallery bar can cover a focused control even when it is
// technically in the viewport. Standalone and modal examples have no bar.
function bounds(el){
 const viewport=window.visualViewport
 const top=viewport?.offsetTop||0
 const dialog=el.closest('dialog')?.getBoundingClientRect()
 const nav=dialog?null:el.closest('.book')?.querySelector('.nav')?.getBoundingClientRect()
 return [Math.max(top,dialog?.top??(nav&&nav.top<=top+1?nav.bottom:top))+7,
         Math.min(top+(viewport?.height||innerHeight),dialog?.bottom??Infinity)-7]
}
export function focusVisible(el){
 if(el.closest('.rehearsal'))return
 el.focus({preventScroll:true})
 const node=el.closest('label')||el
 const [top,bottom]=bounds(node),r=node.getBoundingClientRect()
 if(r.top<top||r.bottom>bottom)node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
}

// Use untransformed height. An expanding list can start edge-on.
export function fitPopup(open,root,selector){
 watch(open,(on,_,cleanup)=>{
  if(!on)return
  const controls=new AbortController()
  function place(){
   const host=root.value,panel=host?.querySelector(selector)
   if(!open.value||!panel||!panel.offsetWidth||getComputedStyle(panel).position!=='absolute')return
   const [top,bottom]=bounds(host),r=host.getBoundingClientRect()
   const scale=r.width/host.offsetWidth||1
   const above=(r.top-top)/scale,below=(bottom-r.bottom)/scale
   const up=panel.scrollHeight+2>below&&above>below
   panel.toggleAttribute('data-above',up)
   panel.style.setProperty('--room',Math.max(48,Math.floor(up?above:below))+'px')
  }
  nextTick(place)
  const frame=requestAnimationFrame(place)
  for(const target of [window,window.visualViewport])target?.addEventListener('resize',place,{signal:controls.signal})
  cleanup(()=>{cancelAnimationFrame(frame);controls.abort()})
 },{flush:'post'})
}

import {drift} from './fall.js'
import catalog from './catalog.json'
import {reactive,nextTick,computed,ref} from 'vue'
const mq=matchMedia('(prefers-reduced-motion: reduce)')
export const pointer=matchMedia('(hover: hover) and (pointer: fine)')
const initial=()=>({delivered:0,request:0,writing:false,draftReady:true,failNext:false,values:{},moon:false,reminder:false,pick:'1',dew:[43],rose:'1',page:2,fold:false,cover:false})
export const state=reactive({...initial(),demo:false,compact:false,mono:false,disabled:false,night:true,branches:document.body.dataset.twigs==='1',slow:false,still:mq.matches,reset:0,zoom:null})
const syncMotion=()=>{state.still=mq.matches;if(mq.matches){state.slow=false;flight?.finish();dawn?.skipTransition()}}
mq.addEventListener('change',syncMotion)
export const detach=()=>mq.removeEventListener('change',syncMotion)
export function restore(){request++;flight?.stop();dawn?.skipTransition();Object.assign(state,initial());state.night=true;state.disabled=false;state.reset++}
export const immediate=()=>state.still
let dawn,flight,request=0
// The switches acknowledge the press immediately. Paint changes underneath
// the petals only once they cover the screen. Reversing retraces that field.
const goal=ref(null)
export const selectedNight=computed(()=>goal.value??state.night)
export function changeNight(next,origin){
 const id=++request
 if(flight&&!state.still){goal.value=next;flight.aim(next);return}
 flight?.stop()
 dawn?.skipTransition()
 const light=origin?.querySelector('.floret,.b-sky')??origin
 const bounds=light?.getBoundingClientRect()
 const apply=async()=>{if(id===request)state.night=next;await nextTick()}
 // Do not snapshot a host application when a widget is embedded.
 if(state.still||!state.host?.()||!bounds||document.hidden){
   apply();return
 }
 const x=bounds.left+bounds.width*(light.classList.contains('floret')&&state.branches?.53:.5),y=bounds.top+bounds.height*.5
 const root=document.documentElement
 if(origin.closest('.camellia')){
   goal.value=next
   root.classList.add('jt-wind','jt-exposure')
   const done=()=>{flight=null;goal.value=null;root.classList.remove('jt-wind','jt-exposure')}
   try{
     flight=drift(origin,x,next,state.mono,state.slow?3925:1570,v=>{state.night=v},done)
   }catch{done();apply()}
   return
 }
 if(!document.startViewTransition){apply();return}
 const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+30
 root.style.setProperty('--jt-origin',x+'px '+y+'px')
 root.style.setProperty('--jt-r',radius+'px')
 root.style.setProperty('--jt-dur',state.slow?'2.95s':'1.18s')
 root.classList.add('jt-exposure')
 try{
   const vt=dawn=document.startViewTransition(apply)
   // During a native transition some engines retarget a second tap to
   // <html>. Forward only a complete press back to this same live button.
   const events=new AbortController()
   const within=e=>{
     if(dawn!==vt||request!==id||!origin.isConnected||origin.closest('[inert],:disabled')||e.target!==root)return false
     const r=origin.getBoundingClientRect()
     return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
   }
   let pressed=false
   const options={capture:true,signal:events.signal}
   document.addEventListener('pointerdown',e=>{pressed=e.isPrimary&&e.button===0&&within(e)},options)
   document.addEventListener('pointercancel',()=>{pressed=false},options)
   // WebKit can omit the post-touch click when the root was hit. Use
   // pointerup for touch, then disarm so a compatibility click is harmless.
   const complete=e=>{
     const reverse=pressed&&within(e)
     pressed=false
     if(reverse)origin.click()
   }
   document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')complete(e)},options)
   document.addEventListener('click',complete,options)
   vt.ready.catch(()=>{})
   vt.finished.catch(()=>apply()).finally(()=>{
     events.abort()
     if(dawn!==vt)return
     dawn=null;if(!flight)root.classList.remove('jt-exposure')
     for(const k of ['--jt-origin','--jt-r','--jt-dur'])root.style.removeProperty(k)
   })
 }catch{root.classList.remove('jt-exposure');apply()}
}
import {makePlates} from './g/list.js'
export const plates=makePlates(catalog)
export function animate(el,frames,duration,options={}){
 if(!el||state.still)return
 return el.animate(frames,{duration:duration*(state.slow?2.5:1),easing:'cubic-bezier(.21,.74,.25,1)',...options})
}

const opts=new URLSearchParams(location.search)
export const linked=id=>Number(opts.get('linked'))||({rail:1,slider:1,rose:1,pond:2,fern:2}[id]||1)
export const design=id=>Number(opts.get('study'))||({moon:1,dew:1,camellia:1,rail:4,slider:3,rose:2,pond:1,fern:3,trio:1}[id]||0)
if(opts.has('garden'))state.branches=true
const preview=document.body.dataset.simple==='1'
if(opts.has('day')||preview||location.hash.endsWith('mono-day'))state.night=false
if(preview||opts.has('mono')||/^#(garden-)?mono(-day)?$/.test(location.hash))state.mono=true
if(opts.has('compact'))state.compact=true
if(opts.has('slow')&&!state.still)state.slow=true

// A drag can end over a different option. Move keyboard focus without painting
// a keyboard outline on pointer-up, even if the preceding action was Escape.
export function focusFromPointer(el){
 el.focus({preventScroll:true})
 if(!el.matches(':focus')||el.hasAttribute('data-jt-touch'))return
 el.setAttribute('data-jt-touch','')
 function clear(){
   el.removeAttribute('data-jt-touch')
   el.removeEventListener('blur',clear)
   el.removeEventListener('keydown',clear,true)
 }
 el.addEventListener('blur',clear)
 el.addEventListener('keydown',clear,true)
}

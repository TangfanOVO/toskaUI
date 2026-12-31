import {onBeforeUnmount, ref, watch} from 'vue'
import {state as s} from '../common.js'
// Capture keeps the action reversible even if the finger leaves the illustration.
// Convert pointer deltas to the control's own coordinates for the zoomed preview.
export function gesture(start,move,end){
 let point,ignore=false
 function down(e){
   if(point||e.button!==0||!e.isPrimary||s.disabled)return
   const el=e.currentTarget,r=el.getBoundingClientRect()
   point={id:e.pointerId,el,r,x:e.clientX,y:e.clientY,z:el.offsetWidth/r.width,t:e.timeStamp,moved:false,dx:0,dy:0}
   ignore=false
   el.setPointerCapture(e.pointerId);start?.(point,e)
 }
 function drag(e){
   if(!point||e.pointerId!==point.id)return
   const p=point
   p.dx=(e.clientX-p.x)*p.z;p.dy=(e.clientY-p.y)*p.z
   if(Math.hypot(p.dx,p.dy)>4)p.moved=true
   move?.(p,e)
 }
 function finish(ev,cancel){
   if(!point||(ev&&ev.pointerId!==point.id))return
   const p=point;point=undefined
   ignore=p.moved||cancel
   if(p.el.hasPointerCapture(p.id))p.el.releasePointerCapture(p.id)
   end?.(p,cancel,ev)
 }
 const cancel=()=>finish(null,true)
 watch(()=>s.disabled,x=>{if(x)cancel()})
 onBeforeUnmount(cancel)
 return {pointerdown:down,pointermove:drag,pointerup:e=>finish(e,false),pointercancel:e=>finish(e,true),lostpointercapture:e=>finish(e,true),
  clickCapture:e=>{if(e.detail&&ignore){e.preventDefault();e.stopImmediatePropagation();ignore=false}},
  keydown:e=>{if(e.key==='Escape')cancel()}}
}
export function tween(ms,fn,done){
 if(s.still){fn(1);done?.();return ()=>{}}
 const start=performance.now(),len=ms*(s.slow?2.5:1)
 let raf
 function tick(now){
  const u=s.still?1:Math.min(1,(now-start)/len)
  fn(u)
  if(u<1)raf=requestAnimationFrame(tick);else done?.()
 }
 raf=requestAnimationFrame(tick)
 return ()=>cancelAnimationFrame(raf)
}
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const arrow=(e,n,i,cb)=>{
 const k=e.key,j=k==='Home'?0:k==='End'?n-1:k==='ArrowLeft'||k==='ArrowUp'?(i+n-1)%n:k==='ArrowRight'||k==='ArrowDown'?(i+1)%n:-1
 if(j<0)return
 e.preventDefault();cb(j)
}

export function follow(read,duration=620){
 const u=ref(Number(read())||0)
 let stop
 watch(read,n=>{
   stop?.()
   const origin=u.value
   stop=tween(duration,t=>u.value=origin+(Number(n)-origin)*(.5-.5*Math.cos(t*Math.PI)))
 })
 onBeforeUnmount(()=>stop?.())
 return u
}

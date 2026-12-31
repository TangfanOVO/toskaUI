<script setup>
import {ref,watch,onMounted,onBeforeUnmount,inject} from 'vue'
import {V,S,C,P} from '../loft.js'
import {Rig} from '../stage.js'
import {etched} from '../etched.js'
import {state as s} from '../common.js'
const props=defineProps({open:Boolean,page:Number,tip:Number,held:Number,focus:Number})
const canvas=ref(),large=inject('bLarge',false)
const rows=[0,1,2,3],width=73,height=144
const origin=i=>[22+1.18*S(1.8*i)-.45*i,18+i*36]
const goal=i=>{
 const selected=i===0?!props.open:props.open&&i===props.page+1
 const near=i===props.tip||i===props.focus
 return i>0&&!props.open?0:props.held===i?(selected?.76:.69):selected?1:near?.58:.055
}
let rig,ctx,io,raf=0,last=0,visible=false
const positions=rows.map(goal),speeds=rows.map(()=>0)
// Each internode ends at the midpoint of a button. No stalk projects
// beyond the start of its lamina, even at the smallest preview pose.
function culm(b){
 const center=i=>V(origin(i)[0],-origin(i)[1],-2)
 for(const i of rows){
  const p=center(i),q=i===3?p.clone().add(V(1,-16,0)):center(i+1)
  const r=2.28+.19*i
  b.tube([p,p.clone().lerp(q,.5).add(V(.37*C(i),0,-.47)),q],t=>r*(1-.12*S(P*t)),i%2?0x80937b:0x809171,4,16,10)
  b.oval(p,[r+.86,1.24,r+.92],0xa79d75,4,0,12)
  b.oval(p.clone().add(V(0,-1.55,0)),[r+.58,.68,r+.61],0x657553,4,0,10)
  if(!i){
   b.tube([p,V(21,-9,-3),V(22,-.9,-2)],2.16,0x8d9a7b,4,9,10)
   b.oval(V(22,-1,-2),[2.24,.77,2.63],0x6e7858)
  }
 }
}
function knot(b){
 b.oval(V(0,0,1.3),[4.18,2.38,3.8],0xb8a66d,4)
}
function wake(){if(visible&&!raf&&(large||s.zoom==null))raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0
 const dt=Math.min(.054,last?(now-last)*.001:.016)/(s.slow?2.5:1)
 last=now
 let moving=false
 rig??=new Rig(width,height)
 rig.begin()
 rig.part('culm',culm,{x:0,y:0})
 for(const i of rows){
   const dest=goal(i),dx=positions[i]-dest,w=dest>positions[i]?14.4:16.1
   const speed=speeds[i],k=speed+w*dx
   if(s.still||s.disabled||Math.abs(dx)+Math.abs(speed)*.04<.002){positions[i]=dest;speeds[i]=0}
   else{
    positions[i]=dest+(dx+k*dt)*Math.exp(-w*dt)
    speeds[i]=(speed-w*k*dt)*Math.exp(-w*dt)
    moving=true
   }
   const [x,y]=origin(i),p=positions[i]
   rig.part('knot'+i,knot,{x,y,z:1,scale:.46+.77*p,emphasis:p})
 }
 ctx.clearRect(0,0,width,height);rig.finish(ctx,s)
 if(rig.raster&&s.mono)etched(ctx,rig,s.night)
 canvas.value.dataset.growth=positions.map(v=>v.toFixed(3)).join(',')
 if(moving)wake();else last=0
}
watch(()=>[...rows.map(goal),s.zoom,s.disabled,s.still,s.mono,s.night],wake)
onMounted(()=>{
 const c=canvas.value,k=large?4:3
 c.width=width*k;c.height=height*k;ctx=c.getContext('2d');ctx.scale(k,k)
 io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else{cancelAnimationFrame(raf);last=raf=0}},{rootMargin:'80px'})
 io.observe(c)
})
onBeforeUnmount(()=>{io?.disconnect();cancelAnimationFrame(raf);rig?.dispose()})
</script>
<template><canvas class="b-joints" ref="canvas" aria-hidden="true"/></template>

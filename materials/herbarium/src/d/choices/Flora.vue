<script setup>
import {samePose} from '../../frame.js'
import {ref,onMounted,onBeforeUnmount,watch} from 'vue'
import {state as s} from '../../common.js'
import {Rig} from '../../stage.js'
import {etched} from '../../etched.js'
import {draw} from './plants.js'
const p=defineProps({kind:Number,large:Boolean,index:Number,scores:Array,hot:Number,down:Number})
const el=ref(),[width,height]=[[0,0],[64,138],[106,106],[72,46]][p.kind]
let raf=0,observer,ctx,rig,visible=false,prev=0
const states=p.scores.map(value=>[value,0,0])
const velocity=states.map(()=>[0,0,0])
function wake(){if(!raf&&ctx&&visible&&(s.zoom===null||p.large))raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0
 const still=s.still||s.disabled,dt=Math.min(.06,Math.max(.001,(prev?now-prev:16)/1000))/(s.slow?2.5:1)
 prev=now
 let again=false
 states.forEach((a,i)=>{
   const goals=[p.scores[i],+(p.hot===i||p.hot===4),+(p.down===i||p.down===4)]
   for(let j=0;j<3;j++){
     const v=velocity[i],goal=still&&j?0:goals[j],delta=a[j]-goal
     const rate=j===2?37:j===1?22:p.kind===1?14:p.kind===2?14+i:13
     if(still||Math.abs(delta)+.035*Math.abs(v[j])<.002){v[j]=0;a[j]=goal;continue}
     const k=v[j]+delta*rate,d=Math.exp(-dt*rate)
     a[j]=goal+(delta+dt*k)*d
     v[j]=(v[j]-dt*rate*k)*d
     again=true
   }
 })
 ctx.clearRect(0,0,width,height)
 rig??=new Rig(width,height)
 rig.dense=p.kind===3
 rig.begin()
 draw(rig,p.kind,states,p.index,p.kind===1&&s.branches)
 rig.finish(ctx,s,p.kind===2?159:170)
 if(s.mono&&rig.raster&&p.kind!==2)etched(ctx,rig,s.night)
 el.value.dataset.ready='yes'
 if(again)wake()
 else prev=0
}
watch(()=>[...p.scores,p.hot,p.down,s.night,s.branches,s.mono,s.disabled,s.still,s.zoom],(next,last)=>{
 if(!samePose(next,last))wake()
})
onMounted(()=>{
 const c=el.value,k=p.large?4:Math.max(2.5,Math.min(window.devicePixelRatio,3))
 c.width=Math.ceil(width*k);c.height=Math.ceil(height*k)
 ctx=c.getContext('2d');ctx.scale(c.width/width,c.height/height)
 observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else{cancelAnimationFrame(raf);raf=prev=0}},{rootMargin:'116px'})
 observer.observe(c)
})
onBeforeUnmount(()=>{observer?.disconnect();cancelAnimationFrame(raf);rig?.dispose();ctx=null})
</script>
<template><canvas class="dn-plant" :data-kind="kind" aria-hidden="true" ref="el"/></template>

<script setup>
import {etched} from '../../etched.js'
import {ref,watch,onMounted,onBeforeUnmount} from 'vue'
import {state as s} from '../../common.js'
import {Rig} from '../../stage.js'
import {daisies,olives,violet} from './flora.js'
const p=defineProps({kind:Number,large:Boolean,version:Number,scores:Array,hover:Number,down:Number,enter:Boolean})
const canvas=ref()
const [w,h]=p.kind===1?(p.version===2?[109,98]:[242,70]):p.kind===2?[36,34]:p.version===2?[204,48]:[88,84]
const draw=[null,daisies,olives,violet][p.kind]
const poses=p.scores.map(value=>[p.enter&&!s.still?.06:value,0,0])
const velocities=poses.map(()=>[0,0,0])
let frameId=0,observer,visible=false,last=0,ctx,rig
function wake(){if(!frameId&&ctx&&visible&&(s.zoom===null||p.large))frameId=requestAnimationFrame(step)}
function step(now){
 frameId=0
 const dt=Math.max(.001,Math.min(.068,last?(now-last)/1000:.016))/(s.slow?2.5:1)
 last=now
 let more=false
 poses.forEach((pose,i)=>{
   const target=[p.scores[i],Number(i===p.hover&&!s.disabled),Number(i===p.down&&!s.disabled)]
   for(let j=0;j<3;j++){
     const speed=velocities[i],goal=target[j],d=pose[j]-goal
     const rate=j===2?43:j===1?23:p.kind===1?17+(i%3):p.kind===2?14:i===4?10:15
     if(s.still||s.disabled||Math.abs(d)+.036*Math.abs(speed[j])<.002) {
       speed[j]=0;pose[j]=goal;continue
     }
     const k=speed[j]+rate*d,fall=Math.exp(-rate*dt)
     pose[j]=goal+(d+k*dt)*fall
     speed[j]=(speed[j]-rate*k*dt)*fall;more=true
   }
 })
 rig??=new Rig(w,h)
 rig.begin();draw(rig,poses,p.version,s.branches,s.mono)
 ctx.clearRect(0,0,w,h);rig.finish(ctx,s,p.kind===1?164:p.kind===2?169:170)
 if(p.kind===3&&s.mono&&rig.raster)etched(ctx,rig,s.night)
 if(more)wake()
 else last=0
}
watch(()=>[p.scores,p.hover,p.down,s.night,s.branches,s.mono,s.disabled,s.still,s.zoom],wake,{deep:true})
onMounted(()=>{
 const c=canvas.value,density=p.large?4:Math.max(2,Math.min(devicePixelRatio,3))
 c.width=Math.round(w*density);c.height=Math.round(h*density)
 ctx=c.getContext('2d');ctx.scale(c.width/w,c.height/h)
 observer=new IntersectionObserver(([e])=>{
   visible=e.isIntersecting
   if(visible)wake()
   else{cancelAnimationFrame(frameId);frameId=last=0}
 },{rootMargin:'96px'})
 observer.observe(c)
})
onBeforeUnmount(()=>{observer?.disconnect();cancelAnimationFrame(frameId);rig?.dispose();ctx=null})
</script>
<template><canvas ref="canvas" class="ef-sprig" :style="{aspectRatio:w+'/'+h}" aria-hidden="true"/></template>

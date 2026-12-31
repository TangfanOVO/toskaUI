<script setup>
import {onMounted,onBeforeUnmount,ref,watch} from 'vue'
import {state as s} from '../../common.js'
import {Rig} from '../../stage.js'
import {draw} from './shoots.js'
const props=defineProps({kind:String,large:Boolean,value:Number,intent:Number})
const el=ref(),kind=props.kind
const [w,h]=kind==='bamboo'?[58,146]:kind==='glory'?[140,130]:[136,136]
let rig,observer,visible=false,frame=0,last=0,pos=props.value,tension=0
function paint(){
 const c=el.value
 if(!visible||!c||!props.large&&s.zoom!==null)return
 rig??=new Rig(w,h)
 const ctx=c.getContext('2d')
 ctx.setTransform(c.width/w,0,0,c.height/h,0,0)
 ctx.clearRect(0,0,w,h)
 rig.begin()
 draw(rig,kind,pos,tension,s.branches)
 rig.finish(ctx,s,kind==='glory'?168:kind==='bamboo'?170:169)
}
function tick(time){
 frame=0
 if(!visible)return
 const dt=Math.min(45,Math.max(1,time-last))/(s.slow?2.5:1)
 last=time
 const approach=(p,to,ms)=>s.still||Math.abs(p-to)<.003?to:p+(to-p)*(1-Math.exp(-dt/ms))
 tension=approach(tension,props.intent,107)
 if(kind==='bamboo'||s.still)pos=props.value
 else if(kind==='kaki')pos=Math.max(0,Math.min(1,pos+(props.value?1:-1)*dt/526))
 else pos=approach(pos,props.value,113)
 paint()
 if(pos!==props.value||tension!==props.intent)frame=requestAnimationFrame(tick)
}
function start(){if(!frame&&visible){last=performance.now();frame=requestAnimationFrame(tick)}}
watch(()=>[props.value,props.intent,s.mono,s.night,s.zoom,s.still],start)
onMounted(()=>{
 const scale=props.large?3.5:2
 el.value.width=w*scale;el.value.height=h*scale
 observer=new IntersectionObserver(([e])=>{
   visible=e.isIntersecting
   if(visible){pos=props.value;tension=props.intent;paint()}
 },{rootMargin:'90px'})
 observer.observe(el.value)
})
onBeforeUnmount(()=>{observer?.disconnect();cancelAnimationFrame(frame);rig?.dispose()})
</script>
<template><canvas ref="el" class="es-model" :data-kind="kind" aria-hidden="true"/></template>

<script setup>
import {requestFrame,cancelFrame} from '../../frame.js'
import {onMounted,onUnmounted,ref,watch} from 'vue'
import {state as s} from '../../common.js'
import {Rig} from '../../stage.js'
import {etched} from '../../etched.js'
import {compose} from './models.js'

const p=defineProps({kind:String,value:Number,large:Boolean,press:Boolean})
const el=ref()
const hover=ref(Number(p.press))
let rig,observer,visible=false,frame=0,last=0
const size=152
function paint(){
 const canvas=el.value
 if(!canvas||!visible||!p.large&&s.zoom!=null)return
 rig??=new Rig(size,size)
 const ctx=canvas.getContext('2d')
 ctx.setTransform(canvas.width/size,0,0,canvas.height/size,0,0)
 ctx.clearRect(0,0,size,size)
 rig.begin()
 compose(rig,p.kind,p.value,hover.value,s.branches)
 rig.finish(ctx,s,170)
 if(rig.raster&&s.mono)etched(ctx,rig,s.night)
 canvas.dataset.ready='yes'
}
function step(t){
 frame=0
 const target=Number(p.press)
 const dt=Math.min(56,Math.max(1,t-last))
 last=t
 hover.value+=(target-hover.value)*(1-Math.exp(-dt/(s.slow?205:82)))
 if(s.still||Math.abs(target-hover.value)<.006)hover.value=target
 if(hover.value!==target&&visible)frame=requestFrame(step)
}
watch(()=>[hover.value,p.value,s.branches,s.mono,s.night,s.zoom],paint,{flush:'post'})
watch(()=>[p.press,s.still],()=>{if(!frame){last=performance.now();frame=requestFrame(step)}})
onMounted(()=>{
 el.value.width=el.value.height=p.large?548:304
 observer=new IntersectionObserver(([e])=>{
   visible=e.isIntersecting
   if(visible){hover.value=Number(p.press);paint()}
 },{rootMargin:'130px'})
 observer.observe(el.value)
})
onUnmounted(()=>{observer?.disconnect();cancelFrame(frame);rig?.dispose()})
</script>
<template><canvas class="dc-flora" :data-kind="kind" ref="el" aria-hidden="true"/></template>

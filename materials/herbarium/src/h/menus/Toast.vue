<script setup>
import {ref,onBeforeUnmount,onMounted} from 'vue'
import {state as s} from '../../common.js'
import Mesh from '../Mesh.vue'
import Icon from '../../Icon.vue'
import {letter} from './dispatch.js'
defineProps({number:Number,large:Boolean})
const emit=defineEmits(['dismiss'])
const drag=ref(false),dx=ref(0),over=ref(false),focus=ref(false),hidden=ref(document.hidden),left=ref(1)
let raf,prev,grip,dead=false
function press(e){
 if(e.button||!e.isPrimary||e.target.closest('button'))return
 grip={x:e.clientX,t:e.timeStamp,id:e.pointerId}
 drag.value=true;e.currentTarget.setPointerCapture(e.pointerId)
}
function glide(e){
 if(!grip||e.pointerId!==grip.id)return
 const x=e.clientX-grip.x
 dx.value=x<0?x*.18:x
}
function release(e,cancel=false){
 if(!grip||e.pointerId!==grip.id)return
 const d=dx.value
 if(!cancel&&(d>e.currentTarget.getBoundingClientRect().width*.35||d>30&&d/(e.timeStamp-grip.t)>.49))dismiss()
 else dx.value=0
 drag.value=false;grip=undefined
}
function dismiss(){if(!dead){dead=true;emit('dismiss')}}
function tick(now){
 if(dead)return
 if(!(hidden.value||over.value||drag.value||focus.value))left.value=Math.max(0,left.value-Math.min(120,now-prev)/(s.slow?12900:5200))
 prev=now
 if(!left.value)dismiss()
 else raf=requestAnimationFrame(tick)
}
function visibility(){hidden.value=document.hidden}
onMounted(()=>{prev=performance.now();raf=requestAnimationFrame(tick);document.addEventListener('visibilitychange',visibility)})
onBeforeUnmount(()=>{dead=true;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility)})
</script>
<template>
 <div class="h-mtoast" @pointerenter="e=>over=e.pointerType==='mouse'" @pointerleave="over=false" @focusin="focus=true" @focusout="focus=false" @keydown.esc.prevent.stop="dismiss">
  <div :class="{'h-mswipe':drag}" :style="{transform:'translateX('+dx+'px)',opacity:1-Math.max(0,dx)/340}" @pointerdown="press" @pointermove="glide" @pointerup="release" @pointercancel="release($event,true)" @lostpointercapture="release($event,true)">
   <Mesh :draw="letter" :w="84" :h="66" :pose="[drag?Math.min(1,Math.abs(dx)/124):0,+over,0]" :large="large"/>
   <span>第 {{number}} 封花信已送达</span>
   <button aria-label="收起花信" @click="dismiss"><Icon name="close"/></button>
   <i aria-hidden="true" :style="{transform:'scaleX('+left+')'}"></i>
  </div>
 </div>
</template>


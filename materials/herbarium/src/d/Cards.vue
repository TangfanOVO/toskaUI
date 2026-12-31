<script setup>
import {requestFrame,cancelFrame} from '../frame.js'
import {ref,watch,useId,onBeforeUnmount} from 'vue'
import {state as s} from '../common.js'
import Surface from '../g/Surface.vue'
import {follow} from '../g/motion.js'
import Flora from './cards/Flora.vue'

const props=defineProps({item:Object,large:Boolean})
const id=props.item.id,n=props.item.slot,uid='dc-'+useId()
s.values[id]??=n===4?{open:false}:n===5?{choice:0}:{back:false}
const v=s.values[id]
const times=[['晨读','07:30'],['晚读','20:00']]
const goal=()=>+(n===4?v.open:n===5?v.choice===1:v.back)
const pos=ref(goal()),press=ref(-1)
const over=ref(false)
const touch=n===6?follow(()=>[0,+over.value,+(press.value===0)],()=>false,'63'):null
let raf=0,drag,skip=false,velocity=0
function halt(){cancelFrame(raf);raf=0}
function settle(){
 if(s.still||!props.large&&s.zoom!=null){halt();pos.value=goal();velocity=0;return}
 if(raf)return
 let prev=performance.now()
 const loop=t=>{
   raf=0
   const dt=Math.min(.05,(t-prev)/1000)/(s.slow?2.5:1)
   prev=t
   const w=n===4?9.5:n===5?12:8.5
   // Exact critically damped motion keeps velocity on a sudden reversal.
   const delta=pos.value-goal(),k=velocity+w*delta,d=Math.exp(-dt*w)
   velocity=(velocity-w*dt*k)*d
   pos.value=goal()+(delta+dt*k)*d
   if(Math.abs(pos.value-goal())<.001&&Math.abs(velocity)<.025){pos.value=goal();velocity=0}
   else raf=requestFrame(loop)
 }
 raf=requestFrame(loop)
}
watch(goal,settle)
function escape(e){if(e.key==='Escape')cancel(e)}
function stopDrag(){
 window.removeEventListener('keydown',escape,true)
 window.removeEventListener('blur',cancel)
 press.value=-1;drag=null
}
watch(()=>[s.still,s.disabled,s.zoom],()=>{stopDrag();settle()})
onBeforeUnmount(()=>{stopDrag();halt()})
function start(e){
 if(drag||s.disabled||!e.isPrimary||e.button!==0)return
 // WebKit may send keydown to the body while a button holds capture.
 window.addEventListener('keydown',escape,true)
 window.addEventListener('blur',cancel)
 skip=false
 drag={id:e.pointerId,x:e.clientX,start:pos.value,width:e.currentTarget.getBoundingClientRect().width}
 e.currentTarget.setPointerCapture(e.pointerId)
 press.value=0
}
function slide(e){
 if(drag?.id!==e.pointerId)return
 const d=e.clientX-drag.x
 if(!skip&&Math.abs(d)<5)return
 if(!skip)drag.start=pos.value
 skip=true;halt();velocity=0
 const u=(v.back?-1:1)*(Math.abs(d)/(drag.width*.74))
 if(!s.still)pos.value=Math.max(0,Math.min(1,drag.start+u))
}
function release(e,restore=false){
 if(drag?.id!==e.pointerId)return
 if(!restore)slide(e)
 if(!restore&&skip&&Math.abs(e.clientX-drag.x)>drag.width*.235)v.back=!v.back
 stopDrag()
 settle()
}
function flip(e){
 if(s.disabled)return
 if(skip&&e.detail>0){skip=false;return}
 v.back=!v.back
}
function cancel(e){
 if(!drag)return
 e.preventDefault();e.stopPropagation()
 skip=true;stopDrag()
 settle()
}
</script>
<template>
<div v-if="n===4" class="dcard dc-magnolia" :style="{'--bloom':pos,'--lift':Math.sin(Math.PI*pos)}">
 <button type="button" :disabled="s.disabled" :aria-expanded="v.open" :aria-controls="uid" @click="v.open=!v.open"
  @pointerdown="press=0" @pointerup="press=-1" @pointerleave="press=-1" @pointercancel="press=-1">
  <span class="dc-copy">
   <span class="dc-date"><i>03 / 16</i> 花信</span>
   <strong>窗前的白玉兰</strong>
   <span class="dc-blurb">昨晚还合着的三朵花，<br>今早开了两朵。</span>
   <span class="dc-read">{{v.open?'收起':'读下去'}}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 7 6 6 6-6"/></svg></span>
  </span>
  <Flora kind="magnolia" :value="pos" :large="large" :press="press===0"/>
 </button>
 <div class="dc-fold" :style="{gridTemplateRows:pos+'fr'}" :id="uid" :aria-hidden="!v.open"><div>
  <p>午后推窗，手背碰到一片凉丝丝的花瓣。低头一看，第三朵也开了。</p>
 </div></div>
</div>
<div v-else-if="n===5" role="radiogroup" aria-label="阅读提醒时间" class="dcard dc-ginkgo">
 <label v-for="([title,time],i) in times" :key="title" :class="{picked:v.choice===i}"
 @pointerdown="press=i" @pointerup="press=-1" @pointerleave="press=-1" @pointercancel="press=-1">
  <input v-model="v.choice" :name="uid" type="radio" :value="i" :disabled="s.disabled">
  <strong>{{title}}</strong>
  <Flora :kind="i?'dusk':'dawn'" :value="i?pos:1-pos" :large="large" :press="press===i"/>
  <time :datetime="time">{{time}}</time>
 </label>
</div>
<div v-else class="dcard dc-camellia">
 <button type="button" :disabled="s.disabled" :aria-pressed="v.back" :aria-label="v.back?'山茶科，山茶，Camellia japonica。返回谜面':'哪一种花？叶缘有细齿，冬末开红花。翻看答案'"
 @pointerenter="over=$event.pointerType==='mouse'" @pointerleave="over=false"
 @click="flip" @pointerdown="start" @pointermove="slide" @pointerup="release" @pointercancel="release($event,true)"
 @lostpointercapture="release($event,true)">
  <span class="dc-board" :class="{revealing:pos>.001&&pos<.999}" :style="{'--open':pos}">
   <Surface kind="63" :pose="[pos,touch[1],touch[2],pos]" :large="large"/>
   <span class="dc-face" :style="{opacity:Math.max(0,1-pos*3.35),transform:'perspective(310px) rotateY('+(-83*pos)+'deg)'}" :aria-hidden="v.back">
    <small>冬日花笺</small>
    <strong>哪一种花？</strong>
    <span class="dc-blurb">叶缘有细齿，<br>冬末开红花。</span>
    <span class="dc-read">滑开看答案<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10H17M12 5l5 5-5 5"/></svg></span>
   </span>
   <span class="dc-face dc-answer" :style="{opacity:Math.max(0,(pos-.69)/.31),transform:'scale('+(.69+.31*pos)+')'}" :aria-hidden="!v.back">
    <small>山茶科</small>
    <strong>山茶</strong>
    <em lang="la">Camellia japonica</em>
    <span class="dc-read">返回谜面<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7h8a4 4 0 0 1 0 8H9M8 3 4 7l4 4"/></svg></span>
   </span>
  </span>
 </button>
</div>
</template>

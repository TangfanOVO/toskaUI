<script setup>
import {ref,nextTick,watch,onBeforeUnmount} from 'vue'
import {labels} from './list.js'
import {state as s} from '../common.js'
import Pose from '../h/tint/Pose.vue'
import {specimen} from './models.js'
const p=defineProps({v:Object,large:Boolean})
const matrix=labels.map((_,i)=>specimen(i))
const list=ref(),held=ref(-1),hot=ref(-1),base=ref([]),cursor=ref(null),notice=ref('')
let start=0,pointer=null,unit=0
function begin(i){
 if(held.value!==-1||s.disabled)return
 base.value=p.v.order.slice();held.value=i
 notice.value='已拿起'+labels[i]+'，上下移动，回车放下'
}
function move(i,k){
 const order=p.v.order.slice(),j=order.indexOf(i)
 if(j===k||k<0||k>=order.length)return
 order.splice(j,1);order.splice(k,0,i);p.v.order=order
 notice.value=labels[i]+'移到第 '+(k+1)+' 位'
}
function startDrag(e,i){
 if(!e.isPrimary||e.button!==0||s.disabled||pointer!==null)return
 if(held.value!==-1)finish(false)
 e.currentTarget.focus({preventScroll:true})
 e.currentTarget.setPointerCapture(e.pointerId)
 begin(i);pointer=e.pointerId
 window.addEventListener('keydown',escape,true)
 window.addEventListener('blur',abort)
 unit=list.value.getBoundingClientRect().height/4
 start=e.clientY-unit*base.value.indexOf(i)
 cursor.value=base.value.indexOf(i)
}
function drag(e){
 if(pointer===null||pointer!==e.pointerId)return
 cursor.value=Math.min(3,Math.max(0,(e.clientY-start)/unit))
 move(held.value,Math.round(cursor.value))
}
function escape(e){
 if(e.key!=='Escape'||pointer===null)return
 e.preventDefault();e.stopPropagation()
 finish(true,true)
}
function abort(){finish(true)}
onBeforeUnmount(abort)
function finish(cancel,restore=false){
 if(held.value===-1)return
 window.removeEventListener('keydown',escape,true)
 window.removeEventListener('blur',abort)
 const i=held.value
 const handle=list.value?.querySelector('[data-key="'+i+'"]')
 if(pointer!==null&&handle?.hasPointerCapture(pointer))handle.releasePointerCapture(pointer)
 if(cancel)p.v.order=base.value.slice()
 pointer=null;cursor.value=null;held.value=-1
 notice.value=(cancel?'已取消，':'')+labels[i]+'在第 '+(p.v.order.indexOf(i)+1)+' 位'
 if(restore)nextTick(()=>list.value?.querySelector('[data-key="'+i+'"]')?.focus({preventScroll:true}))
}
function key(e,i){
 if(s.disabled)return
 if(e.key==='Escape'&&held.value!==-1){e.stopPropagation();e.preventDefault();finish(true,true);return}
 if(pointer!==null||![' ','Enter','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
 e.preventDefault()
 if(e.key===' '||e.key==='Enter'){
   if(!e.repeat)held.value===-1?begin(i):finish(false,true)
   return
 }
 begin(i)
 move(i,e.key==='Home'?0:e.key==='End'?3:p.v.order.indexOf(i)+(e.key==='ArrowUp'?-1:1))
}
watch(()=>[s.disabled,s.zoom],()=>{finish(true);hot.value=-1})
</script>
<template>
 <div class="i-order">
  <div class="i-stack" ref="list" role="group" aria-label="花序，上下键调整，回车放下，Esc 取消">
   <button v-for="i in (held===-1?v.order:base)" :key="i" :data-key="i" :aria-pressed="held===i"
     :aria-label="labels[i]+'，第 '+(v.order.indexOf(i)+1)+' 位，共四位'"
     :class="{dragging:held===i&&cursor!==null}" :style="{transform:'translateY('+(held===i&&cursor!==null?cursor:v.order.indexOf(i))*100+'%)'}"
     @pointerdown.prevent="startDrag($event,i)" @pointermove="drag" @pointerup="e=>{if(pointer===e.pointerId){drag(e);finish(false,true)}}" @lostpointercapture="e=>{if(pointer===e.pointerId)finish(true)}"
     @pointercancel="finish(true)" @keydown="key($event,i)" @blur="()=>{if(pointer===null&&held===i)finish(false)}"
     @pointerenter="hot=i" @pointerleave="hot=-1">
     <small>{{String(v.order.indexOf(i)+1).padStart(2,'0')}}</small>
     <Pose :draw="matrix[i]" :w="56" :h="50" :large="large" :goal="[+(hot===i||held===i),+(held===i)]"/>
     {{labels[i]}}
     <svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true"><circle v-for="n in 6" :key="n" :cx="n%2?5:11" :cy="4+Math.floor((n-1)/2)*6" r="1.32" fill="currentColor"/></svg>
   </button>
  </div>
  <span class="i-note" role="status">{{notice}}</span>
 </div>
</template>

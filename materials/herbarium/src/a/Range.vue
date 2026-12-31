<script setup>
import {computed,ref,watch,onBeforeUnmount} from 'vue'
import {state as s,focusFromPointer} from '../common.js'
import Plant from '../Plant.vue'
const props=defineProps({modelValue:Array,large:Boolean})
const emit=defineEmits(['update:modelValue'])
const rail=ref(),held=ref(null)
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// Give each bead room without discarding fine intervals in the actual range.
const centers=computed(()=>{
 const [a,b]=props.modelValue,gap=b-a
 // Approach contact gradually, even when a bead is against an end stop.
 const half=(gap<34?17+gap*gap/68:gap)/2
 const mid=clamp((a+b)/2,half,100-half)
 return [mid-half,mid+half]
})
let start
function set(i,n){
 const next=[...props.modelValue]
 next[i]=i?clamp(Math.round(n),next[0]+1,100):clamp(Math.round(n),0,next[1]-1)
 if(next[i]!==props.modelValue[i])emit('update:modelValue',next)
}
function key(e,i){
 if(e.key==='Escape'&&start){e.preventDefault();e.stopPropagation();end(null,true);return}
 const v=props.modelValue[i],d=e.shiftKey?10:1
 const n={Home:0,End:100,ArrowLeft:v-d,ArrowDown:v-d,ArrowRight:v+d,ArrowUp:v+d,PageUp:v+10,PageDown:v-10}[e.key]
 if(n==null||s.disabled||start)return
 e.preventDefault()
 set(i,n)
}
function down(e){
 if(start||e.button!==0||!e.isPrimary||s.disabled)return
 const {left,width}=rail.value.getBoundingClientRect()
 const t=(e.clientX-left)*100/width
 const hit=e.target.closest('[role=slider]')
 const i=hit?Number(hit.dataset.i):Number(t>(centers.value[0]+centers.value[1])/2)
 e.preventDefault()
 const thumb=rail.value.querySelectorAll('[role=slider]')[i]
 focusFromPointer(thumb)
 rail.value.setPointerCapture(e.pointerId)
 held.value=i
 start={id:e.pointerId,values:[...props.modelValue],at:t,offset:hit?t-props.modelValue[i]:0,left,width}
 if(!hit)set(i,t)
}
function move(e){
 if(!start||e.pointerId!==start.id)return
 const t=(e.clientX-start.left)*100/start.width
 // Release the visual offset progressively so a full drag reaches 0 or 100.
 const travel=t-start.at
 const free=Math.max(1,travel>0?100-start.at:start.at)
 const ratio=clamp(Math.abs(travel)/free,0,1)
 const release=ratio*ratio*(3-2*ratio)
 set(held.value,t-start.offset*(1-release))
}
function end(e,cancel=false){
 if(!start||e&&e.pointerId!==start.id)return
 if(e&&!cancel)move(e)
 const {id,values}=start
 held.value=null;start=null
 if(rail.value?.hasPointerCapture(id))rail.value.releasePointerCapture(id)
 if(cancel)emit('update:modelValue',values)
}
watch(()=>[s.disabled,s.zoom],()=>end(null,true))
onBeforeUnmount(()=>end(null,true))
</script>
<template>
 <div ref="rail" class="aca-rail aca-interval" @pointerdown="down" @pointermove="move" @pointerup="end" @pointercancel="end($event,true)" @lostpointercapture="end($event,true)">
  <span><span :style="{left:centers[0]+'%',width:centers[1]-centers[0]+'%'}"/></span>
  <span v-for="(num,i) in modelValue" :key="i" :data-i="i" :class="{held:held===i}" :style="{left:centers[i]+'%'}"
   role="slider" :tabindex="s.disabled?-1:0" :aria-disabled="s.disabled" :aria-label="i?'终点':'起点'"
   :aria-valuenow="num" :aria-valuemin="i?modelValue[0]+1:0" :aria-valuemax="i?100:modelValue[1]-1" @keydown="key($event,i)">
   <output>{{num}}</output>
   <Plant name="dew" :pose="[i?.67:.21]" :large="large"/>
  </span>
 </div>
</template>

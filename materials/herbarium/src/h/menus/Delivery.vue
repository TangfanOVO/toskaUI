<script setup>
import {computed,ref,nextTick,onBeforeUnmount,watch} from 'vue'
import Icon from '../../Icon.vue'
import Mesh from '../Mesh.vue'
import {state as s} from '../../common.js'
import {follow} from '../../g/motion.js'
import {letter} from './dispatch.js'
import {ease} from '../../g/forms.js'
import Toast from './Toast.vue'
const props=defineProps({v:Object,large:Boolean})
const stack=ref(),items=ref([]),hot=ref(false),press=ref(false),button=ref()
const timers=ref([0,0,0])
const pressPose=follow(()=>[+hot.value,+press.value],()=>false,'wind')
const pose=computed(()=>{
 const up=Math.max(...timers.value.map(t=>ease((t-.012)/.25)*(1-ease((t-.705)/.29))))
 return [up,...pressPose.value,...timers.value]
})
let flight,key=0,last=0
function tick(now){
 const dt=Math.min(56,last?now-last:16)/(s.slow?2830:1130)
 timers.value=timers.value.map(t=>t>0&&t+dt<1&&!s.still?t+dt:0)
 const alive=timers.value.some(Boolean)
 flight=alive?requestAnimationFrame(tick):0
 last=alive?now:0
}
async function send(){
 if(s.disabled)return
 const v=props.v
 v.sent=v.sent>=Number.MAX_SAFE_INTEGER?1:v.sent+1
 items.value=[...items.value.slice(s.demo?items.value.length:-2),{key:++key,number:v.sent}]
 if(!s.still){
   timers.value[key%3]=.001
   if(!flight)flight=requestAnimationFrame(tick)
 }
 await nextTick()
 const el=stack.value
 if(!s.demo&&el?.showPopover&&!el.matches(':popover-open'))el.showPopover()
}
function dismiss(k){
 const el=stack.value
 if(el?.contains(el.getRootNode().activeElement))button.value.focus({preventScroll:true})
 items.value=items.value.filter(a=>a.key!==k)
}
function clear(){if(!s.demo&&!items.value.length)stack.value?.hidePopover?.()}
function reset(){
 items.value=[];clear()
 press.value=hot.value=false
 cancelAnimationFrame(flight)
 flight=last=0;timers.value=[0,0,0]
}
watch(()=>[s.disabled,s.zoom],reset)
onBeforeUnmount(reset)
</script>
<template>
 <div class="h-moutbox">
  <button ref="button" class="h-mtrigger" aria-label="送出花信" @click="send" @pointerenter="hot=true" @pointerleave="press=hot=false" @pointerdown="press=true" @pointerup="press=false" @pointercancel="press=false" @keydown.enter="press=true" @keyup.enter="press=false">
   <Mesh :draw="letter" :w="108" :h="99" :large="large" :pose="pose"/>
   <span><strong>送出花信</strong><small>{{v.sent?'已寄出 '+v.sent+' 封':'轻点试送'}}</small></span>
   <Icon name="send"/>
  </button>
  <div class="h-mstack" ref="stack" :popover="s.demo?null:'manual'"  aria-live="polite" aria-label="花信通知" role="region">
   <TransitionGroup name="h-mflying" @after-leave="clear">
    <Toast v-for="a in items" :key="a.key" :number="a.number" :large="large" @dismiss="dismiss(a.key)"/>
   </TransitionGroup>
  </div>
 </div>
</template>


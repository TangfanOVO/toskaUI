<script setup>
import {ref,computed,useId,onBeforeUnmount,watch} from 'vue'
import {state as s} from './common.js'
import {follow} from './g/motion.js'
import Mesh from './h/Mesh.vue'
import {frond} from './fan.js'
const props=defineProps({large:Boolean})
const uid=useId(),over=ref(false),grab=ref(false),drag=ref(null),text=ref()
const rows=[['集合','西园南门'],['出发','周六早上八点'],['路线','沿蕨径走到湖边']]
const pose=follow(()=>[drag.value??+s.fold,+over.value,+grab.value],()=>drag.value!=null,'09')
const clamp=x=>Math.max(0,Math.min(1,x))
const progress=computed(()=>clamp(drag.value??pose.value[0]))
const reveal=i=>clamp((progress.value-.026-.253*i)*3.1)
let contact,prevent=false
function start(e){
 if(!e.isPrimary||s.disabled||contact||e.button!==0)return
 const el=e.currentTarget
 prevent=false
 contact={el,id:e.pointerId,y:e.clientY,at:progress.value,h:Math.max(1,text.value.scrollHeight*el.getBoundingClientRect().width/el.offsetWidth)}
 el.setPointerCapture(e.pointerId)
 grab.value=true
 window.addEventListener('blur',cancel)
 window.addEventListener('keydown',escape,true)
}
function move(e){
 if(!contact||contact.id!==e.pointerId)return
 const dy=e.clientY-contact.y
 if(Math.abs(dy)<4&&drag.value==null)return
 prevent=true
 pose.value[0]=drag.value=clamp(contact.at+dy/contact.h)
}
function finish(e,abort=false){
 if(!contact||e&&e.pointerId!==contact.id)return
 if(abort)prevent=true
 else if(drag.value!=null)s.fold=drag.value>=.5
 const {el,id}=contact
 contact=null
 drag.value=null
 grab.value=false
 window.removeEventListener('blur',cancel)
 window.removeEventListener('keydown',escape,true)
 if(el.hasPointerCapture(id))el.releasePointerCapture(id)
}
function cancel(){finish(null,true)}
function escape(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}}
function toggle(e){
 if(e.detail&&prevent){prevent=false;return}
 s.fold=!s.fold
}
watch(()=>[s.disabled,s.zoom,s.reset],cancel)
onBeforeUnmount(cancel)
</script>
<template>
 <div class="g-work sl fan-note" data-work="09" :data-note="s.fold?'已打开':'已收起'">
  <button type="button" class="g-fold-head" :aria-expanded="s.fold" :aria-controls="uid"
    @click="toggle" @pointerdown="prevent=false" @pointerenter="over=$event.pointerType!=='touch'" @pointerleave="over=false"
    @keydown.down.prevent="s.fold=true" @keydown.up.prevent="s.fold=false">
    <span>周六的散步计划</span>
    <i aria-hidden="true" class="g-chevron" :style="{transform:'rotate('+(45+180*progress)+'deg)'}"/>
    <span aria-hidden="true" class="g-grip" :style="{height:56+progress*88+'px'}" @pointerdown="start" @pointermove="move" @pointerup="finish" @pointercancel="cancel" @lostpointercapture="cancel">
      <Mesh :w="72" :h="144" :large="large" :draw="frond" :pose="[progress,pose[1],pose[2]]"/>
    </span>
  </button>
  <div class="fan-details" :id="uid" :aria-hidden="!s.fold" :style="{gridTemplateRows:progress+'fr'}">
    <div ref="text">
     <p v-for="([label,line],i) in rows" :key="label" :style="{opacity:reveal(i),transform:'translateY('+(-5*(1-reveal(i)))+'px)'}">
      <span>{{label}}</span>{{line}}
     </p>
    </div>
  </div>
 </div>
</template>

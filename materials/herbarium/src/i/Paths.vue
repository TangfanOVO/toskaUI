<script setup>
import {ref,computed,watch,nextTick,useId,onBeforeUnmount} from 'vue'
import {state as s} from '../common.js'
import Icon from '../Icon.vue'
import Pose from '../h/tint/Pose.vue'
import {joint} from './models.js'
const p=defineProps({v:Object,large:Boolean})
const path=['花圃','木本','春花','白梅'],summary=['依生境收录花木','灌木与乔木','二月至四月','暗香浮动月黄昏']
const open=ref(false),hot=ref(false),root=ref(),fold=ref(),uid=useId()
const trail=computed(()=>p.v.depth===3?[0,-1,3]:path.map((_,i)=>i).slice(0,p.v.depth+1))
function jump(i){
 open.value=false;p.v.depth=i
 nextTick(()=>root.value?.querySelector('[aria-current]')?.focus({preventScroll:true}))
}
function close(){
 if(!open.value)return
 open.value=false
 nextTick(()=>fold.value?.focus({preventScroll:true}))
}
function move(e){
 if(e.key==='Escape'&&open.value){e.preventDefault();e.stopPropagation();close();return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
 e.preventDefault()
 const buttons=[...root.value.querySelectorAll(open.value?'.i-ancestors button':'nav button')]
 const i=buttons.indexOf(e.target)
 const k=e.key==='Home'?0:e.key==='End'?buttons.length-1:i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)
 buttons[(k+buttons.length)%buttons.length]?.focus()
}
function outside(e){if(!e.composedPath().includes(root.value))open.value=false}
watch(open,value=>{
 if(value)document.addEventListener('pointerdown',outside,true)
 else document.removeEventListener('pointerdown',outside,true)
})
onBeforeUnmount(()=>document.removeEventListener('pointerdown',outside,true))
function toggle(){
 if(open.value)return close()
 open.value=true;nextTick(()=>root.value.querySelector('.i-ancestors button').focus({preventScroll:true}))
}
watch(()=>[s.zoom,s.disabled,p.v.depth],()=>open.value=hot.value=false)
</script>
<template>
 <div class="i-path" ref="root" @keydown="move" @focusout="e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))open=false}">
  <nav aria-label="当前位置">
   <template v-for="(i,k) in trail" :key="i">
    <Icon v-if="k" name="next"/>
    <button v-if="i===-1" :ref="el=>fold=el" :aria-expanded="open" :aria-controls="uid" aria-label="显示中间两级" @click="toggle" @pointerenter="hot=true" @pointerleave="hot=false">
      <Pose :draw="joint" :w="46" :h="34" :goal="[+open,+hot]" :large="large"/><span>…</span>
    </button>
    <button v-else :aria-current="i===v.depth?'page':undefined" @click="jump(i)">{{path[i]}}</button>
   </template>
  </nav>
  <div :class="['i-fold',{expanded:open}]" :inert="!open" :aria-hidden="!open" :id="uid">
    <div class="i-ancestors"><button v-for="i in [1,2]" :key="i" @click="jump(i)">{{path[i]}}<Icon name="next"/></button></div>
  </div>
  <Transition name="i-breathe" mode="out-in">
   <div :key="v.depth" class="i-place" aria-live="polite">
    <span>{{summary[v.depth]}}</span>
    <button @click="jump(v.depth===3?0:v.depth+1)">{{v.depth===3?'回花圃':path[v.depth+1]}}<Icon name="next"/></button>
   </div>
  </Transition>
 </div>
</template>

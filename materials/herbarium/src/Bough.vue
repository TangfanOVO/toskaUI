<script setup>
import {ref,onBeforeUnmount} from 'vue'
import Plant from './Plant.vue'
import {state} from './common.js'
const lean=ref([0,0]), pose=ref(Array(5).fill(.03)), bloom=ref(true)
const timers=[]
function settle(open){
  bloom.value=open
  timers.splice(0).forEach(clearTimeout)
  for(let i=0;i<5;i++){
    const update=()=>{pose.value[i]=open?1:.03}
    if(state.still)update()
    else timers.push(setTimeout(update,(open?i:4-i)*(state.slow?185:86)))
  }
}
function follow(e){
  if(state.still||e.pointerType!=='mouse')return
  const r=e.currentTarget.getBoundingClientRect()
  lean.value=[((e.clientX-r.x)/r.width-.5)*.32,(.5-(e.clientY-r.y)/r.height)*.24]
}
onBeforeUnmount(()=>timers.forEach(clearTimeout))
</script>
<template>
 <button class="plum-branch" type="button" aria-label="梅樱花枝" :aria-pressed="bloom"
    :title="bloom?'收起花瓣':'展开花瓣'" @pointermove="follow" @pointerleave="lean=[0,0]" @click="settle(!bloom)">
   <Plant name="cover" :pose="pose" :lean="lean" @ready="settle(bloom)"/>
 </button>
</template>

<script setup>
import {computed,ref,watch,useId} from 'vue'
import Mesh from '../Mesh.vue'
import BloomWash from './BloomWash.vue'
import {state as s} from '../../common.js'
import {follow} from '../../g/motion.js'
import {pathview} from './flora.js'
import {places} from './data.js'
const props=defineProps({v:Object,large:Boolean})
const nav=ref(),panel=ref(),over=ref(-1),level=ref(0),uid=useId()
const active=computed(()=>over.value>=0?over.value:props.v.path)
const place=computed(()=>places[active.value])
const leaf=computed(()=>active.value!==props.v.path?0:props.v.stop)
const pose=follow(()=>[leaf.value,+!!level.value],()=>false,'path')
function choose(i){
 const v=props.v
 if(i!==v.path){v.path=i;v.stop=0}
 over.value=-1
}
function move(e,group){
 const list=(group?panel:nav).value.querySelectorAll('button')
 const i=[...list].indexOf(e.target)
 if(i<0)return
 let k=null
 switch(e.key){
  case 'ArrowRight':k=(i+1)%list.length;break
  case 'ArrowLeft':k=(i+list.length-1)%list.length;break
  case 'Home':k=0;break
  case 'End':k=list.length-1;break
  case 'ArrowDown':if(!group){choose(i);panel.value.querySelectorAll('button')[props.v.stop].focus()}break
  case 'ArrowUp':
  case 'Escape':
    if(!group&&over.value===-1)return
    over.value=-1;nav.value.querySelectorAll('button')[props.v.path].focus();e.stopPropagation();break
  default:return
 }
 if(k!==null){
   list[k].focus()
   if(!group)choose(k)
 }
 e.preventDefault()
}
watch(()=>[s.disabled,s.zoom],()=>{over.value=-1;level.value=0})
</script>
<template>
 <nav class="h-mpath" aria-label="园中花径" @pointerleave="over=-1;level=0">
  <div ref="nav" class="h-mpaths" @keydown="move($event,0)">
   <button v-for="([title],i) in places" :key="title" :aria-current="v.path===i?'location':null" :aria-controls="uid" :aria-expanded="active===i" @click="choose(i)" @pointerenter="e=>{if(e.pointerType==='mouse'){over=i;level=1}}"><BloomWash :active="active===i"/><span>{{title}}</span></button>
  </div>
  <div class="h-mview">
   <div class="h-mhorizon"><Transition name="h-mphoto"><Mesh :key="active" :draw="pathview" :w="85" :h="76" :pose="[active,...pose]" :large="large"/></Transition></div>
   <div :id="uid" ref="panel" class="h-mstops" @keydown="move($event,1)">
    <button v-for="i in 2" :key="i" :aria-current="active===v.path&&i-1===v.stop?'page':null" @pointerenter="level=2" @click="choose(active);v.stop=i-1">{{place[i]}}</button>
    <div class="h-mquote" aria-live="polite">
     <Transition name="h-mwipe" mode="out-in"><span :key="active*2+leaf">{{place[3+leaf]}}</span></Transition>
    </div>
   </div>
  </div>
 </nav>
</template>


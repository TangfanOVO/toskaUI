<script setup>
import {ListboxRoot,ListboxContent,ListboxItem,TagGroupRoot,TagGroupItem,TagGroupItemText,TagGroupItemDelete} from 'reka-ui'
import {ref,nextTick} from 'vue'
import {state as s} from '../../common.js'
import Icon from '../../Icon.vue'
import {shells,seeds} from './data.js'
import {legume,shell} from './objects.js'
import Pose from './Pose.vue'
const p=defineProps({id:String,v:Object,large:Boolean})
const hot=ref(-1),press=ref(-1),restoreButton=ref(),list=ref(null)
const box=ref(null)
let anchor=p.v.selected.at(-1)??0
function range(i){
 const a=Math.min(i,anchor),b=Math.max(i,anchor)
 p.v.selected=shells.map((_,k)=>k).slice(a,b+1)
 // Reka restores focus to the first selected item over two Vue flushes
 // after an external range update. Keep the active end, even in reverse.
 nextTick(()=>nextTick(()=>nextTick(()=>box.value?.highlightItem(i))))
}
function select(e,i){
 if(e.detail.originalEvent.shiftKey){e.preventDefault();range(i)}
 else anchor=i
}
function span(e){
 if(!e.shiftKey||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
 const l=e.currentTarget.querySelectorAll('[role=option]')
 const at=Math.max(0,[...l].indexOf(e.target))
 const to=e.key==='End'?l.length-1:e.key==='Home'?0:Math.min(l.length-1,Math.max(0,at+(e.key==='ArrowDown'?1:-1)))
 range(to)
}
function pin(el){
 // A departing tag must leave its own grid cell before neighbours reflow.
 const {offsetLeft:x,offsetTop:y}=el
 el.style.left=x+'px'
 el.style.top=y+'px'
}
function remove(ids){
 p.v.items=p.v.items.filter(i=>!ids.includes(i))
 p.v.selected=p.v.selected.filter(i=>!ids.includes(i))
 hot.value=press.value=-1
 if(!p.v.items.length)nextTick(()=>restoreButton.value.focus({preventScroll:true}))
}
function restore(){
 p.v.items=seeds.map((_,i)=>i)
 nextTick(()=>list.value?.querySelector('[role=row]')?.focus({preventScroll:true}))
}
</script>
<template>
 <div v-if="id==='84'" class="h-t-shells">
  <div class="h-t-head"><strong>听潮时节</strong>
    <button type="button" @click="v.selected=v.selected.length===4?[]:[0,1,2,3]">{{v.selected.length===4?'清空':'全选'}}</button>
  </div>
  <ListboxRoot ref="box" keep-focus-on-value-change multiple v-model="v.selected" :disabled="s.disabled" :highlight-on-hover="false">
   <ListboxContent aria-label="听潮时节" @keydown.capture="span">
     <ListboxItem v-for="(name,i) in shells" :key="i" :value="i" @select="select($event,i)"
       @pointerenter="hot=i" @pointerleave="hot=press=-1" @pointercancel="press=-1" @pointerdown="press=i" @pointerup="press=-1"
       @focus="hot=i" @blur="hot=press=-1" class="h-t-option" v-slot="{selected}">
       <Pose :draw="shell" :goal="[+selected,+(hot===i),+(press===i)]" :extra="[i]" :w="48" :h="46" :large="large"/>
       <span>{{name}}</span>
       <Icon name="check"/>
     </ListboxItem>
   </ListboxContent>
  </ListboxRoot>
 </div>
 <div v-else class="h-t-tags" ref="list">
   <div class="h-t-head">
     <strong>种子袋</strong><span role="status">已选 {{v.selected.length}}</span>
     <button v-if="v.items.length<4" type="button" ref="restoreButton" @click="restore">放回</button>
   </div>
   <TagGroupRoot v-model="v.selected" selection-mode="multiple" :disabled="s.disabled" aria-label="种子袋" @remove="remove">
     <TransitionGroup name="h-t-pods" @before-leave="pin">
       <TagGroupItem v-for="i in v.items" :key="i" :value="i" :text-value="seeds[i]" class="h-t-tag"
        @pointerenter="hot=i" @pointerleave="hot=press=-1" @pointerdown="press=i" @pointerup="press=-1" @pointercancel="press=-1"
        @focus="hot=i" @blur="hot=press=-1" v-slot="{selected}">
        <Pose :draw="legume" :goal="[+selected,+(hot===i),+(press===i)]" :extra="[i]" :w="45" :h="42" :large="large"/>
        <TagGroupItemText>{{seeds[i]}}</TagGroupItemText>
        <TagGroupItemDelete :aria-label="'移除'+seeds[i]"><Icon name="close"/></TagGroupItemDelete>
       </TagGroupItem>
     </TransitionGroup>
   </TagGroupRoot>
   <span v-if="!v.items.length" class="h-t-sub">种子已取完</span>
 </div>
</template>

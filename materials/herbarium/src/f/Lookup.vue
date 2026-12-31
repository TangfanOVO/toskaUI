<script setup>
import {fitPopup} from './viewport.js'
import {Rig} from '../stage.js'
import {ref,computed,watch,nextTick,onBeforeUnmount} from 'vue'
import {ComboboxRoot,ComboboxAnchor,ComboboxInput,ComboboxTrigger,ComboboxContent,ComboboxItem,ComboboxItemIndicator} from 'reka-ui'
import {state as s} from '../common.js'
import Sprig from './Sprig.vue'
import {names} from './data.js'
import Icon from '../Icon.vue'
const p=defineProps({v:Object,large:Boolean})
const latin=['baimei bm','shanying sy','shuilian sl','yueji yj']
const terms=['冬末','仲春','盛夏','四季']
const open=ref(false),highlight=ref(''),query=ref(''),root=ref(null),hot=ref(false),held=ref(false)
fitPopup(open,root,'.sl-options')
// Reopening or filtering should not rebuild the four finite option
// models. This cache belongs only to this lookup, never a second preview.
const choices=new Map()
function optionRig(name,w,h,art){
 const key=name+Number(art)
 if(!choices.has(key))choices.set(key,new Rig(w,h))
 return choices.get(key)
}
onBeforeUnmount(()=>{for(const rig of choices.values())rig.dispose()})
const matches=computed(()=>names.filter((name,i)=>{
 const q=query.value.toLowerCase().trim().replaceAll(' ','')
 return name.includes(q)||latin[i].includes(q)||terms[i].includes(q)||['冬天','春天','夏天','春夏秋冬'][i].includes(q)
}))
const season=computed(()=>terms[names.indexOf(p.v.flower)])
const input=()=>root.value?.querySelector('input')
function toggle(active){
 open.value=active
 query.value=''
 highlight.value=active?p.v.flower:''
 if(active&&!s.demo)nextTick(()=>{if(!query.value)input()?.select()})
}
function preview(event){
 if(event?.value)highlight.value=event.value
}
function typed(e){
 if(e.isComposing)return
 query.value=e.target.value
 highlight.value=''
}
function focusSearch(){
 input().focus({preventScroll:true})
 if(!open.value)input().click()
 else if(!s.demo)input().select()
}
watch(()=>[s.disabled,s.zoom],()=>{toggle(false);held.value=hot.value=false})
</script>
<template>
<div ref="root" class="sl sl-lookup" :data-note="v.flower" :class="{'sl-open':open}" @pointerenter="hot=$event.pointerType==='mouse'" @pointerleave="hot=held=false" @pointerdown="held=true" @pointerup="held=false" @pointercancel="held=false">
 <ComboboxRoot v-model="v.flower" :open="open" :disabled="s.disabled" open-on-click ignore-filter
  @update:open="toggle" @highlight="preview">
  <ComboboxAnchor class="sl-anchor">
   <button type="button" tabindex="-1" aria-label="查找花名" class="sl-sample" @mousedown.prevent @click="focusSearch">
    <Transition name="sl-change"><Sprig :kind="v.flower" :key="v.flower" :large="large" :level=".95" :hot="!open&&hot" :held="!open&&held" enter/></Transition>
   </button>
   <div class="sl-find">
   <small>赏花时节　{{season}}</small>
   <div class="sl-line">
    <ComboboxInput aria-label="花名" placeholder="花名或季节" autocomplete="off" @input="typed" @compositionend="typed"/>
    <ComboboxTrigger aria-label="可选花名"><Icon name="down"/></ComboboxTrigger>
   </div>
   </div>
  </ComboboxAnchor>
  <ComboboxContent class="sl-options">
   <ComboboxItem v-for="(name,i) in matches" :key="name" :value="name" class="sl-option">
    <Sprig :option-rig="optionRig" :option-index="i" :kind="name" :large="large" :level="highlight===name?1:.64" :held="false" :hot="highlight===name"/>
    <span>{{name}}</span><small>{{terms[names.indexOf(name)]}}</small>
    <ComboboxItemIndicator><Icon name="check"/></ComboboxItemIndicator>
   </ComboboxItem>
   <p v-if="!matches.length" role="status">试试「梅」或「春」</p>
  </ComboboxContent>
 </ComboboxRoot>
</div>
</template>

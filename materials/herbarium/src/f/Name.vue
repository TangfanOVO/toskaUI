<script setup>
import {ref,computed,nextTick,watch} from 'vue'
import {EditableRoot,EditableArea,EditableInput} from 'reka-ui'
import {state as s} from '../common.js'
import Icon from '../Icon.vue'
import Sprig from './Sprig.vue'
const p=defineProps({v:Object,large:Boolean})
const form=ref(),wrap=ref(),editing=ref(false),draft=ref(''),hot=ref(false),held=ref(false),saved=ref(false),ime=ref(false)
const size=computed(()=>Math.min(1,draft.value.trim().length/12))
const valid=computed(()=>draft.value.trim().length>0)
const open=computed(()=>editing.value?.055+size.value*.42:saved.value?1:.76)
function stage(next){
 editing.value=next==='edit'
 saved.value=next==='submit'
 ime.value=false
 draft.value=p.v.title
 if(saved.value)nextTick(()=>wrap.value?.querySelector('.sl-title')?.focus({preventScroll:true}))
}
function keys(e){
 if(!editing.value||e.target.tagName!=='INPUT'||!['Escape','Enter'].includes(e.key))return
 e.stopPropagation()
 if(ime.value||e.isComposing||e.keyCode===229)return
 e.preventDefault()
 if(e.key==='Enter'){if(valid.value)form.value.submit()}
 else cancel()
}
function cancel(){
 form.value.cancel()
 nextTick(()=>wrap.value?.querySelector('.sl-title')?.focus({preventScroll:true}))
}
function flower(){
 if(!editing.value)form.value.edit()
 else if(valid.value&&!ime.value)form.value.submit()
 else wrap.value.querySelector('input').focus()
}
watch(()=>[s.disabled,s.zoom],()=>{if(editing.value)form.value.cancel();held.value=hot.value=false})
</script>
<template>
<div class="sl sl-rename" :data-note="v.title" ref="wrap" @keydown.capture="keys" @pointerenter="hot=$event.pointerType==='mouse'"
 @pointerleave="hot=held=false" @pointerdown="held=true" @pointerup="held=false" @pointercancel="held=false">
 <EditableRoot ref="form" :model-value="v.title" :disabled="s.disabled" :max-length="12" submit-mode="none"
  @update:state="stage" @submit="text=>{if(text.trim())v.title=text.trim()}" class="sl-title-row">
  <button type="button" :aria-label="editing?'保存题签':'改写题签'" class="sl-quill" @click="flower" @mousedown.prevent>
    <Sprig kind="hosta" :large="large" :level="open" :hot="hot" :held="held" :writing="editing?size:0"/>
  </button>
  <EditableArea class="sl-area">
    <button v-if="!editing" type="button" @click="form.edit()" class="sl-title" :aria-label="'编辑题签 '+v.title"><span>{{v.title}}</span><Icon name="pencil"/></button>
    <EditableInput aria-label="题签" :aria-invalid="editing&&!valid" placeholder="写下题签" @input="draft=$event.target.value"
      @compositionstart="ime=true" @compositionend="ime=false;draft=$event.target.value"/>
    <button v-if="editing" type="button" aria-label="取消改名" @click="cancel"><Icon name="close"/></button>
    <button v-if="editing" type="button" aria-label="保存名称" @click="form.submit()" :disabled="!valid||ime"><Icon name="check"/></button>
    <i :style="{scale:(editing?size:saved?1:0)+' 1'}"></i>
  </EditableArea>
  <small class="sl-status" role="status">{{editing?(valid?draft.length+' / 12':'题签不能为空'):saved?'已保存':''}}</small>
 </EditableRoot>
</div>
</template>

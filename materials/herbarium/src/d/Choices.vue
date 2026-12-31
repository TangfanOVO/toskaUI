<script setup>
import {focusVisible} from '../f/viewport.js'
import {computed,ref,useId,watch} from 'vue'
import {state as s} from '../common.js'
import Flora from './choices/Flora.vue'

const props=defineProps({item:Object,large:Boolean})
const {slot:n,id}=props.item
s.values[id]??=n===1?{pick:1}:n===2?{checks:[true,false,true,false]}:{open:0}
const v=s.values[id],uid=useId(),root=ref(),hover=ref(-1),focus=ref(-1),held=ref(-1)
const frequencies=[['每天','清晨'],['每周','周一'],['每月','首日']]
const fields=['花期','天气','香气','地点']
const questions=[
  ['在哪里集合？','东门外，合欢树下。'],
  ['几点出发？','周六早八点，沿溪往北走。'],
  ['要带些什么？','带水、铅笔和手记。']
]
const count=computed(()=>v.checks.filter(Boolean).length)
const all=computed(()=>count.value===fields.length)
const partial=computed(()=>count.value>0&&!all.value)
const active=computed(()=>hover.value<0?focus.value:hover.value)
const isOn=i=>n===1?v.pick===i:i===4?all.value:v.checks[i]
function set(i,value){
 if(s.disabled)return
 if(n===1)v.pick=i
 else if(i===4)v.checks=fields.map(()=>value)
 else v.checks[i]=value
}
function state(i){
 return {on:isOn(i),mixed:i===4&&partial.value}
}
function preview(e,i){if(e.pointerType==='mouse'&&!s.disabled)hover.value=i}
function release(){held.value=-1}
function leave(){hover.value=-1;release()}
function engage(e,i){if(!s.disabled&&e.isPrimary&&e.button===0)held.value=i}
function aiming(e,i){focus.value=e.currentTarget.matches(':focus-visible')?i:-1}
function step(e,i){
 if(s.disabled||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key===' '||(e.key==='Enter'&&n===3))held.value=i
 if(n===2)return
 const next={ArrowDown:(i+1)%3,ArrowUp:(i+2)%3,ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key]
 if(next===undefined)return
 e.preventDefault()
 const child=root.value.querySelectorAll(n===1?'input':'button')[next]
 focusVisible(child)
 if(n===1)child.click()
}
watch(()=>[s.disabled,s.zoom],()=>{focus.value=-1;leave()})
</script>

<template>
 <div v-if="n===1" ref="root" class="dn dc-radio" role="radiogroup" aria-label="提醒频率">
   <Flora :kind="1" :scores="frequencies.map((_,i)=>Number(i===v.pick))" :hot="active" :down="held" :large="large"/>
   <label v-for="([name,when],i) in frequencies" :key="name" :class="state(i)"
    @pointerenter="preview($event,i)" @pointerleave="leave" @pointerdown="engage($event,i)" @pointercancel="leave" @pointerup="release">
    <input type="radio" :name="uid+'-freq'" :value="i" :checked="isOn(i)" :disabled="s.disabled"
     @change="set(i,true)" @focus="aiming($event,i)" @blur="focus=-1;release()" @keydown="step($event,i)" @keyup="release">
    <span class="dc-hoya" aria-hidden="true"></span>
    <span class="dc-period">{{name}}</span>
    <svg class="dc-tick" aria-hidden="true" viewBox="0 0 16 16"><path d="M2.7 8.3 6.4 12 13.8 4.1" pathLength="1"/></svg>
    <small>{{when}}</small>
   </label>
 </div>
 <div v-else-if="n===2" ref="root" class="dn dc-check" role="group" aria-label="记录项目">
  <Flora :kind="2" :scores="v.checks.map(Number)" :hot="active" :down="held" :large="large"/>
  <label v-for="i in [4,0,1,2,3]" :key="i" :class="[state(i),i===4?'dc-master':i%2?'dc-right':'dc-left']"
   @pointerenter="preview($event,i)" @pointerleave="leave" @pointerdown="engage($event,i)" @pointerup="release" @pointercancel="leave">
   <input type="checkbox" :aria-label="i===4?'全选':fields[i]" :checked="isOn(i)" :indeterminate.prop="i===4&&partial" :disabled="s.disabled"
    @focus="aiming($event,i)" @blur="focus=-1;release()" @keydown="step($event,i)" @keyup="release" @change="set(i,$event.currentTarget.checked)">
   <span class="dc-square" aria-hidden="true">
     <svg viewBox="0 0 18 18"><path :d="i===4&&partial?'M4 9h10':'M3.8 9l3.6 3.5L14 5.2'" pathLength="1"/></svg>
   </span>
   <span>{{i===4?'全选':fields[i]}}</span>
   <small v-if="i===4" aria-live="polite">{{count}} / 4</small>
  </label>
 </div>
 <div v-else ref="root" class="dn dc-faq">
  <div v-for="([name,answer],i) in questions" :key="i" :class="{'dc-shown':v.open===i}">
    <h3>
     <button type="button" :id="uid+'-q'+i" :aria-expanded="i===v.open" :aria-controls="uid+'-a'+i" :disabled="s.disabled"
      @pointerenter="preview($event,i)" @pointerleave="leave" @pointerdown="engage($event,i)" @pointerup="release" @pointercancel="leave"
      @focus="aiming($event,i)" @blur="focus=-1;release()" @keydown="step($event,i)" @keyup="release" @click="v.open=v.open===i?-1:i">
       <Flora :kind="3" :index="i" :scores="[Number(v.open===i)]" :hot="active===i?0:-1" :down="held===i?0:-1" :large="large"/>
       <span>{{name}}</span>
       <svg class="dc-chevron" aria-hidden="true" viewBox="0 0 18 18"><path d="M6.3 3.9 11.6 9l-5.3 5.1"/></svg>
     </button>
    </h3>
    <div role="region" :id="uid+'-a'+i" :aria-labelledby="uid+'-q'+i" :aria-hidden="v.open!==i" class="dn-answer">
     <div><p>{{answer}}</p></div>
    </div>
  </div>
 </div>
</template>

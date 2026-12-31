<script setup>
import {computed,nextTick,ref,watch,TransitionGroup,useId} from 'vue'
import {NumberFieldRoot,NumberFieldInput,NumberFieldDecrement,NumberFieldIncrement,TagsInputRoot,TagsInputInput,TagsInputItem,TagsInputItemDelete,TagsInputItemText,PinInputRoot,PinInputInput} from 'reka-ui'
import {state as s,animate} from '../common.js'
import Stem from './fields/Stem.vue'
import {location as headAt} from './fields/flora.js'

const p=defineProps({item:Object,large:Boolean})
const {slot:n,id}=p.item
s.values[id]??=n===1?{count:3}:n===2?{tags:['晴天','花期']}:{code:[]}
const v=s.values[id],uid=useId()
const trial=Number(new URLSearchParams(location.search).get('fieldStudy'))||1
const hot=ref(-1),held=ref(-1),host=ref(),focus=ref(-1),warning=ref(''),draft=ref(''),composing=ref(false)
const tagKeys=n===2?new Set(v.tags):null
const delimiters=/[,;，、；\t\r\n]+/
const clean=x=>String(x).trim()
const filled=computed(()=>Array.from({length:4},(_,i)=>Number(typeof v.code[i]==='number')))
const complete=computed(()=>filled.value.every(Boolean))
const amount=computed(()=>v.count??0)
const picked=computed(()=>Array.from({length:9},(_,i)=>Number(i<amount.value)))
function clearFocus(){hot.value=held.value=focus.value=-1}
watch(()=>[s.disabled,s.zoom],clearFocus)
function enter(e,i){if(e.pointerType==='mouse')hot.value=i}
function down(e,i){if(e.button===0&&e.isPrimary&&!s.disabled)held.value=i}
function release(){held.value=-1}
function leave(){hot.value=-1;release()}

function chooseAmount(x){
 if(s.disabled)return
 v.count=Math.max(0,Math.min(9,Math.round(x||0)))
}
function typed(e){
 if(e.isComposing)return
 const value=e.target.value
 if(/^\d$/.test(value))chooseAmount(+value)
}
function commit(e){
 if(e.isComposing)return
 if(!e.target.value.trim())chooseAmount(0)
 nextTick(()=>{if(e.target)e.target.value=String(amount.value)})
}
function control(dir){return Math.min(8,Math.max(0,amount.value+(dir<0?-1:0)))}
function spot(i){
 const [x,y]=headAt(i,trial),[w,h]=trial===2?[109,98]:[242,70]
 return {left:100*x/w+'%',top:100*y/h+'%'}
}
function stepClick(e,dir){
 // Pointer press-and-hold is provided by NumberField. An accessibility
 // activation can dispatch click without any preceding pointer events.
 if(!e.detail&&!e.pointerType)chooseAmount(amount.value+dir)
}
watch(()=>v.count,(value,prev)=>{
 if(!host.value)return
 animate(host.value.querySelector('.ef-figure'),[{translate:'0 '+(value<prev?-4:4)+'px',opacity:.64},{translate:'none',opacity:1}],190)
})
function draftInput(e){
 if(e.isComposing||composing.value)return
 warning.value='';draft.value=e.target.value
}
function added(){
 warning.value=''
 nextTick(()=>{draft.value=host.value?.querySelector('input')?.value||''})
}
function duplicate(){
 warning.value='已有这个标签'
 const input=host.value.querySelector('input')
 animate(input,[{translate:'0'},{translate:'4px',offset:.32},{translate:'-2px',offset:.6},{translate:'0'}],290)
}
function add(){
 if(composing.value||s.disabled)return
 const input=host.value.querySelector('input')
 const tag=clean(input.value)
 input.focus({preventScroll:true})
 if(!tag)return
 if(v.tags.includes(tag)){duplicate();input.select();return}
 v.tags=[...v.tags,tag];input.value='';added()
}
function clearTags(e){
 if(composing.value||e.isComposing)return
 warning.value='';draft.value='';e.target.value=''
}
function erase(){
 if(s.disabled)return
 v.code=[];focus.value=0;host.value.querySelector('.ef-digit').focus({preventScroll:true})
}
function centre(){
 if(!host.value)return
 animate(host.value.querySelector('.ef-feedback'),[{translate:'0 2px',opacity:.5},{translate:'0 0',opacity:1}],380)
}
function focusCode(){
 const i=filled.value.indexOf(0)
 host.value.querySelectorAll('.ef-digit')[i<0?0:i].focus({preventScroll:true})
}
</script>

<template>
 <div ref="host" :class="['ef','ef-'+n,'ef-plan-'+trial]">
 <NumberFieldRoot v-if="n===1" class="ef-quantity" :model-value="amount" @update:model-value="chooseAmount" :min="0" :max="9" :step="1" :disabled="s.disabled" :focus-on-change="false" disable-wheel-change :format-options="{maximumFractionDigits:0}" aria-label="雏菊数量">
   <div class="ef-meadow">
    <Stem :kind="1" :version="trial" :large="large" :scores="picked" :hover="hot" :down="held"/>
    <button v-for="i of 9" :key="i" type="button" class="ef-pick" :aria-label="'选 '+i+' 朵'" tabindex="-1" :style="spot(i-1)" :disabled="s.disabled"
      @pointerenter="enter($event,i-1)" @pointerleave="leave" @pointerdown="down($event,i-1)" @pointerup="release" @pointercancel="leave" @click="chooseAmount(i)"></button>
   </div>
   <div class="ef-stepper">
    <NumberFieldDecrement class="ef-minus" aria-label="减少一朵" @pointerenter="enter($event,control(-1))" @pointerleave="leave" @pointerdown="down($event,control(-1))" @pointerup="release" @pointercancel="leave" @click="stepClick($event,-1)">
     <svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 11H19"/></svg>
    </NumberFieldDecrement>
    <label class="ef-figure">
     <NumberFieldInput aria-label="花量，零到九朵" @focus="$event.target.select()" @input="typed" @blur="commit" @keydown.enter="commit"/>朵
    </label>
    <NumberFieldIncrement class="ef-plus" aria-label="增加一朵" @pointerenter="enter($event,control(1))" @pointerleave="leave" @pointerdown="down($event,control(1))" @pointerup="release" @pointercancel="leave" @click="stepClick($event,1)">
     <svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 11H19 M11 3V19"/></svg>
    </NumberFieldIncrement>
   </div>
 </NumberFieldRoot>
 <TagsInputRoot v-else-if="n===2" v-model="v.tags" :disabled="s.disabled" class="ef-tags" :convert-value="clean" :delimiter="delimiters" add-on-paste aria-label="手记标签"
  @add-tag="added" @remove-tag="warning='';leave()" @invalid="duplicate">
  <TransitionGroup :css="!s.still" tag="div" class="ef-list" name="ef-pluck">
   <TagsInputItem v-for="(tag,i) in v.tags" :value="tag" :key="tag" :model-index="i" class="ef-tag" @pointerenter="enter($event,i)" @pointerleave="leave">
    <Stem :kind="2" :version="tag.codePointAt(0)%9" :large="large" :scores="[1]" :hover="hot===i?0:-1" :down="held===i?0:-1" :enter="!tagKeys.has(tag)"/>
    <TagsInputItemText class="ef-name"/>
    <TagsInputItemDelete class="ef-del" :aria-label="'移除'+tag" :disabled="s.disabled" @pointerdown="down($event,i)" @pointerup="release" @pointercancel="leave">
     <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5 15 15 M15 5 5 15"/></svg>
    </TagsInputItemDelete>
   </TagsInputItem>
  </TransitionGroup>
  <div class="ef-draft">
    <Stem :kind="2" :version="3" :large="large" :scores="[Math.min(.91,draft.length*.21+.09)]" :class="{'ef-awake':draft||focus===0}" :hover="focus===0?0:-1" :down="held===-2?0:-1"/>
    <TagsInputInput placeholder="新标签，回车添加" aria-label="新标签" :aria-describedby="uid" @input="draftInput" @focus="focus=0" @blur="focus=-1"
      @compositionstart="composing=true" @compositionend="composing=false;draftInput($event)" @keydown.esc="clearTags"/>
    <button class="ef-add" type="button" :disabled="s.disabled" aria-label="添加标签" @pointerdown="down($event,-2)" @pointerup="release" @pointercancel="leave" @click="add">
      <svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 11H19 M11 3V19"/></svg>
    </button>
  </div>
  <small :id="uid" role="status" class="ef-warning">{{warning}}</small>
 </TagsInputRoot>
 <PinInputRoot v-else class="ef-pin" type="number" v-model="v.code" :disabled="s.disabled" placeholder="" aria-label="四位花码" @complete="centre">
  <button type="button" class="ef-violet" aria-label="继续输入花码" tabindex="-1" :disabled="s.disabled" @click="focusCode">
   <Stem :kind="3" :version="trial" :large="large" :scores="[...filled,Number(complete)]" :hover="hot<0?focus:hot" :down="held"/>
  </button>
  <div class="ef-code">
   <div class="ef-spaces">
    <PinInputInput v-for="i in 4" :key="i" class="ef-digit" :class="{'ef-done':filled[i-1]}" :index="i-1" :aria-label="'花码第 '+i+' 位'"
     @focus="focus=i-1" @blur="focus=-1" @pointerenter="enter($event,i-1)" @pointerleave="leave" @pointerdown="down($event,i-1)" @pointerup="release" @pointercancel="leave"/>
   </div>
   <div class="ef-hint">
    <small role="status" class="ef-feedback">{{complete?'花开了':v.code.some(x=>typeof x==='number')?filled.filter(Boolean).length+' / 4':'输入四位数字'}}</small>
    <button v-if="filled.some(Boolean)" type="button" class="ef-clear" :disabled="s.disabled" @click="erase">重填</button>
   </div>
  </div>
 </PinInputRoot>
 </div>
</template>

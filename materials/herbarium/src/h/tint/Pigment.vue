<script setup>
import {ColorAreaRoot,ColorAreaArea,ColorAreaThumb,ColorSliderRoot,ColorSliderTrack,ColorSliderThumb} from 'reka-ui'
import {computed,onBeforeUnmount,ref,watch} from 'vue'
import {state as s} from '../../common.js'
import Pose from './Pose.vue'
import {hex,rgb,parse,fromRGB} from './data.js'
import {silk,water,ink} from './objects.js'
const p=defineProps({v:Object,id:String,large:Boolean})
const v=p.v
const code=computed(()=>hex(v)),tone=computed(()=>rgb(v))
const color=computed(()=>({space:'hsb',h:v.h,s:v.s,b:v.b,alpha:v.a/100}))
const areaValue=computed(()=>'饱和度 '+Math.round(v.s)+'%，明度 '+Math.round(v.b)+'%')
const dragging=ref(false),hover=ref(false),velocity=ref([0,0])
let timer,prior,rollback,cancelFrame
function begin(e){
 if(e.button!==0||!e.isPrimary)return
 cancelAnimationFrame(cancelFrame)
 prior=[e.clientX,e.clientY]
 dragging.value=true
 rollback={...v}
}
function pull(e){
 if(!dragging.value||!e.isPrimary||!prior)return
 velocity.value=[(e.clientX-prior[0])*.083,(e.clientY-prior[1])*.083]
 prior=[e.clientX,e.clientY]
 clearTimeout(timer)
 timer=setTimeout(()=>velocity.value=[0,0],70)
}
function end(){
 dragging.value=false
 prior=null
 velocity.value=[0,0]
}
// WebKit may emit pointercancel on the rail immediately before pointerup
// on the thumb it just moved under the finger. Wait one frame before undoing.
function deferCancel(){
 cancelAnimationFrame(cancelFrame)
 const saved=dragging.value&&rollback
 end()
 if(saved)cancelFrame=requestAnimationFrame(()=>Object.assign(v,saved))
}
function release(){
 cancelAnimationFrame(cancelFrame)
 end()
}
function cancel(){
 if(dragging.value&&rollback)Object.assign(v,rollback)
 end()
}
function area(c){v.s=c.s;v.b=c.b}
watch(()=>s.disabled,b=>{if(b)cancel()})
const entries=ref([]),msg=ref(''),invalid=ref(-1)
const draft=ref(null),fill=ref(0)
const sample=computed(()=>draft.value?hex(draft.value):code.value)
const paint=computed(()=>draft.value?rgb(draft.value):tone.value)
const previous=ref(tone.value)
function current(){
 entries.value=[code.value,...tone.value.map(String)]
 draft.value=null
 fill.value=0
 msg.value=''
 invalid.value=-1
}
const pulse=ref(1)
let frame
function splash(old){
 if(p.id!=='88')return
 if(s.still||s.disabled){pulse.value=1;return}
 // Closely spaced key repeats feed the drop in flight. Another drop
 // starts only once the previous pigment has reached the porcelain.
 if(frame&&pulse.value<.64)return
 cancelAnimationFrame(frame)
 previous.value=rgb(parse(old))
 pulse.value=0
 const begin=performance.now(),duration=720*(s.slow?2.5:1)
 function draw(t){
   pulse.value=s.still||s.disabled?1:Math.max(0,Math.min(1,(t-begin)/duration))
   frame=pulse.value<1?requestAnimationFrame(draw):0
 }
 frame=requestAnimationFrame(draw)
}
current()
watch(code,(_,old)=>{current();splash(old)})
function edit(e){
 // WebKit moves the caret after focus unless the initial mousedown
 // is claimed. Leave subsequent clicks and drags to the native editor.
 const el=e.currentTarget
 if(el.getRootNode().activeElement===el)return
 e.preventDefault()
 el.focus()
 el.select()
}
function change(i,e){
 entries.value[i]=e.target.value
 if(invalid.value===i)invalid.value=-1
 if(invalid.value<0)msg.value=''
 const text=entries.value[i].trim().replace(/^#/,'')
 const next=read(i)
 // Keep the unedited digits of a partial HEX in the preview only.
 // Invalid text releases the last sample, without writing into the model.
 const partial=i===0&&/^[0-9a-f]{1,5}$/i.test(text)
 draft.value=next||(partial?parse(text+code.value.slice(text.length+1),v):null)
 fill.value=next?1:partial?text.length/6:0
}
function read(i){
 const value=entries.value[i].trim()
 const channels=tone.value.slice()
 const numeric=/^\d{1,3}$/.test(value)&&+value<=255
 if(i)channels[i-1]=+value
 return i===0?parse(value,v):numeric?fromRGB(channels,v):null
}
function commit(i){
 const next=read(i)
 if(!next){
   invalid.value=i
   msg.value=i?'颜色分量为 0 到 255':'请输入三位或六位十六进制色值'
   return
 }
 if(hex(next)!==code.value)Object.assign(v,next)
 current()
}
function arrow(i,n,e){
 const value=Number(entries.value[i])
 const ch=tone.value.slice()
 ch[i-1]=Math.max(0,Math.min(255,(Number.isFinite(value)?value:ch[i-1])+(e.shiftKey?10:1)*n))
 Object.assign(v,fromRGB(ch,v))
 current()
}
onBeforeUnmount(()=>{clearTimeout(timer);cancelAnimationFrame(frame);cancelAnimationFrame(cancelFrame)})
</script>
<template>
 <div v-if="id==='87'" class="h-t-pick">
   <ColorAreaRoot :model-value="color" @update:color="area" :disabled="s.disabled"
     color-space="hsb" x-channel="saturation" y-channel="brightness" aria-label="花染">
     <ColorAreaArea class="h-t-area" :style="{backgroundColor:'hsl('+v.h+' 100% 50%)'}"
       @pointerdown.capture="begin" @pointermove="pull" @pointerup.capture="release" @pointercancel="deferCancel" @lostpointercapture="end"
       @pointerenter="hover=true" @pointerleave="hover=false">
       <ColorAreaThumb class="h-t-dew" :style="{left:v.s+'%',top:(100-v.b)+'%'}" aria-label="饱和度与明度" :aria-valuenow="v.s" :aria-valuetext="areaValue">
         <span :style="{background:code}"></span>
         <Pose :w="34" :h="34" :goal="[+dragging,...velocity]" :draw="water" :large="large"/>
       </ColorAreaThumb>
     </ColorAreaArea>
   </ColorAreaRoot>
   <div class="h-t-values">
     <Pose :w="64" :h="46" :draw="silk" :goal="[v.s/100,+hover,+dragging]" :extra="[...tone,true]" :large="large"/>
     <output>{{code}}</output><span>饱和 {{Math.round(v.s)}}</span><span>明度 {{Math.round(v.b)}}</span>
   </div>
 </div>
 <div v-else-if="id==='88'" class="h-t-field" :style="{'--sample':sample,'--fill':fill}" @focusin="hover=true" @focusout="hover=false">
   <div class="h-t-hex">
     <Pose :w="92" :h="76" :draw="ink" :goal="[+hover,fill,...paint]" :extra="[pulse,...tone,...previous]" :large="large"/>
     <label>HEX
       <input aria-label="HEX 色值" autocomplete="off" spellcheck="false" autocapitalize="characters"
          :aria-invalid="invalid===0" :value="entries[0]" @input="change(0,$event)" @mousedown.left="edit" @focus="$event.target.select()" @blur="commit(0)"
          @keydown.enter.prevent="commit(0)" @keydown.esc.stop.prevent="current"/>
       <b :style="{background:code}" aria-hidden="true"></b>
     </label>
   </div>
   <div class="h-t-fields">
     <label v-for="(name,i) in ['R','G','B']" :key="name">{{name}}
       <input :aria-label="['红','绿','蓝'][i]+'色分量'" inputmode="numeric" autocomplete="off" role="spinbutton"
        aria-valuemin="0" aria-valuemax="255" :aria-valuenow="tone[i]" :aria-invalid="invalid===i+1"
        :value="entries[i+1]" @input="change(i+1,$event)" @blur="commit(i+1)" @mousedown.left="edit" @focus="$event.target.select()"
        @keydown.enter.prevent="commit(i+1)" @keydown.esc.stop.prevent="current"
        @keydown.up.prevent="arrow(i+1,1,$event)" @keydown.down.prevent="arrow(i+1,-1,$event)"/>
     </label>
   </div>
   <span role="status" class="h-t-warning">{{msg}}</span>
 </div>
 <div v-else class="h-t-slides" @pointerenter="hover=true" @pointerleave="hover=false">
   <div class="h-t-pigment">
     <Pose :w="64" :h="46" :draw="silk" :goal="[v.a/100,+hover,+dragging]" :extra="[...tone,false,Math.sin(v.h*Math.PI/180)]" :large="large" :style="{opacity:v.a/100}"/>
     <output>{{code}}</output>
   </div>
   <div v-for="(field,i) in ['hue','alpha']" :key="field" class="h-t-line">
     <span>{{i?'不透明度':'色相'}}</span><output>{{Math.round(i?v.a:v.h)}}{{i?'%':'°'}}</output>
     <ColorSliderRoot :model-value="color" color-space="hsb" :channel="field" :step="1" :disabled="s.disabled"
       class="h-t-track" @update:color="c=>i?v.a=Math.round(c.alpha*100):v.h=c.h"
       @pointerdown.capture="begin" @pointerup.capture="release" @pointercancel="deferCancel" @lostpointercapture="end">
       <ColorSliderTrack class="h-t-rail"/>
       <ColorSliderThumb class="h-t-thumb" :aria-label="i?'不透明度':'色相'" :style="{'--sample':i?code:'hsl('+v.h+' 100% 50%)'}">
         <Pose :draw="water" :goal="[+dragging,0,0]" :w="31" :h="31" :large="large"/>
       </ColorSliderThumb>
     </ColorSliderRoot>
   </div>
 </div>
</template>

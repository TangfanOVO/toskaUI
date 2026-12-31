<script setup>
import {computed,ref,watch,onBeforeUnmount,useId} from 'vue'
import {ColorSwatch,ColorSwatchPickerRoot,ColorSwatchPickerItem,ColorSwatchPickerItemSwatch} from 'reka-ui'
import {state as s} from '../common.js'
import {names,palette} from './list.js'
import {damask,pipette} from './models.js'
import Pose from '../h/tint/Pose.vue'
import Icon from '../Icon.vue'
const p=defineProps({id:String,v:Object,large:Boolean})
const hot=ref(false),press=ref(false),show=ref(false),handle=ref(),uid=useId()
const message=ref(''),preview=ref(null)
const code=computed(()=>p.v.color+(p.v.alpha===100?'':Math.round(2.55*p.v.alpha+1e-8).toString(16).padStart(2,'0').toUpperCase()))
const label=c=>names[palette.indexOf(c)]
const layers=computed(()=>{
 const list=p.v.colors.slice()
 if(preview.value&&!list.includes(preview.value)&&list.length<3)list.push(preview.value)
 const rgb=[]
 for(let j=0;j<3;j++){
   const c=list[Math.min(j,list.length-1)]
   for(let k=0;k<3;k++)rgb.push(parseInt(c.slice(k*2+1,k*2+3),16))
 }
 return [list.length,+!!preview.value,+press.value,...rgb]
})
let timer
function say(text){
 clearTimeout(timer);message.value=text
 timer=setTimeout(()=>message.value='',s.slow?3000:1650)
}
async function copy(){
 const text=code.value
 try{if(!s.demo)await navigator.clipboard.writeText(text);if(code.value===text)say('已复制')}
 catch{say('请手动复制')}
}
function update(value){
 preview.value=null
 if(value.length<1||value.length>3)return say(value.length?'最多选三色':'请保留一种颜色')
 p.v.colors=value.slice()
 message.value=''
}
watch(()=>[s.disabled,s.zoom],()=>{show.value=hot.value=press.value=false;preview.value=null})
onBeforeUnmount(()=>clearTimeout(timer))
function fold(){
 if(show.value){show.value=false;handle.value?.focus({preventScroll:true})}
}
</script>
<template>
 <section v-if="id==='104'" class="i-tone" @keydown.esc.stop="fold">
   <div class="i-sample">
    <button ref="handle" class="i-chip" :aria-expanded="show" :aria-controls="uid" aria-label="在深浅底色上试色"
      @click="show=!show" @pointerenter="hot=true" @pointerleave="hot=press=false" @pointerdown="press=true" @pointerup="press=false" @pointercancel="press=false">
      <Pose :draw="pipette" :w="84" :h="62" :large="large" :goal="[+show,v.alpha/100,+hot,+press]"/>
      <ColorSwatch :color="code" :label="code" class="i-puddle"/><Icon name="down"/>
    </button>
    <button class="i-copy" @click="copy" aria-label="复制色值"><code>{{code}}</code><small role="status">{{message||'复制色值'}}</small></button>
   </div>
   <div class="i-fold" :class="{expanded:show}" :id="uid" :inert="!show" :aria-hidden="!show">
    <div><div class="i-compare">
      <div v-for="(bg,j) in ['#fcfbf9','#151515']" :key="bg" :style="{background:bg}"><ColorSwatch :color="code" :label="code" class="i-wash"/><small>{{j?'深底':'浅底'}}</small></div>
    </div>
    <label class="i-trans">不透明度<input type="range" min="0" max="100" v-model.number="v.alpha" @input="message=''"/><output>{{v.alpha}}%</output></label></div>
   </div>
 </section>
 <section class="i-dye" v-else>
   <div class="i-blend">
    <Pose :draw="damask" :w="140" :h="112" :large="large" :goal="layers"/>
    <div aria-live="polite"><strong>{{message||v.colors.map(label).join(' · ')}}</strong><small>{{v.colors.length}} / 3　按次序染瓣</small></div>
   </div>
   <ColorSwatchPickerRoot class="i-palette" multiple selection-behavior="toggle" loop aria-label="选择一至三种花色" :model-value="v.colors" @update:model-value="update" @focusout="preview=null">
    <ColorSwatchPickerItem v-for="(c,i) in palette" :key="c" :value="c" :aria-label="names[i]" class="i-shade"
       @pointerenter="e=>{if(e.pointerType==='mouse')preview=c}" @pointerleave="preview=null;press=false" @pointerdown="press=true" @pointerup="press=false" @pointercancel="press=false">
     <ColorSwatchPickerItemSwatch :label="names[i]"/>
     <span class="i-sequence" :style="{color:i===0||i===4?'#232224':'white'}">{{v.colors.includes(c)?v.colors.indexOf(c)+1:''}}</span>
    </ColorSwatchPickerItem>
   </ColorSwatchPickerRoot>
 </section>
</template>

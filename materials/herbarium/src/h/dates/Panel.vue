<script setup>
import {computed,ref,watch,nextTick,onBeforeUnmount,onMounted,useId} from 'vue'
import {state as s} from '../../common.js'
import Icon from '../../Icon.vue'
import {follow} from '../../g/motion.js'
import {parts,minOfDay,pad,mdays,ordinal,clamp,validate} from './data.js'
import {branch,sky,leaves,fan,spread} from './flowers.js'
import Mesh from '../Mesh.vue'
import Segments from './Segments.vue'
import Board from './Board.vue'
import PetalReveal from '../PetalReveal.vue'
import {paperMotion} from '../paperMotion.js'
const p=defineProps({id:String,v:Object,large:Boolean})
const k=+p.id,time=k===86,popup=k===91||k===94,single=k===90||k===91,fields=time||single||k===93||k===94
const fieldKeys=single?['date']:['start','end']
const uid=useId(),root=ref(),trigger=ref(),board=ref(),shown=ref(false)
const form=ref({...p.v}),bad=ref(''),dirty=ref(false),hover=ref(false),down=ref(false),focused=ref(-1)

const {progress:opening,motion:petals}=popup?paperMotion(()=>shown.value,k===94?1050:980,760):{}
// The layout is stationary when the first petal lands.
const revealRows=computed(()=>petals.value.extent+'fr')
// Show the first pick across month changes. The saved pair stays intact
// until the second pick, so Escape and outside clicks can cancel safely.
const pending=computed(()=>k===94&&shown.value?board.value?.anchor:null)
watch(pending,day=>{if(day)stir(0)})
const part=ref(-1),impulses=ref([0,0]),timers=[]
const response=follow(()=>[...impulses.value,focused.value>=0?(part.value-1):0],()=>false,'inputs')
function stir(i){
 if(!fields||s.still||s.disabled||drag.value)return
 clearTimeout(timers[i])
 impulses.value[i]=1
 timers[i]=setTimeout(()=>impulses.value[i]=0,s.slow?355:154)
}
const duration=computed(()=>ordinal(p.v.end)-ordinal(p.v.start)+1)
const timeSpan=computed(()=>minOfDay(p.v.end)-minOfDay(p.v.start))
const pod=computed(()=>{
 const d=timeSpan.value<=0?1440+timeSpan.value:timeSpan.value
 return (timeSpan.value<=0?'次日 · ':'')+(Math.floor(d/60)?Math.floor(d/60)+' 小时 ':'')+(d%60?d%60+' 分':'')
})
const drag=ref(null)
// The spring's first channel follows pointer input one-to-one. Give each
// bead its own channel so either end tracks even during slow playback.
const right=time?follow(()=>[minOfDay(p.v.end)/1439],()=>!!drag.value,'86'):null
const pose=follow(()=>{
 const hot=+(hover.value||focused.value>=0||shown.value)
 if(time)return [minOfDay(p.v.start)/1439,0,+(focused.value===1),hot,+down.value]
 if(single){
   const [y,m,d]=parts(p.v.date)
   return [(d-1)/(mdays(y,m)-1),m/12,hot,+down.value,+shown.value]
 }
 if(k===93||k===94)return [1-Math.exp(-duration.value/32),focused.value===1?1:-1,hot,+shown.value]
 return []
},()=>!!drag.value,'90')
const beads=computed(()=>[pose.value[0],right.value[0],...pose.value.slice(2),...response.value])
const flora=computed(()=>{
 const frame=pose.value.slice()
 if(popup)frame[single?4:3]=opening.value
 return frame.concat(response.value)
})
let leaveTimer
function hold(){clearTimeout(leaveTimer)}
function touch(field,i){
 if(pending.value)board.value.clear()
 hold();part.value=i
 stir(field)
}
function change(name,value,force=false){
 if(name){
   if(value!==form.value[name])stir(fieldKeys.indexOf(name))
   form.value[name]=value
 }
 try{
   validate(p.id,form.value)
   Object.assign(p.v,form.value)
   bad.value='';dirty.value=false
 }catch(e){
   dirty.value=true
   if(force||value?.length===(time?5:10))bad.value=e.message
 }
}
function revert(){
 if(!dirty.value)return
 form.value={...p.v};bad.value='';dirty.value=false
}
function close(returnFocus=false){
 hold()
 if(pending.value)board.value.clear()
 shown.value=false
 if(returnFocus)nextTick(()=>trigger.value?.focus({preventScroll:true}))
}
function toggle(){
 if(shown.value){close();return}
 if(opening.value<=.001)board.value?.reset()
 shown.value=true
 nextTick(()=>board.value?.focusCurrent())
}
function choose(a,b){
 if(k===97)p.v.year=a
 else if(k===95)p.v.month=a
 else if(single)p.v.date=a
 else Object.assign(p.v,{start:a,end:b})
 form.value={...p.v};bad.value='';dirty.value=false
 if(popup){
   fieldKeys.forEach((_,i)=>stir(i))
   hold()
   if(s.still)close(true)
   else leaveTimer=setTimeout(()=>close(true),s.slow?1050:440)
 }
}
function outside(e){
 if(shown.value&&!e.composedPath().includes(root.value))close()
}
function escape(e){
 if(shown.value||dirty.value){
   e.preventDefault();e.stopPropagation()
   if(shown.value)close(true)
   else revert()
 }
}
function minuteAt(e){
 const rect=e.currentTarget.getBoundingClientRect()
 return Math.round(clamp(((e.clientX-rect.left)*260/rect.width-13)/234,0,1)*1439)
}
function grab(e){
 if(e.button!==0||!e.isPrimary)return
 const t=minuteAt(e)
 const mid=e.currentTarget.getBoundingClientRect()
 const i=Math.abs(minOfDay(p.v.start)-minOfDay(p.v.end))<58?(e.clientY-mid.top<mid.height/2?0:1):Math.abs(minOfDay(p.v.end)-t)<Math.abs(minOfDay(p.v.start)-t)?1:0
 const key=fieldKeys[i]
 drag.value={i,key,old:p.v[key],id:e.pointerId}
 e.currentTarget.setPointerCapture(e.pointerId)
 down.value=true;focused.value=i;slide(e)
}
function slide(e){
 const d=drag.value
 if(!d||e.pointerId!==d.id)return
 const t=minuteAt(e)
 change(d.key,pad(Math.floor(t/60))+':'+pad(t%60))
 if(!dirty.value)(d.i?right:pose).value[0]=t/1439
}
function release(e){
 if(!drag.value||drag.value.id!==e.pointerId)return
 if(e.type==='pointercancel'||e.type==='lostpointercapture')change(drag.value.key,drag.value.old)
 drag.value=null;down.value=false;focused.value=-1
}
watch(()=>[s.zoom,s.disabled],()=>{close();drag.value=null;down.value=false;focused.value=-1;hover.value=false})
watch(()=>({...p.v}),(v,previous)=>{
 if(!dirty.value)form.value={...p.v}
 if(fields)fieldKeys.forEach((name,i)=>{if(previous[name]!==v[name])stir(i)})
})
onMounted(()=>{
 if(popup){
   document.addEventListener('pointerdown',outside,true)
   document.addEventListener('focusin',outside,true)
 }
})
onBeforeUnmount(()=>{
 hold();timers.forEach(clearTimeout)
 document.removeEventListener('pointerdown',outside,true)
 document.removeEventListener('focusin',outside,true)
})
</script>
<template>
<div class="h-ddate" ref="root" :class="['h-d'+id,{'h-dopen':shown}]" @keydown.esc="escape">
 <template v-if="fields">
  <div v-if="time" class="h-dsky" @pointerdown="grab" @pointermove="slide" @pointerup="release" @pointercancel="release" @lostpointercapture="release" @pointerenter="hover=true" @pointerleave="hover=false">
   <Mesh :draw="sky" :w="260" :h="58" :pose="beads" :large="large"/>
  </div>
  <div class="h-dinputs">
   <Mesh v-if="k===90||k===93" :draw="single?branch:leaves" :w="66" :h="66" :pose="flora" :large="large"/>
   <div class="h-dfields">
    <div class="h-dline" v-for="(name,i) in fieldKeys" :key="name" @focusin="focused=i" @focusout="focused=-1" @pointerdown="down=true" @pointerup="down=false" @pointercancel="down=false" @pointerleave="down=false">
     <span v-if="!single" class="h-dlabel">{{i?'止':'起'}}</span>
     <Segments :tracking="!!drag" @part="j=>touch(i,j)" :value="!i&&pending?pending:form[name]" :pending="!!(i&&pending)" :clock="time" :label="single?'日期':i?'结束':'开始'" :bad="!!bad" @input="value=>change(name,value)" @commit="change(null,null,true)"/>
    </div>
   </div>
   <button v-if="popup" class="h-dtrigger" ref="trigger" :aria-expanded="shown" :aria-label="shown?'收起月历':'展开月历'" :aria-controls="uid" @click="toggle" @pointerenter="hover=true" @pointerleave="hover=false;down=false" @pointerdown="down=true" @pointerup="down=false" @pointercancel="down=false">
    <Mesh :draw="single?spread:fan" :w="58" :h="60" :pose="flora" :large="large"/>
    <Icon name="down"/>
   </button>
  </div>
  <div v-if="bad" role="alert" class="h-derror">{{bad}}<button @click="revert">还原</button></div>
  <div v-else-if="time||k===93" class="h-dsummary" aria-live="polite"><span :key="time?pod:duration">{{time?pod:'共 '+duration+' 天'}}</span></div>
 </template>

 <div v-if="popup" :id="uid" class="h-dreveal" :inert="!shown" :aria-hidden="!shown" :style="{gridTemplateRows:revealRows}" @pointerdown.capture="hold" @keydown.capture="hold"><div>
  <PetalReveal :motion="petals" kind="calendar">
  <Board ref="board" :id="id" :start="single?v.date:v.start" :end="v.end" :large="large" @pick="choose" @cancel="close(true)"/>
  </PetalReveal>
 </div></div>
 <Board v-if="!fields" ref="board" :id="id" :start="v.start??v.month??v.year" :end="v.end" :large="large" @pick="choose"/>
</div>
</template>

<script setup>
import {fitPopup} from '../f/viewport.js'
import {computed,ref,watch,onBeforeUnmount,onMounted,nextTick,useId} from 'vue'
import {ToolbarRoot,ToolbarToggleGroup,ToolbarToggleItem} from 'reka-ui'
import {state as s} from '../common.js'
import {follow} from './motion.js'
import {days,options} from './data.js'
import Surface from './Surface.vue'
import PetalReveal from '../h/PetalReveal.vue'
import {paperMotion} from '../h/paperMotion.js'
const props=defineProps({id:String,large:Boolean,v:Object})
const {id,v}=props
const root=ref(),box=ref(),trigger=ref(),expanded=ref(false),hot=ref(false),held=ref(false),peek=ref(false),uid=useId()
const {progress:breeze,motion:petals}=id==='g75'?paperMotion(()=>expanded.value,560,400):{}
if(id==='g75')fitPopup(expanded,root,'.g-air')
const visible=computed(()=>!!v.visible||peek.value)
const pad=n=>String(n).padStart(2,'0')
const daysInMonth=computed(()=>days(v.year,v.month))
const offset=computed(()=>(new Date(v.year,v.month-1,1).getDay()+6)%7)
const cell=computed(()=>v.day-1+offset.value)
const direction=computed(()=>['北','东北','东','东南','南','西南','西','西北','北'][Math.round(v.angle/45)])
const note=computed(()=>id==='32a'?v.year+'年'+v.month+'月'+v.day+'日':id==='43a'?v.text:id==='g73'?visible.value?'可见':'遮住':id==='g74'?pad(v.hour)+' : '+pad(v.minute):id==='g75'?direction.value+'风 '+v.wind+'级':options.g76.filter((_,i)=>v.picked[i]).join('、'))
let moved=false
function polarHit(e,el){
 const r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 return {turn:(Math.atan2(x,-y)/(2*Math.PI)+1)%1,radius:Math.hypot(x,y)/r.width}
}
function setDial(e){
 if(!e.detail){step('minute',5);return}
 if(moved){moved=false;return}
 const {turn,radius}=polarHit(e,e.currentTarget)
 if(radius<.06)step('minute',5)
 else if(radius<.31)v.hour=Math.round(turn*12)%12+(v.hour>=12?12:0)
 else v.minute=Math.round(turn*60)%60
}
function take(e){
 if(track||e.button!==0||!e.isPrimary||s.disabled)return
 const {turn,radius}=polarHit(e,e.currentTarget)
 const gap=t=>Math.abs(t-turn-Math.round(t-turn))
 const minute=radius>.31||gap(v.minute/60)<gap((v.hour+v.minute/60)/12)
 start(e,minute?'minute':'hour')
 moved=false
 Object.assign(track,{turn,travel:0,x:e.clientX})
}
function turnHand(e){
 if(!track||track.turn==null||track.pointer!==e.pointerId)return
 if(Math.hypot(e.clientX-track.x,e.clientY-track.y)<3&&!moved)return
 const {turn,radius}=polarHit(e,track.el)
 if(radius<.065)return
 moved=true
 const delta=turn-track.turn
 track.travel+=delta-Math.round(delta)
 track.turn=turn
 shift(track.k,track.value+Math.round(track.travel*(track.k==='hour'?12:60)),track.hour)
}
function wheel(k){
 const n=k==='hour'?24:60,t=pose.value[k==='hour'?0:3],i=Math.floor(t)
 return [i-1,i,i+1,i+2].map(j=>({y:j-t,text:pad((j%n+n)%n)}))
}
const active=ref(0),typeKey=ref(-1)
const list=computed(()=>['溪边的白梅','临水的睡莲','山茶和初雪','窗前的玉兰'].filter(t=>t.includes(v.text?.trim())))
const pose=follow(()=>{
 const f=id==='32a'?v.day/daysInMonth.value:id==='43a'?+expanded.value:id==='g73'?+visible.value:id==='g74'?v.hour:id==='g75'?v.angle:0
 if(id==='g76')return [0,+hot.value,+held.value,0,...v.picked.map(Number),...v.picked.map((_,i)=>+(!s.disabled&&typeKey.value===i))]
 return [f,+hot.value,+held.value,id==='g74'?v.minute:id==='g75'?v.wind/4:0,...(id==='g74'?[v.hour+v.minute/60]:id==='g75'?[+expanded.value]:id==='32a'?[cell.value%7,Math.floor(cell.value/7)]:(v.picked||[]).map(Number))]
},()=>false,id)
function month(k,day=v.day){
 const date=new Date(v.year,v.month-1+k,1)
 if(date.getFullYear()<1000||date.getFullYear()>9999)return
 v.year=date.getFullYear();v.month=date.getMonth()+1;v.day=Math.min(day,daysInMonth.value)
}
function calendar(e){
 const k=({ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1})[e.key]
 if(!k)return
 e.preventDefault()
 const goal=v.day+k
 if(goal<1)month(-1,days(v.year,v.month-1)+goal)
 else if(goal>daysInMonth.value)month(1,goal-daysInMonth.value)
 else v.day=goal
 nextTick(()=>root.value.querySelector('.g-days [aria-pressed=true]')?.focus())
}
function find(t){v.text=t;active.value=0;expanded.value=false;box.value.focus()}
function unfurl(index){
 const t=Math.min(1,Math.max(0,pose.value[0]*1.39-index*.125))
 return {opacity:t,transformOrigin:'10px top',transform:'perspective(360px) rotateX('+(-74*(1-t))+'deg)'}
}
function key(e){
 if(e.isComposing)return
 if(e.key==='Enter'&&list.value[active.value])find(list.value[active.value])
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   expanded.value=true
   const n=list.value.length
   if(n)active.value=(active.value+(e.key==='ArrowDown'?1:-1)+n)%n
 }
}
let timer,ignore=false,track
function preview(e){
 if(!e.isPrimary||e.button!==0)return
 e.currentTarget.setPointerCapture(e.pointerId)
 ignore=false
 e.currentTarget.focus({preventScroll:true})
 clearTimeout(timer)
 timer=setTimeout(()=>{peek.value=true;ignore=true},260)
}
function hide(){clearTimeout(timer);peek.value=false}
function toggleEye(e){if(!ignore||!e.detail)v.visible=!v.visible;ignore=false}
// Relative minute edits carry over midnight. Direct selections (Home,
// End, or a tap at an absolute angle) still edit the selected field alone.
function shift(k,value,hour){
 if(k==='minute'){
   hour+=Math.floor(value/60)
   v.minute=(value%60+60)%60
 }else hour=value
 v.hour=(hour%24+24)%24
}
function step(k,by){shift(k,v[k]+by,v.hour)}
function start(e,k){
 if(track||e.button!==0||!e.isPrimary||s.disabled)return
 moved=false
 e.currentTarget.focus({preventScroll:true})
 e.currentTarget.setPointerCapture(e.pointerId)
 track={k,pointer:e.pointerId,y:e.clientY,value:v[k],hour:v.hour,el:e.currentTarget}
}
function move(e){
 if(!track||track.pointer!==e.pointerId)return
 if(Math.abs(e.clientY-track.y)>4)moved=true
 const {k,y,value,hour}=track
 shift(k,value+Math.trunc((y-e.clientY)/7),hour)
}
function stop(cancel){
 const old=track
 if(old&&cancel){v[old.k]=old.value;v.hour=old.hour;moved=true}
 track=null
 if(old?.el.hasPointerCapture(old.pointer))old.el.releasePointerCapture(old.pointer)
 held.value=false;hide()
}
function outside(){
 typeKey.value=-1
 stop(true);hot.value=false;expanded.value=false
 if(id==='g73')v.visible=false
}
function blur(e){
 if(track||held.value||e.relatedTarget&&root.value.contains(e.relatedTarget))return
 outside()
}
function away(e){if(!e.composedPath().includes(root.value))outside()}
function esc(e){
 if(!expanded.value&&!track&&!peek.value&&!v.visible)return
 e.preventDefault();e.stopPropagation()
 outside()
 trigger.value?.focus()
}
const toolbar=computed({
 get:()=>options.g76.filter((_,i)=>v.picked[i]),
 set:val=>{if(!s.disabled)v.picked=options.g76.map(t=>val.includes(t))}
})
onMounted(()=>{if(id==='g75'||id==='g73'||id==='43a')document.addEventListener('pointerdown',away,true)})
onMounted(()=>{if(id==='g74')window.addEventListener('blur',outside)})
watch(()=>[s.zoom,s.disabled],outside)
onBeforeUnmount(()=>{document.removeEventListener('pointerdown',away,true);window.removeEventListener('blur',outside);outside()})
</script>
<template>
 <div ref="root" class="g-work sl" :data-work="id" :data-note="note" @pointerenter="hot=$event.pointerType!=='touch'" @pointerleave="hot=false;if(!track)held=false" @pointerdown="held=true" @pointerup="stop(false)" @pointercancel="stop(true)" @focusin="hot=true" @focusout="blur" @keydown.esc="esc" @keydown.space="held=true" @keyup="held=false">
  <div v-if="id==='32a'" class="g-date">
   <div class="g-row"><button aria-label="上个月" @click="month(-1)">‹</button><span>{{v.year}} 年 {{v.month}} 月</span><button aria-label="下个月" @click="month(1)">›</button></div>
   <div class="g-days" role="group" aria-label="日期" @keydown="calendar">
    <small v-for="name in '一二三四五六日'" :key="name">{{name}}</small>
    <div class="g-marker" :style="{transform:'translate('+(pose[4]*100)+'%,'+(pose[5]*100)+'%)'}"><Surface :kind="id" :pose="pose" :large="large"/></div>
    <button v-for="n in daysInMonth" :key="n" :aria-pressed="n===v.day" :tabindex="v.day===n?0:-1" :style="n===1?{gridColumn:offset+1}:null" @click="v.day=n">{{n}}</button>
   </div>
   <div class="g-row"><output>{{v.month}} 月 {{v.day}} 日</output></div>
  </div>
  <div v-if="id==='43a'" class="g-search">
   <div class="g-row">
    <button ref="trigger" aria-label="查找" :aria-expanded="expanded" @click="expanded=!expanded;if(expanded)box.focus()"><Surface :kind="id" :pose="pose" :large="large"/></button>
    <input ref="box" type="search" role="combobox" aria-label="搜索花信" :aria-expanded="expanded" aria-autocomplete="list" :aria-controls="uid" :aria-activedescendant="expanded&&list.length?uid+'-'+active:undefined" v-model="v.text" placeholder="查找花信" @input="expanded=true;active=0" @focus="expanded=true" @click="expanded=true" @keydown="key"/>

   </div>
   <div class="g-reveal" :inert="!expanded" :style="{gridTemplateRows:pose[0]+'fr',opacity:pose[0]}"><div :id="uid" role="listbox" aria-label="花信"><TransitionGroup name="g-lines">
     <button v-for="(text,i) in list" :id="uid+'-'+i" :key="text" role="option" :aria-selected="active===i" :style="unfurl(i)" tabindex="-1" @pointerdown.prevent @click="find(text)" @pointermove="active=i">{{text}}</button>
     <p v-if="!list.length" key="none">没有找到花信</p></TransitionGroup>
   </div></div>
  </div>
  <div v-if="id==='g73'" class="g-secret">
    <label :for="uid">示例密码</label>
    <div class="g-row"><input :id="uid" :type="visible?'text':'password'" value="Camellia.07" autocomplete="off" spellcheck="false"/>
     <button ref="trigger" aria-label="显示示例密码" :aria-pressed="visible" @pointerdown="preview" @lostpointercapture="hide" @click="toggleEye">
      <Surface :kind="id" :pose="pose" :large="large"/>
     </button>
    </div>
  </div>
  <div v-if="id==='g74'" class="g-clock">
   <button class="g-dial" aria-label="内圈设小时，外圈设分钟，按键增加五分钟" @pointerdown.prevent="take" @pointermove="turnHand" @lostpointercapture="track&&stop(true)" @click="setDial"><Surface :kind="id" :pose="pose" :large="large"/></button>
   <div v-for="(k,i) in ['hour','minute']" :key="k">
    <button :aria-label="i?'增加分钟':'增加小时'" @click="step(k,1)">＋</button>
    <span role="spinbutton" tabindex="0" :aria-label="i?'分钟':'小时'" :aria-valuenow="v[k]" :aria-valuemin="0" :aria-valuemax="i?59:23" @keydown.up.prevent="step(k,1)" @keydown.down.prevent="step(k,-1)" @keydown.home.prevent="v[k]=0" @keydown.end.prevent="v[k]=i?59:23" @keydown.enter.prevent="step(k,1)" @keydown.space.prevent="step(k,1)" @click="!moved&&step(k,1)" @pointerdown.prevent="start($event,k)" @pointermove="move" @lostpointercapture="stop(true)"><span v-for="digit in wheel(k)" :key="digit.text" aria-hidden="true" :style="{transform:'translateY('+(100*digit.y)+'%)'}">{{digit.text}}</span></span>
    <button :aria-label="i?'减少分钟':'减少小时'" @click="step(k,-1)">−</button>
   </div>
  </div>
  <div v-if="id==='g75'" class="g-wind">
    <button ref="trigger" :aria-controls="uid" :aria-expanded="expanded" @click="expanded=!expanded;trigger.focus({preventScroll:true})">
     <Surface :kind="id" :pose="pose" :large="large"/>
     <span class="g-bearing"><span>{{direction}}风</span><span>·</span><span>{{v.wind}}</span><span>级</span></span> <i class="g-chevron" :style="{transform:'rotate('+(expanded?225:45)+'deg)'}"/>
    </button>
    <PetalReveal class="g-air" v-show="expanded||breeze>0" :motion="petals" kind="wind" :inert="!expanded">
    <div role="dialog" :id="uid" aria-label="调节风向和风力" :inert="!expanded" class="g-popup">
      <label>风向<input type="range" min="0" max="360" step="15" v-model.number="v.angle"/><output><span :key="v.angle">{{v.angle}}°</span></output></label>
      <label>风力<input type="range" min="0" max="4" v-model.number="v.wind"/><output><span :key="v.wind">{{v.wind}}</span></output></label>
    </div>
    </PetalReveal>
  </div>
  <div v-if="id==='g76'" class="g-type">
    <Surface :kind="id" :pose="pose" :large="large"/>
    <span class="g-typeset" :style="{'--stroke':pose[6],transform:'skewX('+(-12*pose[5])+'deg)'}"><span :style="{opacity:Math.min(1,2*(1-pose[4]))}">花间一壶茶</span><strong aria-hidden="true" :style="{opacity:pose[4]}">花间一壶茶</strong></span>
    <ToolbarRoot aria-label="文字格式" class="g-choices">
      <ToolbarToggleGroup type="multiple" class="g-targets" v-model="toolbar">
       <ToolbarToggleItem v-for="(name,i) in options.g76" :disabled="s.disabled" :key="name" :value="name" :aria-label="name" class="g-option"
        @pointerenter="$event.pointerType==='mouse'&&(typeKey=i)" @pointerleave="typeKey=-1"
        @pointerdown="typeKey=i" @pointercancel="typeKey=-1" @pointerup="$event.pointerType!=='mouse'&&(typeKey=-1)"
        @focus="typeKey=i" @blur="typeKey=-1"><span>{{'BIU'[i]}}</span></ToolbarToggleItem>
      </ToolbarToggleGroup>
    </ToolbarRoot>
  </div>
 </div>
</template>

<script setup>
import Surface from '../g/Surface.vue'
import {follow} from '../g/motion.js'
import {ref,computed,onMounted,onUnmounted,watch,nextTick} from 'vue'
import {SliderRoot,SliderTrack,SliderRange,SliderThumb,RadioGroupRoot,RadioGroupItem} from 'reka-ui'
import {state as s,animate,focusFromPointer} from '../common.js'
import Plant from '../Plant.vue'
import Icon from '../Icon.vue'
import Bot from './Bot.vue'
import DropRange from './Range.vue'
import {midY} from './links.js'

const props=defineProps({item:Object,large:Boolean,sample:Object})
const {slot:n,id}=props.item
const ink=['#8D809F','#5C8995','#AE796E','#678675','#C6A66A','#9880A6']
const choices=['全景','近景','微距'],sorting=['最新收录','最早收录','按花名','按花期']
const defs=[
 {},{text:'等一阵花信'},{undone:false},{removed:false},{stamp:false},{},{saved:false},
 {checks:[false,true,false]},{view:'1'},{val:36},{vol:[58],memory:58},{val:3.5},{color:ink[0]},{x:32,y:59},{range:[24,78]},{sort:0}
]
if(!props.sample)s.values[id]??=defs[n]
const v=props.sample||s.values[id]
const sprig=ref(),root=ref(),main=ref(),picture=ref(),field=ref(),hint=ref(''),hot=ref(false),open=ref(false),busy=ref(false),hover=ref(null),holding=ref(false),cursor=ref([.5,.5]),preview=ref(null)
const bot={slot:n,large:props.large},timers=new Set()
let closed=false,statusId,origin,active=null,pressFrame=0
const clamp=(x,l=0,h=100)=>Math.max(l,Math.min(h,x))
const schedule=(cb,ms)=>{
 const t=setTimeout(()=>{timers.delete(t);cb()},ms)
 timers.add(t);return t
}
function notify(text,ms=1900){
 clearTimeout(statusId);timers.delete(statusId)
 hint.value=text
 if(ms)statusId=schedule(()=>hint.value='',ms)
}
async function copy(text){
 if(busy.value)return
 busy.value=true
 try{
  if(!s.demo)await navigator.clipboard.writeText(text)
  if(!closed)notify('已复制')
 }catch{
  if(!closed)notify('请手动复制',3200)
 }finally{busy.value=false}
}
const swing=(el,frames,ms,opts={})=>{
 if(!el)return
 el.getAnimations().forEach(a=>{if(a instanceof Animation&&a.constructor===Animation)a.cancel()})
 return animate(el,frames.map(t=>typeof t==='string'?{transform:t}:t),ms,opts)
}
function rest(){hot.value=false}
function duplicate(){
 copy('风过庭前')
}
// Path coordinates follow the dense samara kernel, never the centre of the wing.
// Tangents are sampled at constant time for continuous velocity at the bends.
function pathFrames(nodes){
 const at=(i,j)=>nodes[Math.min(nodes.length-1,Math.max(0,i))][j]
 const angles=[]
 const motion=Array.from({length:73},(_,k)=>{
   const time=k/72
   let i=0
   while(i+2<nodes.length&&at(i+1,0)<time)i++
   const dt=at(i+1,0)-at(i,0),u=(time-at(i,0))/dt
   function axis(j){
     const a=at(i,j),b=at(i+1,j)
     const t=p=>p<=0||p>=nodes.length-1||!at(p,6)?0:(at(p+1,j)-at(p-1,j))*dt/(at(p+1,0)-at(p-1,0))
     return a+(b-a)*u*u*(3-2*u)+u*(1-u)*((1-u)*t(i)-u*t(i+1))
   }
   angles.push([axis(4)*Math.PI/180,axis(5)*Math.PI/180])
   return {offset:time,opacity:Math.min(1,Math.max(0,axis(6))),transform:'translate('+axis(1)+'px,'+axis(2)+'px) rotate('+axis(3)+'deg) scale('+axis(7)+')'}
 })
 return {motion,angles}
}
const launch=n===1?pathFrames([
 [0,0,0,0,0,0,1,1],
  [.13,-1,3,-7,0,-7,1,1],[.28,-6,-6,-17,9,-4,1,1.02],[.45,-6,-24,-5,20,7,1,.98],[.61,9,-39,13,25,12,.94,.82],[.77,28,-55,22,26,17,0,.55],
 [.827,-2,2,-4,5,-6,0,.81],[1,0,0,0,0,0,1,1]
]):null
const drop=n===3?pathFrames([
 [0,0,0,0,0,0,1,1],
  [.1,-1,-2,-6,8,2,1,1],[.27,-18,6,-30,19,-6,1,.99],[.43,-14,17,-8,48,-14,1,.96],[.62,10,22,29,16,9,.97,.96],[.73,19,30,32,-9,18,.88,.92],[.87,4,41,9,-39,5,.51,.84],
 [1,-12,51,-19,-18,-14,0,.79]
]):null
const airborne=ref()
let flutter
function send(){
 if(busy.value)return
 if(!v.text.trim()){notify('先写点什么');field.value?.focus();return}
 const draft=v.text
 busy.value=true
 notify('发送中',0)
 const length=1080
 airborne.value.follow(swing(picture.value,launch.motion,length,{easing:'linear'}),launch.angles)
 schedule(()=>{
   busy.value=false
   if(Array.from(draft.trim()).length>12){notify('最多 12 字',3200);field.value?.focus();return}
   if(v.text===draft)v.text=''
   notify('已发送')
 },s.still?130:length*.77*(s.slow?2.5:1))
}
function undo(){
 v.undone=!v.undone
}
function remove(){
 if(!v.removed&&!open.value){open.value=true;return}
 const falling=!v.removed
 open.value=false;v.removed=falling
 if(flutter?.playState==='running'&&!s.still)flutter.reverse()
 else flutter=swing(picture.value,drop.motion,1210,{easing:'linear',direction:falling?'normal':'reverse'})
 airborne.value.follow(flutter,drop.angles)
}
const sealPose=n===4?follow(()=>[+v.stamp,+hot.value,0,0],()=>false,'14'):null
function stamp(){
 v.stamp=!v.stamp
}
const pct=ref(0)
function contact(e){
 const b=picture.value.getBoundingClientRect()
 cursor.value=[clamp((e.clientX-b.left)/b.width,0,1),clamp((e.clientY-b.top)/b.height,0,1)]
}
function hold(e){
 if(holding.value||e.repeat||e.button>0||s.disabled)return
 holding.value=true
 if(e.pointerId!=null){e.currentTarget.setPointerCapture(e.pointerId);active=e.pointerId;contact(e)}
 const start=performance.now()
 function tick(now){
   if(!holding.value)return
   pct.value=s.still?100:clamp(Math.round((now-start)/(s.slow?18:7.2)))
   if(pct.value<100)pressFrame=requestAnimationFrame(tick)
 }
 tick(start)
}
function release(){holding.value=false;active=null;pct.value=0;cancelAnimationFrame(pressFrame)}
const seedCopies=ref([])
const shareLabels=['复制花名','复制简介','暂存']
function share(i){
 open.value=false;main.value?.focus()
 if(i===2){v.saved=v.saved?'':'凤仙花 · 果荚成熟后，种子借弹力散开。';notify(v.saved?'已暂存':'已取消暂存')}
 else copy(i===0?'凤仙花':'凤仙花 · 果荚成熟后，种子借弹力散开。')
}
const bellDrag=ref(null),dyeDrag=ref(null)
let ignoreTap=false
const bells=computed(()=>v.checks?.map((on,i)=>{
 if(bellDrag.value?.index===i)return bellDrag.value.f
 return on?1:hover.value===i?.34:0
}))
function ring(i,e){
 if(ignoreTap&&e.detail){ignoreTap=false;return}
 v.checks[i]=!v.checks[i]
 sprig.value?.pluck(i,v.checks[i]?7:-5)
}
function grasp(e,i){
 if(active!==null||e.button!==0||s.disabled)return
 origin=null;ignoreTap=false
 e.currentTarget.setPointerCapture(e.pointerId)
 e.currentTarget.focus({preventScroll:true})
 active=e.pointerId;holding.value=true
 const el=e.currentTarget
 const b=el.getBoundingClientRect()
 if(n===7){
  bellDrag.value={x:e.clientX,w:b.width,index:i,f:+v.checks[i],moved:false}
 }else{
  dyeDrag.value={x:e.clientX,y:e.clientY,from:v.color}
 }
}
function tug(e){
 if(active!==e.pointerId)return
 const r=bellDrag.value,d=dyeDrag.value
 if(r){
  const dx=(e.clientX-r.x)/r.w
  if(Math.abs(dx)>.06||r.moved){
   r.moved=true
   r.f=clamp(Number(v.checks[r.index])+(r.index===1?1:-1)*dx*2.8,0,1)
  }
 }else if(d){
  const dx=e.clientX-d.x,dy=e.clientY-d.y
  if(Math.hypot(dx,dy)>7){
   ignoreTap=true
   const a=Math.atan2(dy,dx)/(2*Math.PI)
   v.color=ink[(Math.round(a*ink.length)+ink.length)%ink.length]
   notify('')
  }
 }
}
function letGo(e){
 if(active!==e.pointerId)return
 tug(e)
 const r=bellDrag.value
 if(r?.moved){
    ignoreTap=true
    v.checks[r.index]=r.f>.5
    sprig.value?.pluck(r.index,r.f>.5?3:-3)
 }
 bellDrag.value=null;dyeDrag.value=null
 active=null;holding.value=false
}
function changeHue(e){
 if(ignoreTap&&e.detail){ignoreTap=false;return}
 v.color=ink[(ink.indexOf(v.color)+1)%ink.length]
 notify('')
}
const leafPoses=computed(()=>choices.map((_,i)=>String(i)===v.view?1:hover.value===i?.49:.08))
const vinePoses=computed(()=>[open.value?.95:hot.value?.71:.48,...sorting.map((_,i)=>!open.value?.03:v.sort===i?1:hover.value===i?.86:.24)])
function dialKey(e,max=100,step=1,key="val"){
 const flags={ArrowDown:-step,ArrowLeft:-step,ArrowUp:step,ArrowRight:step,Home:-max,End:max,PageDown:-max/10,PageUp:max/10}
 if(!(e.key in flags))return
 e.preventDefault();preview.value=null
 v[key]=clamp(v[key]+flags[e.key],0,max)
}

const angle=computed(()=>v.val*2.7-135)
// The committed value changes immediately. The cone, index and graduation
// highlights share one damped pose so the hand never pulls off its axis.
const hand=ref(n===9?v.val:0)
const pointerAngle=computed(()=>hand.value*2.7-135)
let handFrame=0,rate=0,previous=0
function turn(now){
 handFrame=0
 const dt=Math.min(.06,(now-previous)/1000)/(s.slow?2.5:1)
 previous=now
 const w=holding.value?39:24,k=hand.value-v.val,a=rate+w*k,damp=Math.exp(-w*dt)
 if(s.still||s.disabled||Math.abs(k)+Math.abs(rate)*.013<.009){
    hand.value=v.val;rate=0;return
 }
 hand.value=clamp(v.val+(k+a*dt)*damp)
 rate=(rate-w*a*dt)*damp
 handFrame=requestAnimationFrame(turn)
}
if(n===9)watch(()=>v.val,()=>{
 if(handFrame)return
 previous=performance.now()
 handFrame=requestAnimationFrame(turn)
})
function tide(i){
 const d=(i-1)*2.5-hand.value
 return Math.exp(-d*d*.051)
}
const rating=computed(()=>preview.value??v.val)
const volume=computed(()=>v.vol?.[0]||0)
const bead=computed(()=>{
 const f=volume.value/100
 return {'--dy':((midY(f,f)-44)*100/176)+'cqw','--diameter':(25+f*17)+'px'}
})

let padGrip=null
const pad=computed(()=>{
 const a=v.x*.02-1,b=v.y*.02-1
 const X=a*Math.sqrt(1-.5*b*b),Y=b*Math.sqrt(1-.5*a*a)
 return [X,Y]
})
function read(e){
 const b=e.currentTarget.getBoundingClientRect()
 const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 if(n===11){preview.value=clamp(Math.ceil(10*x)*.5,.5,5);return}
 if(n===9){
   if(Math.hypot(x-.5,y-.5)<.08)return
   const deg=Math.atan2(x-.5,.5-y)*180/Math.PI
   if(active!==null&&Math.abs(deg)>129&&Math.abs(deg-angle.value)>238)return
   v.val=clamp(Math.round((deg+135)/2.7));return
 }
 if(n===13){
   // Inverse elliptic grid, so the four square corners land on the leaf.
   // The rendered bead moves with the curved surface. Re-grabbing it
   // must preserve the exact coordinates before the first pointer delta.
   let u=x-.5,w=.5-y
   if(active===null){
     const disk=e.currentTarget.querySelector('.plant').getBoundingClientRect()
     const gap=Math.hypot(e.clientX-disk.x-disk.width/2,e.clientY-disk.y-disk.height/2)
     const current=e.currentTarget.dataset.load===pad.value.join(',')
     padGrip=current&&gap<disk.width*.32?{u,w,x:pad.value[0]*.338,y:pad.value[1]*.338}:null
   }
   if(padGrip){
     const dx=u-padGrip.u,dy=w-padGrip.w,dist=Math.hypot(dx,dy)
     const k=Math.min(clamp(1-dist/.245,0,1),Math.hypot(u,w)/Math.max(.001,Math.hypot(padGrip.u,padGrip.w)))
     if(k===0)padGrip=null
     else{
       u+=k*(padGrip.x-padGrip.u)
       w+=k*(padGrip.y-padGrip.w)
     }
   }
   const len=Math.max(.338,Math.hypot(u,w))
   const a=u/len,b1=w/len
   const coord=(u,w)=>{
     const h=2+u*u-w*w,j=2*Math.SQRT2*u
     return clamp(Math.round(50+25*(Math.sqrt(Math.max(0,h+j))-Math.sqrt(Math.max(0,h-j)))))
   }
   v.x=coord(a,b1);v.y=coord(b1,a)
 }
}
function down(e){
 if(active!==null||e.button!==0||s.disabled)return
 e.preventDefault()
 if(n===13)focusFromPointer(root.value.querySelector('[role=slider]'))
 else e.currentTarget.focus({preventScroll:true})
 origin=n===13?{x:v.x,y:v.y}:{val:v.val}
 e.currentTarget.setPointerCapture(e.pointerId)
 read(e);active=e.pointerId;holding.value=true
}
function move(e){
 if(active===e.pointerId||(n===11&&active===null&&e.pointerType==='mouse'))read(e)
}
function up(e){
 if(active!==e.pointerId)return
 read(e)
 if(n===11)v.val=preview.value
 active=null;holding.value=false;preview.value=null
}
function cancel(){
 if(active!==null&&origin)Object.assign(v,origin)
 if(dyeDrag.value)v.color=dyeDrag.value.from
 if(bellDrag.value||dyeDrag.value)ignoreTap=true
 bellDrag.value=dyeDrag.value=null;hover.value=null
 release();preview.value=null;open.value=false
}
function mute(){
 if(volume.value){v.memory=volume.value;v.vol=[0]}
 else v.vol=[v.memory||50]
}
function choose(i){
 v.sort=i;open.value=false;main.value?.focus()
}
function toggle(index=v.sort){
 open.value=!open.value
 if(open.value)nextTick(()=>root.value?.querySelectorAll('[role=option]')[index]?.focus({preventScroll:true}))
}
function menuKey(e){
 const opts=[...root.value.querySelectorAll('[role=option]')]
 const i=opts.indexOf(root.value.getRootNode().activeElement)
 const index={ArrowUp:(i+opts.length-1)%opts.length,ArrowDown:(i+1)%opts.length,Home:0,End:opts.length-1}[e.key]
 if(index==null)return
 e.preventDefault()
 if(!open.value)toggle(e.key==='Home'?0:e.key==='End'?opts.length-1:v.sort)
 else opts[index]?.focus({preventScroll:true})
}
function outside(e){if(open.value&&!e.composedPath().includes(root.value))open.value=false}
function escape(e){
 if(open.value||holding.value){
  e.preventDefault();e.stopPropagation();cancel();main.value?.focus()
 }
}
watch(()=>[s.disabled,s.zoom],()=>{cancel();rest()})
onMounted(()=>{
 if([3,6,15].includes(n)){
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('focusin',outside,true)
 }
})
onUnmounted(()=>{
 closed=true;cancel();cancelAnimationFrame(handFrame)
 for(const t of timers)clearTimeout(t)
 document.removeEventListener('pointerdown',outside,true)
 document.removeEventListener('focusin',outside,true)
})
</script>
<template>
 <div ref="root" class="aca" :class="['aca-'+n,{sprouted:open}]" @keydown.esc="escape">
  <template v-if="n===0">
   <span class="aca-ink">风过庭前</span>
   <button class="aca-touch" @pointerenter="hot=true" @pointerleave="rest" @click="duplicate">
    <span ref="picture"><Bot v-bind="bot" :pose="hint?1:hot?.205:0"/></span>
    <span role="status">{{hint||'复制'}}</span>
   </button>
  </template>
  <form v-else-if="n===1" class="aca-line" @submit.prevent="send">
   <input ref="field" v-model="v.text" autocomplete="off" placeholder="写下花信…" aria-label="消息，最多十二字" :aria-busy="busy" @input="!busy&&notify('')" />
   <button class="aca-touch" type="submit" aria-label="发送" :disabled="busy" @pointerenter="hot=true" @pointerleave="rest">
    <span class="aca-fruit"><Bot v-if="s.branches" :slot="17" :large="large" :pose="0"/><span ref="picture"><Bot ref="airborne" v-bind="bot" :pose="busy?1:hot?.52:0"/></span></span>
    <span role="status">{{hint||'发送'}}</span>
   </button>
  </form>
  <template v-else-if="n===2">
   <span class="aca-ink" aria-live="polite">雨过<span class="aca-edit" :class="{hidden:v.undone}">{{v.undone?'':'初晴'}}</span></span>
   <button class="aca-touch" @click="undo" @pointerenter="hot=true" @pointerleave="rest">
    <span ref="picture"><Bot v-bind="bot" :pose="v.undone?1:hot?.095:0"/></span>
    <Icon name="reset" :style="{scale:v.undone?'-1 1':'1'}"/>{{v.undone?'重做':'撤销'}}
   </button>
  </template>
  <template v-else-if="n===3">
   <span aria-live="polite" class="aca-ink">{{v.removed?'已移除':open?'移除秋景？':'秋景.jpg'}}</span>
   <button class="aca-touch" ref="main" @click="remove" @pointerenter="hot=true" @pointerleave="rest">
    <span class="aca-autumn">
      <Bot v-if="s.branches" :slot="18" :large="large" :pose="0"/>
      <Icon v-if="v.removed" name="reset"/>
      <span ref="picture" :style="{opacity:v.removed?0:1}"><Bot ref="airborne" v-bind="bot" :pose="open||v.removed?1:hot?.26:0"/></span>
    </span>
    {{v.removed?'撤销':open?'确认':'移除'}}
   </button>
   <button v-if="open" class="aca-text" @click="cancel">取消</button>
  </template>
  <button v-else-if="n===4" class="aca-touch" @click="stamp" :aria-pressed="v.stamp" @pointerenter="hot=true" @pointerleave="rest">
   <span ref="picture" class="aca-stamp">
    <Surface kind="14" :pose="sealPose" :large="large"/>
   </span>
   <span>{{v.stamp?'已确认':'确认'}}</span>
  </button>
  <button v-else-if="n===5" class="aca-touch" :aria-pressed="holding" aria-label="按住拓印" @pointerdown="hold" @pointermove="holding&&contact($event)" @pointerup="release" @pointercancel="release" @lostpointercapture="release" @blur="release" @contextmenu.prevent @keydown.space.prevent="hold" @keydown.enter.prevent="hold" @keyup.space.prevent="release" @keyup.enter.prevent="release">
   <span ref="picture"><Bot v-bind="bot" :pose="pct/100" :pressure="cursor"/></span>
   <span>{{holding?(pct===100?'已拓印':pct+'%'):'按住拓印'}}</span>
  </button>
  <template v-else-if="n===6">
   <button ref="main" class="aca-touch" :aria-expanded="open" @click="open=!open;notify('')" @pointerenter="hot=true" @pointerleave="rest">
    <Bot v-bind="bot" :pose="open?1:hot?.18:0"/>
    <span role="status">{{hint||(open?'收起':'分享')}}</span>
   </button>
   <div class="aca-seeds" :inert="!open">
    <button v-for="(label,i) in shareLabels" :key="i" @click="share(i)">
     <Bot v-if="!i" :slot="16" :large="large" :pose="open?.82:0" :mirrors="seedCopies"/>
     <canvas v-else ref="seedCopies" class="aca-bot" data-bot="16" aria-hidden="true"/>
     {{i===2&&v.saved?'取消暂存':label}}
    </button>
   </div>
  </template>
  <div v-else-if="n===7" class="aca-raceme">
   <Bot ref="sprig" v-bind="bot" :stages="bells"/>
   <button v-for="(label,i) in ['晨间','午间','夜间']" :key="label" class="aca-bell" role="checkbox" :aria-checked="v.checks[i]" @click="ring(i,$event)" @pointerenter="hover=i" @pointerleave="hover=null" @pointerdown="grasp($event,i)" @pointermove="tug" @pointerup="letGo" @lostpointercapture="active!==null&&cancel()" @pointercancel="cancel">
    <span><i class="checkMark" aria-hidden="true"><Icon name="check"/></i>{{label}}</span>
   </button>
  </div>
  <RadioGroupRoot v-else-if="n===8" v-model="v.view" orientation="horizontal" class="aca-segments" aria-label="取景">
   <Bot v-bind="bot" :stages="leafPoses"/>
   <RadioGroupItem v-for="(label,i) in choices" :key="label" :value="String(i)" @pointerenter="hover=i" @pointerleave="hover=null"><span><i class="viewMark" aria-hidden="true"/>{{label}}</span></RadioGroupItem>
  </RadioGroupRoot>
  <template v-else-if="n===9">
   <div class="aca-knob" role="slider" tabindex="0" aria-label="松针强度" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="v.val" @keydown="dialKey($event)" @pointerdown="down" @pointermove="move" @pointerup="up" @lostpointercapture="active!==null&&cancel()" @pointercancel="cancel">
    <svg aria-hidden="true" viewBox="0 0 130 130" :class="{turning:holding}">
     <path v-for="i in 41" :key="i" :transform="'rotate('+((i-1)*6.75-135)+' 65 65)'" :d="(i-1)%4?'M65 5v'+(4+3*tide(i)):'M65 3v'+(9+2*tide(i))" :stroke-width=".92+.69*tide(i)" :stroke="(i-1)*2.5<=hand?'var(--ink)':'var(--rim)'"/>
     <path d="M65 2V19" :transform="'rotate('+pointerAngle+' 65 65)'" stroke="var(--accent)" stroke-linecap="round" stroke-width="3"/>
    </svg>
    <Bot v-bind="bot" :pose="hand/100" :style="{transform:'rotate('+pointerAngle+'deg)'}"/>
    <output>{{v.val}}</output>
   </div>
  </template>
  <template v-else-if="n===10">
   <button class="aca-sound" :aria-pressed="!volume" aria-label="静音" @click="mute">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.64" aria-hidden="true">
     <path d="M3 9h4l5-5v16l-5-5H3Z"/>
     <path v-if="volume" d="M15 9q3 3 0 6"/><path v-if="volume>40" d="M18 6q6 6 0 12"/><path v-if="!volume" d="M15 9l6 6m0-6-6 6"/>
    </svg>
   </button>
   <SliderRoot thumb-alignment="overflow" v-model="v.vol" class="aca-rail" :max="100" :step="1" :style="bead">
    <SliderTrack><Bot v-bind="bot" :pose="volume/100"/></SliderTrack>
    <SliderThumb aria-label="音量"><Plant name="jewel" :pose="[.8,1,volume/100,0,1]" :large="large"/></SliderThumb>
   </SliderRoot>
   <output>{{volume}}</output>
  </template>
  <template v-else-if="n===11">
   <div class="aca-rating" role="slider" tabindex="0" aria-label="评分" :aria-valuenow="v.val" aria-valuemin="0" aria-valuemax="5" :aria-valuetext="v.val+' 分'" @keydown="dialKey($event,5,.5)" @pointerdown="down" @pointermove="move" @pointerleave="!holding&&(preview=null)" @pointerup="up" @lostpointercapture="active!==null&&cancel()" @pointercancel="cancel">
    <span v-for="i in 5" :key="i" :style="{rotate:((i*47)%13-6)+'deg'}" :class="{empty:i>rating+.5,half:i===rating+.5}">
     <Bot v-bind="bot" :pose="Math.min(1,Math.max(0,rating+1-i))" :lean="[(i-3)*.038,(i%2)*.09]"/>
    </span>
   </div>
   <output>{{rating.toFixed(1)}}</output>
  </template>
  <template v-else-if="n===12">
   <div>
    <RadioGroupRoot orientation="horizontal" v-model="v.color" class="aca-colors" @update:model-value="notify('')" aria-label="花色">
     <RadioGroupItem v-for="col in ink" :key="col" :value="col" :aria-label="col" :title="col" :style="{'--tone':col}" @pointerenter="hot=true" @pointerleave="rest"><span/></RadioGroupItem>
    </RadioGroupRoot>
    <button class="aca-code" aria-label="复制色号" @click="copy(v.color)"><code>{{v.color}}</code><span role="status">{{hint||'复制'}}</span></button>
   </div>
   <button class="aca-corolla" aria-label="切换花色" @click="changeHue" @pointerdown="grasp" @pointermove="tug" @pointerup="letGo" @lostpointercapture="active!==null&&cancel()" @pointercancel="cancel">
    <Bot v-bind="bot" :hue="v.color" :pose="dyeDrag?.79:hot?.925:1"/>
   </button>
  </template>
  <template v-else-if="n===13">
   <div class="aca-pad" aria-hidden="true" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="cancel" @lostpointercapture="active!==null&&cancel()">
    <Bot v-bind="bot" :pose="holding?1:0" :lean="pad"/>
    <Plant name="jewel" :pose="[holding?.15:.88,1,0,holding?.62:0,1]" :large="large"/>
   </div>
   <div class="aca-values">
    <div v-for="k in ['x','y']" :key="k" role="slider" tabindex="0" :aria-label="k==='x'?'横向坐标':'纵向坐标'" :aria-valuenow="v[k]" aria-valuemin="0" aria-valuemax="100" :aria-orientation="k==='y'?'vertical':'horizontal'" @keydown="dialKey($event,100,1,k)">
     <small>{{k.toUpperCase()}}</small>{{v[k]}}
    </div>
   </div>
  </template>
  <template v-else-if="n===14">
   <Bot v-bind="bot" :stages="[v.range[0]/100,1-v.range[1]/100]"/>
   <DropRange v-model="v.range" :large="large"/>
  </template>
  <div v-else-if="n===15" class="aca-vine" @keydown="menuKey">
   <Bot v-bind="bot" :stages="vinePoses"/>
   <button class="aca-touch" ref="main" aria-haspopup="listbox" :aria-expanded="open" @click="toggle()" @pointerenter="hot=true" @pointerleave="rest">
    <span>{{sorting[v.sort]}}</span><Icon name="down"/>
   </button>
   <div role="listbox" aria-label="排序" :inert="!open">
    <button v-for="(label,i) in sorting" :key="label" role="option" :aria-selected="i===v.sort" tabindex="-1" :style="{'--i':i}" @click="choose(i)" @pointerenter="hover=i" @pointerleave="hover=null" @focus="hover=i" @blur="hover=null">{{label}}<Icon v-if="i===v.sort" name="check"/></button>
   </div>
  </div>
 </div>
</template>

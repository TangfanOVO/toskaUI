<script setup>
import {computed,ref,watch,inject,onMounted,onBeforeUnmount} from 'vue'
import {state as s,design} from '../common.js'
import {gesture,tween,clamp,follow} from './move.js'
import Life from './Life.vue'
import Envelope from './Envelope.vue'
import Chev from './Chev.vue'
import Snow from './Snow.vue'
const {i,v}=defineProps({i:Number,v:Object})
const uid=inject('bUid')
const over=ref(false),letter=ref(),preview=computed(()=>over.value||v.pin)
const trial=design('b'+i)||1
const reveal=follow(()=>preview.value,510)
const pressing=ref(false),touch=ref(false)
const flutter=follow(()=>pressing.value,145)
const rod=follow(()=>i===3&&v.open,580)
const sheetTurn=follow(()=>i===3&&v.open?v.page:0,710)
// The lower roller paints on a separate animation frame. Expose the text
// behind its actual position, not ahead of the canvas during a slow draw.
const paperEdge=ref(v.open?1:0)
const roll=computed(()=>clamp(rod.value-.09*rod.value*Math.sin(Math.PI*sheetTurn.value)))
const visibleSheet=computed(()=>Number(sheetTurn.value>.5))
const turnStyle=computed(()=>{
 const t=sheetTurn.value,k=(1-Math.abs(2*t-1))**1.32
 return {transform:'perspective(440px) rotateX('+(t>.5?1:-1)*k*72+'deg)',opacity:1-smooth((k-.6)/.4)}
})
function dismiss(){over.value=false;pressing.value=false;v.pin=false}
function outside(e){if(!e.composedPath().includes(letter.value))dismiss()}
function escape(e){if(e.key==='Escape')dismiss()}
onMounted(()=>{
 if(i===0){document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)}
})
onBeforeUnmount(()=>{
 document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)
 stopTurn?.()
})
const gripping=ref(false),deg=computed(()=>Math.round(v.turn%360+360)%360)
let stopTurn
function turnTo(a,duration=330){
 stopTurn?.()
 const start=v.turn
 stopTurn=tween(duration,t=>v.turn=start+(a-start)*(1-(1-t)**3))
}
const rotate=gesture(p=>{
 stopTurn?.();p.start=v.turn;p.last=0;p.speed=0;gripping.value=true
},(p,e)=>{
 const dt=Math.max(10,e.timeStamp-p.t)
 p.speed=clamp(.72*(p.dx-p.last)/dt+.28*p.speed,-1.35,1.35)
 p.t=e.timeStamp;p.last=p.dx
 v.turn=p.start+p.dx*1.7
},(p,cancel,e)=>{
 gripping.value=false
 if(cancel)v.turn=p.start
 else if(p.moved&&e.timeStamp-p.t<100)turnTo(v.turn+p.speed*201,590)
 else if(!p.moved)turnTo(v.turn+45)
})
function keyboard(e){
 const change={ArrowLeft:-15,ArrowRight:15,ArrowUp:15,ArrowDown:-15,Home:-deg.value,End:359-deg.value,PageDown:-90,PageUp:90,Enter:45,' ':45}[e.key]
 if(change!==undefined){e.preventDefault();stopTurn?.();v.turn+=change}
}
const pages=[['雨后入林','屋檐下，雨声停了。','走进竹林，雨还在落。'],['松下听风','林间铺满松针。','风起，一颗松球落下。']]
function paper(){
 if(!v.open){v.open=true;v.page=0}
 else if(!v.page)v.page=1
 else v.open=false
}
const seeds=['松针笔记','采种清单']
const cone=i===4?follow(()=>v.open,710):null
const writing=i===4?seeds.map((_,j)=>follow(()=>v.doc===j,410)):[]
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
function seedPose(j){return smooth((cone.value-.12-.18*j)/.7)}
function nameOpacity(j){return smooth((seedPose(j)-.37)*1.7)}
function seedStyle(j){
 const t=seedPose(j),turn=Math.sin(Math.PI*t),k=j?1:-1
 // Both seeds leave the lowermost scale, then glide to separate rows.
 return {opacity:smooth(t*5),transform:'translate('+(3*(1-t)+k*9*turn)+'px,'+(-(31+j*39)*(1-t))+'px) rotate('+(k*51*turn-10*j+writing[j].value*25)+'deg)'}
}
function unfold(t){return {gridTemplateRows:t+'fr'}}
const folder=ref()
function fold(){
 v.open=!v.open
 if(!v.open)v.doc=-1
}
function leaveFolder(){
 if(v.open){fold();folder.value?.focus({preventScroll:true})}
}
watch(()=>s.disabled,b=>{if(b){stopTurn?.();over.value=false}})
</script>
<template>
<button v-if="i===0" ref="letter" class="b-letter" :class="['wings-'+trial,{peek:preview}]" :style="{'--rise':reveal,'--press':flutter}" :aria-pressed="v.pin" :aria-expanded="preview" aria-label="预览来信，点击固定或收起"
 @pointerenter="e=>{touch=e.pointerType!=='mouse';over=!touch}" @pointerleave="over=false;pressing=false" @focus="e=>{if(e.target.matches(':focus-visible'))over=true}" @blur="over=false;pressing=false"
 @pointerdown="pressing=true" @pointerup="pressing=false" @pointercancel="pressing=false" @click="v.pin=!v.pin;over=false">
 <span class="b-seam" aria-hidden="true"><Envelope :open="reveal" :art="s.branches"/></span>
 <Life name="butterfly" direct :pose=".13+reveal*.86-.12*flutter" :lean="[-.08*reveal,.14*Math.sin(Math.PI*reveal)]"/>
 <span class="b-letterhead">
  <strong>春日来信</strong>
  <span class="b-letterpaper" :aria-hidden="!preview"><span>白玉兰开了。</span><span>你要不要来看看？</span></span>
  <small><svg v-if="v.pin" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M11 1l4 4-2 1-2.7 3.1.6 2.3-2.8-1L2 15l4.3-6.7-1.5-2.9 2.2.3L10 3Z"/></svg>{{preview?(v.pin?'已固定 · 收起':'点击固定'):touch?'轻点预览':'靠近预览'}}<Chev v-if="!v.pin"/></small>
 </span>
</button>
<div v-else-if="i===1" class="b-rotate">
 <button aria-label="向左转动" @click="turnTo(v.turn-45)"><Chev dir="left"/></button>
 <div class="b-turn" role="slider" tabindex="0" aria-label="左右拖动旋转玉兰" aria-valuemin="0" aria-valuemax="359" :aria-valuenow="deg" :aria-valuetext="deg+'度'" v-on="rotate" @keydown="keyboard">
  <Life name="magnolia" :pose="gripping?.91:.76" :angle="v.turn*Math.PI/180"/>
  <small><svg class="b-turn-dial" aria-hidden="true" viewBox="0 0 24 24">
   <circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" opacity=".45"/>
   <path d="M12 2V7M2 12H5M22 12H19M12 22V19" stroke="currentColor" stroke-width="1.4"/>
   <circle :cx="12+9.6*Math.sin(v.turn*Math.PI/180)" :cy="12-9.6*Math.cos(v.turn*Math.PI/180)" r="2.8" fill="currentColor"/>
  </svg>{{gripping?'转动中':'左右旋转'}}　<b>{{deg}}°</b></small>
 </div>
 <button aria-label="向右转动" @click="turnTo(v.turn+45)"><Chev/></button>
</div>
<Snow v-else-if="i===2" :v="v"/>
<button v-else-if="i===3" class="b-paper" :class="'b-scroll-'+trial" :style="{'--rod':paperEdge}" aria-label="点击预览文件或翻页" :aria-expanded="v.open"
 @click="paper" @keydown.esc="v.open=false">
 <Life class="b-scroll" name="scroll" direct :pose="roll" @drawn="paperEdge=roll"/>
 <span class="b-between">
  <span class="b-manuscript" :style="turnStyle">
   <strong>{{pages[visibleSheet][0]}}</strong>
   <span class="b-excerpt" :aria-hidden="!v.open">{{pages[visibleSheet][1]}}<br>{{pages[visibleSheet][2]}}</span>
  </span>
 </span>
 <small class="b-bylines" aria-live="polite"><template v-if="v.open"><b :key="visibleSheet">{{visibleSheet+1}}</b> / 2　{{visibleSheet?'收起':'下一页'}}</template><template v-else>林间札记.pdf · 展开预览</template><Chev :dir="v.open&&visibleSheet?'up':''"/></small>
</button>
<div v-else class="b-folder" :class="{opened:v.open}" @keydown.esc="leaveFolder">
 <button ref="folder" class="b-row" :aria-expanded="v.open" :aria-controls="uid" @pointerenter="e=>over=e.pointerType==='mouse'" @pointerleave="over=false" @click="fold">
  <span><Life name="pinecone" :pose="clamp(cone*1.55)+.17*Number(over&&!v.open)*(1-clamp(cone*1.55))"/></span>
  <span><strong>松林手记</strong><small>2 份文件 <Chev :dir="v.open?'up':'down'"/></small></span>
 </button>
 <div :id="uid" class="b-reveal b-folio" :class="{shown:cone>0||v.open}" :style="unfold(smooth(cone*1.18))" :inert="!v.open"><div>
  <template v-for="(name,j) in seeds" :key="name">
   <button :aria-pressed="v.doc===j" :aria-expanded="v.doc===j" :aria-controls="uid+'row'+j" :style="{pointerEvents:v.open&&nameOpacity(j)>=.65?'auto':'none'}" @click="v.doc=v.doc===j?-1:j">
    <span class="b-flying-seed" :style="seedStyle(j)"><Life name="pineSeed" plain direct :pose=".1+.65*seedPose(j)+.25*writing[j].value"/></span>
    <span class="b-seed-name" :style="{opacity:nameOpacity(j),translate:'0 '+(-8*(1-seedPose(j)))+'px'}">{{name}}<Chev :dir="v.doc===j?'down':''"/></span>
   </button>
   <span :id="uid+'row'+j" class="b-seed-note" :aria-hidden="v.doc!==j" :style="unfold(writing[j].value)">
    <small v-if="v.doc===j||writing[j].value>0">{{['新叶成束，针尖浅绿。','布袋、枝剪、标签纸。'][j]}}</small>
   </span>
  </template>
 </div></div>
</div>
</template>

<script setup>
import {computed,ref,useId,watch,onBeforeUnmount} from 'vue'
import {state as s} from '../../common.js'
import {follow} from '../../g/motion.js'
import {sat} from '../../g/forms.js'
import Icon from '../../Icon.vue'
import Mesh from '../Mesh.vue'
import PetalReveal from '../PetalReveal.vue'
import {paperMotion} from '../paperMotion.js'
import {lilies,magnify} from './flora.js'
const props=defineProps({id:String,v:Object,large:Boolean})
const drawer=props.id==='51a',label=useId(),field=ref(),title=ref(''),button=ref(),overlay=ref(),paper=ref(),hover=ref(false),down=ref(false),snap=ref(0),drag=ref(false),show=ref(false),committed=ref(false)
const days=[['破晓','浮叶轻颤，晨光落在淡粉的花尖。'],['午后','日光沿水面散开，花心一片金黄。'],['入夜','夜色落进水里，花瓣托着月光。']]
const half=.54,gripButton=ref()
const pose=follow(()=>[snap.value,+hover.value,+down.value,props.v.page],()=>drag.value,'window')
// The grip and the petal joints sample the same coordinate, even when
// switching between the three readings or reversing before release.
const travel=computed(()=>drag.value?snap.value:pose.value[0])
const {progress:veil,motion:petals}=paperMotion(()=>!drawer&&snap.value>0,960,750)
const open=computed(()=>drawer?sat(travel.value):veil.value)
// A short title should already open the outer petals. The remaining
// length opens the inner whorl, independent of the trigger's press pose.
const ink=follow(()=>{
 const n=Array.from(title.value.trim()).length
 return [n*5.5/(18+4.5*n)]
},()=>false,'window')
const corolla=computed(()=>[open.value*(.035+.965*ink.value[0]),.08+.4*ink.value[0],0])
const phase=computed(()=>.065+.935*open.value)
const reflectedLily=ref()
const triggerPose=computed(()=>[drawer?phase.value:committed.value?.82:open.value,...pose.value.slice(1,3),open.value,pose.value[3]])
const motion=computed(()=>({transform:'translateY('+100*(1-travel.value)+'%)'}))
let grip,started,block=0
const away=ref(false)
function reveal(){
 if(show.value)return
 title.value=props.v.title||''
 committed.value=false
 if(s.demo)overlay.value.open=true
 else overlay.value.showModal()
 overlay.value.scrollTop=0
 show.value=true
 snap.value=drawer?half:1
 if(!s.demo&&!drawer)field.value.select()
}
function finish(){
 if(!show.value||snap.value>0)return
 if(overlay.value?.open)overlay.value.close()
 show.value=false
 button.value?.focus({preventScroll:true})
}
function close(){
 snap.value=0;grip=undefined;drag.value=false
 if(!open.value||s.still)finish()
}
watch(open,p=>{if(p<.009)finish()})
function save(){
 if(!show.value||snap.value<=0)return
 if(!title.value.trim()){field.value.focus();return}
 props.v.title=title.value.trim();committed.value=true
 close()
}
function press(e){
 if(e.button!==0||!e.isPrimary)return
 down.value=true
 if(!drawer)return
 started={y:e.clientY}
 e.currentTarget.setPointerCapture(e.pointerId)
}
function start(e,fromTrigger=false){
 if(!drawer||!e.isPrimary||(!fromTrigger&&e.button!==0))return
 // Move events have button = -1. After showModal the old trigger is inert,
 // so hand the same pointer to the live grip inside the native dialog.
 const el=fromTrigger?gripButton.value:e.currentTarget
 grip={el,id:e.pointerId,start:e.clientY,base:pose.value[0],at:snap.value,prev:e.clientY,time:e.timeStamp,speed:0,height:paper.value.getBoundingClientRect().height}
 el.setPointerCapture(e.pointerId)
}
function glide(e){
 if(!grip||grip.id!==e.pointerId)return
 const q=grip,dist=q.start-e.clientY
 if(!drag.value&&Math.abs(dist)<3)return
 drag.value=true
 const v=q.base+dist/q.height
 snap.value=v>1?1+.03*Math.tanh((v-1)*5):Math.max(.004,v)
 pose.value[0]=snap.value
 if(e.timeStamp>q.time){
   q.speed=.68*(q.prev-e.clientY)/(e.timeStamp-q.time)+.32*q.speed
   q.time=e.timeStamp;q.prev=e.clientY
 }
}
function stop(e,cancel=false){
 if(!grip||grip.id!==e.pointerId)return
 const q=grip;grip=undefined
 if(q.el.hasPointerCapture(q.id))q.el.releasePointerCapture(q.id)
 down.value=false;started=null
 if(!drag.value)return
 drag.value=false;block=Date.now()+380
 const velocity=e.timeStamp-q.time>113?0:q.speed
 const goal=snap.value+Math.max(-.28,Math.min(.28,velocity*148/q.height))
 snap.value=cancel?q.at:goal<.29?0:goal<.762?half:1
 if(!snap.value)close()
}
function lift(e){
 if(grip){glide(e);return}
 if(!started)return
 if(started.y-e.clientY>=7){
   const base=started
   reveal()
   start(e,true)
   grip.start=base.y
   grip.at=0
   started=null
 }
 glide(e)
}
function release(e,cancel=false){
 if(grip&&grip.el!==e.currentTarget)return
 started=null;down.value=false;stop(e,cancel)
}
function activate(){
 if(Date.now()<block)return
 if(!show.value)reveal()
 else if(drawer)snap.value=snap.value>.8?half:1
}
watch(()=>[s.disabled,s.zoom],()=>{started=null;down.value=false;close();finish()})
onBeforeUnmount(()=>{if(overlay.value?.open)overlay.value.close()})
</script>
<template>
 <div class="h-mwindow">
  <button ref="button" class="h-mtrigger" :class="{'h-mlift':drawer}" :aria-label="drawer?'拉开池上小笺':'编辑题名'" aria-haspopup="dialog" :aria-expanded="show" @pointerdown="press" @pointermove="lift" @lostpointercapture="release($event,true)" @pointerup="release" @pointercancel="release($event,true)" @pointerenter="hover=true" @pointerleave="hover=false;if(!grip){down=false;started=null}" @click="activate">
   <Mesh :draw="drawer?lilies:magnify" :w="106" :h="100" :pose="triggerPose" :large="large" :mirror="show&&drawer?reflectedLily:null"/>
   <span><strong>{{drawer?'池上小笺':v.title}}</strong><small>{{drawer?days[v.page][0]+' · 上拉展开':'编辑题名'}}</small></span>
   <Icon :name="drawer?'down':'pencil'" :style="{transform:drawer?'rotate(180deg)':''}"/>
  </button>
  <dialog class="h-mmodal" :class="{'h-mdrawer':drawer}" ref="overlay" :aria-labelledby="label" @cancel.prevent.stop="close" @pointerdown.self="away=true" @pointerup.self="if(away&&!drag)close();away=false" @pointercancel="away=false" :style="{'--wash':open}">
    <component :is="drawer?'div':PetalReveal" kind="dialog" :motion="drawer?null:petals" :class="{'h-mplain':drawer}">
    <div class="h-mleaflet" :inert="!drawer&&show&&snap<=0" :style="drawer?motion:null" ref="paper" @pointerdown="away=false">
     <template v-if="drawer">
      <button ref="gripButton" class="h-mgrip" aria-label="调节抽屉高度" :aria-expanded="snap>.8" @pointerdown="start" @pointerup="stop" @pointermove="glide" @pointercancel="stop($event,true)" @lostpointercapture="stop($event,true)" @click="activate" @keydown.up.prevent="snap=1" @keydown.down.prevent="snap=snap>.8?half:0" autofocus>
       <Icon name="down" :style="{transform:'rotate('+180*(1-Math.max(0,(open-half)/(1-half)))+'deg)'}"/>
       <span :id="label">池上小笺</span>
       <canvas ref="reflectedLily" class="h-mesh" width="106" height="100" aria-hidden="true"/>
      </button>
      <div class="h-mexcerpt">
       <strong>{{days[v.page][0]}}</strong>
       <p>{{days[v.page][1]}}</p>
      </div>
      <div class="h-mdays" :inert="snap<.8" :style="{opacity:Math.max(0,(open-half)/(1-half))}">
       <button v-for="(a,i) in days" :key="i" :aria-pressed="v.page===i" @click="v.page=i"><Icon :name="v.page===i?'check':i===2?'moon':'sun'"/>{{a[0]}}</button>
      </div>
     </template>
     <form v-else class="h-mrename" @submit.prevent="save">
      <Mesh :draw="magnify" :w="112" :h="104" :pose="corolla" :large="large"/>
      <label :id="label" :for="label+'-title'">编辑题名</label>
      <input ref="field" :id="label+'-title'" v-model="title" maxlength="18" required autocomplete="off" autofocus>
      <div><button type="button" @click="close">取消</button><button type="submit" :disabled="!title.trim()">保存</button></div>
     </form>
     <button class="h-mclose" aria-label="关闭面板" @click="close"><Icon name="close"/></button>
    </div>
    </component>
  </dialog>
 </div>
</template>


<script setup>
import {AvatarRoot,AvatarImage,AvatarFallback} from 'reka-ui'
import {computed,ref,watch,onBeforeUnmount,onMounted,nextTick,useId} from 'vue'
import {state as s} from '../../common.js'
import {portrait as drawPortrait,lens,cradle} from './objects.js'
import {portraits} from './data.js'
import Pose from './Pose.vue'
const p=defineProps({v:Object,large:Boolean})
const hot=ref(false),down=ref(false),busy=ref(false)
const anon=ref(false),avatar=ref(''),step=ref(false),status=ref('idle')
const fail='data:image/png;base64,AA=='
const panel=ref(null),more=ref(),visible=ref(false),roster=ref(null),uid=useId()
const expanded=ref(false),ready=ref({}),lastSeat=ref(Math.max(p.v.index,3))
const order=computed(()=>{
 const members=portraits.map((n,i)=>i)
 members[3]=lastSeat.value
 members[lastSeat.value]=3
 return members
})
const shown=computed(()=>order.value.slice(0,expanded.value?portraits.length:4))
const active=ref(p.v.index)
let timer,io,cancelLoad,palette
// Load the two fixed, many-layered portraits when this group comes into
// view. On a slow or unavailable connection, draw from the original mesh.
let album
const portrait=(i,state)=>album?.[[i,state.mono,state.night].join('-')]||drawPortrait(i,state)
watch(visible,on=>{
 if(on&&!album)__loadPortraits().then(data=>{album=data}).catch(()=>{ /* live mesh fallback */ })
})
const loading=computed(()=>busy.value||status.value==='loading')
const name=computed(()=>portraits[p.v.index])
watch(()=>p.v.index,i=>{
 active.value=i
 if(!expanded.value)lastSeat.value=Math.max(i,3)
})
watch(()=>[p.v.index,p.v.failed,s.night,s.mono,visible.value],([i,error],old)=>{
 clearTimeout(timer)
 if(!visible.value)return
 busy.value=true
 down.value=false
 step.value=!step.value
 const image=error?fail:portrait(i,s)
 function apply(){
   anon.value=error
   avatar.value=image
   busy.value=false
 }
 if(!old||s.still||!avatar.value||avatar.value===image)apply()
 else timer=setTimeout(apply,s.slow?630:252)
},{immediate:true})
// Keep the current face first. Runtime thumbnails share the orthographic
// portrait cache and build one at a time, only for people actually in view.
watch(()=>[shown.value,s.night,s.mono,visible.value],()=>{
 cancelLoad?.()
 if(!visible.value)return
 const key=s.night+'-'+s.mono
 if(palette!==key){ready.value={};palette=key}
 const todo=shown.value.filter(i=>!ready.value[i])
 function take(){
   if(todo.length) {
     const i=todo.shift()
     ready.value[i]=portrait(i,s)
     schedule()
   }
 }
 function schedule(){
   if(!todo.length)return
   if(window.requestIdleCallback){
     const key=requestIdleCallback(take,{timeout:240})
     cancelLoad=()=>cancelIdleCallback(key)
   }else{
     const key=requestAnimationFrame(take)
     cancelLoad=()=>cancelAnimationFrame(key)
   }
 }
 schedule()
})
onMounted(()=>{
 io=new IntersectionObserver(records=>{visible.value=records.at(-1).isIntersecting},{rootMargin:'120px'})
 io.observe(panel.value)
})
onBeforeUnmount(()=>{clearTimeout(timer);cancelLoad?.();io?.disconnect()})
function choose(i){
 p.v.index=active.value=i
 p.v.failed=false
}
function change(){choose((p.v.index+1)%portraits.length)}
function focus(i){
 active.value=i
 nextTick(()=>roster.value?.querySelector('[data-face="'+i+'"]')?.focus({preventScroll:true}))
}
function flip(){
 expanded.value=!expanded.value
 if(expanded.value)focus(order.value[4])
 else{
   lastSeat.value=Math.max(p.v.index,3)
   active.value=p.v.index
   nextTick(()=>more.value?.focus({preventScroll:true}))
 }
}
function keys(e){
 if(e.key==='Escape'&&expanded.value){e.preventDefault();e.stopPropagation();flip();return}
 const index=order.value.indexOf(Number(e.target.dataset.face))
 if(index<0)return
 const n=portraits.length
 const next={ArrowRight:index+1,ArrowLeft:index-1,ArrowUp:index-4,ArrowDown:index+4,Home:0,End:n-1}[e.key]
 if(next==null)return
 e.preventDefault()
 const at=(next+n)%n
 if(at>=4)expanded.value=true
 focus(order.value[at])
}
</script>
<template>
 <div class="h-t-team" ref="panel" @keydown="keys">
   <div class="h-t-profile">
     <button type="button" class="h-t-globe" :class="{loading}" aria-label="换一张头像" :aria-busy="loading"
       @mouseenter="hot=true" @mouseleave="hot=down=false" @focus="hot=true" @blur="hot=down=false" @pointerdown="down=true" @pointerup="down=false" @pointercancel="down=false" @click="change">
       <Pose v-if="s.branches" class="h-t-cradle" :w="104" :h="96" :goal="[+hot,+down]" :large="large" :draw="cradle"/>
       <AvatarRoot class="h-t-portrait">
         <AvatarImage :key="avatar" :src="avatar" :alt="name+'的花像'" @loading-status-change="status=$event"/>
         <AvatarFallback>{{anon?name[0]:'·'}}</AvatarFallback>
       </AvatarRoot>
       <Pose :w="96" :h="96" :goal="[+hot,+down,+step]" :large="large" :draw="lens"/>
     </button>
     <div>
       <strong>{{name}}</strong>
       <span class="h-t-sub" aria-live="polite">{{loading?'载入中…':status==='error'?'加载失败，已用首字':'花笺头像'}}</span>
       <div class="h-t-row"><button type="button" @click="change">换一张</button><button type="button" @click="v.failed=!v.failed">{{v.failed?'重试':'试试断图'}}</button></div>
     </div>
   </div>
   <div class="h-t-group" :class="{unfurled:expanded}">
     <div :id="uid" ref="roster" class="h-t-faces" role="group" aria-label="花友头像">
       <button v-for="(i,k) in order" :inert="!expanded&&k>=4" :aria-hidden="!expanded&&k>=4" :key="k" type="button" class="h-t-face" :data-face="i" :tabindex="active===i?0:-1" :aria-pressed="v.index===i"
         :aria-label="portraits[i]" :style="{'--n':k%4}" @click="choose(i)" @focus="active=i">
         <span>
           <Transition name="h-t-photo">
             <img v-if="ready[i]&&!(i===v.index&&v.failed)" :key="i" :src="ready[i]" alt="" draggable="false"/>
             <i v-else :key="'initial-'+i">{{portraits[i][0]}}</i>
           </Transition>
         </span>
         <small>{{portraits[i]}}</small>
       </button>
     </div>
     <button type="button" class="h-t-more" ref="more" :aria-expanded="expanded" :aria-controls="uid"
       :aria-label="expanded?'收起花友':'另有'+(portraits.length-4)+'位花友'" @click="flip">{{expanded?'收起':'+'+(portraits.length-4)}}</button>
   </div>
 </div>
</template>

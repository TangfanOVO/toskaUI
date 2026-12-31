<script setup>
import {ref,onMounted,onBeforeUnmount,watch} from 'vue'
import {Rig} from '../stage.js'
import {state as s} from '../common.js'
import {draw,dimensions} from './plant.js'
const p=defineProps({kind:String,large:Boolean,level:Number,hot:Boolean,held:Boolean,writing:Number,parent:Boolean,last:Boolean,variant:Number,enter:Boolean,optionIndex:Number,optionRig:Function})
const canvas=ref()
const [w,h]=dimensions(p.kind,s.branches)
// Fold the current bloom first. A second request can reverse the fold,
 // or replace the pending species without stacking canvases.
let shown=p.kind
const target=()=>shown!==p.kind?[.05,0,0,0]:[p.level,+(!s.disabled&&p.hot),+(!s.disabled&&p.held),p.writing||0]
const pose=target(),speed=[0,0,0,0]
if(p.enter&&!s.still)pose[0]=.08
let io,visible=false,rig,ctx,lastTime=0,frame=0
function wake(){
 if(ctx&&visible&&!frame&&(s.zoom===null||p.large))frame=requestAnimationFrame(paint)
}
// The list unfolds from its near edge. Build one model per frame in that
// order instead of creating all four while the paper starts moving.
let pendingRows
function paint(now){
 frame=0
 if(!rig&&p.optionIndex!=null&&!s.still&&!p.held){
   if(pendingRows==null){
     const panel=canvas.value.closest('.sl-options')
     pendingRows=panel?.hasAttribute('data-above')?panel.querySelectorAll('.sl-option').length-1-p.optionIndex:p.optionIndex
   }
   if(pendingRows>0){pendingRows--;wake();return}
 }
 const dt=Math.min(.05,Math.max(.001,lastTime?(now-lastTime)/1000:.016))/(s.slow?2.5:1)
 let active=false
 target().forEach((goal,i)=>{
   const delta=pose[i]-goal,k=[shown!==p.kind?30:p.kind==='willow'?16:11,20,34,14][i]
   if(s.still||s.disabled||Math.abs(delta)+.04*Math.abs(speed[i])<.0015){
     pose[i]=goal;speed[i]=0;return
   }
   const c=speed[i]+k*delta,decay=Math.exp(-k*dt)
   pose[i]=goal+(delta+c*dt)*decay
   speed[i]=(speed[i]-k*c*dt)*decay
   active=true
 })
 if(shown!==p.kind&&(pose[0]<.135||s.still||s.disabled)){
   shown=p.kind
   if(!p.optionRig)rig?.dispose()
   rig=null
   speed.fill(0)
   pose.splice(0,4,...(s.still||s.disabled?target():[.085,0,0,0]))
   active=true
 }
 rig??=p.optionRig?.(shown,w,h,s.branches)??new Rig(w,h)
 rig.begin();draw(rig,shown===p.kind?p:{kind:shown},s.branches,pose)
 ctx.clearRect(0,0,w,h);rig.finish(ctx,s,p.kind==='willow'?171:p.kind==='hosta'?172:170)
 lastTime=active?now:0
 if(active)wake()
}
watch(()=>[p.kind,...target(),s.night,s.mono,s.zoom,s.disabled,s.still],wake)
onMounted(()=>{
 const c=canvas.value,scale=p.large?4:Math.max(2,Math.min(3,devicePixelRatio))
 c.width=Math.round(w*scale);c.height=Math.round(h*scale)
 ctx=c.getContext('2d');ctx.scale(c.width/w,c.height/h)
 io=new IntersectionObserver(([e])=>{
   visible=e.isIntersecting
   if(visible)wake()
   else{cancelAnimationFrame(frame);frame=lastTime=0}
 },{rootMargin:'65px'})
 io.observe(c)
})
onBeforeUnmount(()=>{io?.disconnect();cancelAnimationFrame(frame);if(!p.optionRig)rig?.dispose();ctx=null})
</script>
<template><canvas ref="canvas" class="sl-sprig" :data-kind="kind" :style="{aspectRatio:w+'/'+h}" aria-hidden="true"/></template>

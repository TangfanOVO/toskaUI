<script setup>
import {samePose} from '../frame.js'
import {onMounted,ref,onBeforeUnmount,watch} from 'vue'
import {Rig} from '../stage.js'
import {state as s} from '../common.js'
import {draw,dimensions} from './scene.js'
const p=defineProps({kind:String,large:Boolean,pose:Array,which:Number})
const c=ref(null),[w,h]=dimensions(p.kind)
let visible=false,io,ctx,rig,release
function paint(){
 if(!visible||!ctx||s.zoom!=null&&!p.large)return
 rig??=new Rig(w,h)
 rig.begin()
 draw(rig,p.kind,p.pose,s.branches,p.which)
 ctx.clearRect(0,0,w,h)
 rig.finish(ctx,s,p.kind==='g74'?171:170,p.kind==='63'?.84:1)
}
watch(()=>[...p.pose,p.kind,p.which,s.branches,s.zoom,s.night,s.mono,s.disabled],(next,last)=>{
 if(!samePose(next,last))paint()
},{flush:'post'})
onMounted(()=>{
 const el=c.value,k=p.large?3.5:Math.min(3,Math.max(2,devicePixelRatio))
 el.width=Math.round(w*k);el.height=Math.round(h*k)
 ctx=el.getContext('2d');ctx.scale(el.width/w,el.height/h)
 io=new IntersectionObserver(events=>{
   visible=events.at(-1).isIntersecting
   clearTimeout(release)
   if(visible)paint()
   else release=setTimeout(()=>{rig?.dispose();rig=null},4500)
 },{rootMargin:'140px'})
 io.observe(el)
})
onBeforeUnmount(()=>{io?.disconnect();clearTimeout(release);rig?.dispose()})
</script>
<template><canvas ref="c" aria-hidden="true" class="g-surface" :style="{width:w+'px',aspectRatio:w+'/'+h}"/></template>

<script setup>
import {samePose,mirrorFrame} from '../frame.js'
import {onMounted,onBeforeUnmount,ref,watch} from 'vue'
import {Rig} from '../stage.js'
import {state as s} from '../common.js'
const props=defineProps({draw:Function,w:Number,h:Number,pose:{type:Array,default:()=>[]},large:Boolean,mirror:Object})
const surface=ref()
let io,pen,rig,active=false,release,stopPreparation
function dispose(){
 stopPreparation?.()
 stopPreparation=null
 rig?.dispose()
 rig=null
}
function paint(){
 if((!active&&!props.mirror)||!pen||s.zoom!==null&&!props.large)return
 const {w,h,pose,draw}=props,c=surface.value
 if(!rig||rig.w!==w||rig.h!==h){
  dispose()
  rig=new Rig(w,h)
  stopPreparation=draw.prepare?.(rig,s.branches,props.large)
  const k=props.large?3.5:Math.min(3,Math.max(2,devicePixelRatio))
  c.width=Math.round(w*k);c.height=Math.round(h*k)
  pen.setTransform(c.width/w,0,0,c.height/h,0,0)
 }
 rig.begin()
 draw(rig,pose,s.branches,w,h,props.large)
 pen.clearRect(0,0,w,h)
 // A color swatch is a value, even when the surrounding controls use ink.
 rig.finish(pen,draw.requiresColor?{night:s.night,mono:false}:s,170)
 // The drawer grip follows the very same lily as the trigger. Reuse its
 // finished pixels, including the reflection, without a second rig.
 if(props.mirror)mirrorFrame(c,props.mirror)
}
watch(()=>[...props.pose,props.w,props.h,props.draw,props.large,props.mirror,s.branches,s.night,s.mono,s.zoom,s.disabled],(next,last)=>{
 if(!samePose(next,last))paint()
},{flush:'post'})
onMounted(()=>{
 pen=surface.value.getContext('2d')
 io=new IntersectionObserver(events=>{
  active=events.at(-1).isIntersecting
  clearTimeout(release)
  if(active)paint()
  else release=setTimeout(()=>{if(!props.mirror)dispose()},3000)
 },{rootMargin:'80px'})
 io.observe(surface.value)
})
onBeforeUnmount(()=>{active=false;io?.disconnect();clearTimeout(release);dispose()})
</script>
<template><canvas ref="surface" class="h-mesh" :style="{width:w+'px',aspectRatio:w+'/'+h}" aria-hidden="true"/></template>

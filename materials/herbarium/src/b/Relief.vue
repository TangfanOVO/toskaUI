<script setup>
import {ref,watch,onMounted,onBeforeUnmount,inject} from 'vue'
import {state as s} from '../common.js'
import {acquire,release,warm} from './pool.js'
import {things,shapes} from './objects.js'
const p=defineProps({kind:String,z:{type:Number,default:0},page:Number,sites:Array,node:Number,pour:Number,impact:Number,mist:Boolean,resting:Boolean})
const c=ref(),large=inject('bLarge',false)
const [w,h]=shapes[p.kind]
const ready=defineEmits(['drawn'])
let io,rig,raf=0,seen=false
const high=p.kind==='mail'||p.kind==='lunar'||p.kind==='petiole'
function render(){
 raf=0
 const el=c.value
 if(!el||!seen)return
 const scale=large||high?3:2
 if(el.width!==w*scale||el.height!==h*scale){el.width=w*scale;el.height=h*scale}
 const ctx=el.getContext('2d',p.kind==='land'?{willReadFrequently:true}:undefined)
 ctx.setTransform(scale,0,0,scale,0,0)

 rig??=acquire(p,s.branches,w,h)
 rig.begin()
 things[p.kind](rig,{...p,art:s.branches,night:s.night})
 ctx.clearRect(0,0,w,h)
 rig.finish(ctx,p.kind==='land'||p.kind==='frost'?{night:s.night}:s)
 if(s.mono&&p.kind==='land'){
   // Keep the depth contrast of the scene. In WebKit a compositor filter
   // may be skipped on the masked canvas while its parent is translated.
   const image=ctx.getImageData(0,0,el.width,el.height),d=image.data
   for(let i=0;i<d.length;i+=4){
     if(!d[i+3])continue
     const tone=(d[i]*54+d[i+1]*183+d[i+2]*19)>>>8
     d[i]=tone;d[i+1]=tone+2;d[i+2]=tone+3
   }
   ctx.putImageData(image,0,0)
 }
 ready('drawn',el)
 if(p.kind==='land'&&!p.mist&&p.resting)warm(p.page,s.branches,w,h,()=>!!c.value&&seen&&p.resting)
}
function queue(){if(!raf&&seen)raf=requestAnimationFrame(render)}
watch(()=>[s.night,s.mono,p.page,p.node,p.z,p.pour,p.impact,p.resting],queue)
onMounted(()=>{
 io=new IntersectionObserver(([entry])=>{
  seen=entry.isIntersecting
  if(seen)queue()
 },{rootMargin:'80px'})
 io.observe(c.value)
})
onBeforeUnmount(()=>{io?.disconnect();cancelAnimationFrame(raf);release(rig)})
</script>
<template><canvas ref="c" aria-hidden="true" :data-relief="kind" :style="{aspectRatio:w+'/'+h}"/></template>

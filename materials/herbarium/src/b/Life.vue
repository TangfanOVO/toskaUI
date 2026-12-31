<script setup>
import {ref,watch,onMounted,onBeforeUnmount,inject} from 'vue'
import {state as s} from '../common.js'
import {render,dims} from './models.js'
let sprites,engraved
const props=defineProps({name:String,pose:{type:Number,default:.8},multi:Array,angle:{type:Number,default:0},lean:Array,direct:Boolean,plain:Boolean})
const camera=new URLSearchParams(location.search)
const emit=defineEmits(['drawn'])
const c=ref(),large=inject('bLarge',false)
const target=()=>[...(props.multi||[props.pose,props.pose,props.pose]),...(props.lean||[0,0])]
let io,raf,visible=false,current=target(),prev=0,fallback=false,lastImg
function draw(t){
 raf=0
 if(!visible||!c.value)return
 const goal=target(),step=s.still||!prev?1:1-Math.exp(-Math.max(8,Math.min(120,t-prev))/(s.slow?246:92))
 let pending=false
 current=goal.map((v,i)=>{
   const d=v-current[i]
   if(Math.abs(d)<.005||step===1)return v
   pending=true
   return v-d*(1-step)
 })
 prev=pending?t:0
 const [w,h]=dims[props.name],z=large?3:2,art=s.branches&&!props.plain
 if(c.value.width!==Math.round(w*z)||c.value.height!==Math.round(h*z)){
   c.value.width=Math.round(w*z);c.value.height=Math.round(h*z)
 }
 if(!fallback)try{
    render(c.value,props.name,art,s.night,current,props.name==='datePetals'?Number(camera.get('modelAngle'))||props.angle:props.angle,camera.has('noShade')?0:1,s.mono&&props.name!=='maple')
    emit('drawn',c.value)
 }catch(e){fallback=true}
 if(fallback){
    if(!sprites){__loadFrames().then(frames=>{sprites=frames[2];engraved=frames[3];if(c.value)request()});return}
    c.value.dataset.bDraw="still" 
    const key=props.name+Number(art),ink=s.mono&&engraved[key+Number(s.night)]
    c.value.toggleAttribute('data-engraved',!!ink)
    const frames=ink||sprites[key]
    const index=ink&&props.name==='bower'?goal.indexOf(Math.max(...goal.slice(0,3))):ink?Math.round((frames.length-1)*current[0]):props.name==='shade'?Number(s.night):props.name==='rainLens'?Math.round((frames.length-1)*goal[0]):props.name==='magnolia'?(Math.round(props.angle*4/Math.PI)%8+8)%8:props.name==='spider'?(Math.abs(goal[0]-.5)<.1?0:goal[0]>.5?1:2):props.multi?goal.indexOf(Math.max(...goal.slice(0,3))):Math.round(goal[0])
    if(ink&&pending)request()
    const src=frames[index]||frames[0]
    if(lastImg?.src!==src){
      const pic=lastImg=new Image()
      pic.onload=()=>{
        if(!c.value||pic!==lastImg)return
        const ctx=c.value.getContext('2d'),{width,height}=c.value
        ctx.clearRect(0,0,width,height);ctx.drawImage(pic,0,0,width,height);emit('drawn',c.value)
      }
      pic.src=src
    }
 }else if(pending)request()
}
function request(){if(visible&&!raf)raf=requestAnimationFrame(draw)}
watch(()=>[...target(),props.name,s.branches,s.night,s.mono,s.still,props.angle],()=>{if(props.direct)current=target()
 else if(visible&&!prev&&!s.still)prev=performance.now()-14
 request()})
onMounted(()=>{
 io=new IntersectionObserver(([e])=>{
  visible=e.isIntersecting
  if(visible)request();else prev=0
 },{rootMargin:'64px'})
 io.observe(c.value)
})
onBeforeUnmount(()=>{io?.disconnect();cancelAnimationFrame(raf)})
</script>
<template><canvas class="b-life" ref="c" :style="{aspectRatio:dims[name].join('/')}" aria-hidden="true"/></template>

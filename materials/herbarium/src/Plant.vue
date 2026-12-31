<script setup>
import {ref,watch,onMounted,onUnmounted} from 'vue'
import {state as s,immediate,selectedNight} from './common.js'
import {model,sizes} from './plates.js'
import {print} from './loft.js'
const props=defineProps({name:String,pose:Array,lean:Array,large:Boolean,first:Number})
const canvas=ref(),emit=defineEmits(['ready'])
let frame=0,last=0,io,visible=false,g,live=true,flat=false,ready=false
const [w,h]=sizes[props.name]
const dest=()=>[0,...props.pose,...Array(5-props.pose.length).fill(0),...(props.lean||[0,0])]
let v=dest(),speed=v.map(()=>0)
const tea=props.name.startsWith('camellia')
let progress=Number(s.night)
let dirty=false
let imgs=new Map()
function still(){
 const c=canvas.value
 if(!sheets){__loadFrames().then(frames=>{sheets=frames[0];if(live)still()});return}
 const pen=s.mono&&['crown','crownTwig','raceme','racemeTwig','rail','trail','sprout','jewel','dew','moon','moonTwig','pad','padTwig','trio','trioTwig','camellia','camelliaTwig','fernTop','fernBase','fernTopTwig','fernBaseTwig'].includes(props.name)
 const mode=s.night?'night':'day',options=(pen?sheets[mode]?.[props.name+"Ink"]:null)||sheets[mode]?.[props.name==="jewel"&&v[5]?"jewelMint":props.name]||sheets[mode]?.[props.name]
 if(!options)return
 let idx=Math.round(Math.max(0,Math.min(1,v[1]))*(options.length-1))
 if(/^(trio|raceme)/.test(props.name))idx=v.slice(1,4).indexOf(Math.max(...v.slice(1,4)))
 c.dataset.finish=pen?"flat-ink":"still"
 const key=mode+Number(pen)+idx,im=imgs.get(key)||new Image()
 const paint=()=>{
   if(!live||!im.naturalWidth)return
   const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height)
 }
 if(!imgs.has(key)){imgs.set(key,im);im.onload=()=>{if(live)still()};im.src=options[idx]}
 if(im.complete)paint()
}
function paint(){
 const c=canvas.value
 if(!c)return
 if(staticOnly){flat=true;c.dataset.mode="still"}
 if(!flat)try{
   const key=props.name
   if(!g||g.userData.plate!==key){
     g=geometry(key)
     g.userData.plate=key
     c.dataset.mode='webgl'
     c.dataset.faces=g.index.count/3
   }
   if(tea){
     const iris=Math.sin(progress*Math.PI)**2,pose=v.slice()
     pose[1]*=1-.93*iris
     print(g,w,h,c,pose,v[6]-.124*iris,v[7]+.134*iris,progress,true,0,1,s.mono?(s.night?1:-1):0)
   }else print(g,w,h,c,v,v[6],v[7],s.night,false,previewAngle,depth,s.mono?(s.night?1:-1):0)
 }catch(err){
   staticOnly=true;flat=true;c.setAttribute('data-mode','still')

 }
 if(flat)still()
 if(!ready)emit('ready')
 ready=true;c.dataset.ready='yes'
}
function tick(now){
 frame=0
 if(!live||!visible)return
 if(!props.large&&s.zoom!==null){dirty=true;return}
 const target=dest()
 let dt=Math.max(.001,Math.min(.05,(now-last)/1000))/(s.slow?2.5:1)
 const steps=Math.ceil(dt*120)
 let active=false
 for(let i=0;i<v.length;i++){
   let x=v[i],u=speed[i],y=target[i]
   // Critically damped opening. Retain velocity through a change of mind.
   const omega=i>=6?19:props.name.startsWith('trio')?6.1:props.name==='slider'?20:props.name.startsWith('fern')?13-1.8*Math.abs((props.first||0)-i+1):props.name==='rail'?12:props.name==='dew'?24:y>x?10:14
   for(let n=0;n<steps;n++){
     u+=(omega*omega*(y-x)-2*omega*u)*dt/steps
     x+=dt/steps*u
   }
   if(((props.name==='rail'||props.name.startsWith('trail'))&&i===1)||immediate()||(Math.abs(y-x)<.001&&Math.abs(u)<.023)){x=y;u=0}
   else active=true
   v[i]=x;speed[i]=u
 }
 if(tea&&progress!==Number(selectedNight.value)){
   const dir=selectedNight.value?1:-1
   progress=Math.min(1,Math.max(0,progress+dir*Math.min(.136,Math.max(0,(now-last)/1000))/(s.slow?3.2:1.28)))
   active=progress!==Number(selectedNight.value)
     ||active
 }
 paint()
 last=now
 if(active)frame=requestAnimationFrame(tick)
}
function wake(snap=false){
 if(!visible||!live)return
 if(!props.large&&s.zoom!==null){dirty=true;return}
 if(snap||immediate()){
   cancelAnimationFrame(frame);frame=0
   v=dest();progress=Number(s.night);speed.fill(0);paint()
 }else if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
}
watch(()=>[...props.pose,...(props.lean||[])],()=>wake())
watch(()=>[s.still,s.reset],()=>{wake(true)})
watch(()=>s.mono,()=>wake())
if(tea)watch(selectedNight,()=>wake())
watch(()=>s.night,()=>wake(!tea))
watch(()=>s.zoom,i=>{if(i===null&&dirty){dirty=false;wake(true)}else if(i!==null&&frame)dirty=true})
onMounted(()=>{
 const c=canvas.value
 const ratio=w<85?(props.large?4:3):w>600?1.55:props.large?2.75:1.5
 c.width=Math.round(ratio*w);c.height=Math.round(ratio*h)
 io=new IntersectionObserver(([row])=>{
   visible=row.isIntersecting
   if(!visible){cancelAnimationFrame(frame);frame=0;return}
   if(ready)wake(true)
   else queue(()=>{if(live&&visible)wake(true)})
 },{rootMargin:'130px'})
 io.observe(c)
})
onUnmounted(()=>{live=false;io?.disconnect();cancelAnimationFrame(frame);imgs.clear()})
</script>
<script>
const debug=new URLSearchParams(location.search)
const previewAngle=debug.has('rigTest')?Number(debug.get('modelAngle'))||0:0
const depth=debug.has('rigTest')&&debug.has('noShade')?0:1
let sheets,staticOnly=false;const library=new Map()
function geometry(id){
 if(!library.has(id))library.set(id,model(id))
 return library.get(id)
}
const pending=[]
let task
function queue(cb){
 pending.push(cb)
 if(task)return
 function step(){pending.shift()?.();task=pending.length?requestAnimationFrame(step):null}
 task=requestAnimationFrame(step)
}
</script>
<template><canvas class="plant" ref="canvas" :data-plate="name" aria-hidden="true"></canvas></template>

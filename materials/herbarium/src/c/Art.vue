<script setup>
import {ref,onMounted,onBeforeUnmount,watch} from 'vue'
import {state as s} from '../common.js'
import {Stage} from './spatial.js'
import {sizes} from './paint.js'
import {ease,sat} from './ink.js'
const p=defineProps({n:Number,z:{type:Number,default:0},aux:{type:Number,default:0},busy:Boolean,hot:Boolean,down:Boolean,immediate:Boolean,large:Boolean,pulse:Number,info:Object})
const el=ref(null)
let yaw=p.info?.reverse?1:0
let io,stage,visible=false,raf,ctx,from,to,z,h=0,d=0,phase=1,t=0,prev=0,w=1
const [width,height]=sizes[p.n]
// Anchor each cap to its record, including when the filtered list scrolls.
// A new hover or click changes its target without restarting the other caps.
const caps=p.n===8?new Float32Array(10):null
if(caps)for(const row of p.info.rows)if(row.hit)caps[row.id]=1
function growCaps(dt,quiet){
 let moving=false
 for(const [i,row] of p.info.rows.entries()){
   const next=row.hit?1:i===p.info.over?.57:0
   const old=caps[row.id],tau=next>old?74:98
   if(quiet||Math.abs(next-old)<.006)caps[row.id]=next
   else {caps[row.id]+= (next-old)*(1-Math.exp(-dt/tau));moving=true}
 }
 return moving
}
function wake(){
 if(!raf&&ctx&&visible&&(s.zoom===null||p.large))raf=requestAnimationFrame(draw)
}
function draw(now){
 raf=0
 const dt=Math.min(60,(prev?now-prev:16))/(s.slow?2.5:1)
 prev=now
 const quiet=s.still||s.disabled
 const growing=caps&&growCaps(dt,quiet)
 const rate=quiet?1:sat(dt/78)
 w=quiet?1:sat(w+dt/(p.n===8?382:p.n===12?174:730))
 h+=((p.hot&&!quiet?1:0)-h)*rate
 d+=((p.down&&!quiet?1:0)-d)*rate
 // Settle exactly so changing the finish cannot nudge a resting wing.
 if(Math.abs(+p.hot-h)<.004)h=+p.hot
 if(Math.abs(+p.down-d)<.004)d=+p.down
 phase=quiet||p.immediate?1:sat(phase+dt/([630,510,780,260,545,470,560,241,275,790,495,p.info?.linked?310:640,441,820,1880,550,523][p.n]))
 const u=sat((phase-.09)/.84)
 const path=p.n===14?phase:p.n===13?u**3*(10+u*(-15+6*u)):ease(phase)
 z=from+(to-from)*path
 const facing=p.n===13&&p.info?.reverse?1:0
 yaw=quiet?facing:yaw+Math.sign(facing-yaw)*Math.min(Math.abs(facing-yaw),dt/188)
 const rush=(p.busy||p.n===13&&phase<1)&&!quiet
 if(rush)t+=dt*.001
 ctx.clearRect(0,0,width,height)
 stage??=new Stage(width,height)
 stage.draw(ctx,p.n,{z,caps,yaw:ease(yaw),info:p.info,t,h,d,w:p.n===13&&phase<1?phase:w,aux:p.n===13&&phase<1?0:p.aux,busy:rush,art:s.branches,night:s.night,mono:s.mono})
 // Keep exported frames and the fallback raster neutral as well.
 if(p.n===4&&s.mono){
   const image=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height),data=image.data
   for(let i=0;i<data.length;i+=4)if(data[i+3])data[i]=data[i+1]=data[i+2]=.213*data[i]+.715*data[i+1]+.072*data[i+2]
   ctx.putImageData(image,0,0)
 }
 ctx.canvas.dataset.ready="yes" 
 if(!quiet&&(growing||phase<1||yaw!==facing||w<1||rush||Math.abs(+p.hot-h)>.004||Math.abs(+p.down-d)>.004))wake()
 else prev=0
}
watch(()=>s.zoom,wake)
watch(()=>p.info,wake,{deep:true})
watch(()=>p.z,x=>{
 // A new retry releases a fresh bead. Never play a splash backwards.
 from=p.n===4&&p.aux%2===1&&z>.72?0:z
 to=x;phase=0;wake()
})
watch(()=>p.pulse,()=>{w=0;wake()})
watch(()=>[s.night,s.mono,s.branches,s.still,s.disabled,p.hot,p.down,p.aux,p.busy,p.immediate],wake)
onMounted(()=>{
 const ratio=Math.min(4,Math.max(2,window.devicePixelRatio*(p.large?2:1)))
 const canvas=el.value
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
 ctx=canvas.getContext('2d')
 ctx.scale(canvas.width/width,canvas.height/height)
 z=from=to=p.z
 if(p.n===4&&p.aux===0)z=from=phase=0
 io=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&(p.n!==4||entry.intersectionRatio>=.4)
  if(visible)wake()
  else {cancelAnimationFrame(raf);raf=prev=0}
 },p.n===4?{rootMargin:'0px',threshold:.4}:{rootMargin:'120px'})
 io.observe(canvas)
})
onBeforeUnmount(()=>{cancelAnimationFrame(raf);io?.disconnect();stage?.dispose();ctx=null})
</script>
<template><canvas aria-hidden="true" ref="el" :class="'cc-art cc-art'+n" :style="{width:width+'px',aspectRatio:width+'/'+height}"></canvas></template>

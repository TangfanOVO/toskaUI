<script>
let atlas
import {build,gloryDye,sealInk,scentInk,lobes,fly} from './grow.js'
import {padTilt,padFallback,rock} from './pad.js'
import {parts,buildLink,wetVein} from './links.js'
import {print} from '../loft.js'
const gardens=new Map()
let flat=false
function geom(id){
 const slot=+id.split('-')[0]
 if(!gardens.has(id))gardens.set(id,(slot in parts?buildLink:build)(slot,id.endsWith('-1')))
 return gardens.get(id)
}
</script>
<script setup>
import {ref,onMounted,onUnmounted,watch} from 'vue'
import {mirrorFrame} from '../frame.js'
import {state as s} from '../common.js'
const props=defineProps({slot:Number,pose:{type:Number,default:.85},lean:Array,large:Boolean,hue:String,pressure:Array,stages:Array,mirrors:Array})
const el=ref()
const [w,h,count]=parts[props.slot]||[100,100,1]
const target=()=>[...(props.stages||[props.pose]),...(props.lean||[0,0])]
let pos=target(),velocity=Array(count+2).fill(0),last=0,frame=0,observer,inView=false,change=-10000,oldHue=props.hue
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
function dye(geometry,now){
 const {tissue,tint}=geometry.attributes
 const part=s.still?1:Math.min(1,(now-change)/(s.slow?1280:512))
 const a=rgb(oldHue),b=rgb(props.hue)
 for(let i=0;i<tissue.count;i++){
   if(tissue.getZ(i)!==0||tissue.getW(i)!==1)continue
   const t=tissue.getY(i),u=tissue.getX(i)
   const f=Math.min(1,Math.max(0,part*4-t**1.4*3))
   const tone=gloryDye(t,u,a.map((x,j)=>x+(b[j]-x)*f))
   tint.setXYZ(i,tone[0],tone[1],tone[2])
 }
 tint.needsUpdate=true
}
function tint(c,now){
 if(!props.hue&&!props.pressure)return
 const ctx=c.getContext('2d'),p=c.width
 ctx.save()
 ctx.globalCompositeOperation='source-atop'
 if(props.hue&&flat){
   const part=s.still?1:Math.min(1,Math.max(0,(now-change)/(s.slow?1280:512)))
   const glaze=(color,t)=>{
     // Keep the calyx and neighboring leaves clear of pigment.
     ctx.save()
     ctx.globalAlpha=.48;ctx.fillStyle=color;ctx.beginPath()
     const radius=p*.47*t
     for(let j=0;j<100;j++){
       const a=j*Math.PI*.02,r=radius*(.933+.047*Math.sin(a*5)+.018*Math.cos(a*14))
       ctx.lineTo(.529*p+Math.cos(a)*r,.46*p+Math.sin(a)*r)
     }
     ctx.closePath();ctx.fill();ctx.restore()
   }
   if(part<1){
     glaze(oldHue,1)
     // Fade the advancing dye into the same weave.
     ctx.globalAlpha=part
   }
   glaze(props.hue,1-(1-part)**2)
 }
 if(props.pressure){
   const [x,y]=props.pressure
   ctx.globalAlpha=s.mono?0:s.night?.055:.115-.08*pos[0]
   ctx.fillStyle=s.night?'#9dc2bd':'#284838';ctx.fillRect(0,0,p,p)
   ctx.beginPath();ctx.arc(x*p,y*p,p*pos[0]*.73,0,Math.PI*2)
   ctx.globalAlpha=pos[0]*(1-pos[0])*.63
   ctx.fillStyle=s.mono?s.night?'#090909':'#ffffff':s.night?'#d7e2df':'#2d4a3e';ctx.fill()
   ctx.strokeStyle=s.mono?s.night?'#090909':'#ffffff':s.night?'#fff4cd':'#446050'
   ctx.globalAlpha=pos[0]*(1-pos[0])*1.8;ctx.lineWidth=1.5;ctx.stroke()
 }
 ctx.restore()
}
const imgs=new Map()
let flight=null
function follow(anim,angles){
 flight=anim&&!s.still?{anim,angles}:null
 wake()
}
function attitude(){
 if(!flight||s.still)return [0,0]
 const {anim,angles}=flight
 const t=anim.effect.getComputedTiming().progress
 if(t==null||anim.playState==='finished'){flight=null;return [0,0]}
 return angles[Math.round((angles.length-1)*t)]
}
function finish(c,now){
 tint(c,now)
 c.dataset.ready='yes'
 if(props.mirrors)for(const target of props.mirrors)mirrorFrame(c,target)
}
function render(now){
 const c=el.value
 if(!c)return
 const id=props.slot+'-'+Number(s.branches)
 if(props.slot===13)padTilt(geom(id),c,pos,target())
 if(!flat)try{
   const f=pos[0],x=pos[count],y=pos[count+1]
   const g=geom(id)
   if(props.slot===1||props.slot===3)fly(g,props.slot,...attitude())
   if(props.hue)dye(g,now)
   if(props.slot===4)sealInk(g,f)
   if(props.slot===10)wetVein(g,f)
   if(props.slot===11)scentInk(g,f,s.night)
   print(g,w,h,c,props.slot===13?[0]:props.slot===11?[0,...lobes(f)]:count===1?[0,f,f]:[0,...pos.slice(0,count)],props.slot===13?0:x,props.slot===13?0:y,s.night,false,0,1,s.mono&&!props.hue?(s.night?1:-1):0)
   finish(c,now);return
 }catch{flat=true}
 if(props.slot===1||props.slot===3){
   const [x,y]=attitude()
   c.style.transformOrigin=props.slot===1?'79% 75%':'50% 60%'
   c.style.transform='rotateX('+(-x)+'rad) rotateY('+y+'rad)'
 }
 if(props.slot===13)return padFallback(geom(id),c,s.night,s.mono)
 if(!atlas){__loadFrames().then(frames=>{atlas=frames[1];if(el.value)render(performance.now())});return}
 const plain=s.mono&&!props.hue&&props.slot!==12
 c.dataset.finish=plain?'ink':'still'
 const name=(plain?'ink-':'')+id+'-'+Number(s.night)+'-'
 const index=x=>Math.round(2*Math.max(0,Math.min(1,x)))
 const keys=(count>1?[
  name+'0-0',...pos.slice(0,count).map((v,i)=>name+index(v)+'-'+(i+1))
 ]:[name+index(pos[0])]).filter(k=>atlas[k])
 c.dataset.mode='still';c.dataset.key=keys.join(',')
 const paint=()=>{
   if(!el.value||el.value.dataset.key!==keys.join(',')||!keys.every(k=>imgs.get(k)?.naturalWidth))return
   const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height)
   for(const k of keys)ctx.drawImage(imgs.get(k),0,0,c.width,c.height)
   finish(c,performance.now())
 }
 for(const k of keys){
   let img=imgs.get(k)
   if(!img){img=new Image();imgs.set(k,img);img.src=atlas[k]}
   if(!img.naturalWidth)img.onload=paint
 }
 paint()
}
function tick(now){
 frame=0
 if(!inView||!el.value||(!props.large&&s.zoom!==null))return
 const goal=target()
 const dt=Math.min(.061,Math.max(.001,(now-last)/1000))/(s.slow?2.5:1)
 last=now
 let moving=!!props.hue&&now-change<(s.slow?1280:512)
 for(let i=0;i<goal.length;i++){
   if(props.slot===13){
     if(rock(dt,i,goal[i],pos,velocity,s.still))moving=true
     continue
   }
   const d=pos[i]-goal[i],w=i>=count?21:props.slot===0?7.8:props.slot===2?7.5:props.slot===15?16-i:props.slot===7?12:props.slot===6?16:props.slot===5?11:13
   const decay=Math.exp(-w*dt),k=velocity[i]+w*d
   pos[i]=goal[i]+(d+k*dt)*decay
   velocity[i]=(velocity[i]-k*w*dt)*decay
   if(s.still||props.slot===9||props.slot===10||Math.abs(d)+Math.abs(velocity[i])*.03<.001){
      pos[i]=goal[i];velocity[i]=0
   }else moving=true
 }
 render(now)
 if((moving||flight)&&!s.still)frame=requestAnimationFrame(tick)
}
function wake(snap=false){
 if(!inView||(!props.large&&s.zoom!==null))return
 if(snap||s.still){pos=target();velocity.fill(0)}
 if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
}
watch(()=>[...target(),...(props.pressure||[])],()=>wake())
watch(()=>s.mono,()=>wake())
watch(()=>props.hue,(_,old)=>{oldHue=old;change=performance.now();wake()})
watch(()=>[s.still,s.zoom,s.branches,s.night],()=>wake(true))
function pluck(i,force=6){
 if(s.still||i>=count)return
 velocity[i]+=force
 wake()
}
defineExpose({pluck,follow})
onMounted(()=>{
 const c=el.value
 const k=props.large?2.72:props.slot===13?2.36:props.slot in parts?1.82:1.62
 c.width=Math.round(k*w);c.height=Math.round(k*h)
 observer=new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting
  if(inView)wake(true)
 },{rootMargin:'118px'})
 observer.observe(c)
})
onUnmounted(()=>{observer?.disconnect();cancelAnimationFrame(frame);imgs.clear()})
</script>
<template><canvas ref="el" aria-hidden="true" class="aca-bot" :data-bot="slot" /></template>

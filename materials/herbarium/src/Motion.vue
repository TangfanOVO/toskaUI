<script setup>
import {bankHeight} from './plates.js'
import {watch,ref,computed,onMounted,onUnmounted} from 'vue'
import {SwitchRoot,SliderRoot,SliderTrack,SliderThumb} from 'reka-ui'
import Plant from './Plant.vue'
import Icon from './Icon.vue'
import {state as s,animate,design,linked,focusFromPointer} from './common.js'
const props=defineProps({id:String,large:Boolean})
const root=ref(null),down=ref(false),over=ref(false),sent=ref(false)
const slider=props.id==='slider',toggle=props.id==='rail',send=props.id==='dew'
const at=ref(slider?s.dew[0]/100:Number(s.reminder)),velocity=ref(0)
const variant=design(props.id),study=linked(props.id),suffix=['','B','C'][study-1]
const bankAt=t=>bankHeight(t)/2.5+'cqw'
const bank=computed(()=>{
 const t=at.value
 return (1.3*Math.sin(Math.PI*t)-2.8*Math.sin(2*Math.PI*t))+'px'
})
const pending=ref(false),failed=ref(false),charge=ref(0)
const strain=ref(0)
let launching=false,frame,release,finish,drag,reject=false,arrive,pulse,held
function collect(e){
 if(!down.value||!e.isPrimary||e.pointerType!=='touch')return
 const rect=e.currentTarget.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)abort()
}
function twitch(v){
 if(s.still)return
 strain.value=Math.min(.32,Math.abs(v)*.054)

 clearTimeout(pulse)
 pulse=setTimeout(()=>strain.value=0,56)
}
const clamp=x=>Math.min(1,Math.max(0,x))
// Vary launch direction and energy independently. Sample a ballistic
// trajectory so that every bead rises, slows and falls on its own arc.
function scatter(field,x,amount){
 const scale=s.slow?2.5:1,force=charge.value
 const phase=Math.random(),drift=variant===2?51:0
 for(let i=0;i<amount;i++){
   const bit=document.createElement('i')
   const size=1.5+Math.random()**1.85*3.44,age=Math.random()
   const vx=drift+Math.sin((phase+i*.381966)*Math.PI*2)*(10+Math.random()*36)
   const lift=24+(19+force*25)*Math.random()+8*age
   const span=420+lift*3.7+Math.random()*85
   const frames=Array.from({length:13},(_,n)=>{
     const t=n/12,dx=vx*t*(1.34-.34*t),dy=1-lift*t*(3.48-3.12*t)
     return {transform:`translate(${dx}px,${dy}px) scale(${1-.65*t**3})`,opacity:Math.min(1,t*8,2.3*(1-t))*(.64+.3*age)}
   })
   bit.style.cssText=`left:${x*100}%;width:${size}px;height:${size}px`
   field.appendChild(bit)
   const fx=animate(bit,frames,span,{delay:(30+age*113)*scale,easing:'linear',fill:'both'})
   fx.onfinish=fx.oncancel=()=>bit.remove()
 }
}
const burst=(x,dir,amount=9)=>{
 if(!root.value||s.still)return
 const field=root.value.querySelector('.spray')
 if(send)return scatter(field,x,amount)
 for(let i=0;i<amount;i++){
   const bit=document.createElement('i')
   const h=(i*37%17)/17,y=(i*19%11)/11,r=1+2.5*h
   bit.style.cssText='left:'+x*100+'%;height:'+r+'px;width:'+r+'px'
   field.appendChild(bit)
   const a=dir*(5+22*h),b=(y-.48)*29
   const phase=(i*11)%61
   const effect=animate(bit,[
    {opacity:0,transform:'translate(0,0) scale(.46)'},
    {offset:.21,opacity:.96,transform:'translate('+a*.35+'px,'+b*.52+'px)'},
    {offset:.56,opacity:.8,transform:'translate('+a*.76+'px,'+b+'px) scale(.9)'},
    {opacity:0,transform:'translate('+a+'px,'+(b+15)+'px) scale(0)'}
   ],390,{delay:phase*(s.slow?2.5:1),fill:'both',easing:'ease-out'})
   effect.onfinish=()=>bit.remove()
 }
}
function clear(){
  if(send&&s.demo)s.writing=false
  launching=false;clearTimeout(release);clearTimeout(finish);clearTimeout(held);clearTimeout(arrive);clearTimeout(pulse)
  down.value=sent.value=failed.value=pending.value=false;charge.value=0;strain.value=0
  root.value?.querySelectorAll('.spray i').forEach(x=>x.remove())
  root.value?.querySelectorAll('*').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))
}
function press(e){
 if(e.button!==0||pending.value||launching||s.demo&&!s.draftReady)return
 clear();reject=false;down.value=true;charge.value=.37
 held=setTimeout(()=>{charge.value=1},258)
}
function abort(){
 if(down.value&&!launching){reject=true;clear()}
}
function launch(e){
 if(launching||pending.value||e.repeat||s.demo&&!s.draftReady)return
 if(reject){reject=false;return}
 const drop=root.value.querySelector('.missile')
 if(!down.value)press({button:0})
 launching=true
 if(s.demo)s.writing=true
 const scale=s.slow?2.5:1,power=charge.value
 clearTimeout(release);clearTimeout(finish);clearTimeout(held)
 release=setTimeout(()=>{
   down.value=false;pending.value=true;launching=false
   const dx=variant===2?65:0,up=65+23*power
   animate(drop,[
     {opacity:1,transform:'translateY(6px) scale(1.26,.74)'},
     {offset:.27,opacity:1,transform:'translate('+dx*.31+'px,-25px) scale(.69,1.17)'},
     {offset:.73,opacity:1,transform:'translate('+dx*.74+'px,-'+up*.79+'px) scale(.52,.71)'},
     {opacity:0,transform:'translate('+dx+'px,-'+up+'px) scale(.2)'}
   ],478,{easing:'cubic-bezier(.2,.44,.36,1)'})
   burst(.5,0,10+Math.round(7*power))
   arrive=setTimeout(()=>{
     if(s.demo)s.writing=false
     pending.value=false;failed.value=s.failNext;s.failNext=false;sent.value=!failed.value
     if(sent.value)s.delivered++
     if(failed.value)animate(drop,[{transform:'translateY(-76px) scale(.42)'},{transform:'translateY(10px) scale(1.24,.68)',offset:.69},{transform:'none'}],480)
     charge.value=0
     if(!failed.value)finish=setTimeout(()=>sent.value=false,980*scale)
   },s.still?0:525*scale)
 },s.still?0:(e.detail?68:123)*scale)
}
const target=()=>slider?s.dew[0]/100:Number(s.reminder)
let lastBurst=0
function settle(){
 cancelAnimationFrame(frame)
 if(!props.large&&s.zoom!==null||s.still||slider&&down.value&&drag?.moved){
  at.value=target();velocity.value=0;return
 }
 let last=performance.now()
 const step=now=>{
   const dt=Math.min(.05,(now-last)/1000)/(s.slow?2.5:1)
   last=now
   const end=target(),k=toggle?9:17
   let v=velocity.value,t=at.value
   const steps=Math.ceil(dt*180)||1
   for(let n=0;n<steps;n++){
     v+=(k*k*(end-t)-(toggle?1.72:1.49)*k*v)*dt/steps
     t+=v*dt/steps
   }
   velocity.value=v;at.value=clamp(t)
   if(slider&&Math.abs(v)>.56&&now-lastBurst>59){
     burst(at.value,-Math.sign(v),3);lastBurst=now
   }
   if(Math.abs(end-t)<.001&&Math.abs(v)<.02){at.value=end;velocity.value=0}
   else frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
function begin(e){
 if(e.button!==0||!e.isPrimary)return
 const el=e.currentTarget
 drag={x:e.clientX,rect:el.getBoundingClientRect(),id:e.pointerId,moved:false,prev:e.clientX,now:performance.now(),initial:target()}
 down.value=true;reject=false
 if(toggle){el.setPointerCapture(e.pointerId); focusFromPointer(el)}
 else if(slider)focusFromPointer(el.querySelector('.thumb'))
}
function slide(e){
 if(!drag||e.pointerId!==drag.id)return
 if(!drag.moved&&Math.abs(e.clientX-drag.x)<3)return
 drag.moved=true
 const now=performance.now()
 const vel=(e.clientX-drag.prev)*1000/(drag.rect.width*Math.max(7,now-drag.now))
 if(Math.abs(vel)>.025){
   if(slider)twitch(vel)
 }
 drag.prev=e.clientX;drag.now=now
 if(toggle){
   cancelAnimationFrame(frame);velocity.value=0
   const p=clamp(((e.clientX-drag.rect.left)/drag.rect.width-.22)/.56)
   at.value=p
 }else if(performance.now()-lastBurst>50){
    burst(at.value,Math.sign(drag.x-e.clientX),3);lastBurst=performance.now()
 }
}
function end(e){
 if(!drag||e.pointerId!==drag.id)return
 if(slider&&e.type==='pointercancel')s.dew=[Math.round(drag.initial*100)]
 if(toggle&&drag.moved){
   reject=true
   if(e.type!=='pointercancel')s.reminder=at.value>=.5
   settle()
 }
 down.value=false;drag=null
}
function revert(e){
 if(!drag||e.key!=='Escape')return
 e.preventDefault();e.stopPropagation()
 const host=root.value?.querySelector(toggle?'.tunnel':'.range')
 const hold=drag
 reject=true
 if(slider)s.dew=[Math.round(hold.initial*100)]
 drag=null;down.value=false
 for(const el of [host,...host.querySelectorAll('*')]){
   if(el.hasPointerCapture(hold.id))el.releasePointerCapture(hold.id)
 }
 settle()
}
function changeReminder(v){
 if(reject){reject=false;return}
 s.reminder=v
}
const tunnel=computed(()=>{
 const f=at.value,mid=22+56*f-25*(1-f)**7+25*f**7,edge=Math.sin(f*Math.PI)*.94
 let path='M-3 -1'
 for(let i=0;i<=11;i++){
   const d=Math.sin(i*31+f*18)*3.8+Math.sin(i*17.45)*1.8
   path+=' L'+(mid+edge*(d+7*Math.sin(i*.285)))+' '+(i*3.4-1)
 }
 return path+' H-3 Z'
})
if(!send)watch(target,settle)
if(send)watch(()=>s.request,()=>{if(s.demo){reject=false;launch({})}})
watch(()=>s.disabled,()=>{clear();drag=null;if(!send)settle()})
watch(()=>[s.reset,s.still],()=>{clear();cancelAnimationFrame(frame);at.value=target();velocity.value=0;drag=null;reject=false})
onMounted(()=>{if(!send)window.addEventListener('keydown',revert,true)})
onUnmounted(()=>{window.removeEventListener('keydown',revert,true);clear();cancelAnimationFrame(frame)})
</script>
<template>
 <div ref="root" class="motion" :class="{down,sent,pending,failed}" :style="{'--charge':charge}" @pointerenter="over=true" @pointerleave="over=false">
   <template v-if="send">
    <Plant v-if="s.branches" class="sedge" name="sedge" :pose="[down?charge:0]" :large="large"/>
    <button type="button" class="send" :disabled="s.demo&&!s.draftReady&&!sent&&!pending" :aria-busy="pending" :aria-label="failed?'重试发送':'发送'" @pointerdown="press" @pointercancel="abort" @pointerleave="e=>{if(e.buttons)abort()}" @pointermove="collect" @click="launch"
       @keydown.enter.prevent="e=>{if(!e.repeat){reject=false;launch(e)}}" @keydown.space="e=>{if(!e.repeat)press({button:0})}" @keydown.esc="abort" @blur="abort">
     <svg v-if="variant===3" class="tension" viewBox="0 0 142 54"><path fill="none" stroke="currentColor" :d="'M2 19Q71 '+(19+charge*54)+' 140 19'"/></svg>
     <span class="missile"><Plant name="dew" :pose="[down?.02:variant===2?.55:.61]" :large="large"/></span>
     <span class="disk"><Icon :name="sent?'check':failed?'reset':variant===2?'send':'up'"/></span>
     <span class="spray" aria-hidden="true"></span>
    </button>
    <span class="status" role="status">{{failed?'未送达 · 重试':pending?'发送中':sent?'已送出':down?(charge===1?'已蓄满 · 松开发送':'松开发送'):(variant===2?'发送':'')}}</span>
   </template>
   <template v-if="toggle">

    <SwitchRoot class="tunnel" :model-value="s.reminder" @update:model-value="changeReminder" aria-label="消息提醒"
        @pointerdown="begin" @pointermove="slide" @pointerup="end" @pointercancel="end"
        @keydown="e=>{if(e.key!=='Escape')reject=false}" @keydown.left.prevent="s.reminder=false" @keydown.right.prevent="s.reminder=true">
     <span class="bore" :style="{'--pos':(22+56*at)+'%','--bank':(2.4*Math.sin((at*.97-.34)*Math.PI))+'px'}">
      <Plant v-if="variant===4" :name="'trail'+suffix" :pose="[at]" :large="large"/>
      <svg v-else class="passage" viewBox="0 0 100 35" preserveAspectRatio="none" aria-hidden="true"><path fill="#f4f4ef" :d="tunnel"/></svg>
      <span v-if="variant===2" class="strata" aria-hidden="true"><i v-for="j in 4" :key="j"></i></span>
      <span v-if="variant===3" class="trail" aria-hidden="true"></span>
      <span class="digger" :style="variant===4?{top:'calc(50% + '+bank+')'}:{}"><Plant name="rail" :pose="[at]" :lean="[down?.075:over?.045:0,down?-.11:over?.055:0]" :large="large"/></span>
      <span class="spray" aria-hidden="true"></span>
     </span>
    </SwitchRoot>
    <span class="status">{{down?(at>=.5?'松开开启':'松开关闭'):s.reminder?'已开启':'已关闭'}}</span>
   </template>
   <template v-if="slider">
    <SliderRoot class="range" thumb-alignment="overflow" v-model="s.dew" :min="0" :max="100" :step="1" @pointerdown.capture="begin" @pointermove.capture="slide" @pointerup.capture="end" @pointercancel.capture="end">
     <SliderTrack class="line">
      <Plant v-if="s.branches" class="reed" name="rush" :pose="[0]" :large="large"/>
      <span class="ticks" v-if="variant===3"><i v-for="j in 21" :key="j" :style="s.branches?{top:bankAt((j-1)/20)}:null" :class="{passed:(j-1)*5<=s.dew[0]}"></i></span>
      <span class="level" :style="{width:at*100+'%'}"></span>
      <span class="pearl" :style="{top:s.branches?bankAt(at):undefined,left:at*100+'%',width:(variant!==1?24+at*38:21+at*32)+'px',transform:'translate(-50%,'+(s.branches?down?'-70%':'-79%':'-52%')+') scale('+(1+strain+Math.min(.25,Math.abs(velocity)*.045))+','+(down?.97-strain*.55:1)+')'}">
       <Plant :name="'jewel'+suffix" :pose="[down?.04:.83,1,at,down?.66:over?.23:0]" :large="large"/>
      </span>
      <span class="spray" aria-hidden="true"></span>
     </SliderTrack>
     <SliderThumb aria-label="百分比" class="thumb" :aria-valuetext="s.dew[0]+'%'"/>
    </SliderRoot>
    <output class="reading" :style="{'--lit':at}">{{s.dew[0]}}<small>%</small></output>
   </template>
 </div>
</template>

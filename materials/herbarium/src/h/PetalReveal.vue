<script setup>
import {ref,computed,watch,watchPostEffect} from 'vue'
import {state as s} from '../common.js'
import {snowfall} from './snow.js'
const props=defineProps({motion:{type:Object,required:true},kind:{type:String,default:'menu'}})
const sheet=ref(),frame=ref({cut:'inset(100% 0 0 0)'})
const windy=computed(()=>props.motion.age<1)
const faceStyle=computed(()=>{
 if(s.still&&props.motion.open)return {clipPath:"none"}
 const {cut,mask}=frame.value
 return {clipPath:cut,maskImage:mask,WebkitMaskImage:mask}
})
// Measure in layout pixels, including the actual month lengths. Each
// board has a fixed first week even while its final week is folding.
function lines(root){
 const rows=[]
 const board=root.querySelector('.h-dboard')
 if(board){
   for(const el of board.querySelectorAll('.h-dhead,.h-ddays,.h-dgrid,.h-dsummary')){
     const top=board.offsetTop+el.offsetTop
     if(el.classList.contains('h-dgrid')){
       const unit=parseFloat(getComputedStyle(el).getPropertyValue('--h-dweek'))
       const count=Number(el.style.getPropertyValue('--h-dweeks'))
       for(let i=1;i<=count;i++)rows.push(top+unit*i)
     }else rows.push(top+el.offsetHeight)
   }
 }else{
   // Buttons can be translating while the first petals fall. Use
   // layout positions and split the gap, not the animated transform.
   const items=root.querySelectorAll('.h-mboard>button,.h-b-menu>[role=option],.h-mrename>*,.g-popup>label,.es-paper>div')
   let bottom=0
   for(const item of items){
     let top=item.offsetTop
     for(let p=item.offsetParent;p&&p!==root;p=p.offsetParent)top+=p.offsetTop+p.clientTop
     if(bottom)rows.push(Math.min(root.clientHeight,(bottom+top)/2))
     bottom=top+item.offsetHeight
   }
   rows.push(root.clientHeight)
 }
 if(!rows.length)rows.push(root.clientHeight)
 return rows
}
let snow,tail=0,side=0,measured=-1
// A popover may still be display:none on its first render. Reduced
// motion has no next animation frame to pick up its real layout size.
const layout=ref(0)
watch(sheet,(c,_,cleanup)=>{
 if(!c)return
 const root=c.parentElement
 let settle
 const observer=new ResizeObserver(()=>{
   clearTimeout(settle)
   if(snow&&root.clientWidth===snow.w&&root.clientHeight===snow.h)return
   // During a month change the completed sheet is already opaque. Let
   // CSS move the bottom edge, then plan one new set of exit positions.
   if(snow&&props.kind==='calendar'&&props.motion.age===1&&props.motion.open)
     settle=setTimeout(()=>layout.value++,90)
   else layout.value++
 })
 observer.observe(root)
 cleanup(()=>{clearTimeout(settle);observer.disconnect()})
},{flush:'post'})
watchPostEffect(()=>{
 void layout.value
 const c=sheet.value,m=props.motion
 const t=m.age+.40*m.age*(1-m.age)*(2*m.age-1)
 if(!m.open&&m.age===1){tail=side=0;snow=null;frame.value={cut:'inset(100% 0 0 0)'};return}
 if(!c)return
 // Closing while a week folds must release the existing flowers.
 const keep=snow&&(!m.open||measured===layout.value)
 const w=keep?snow.w:c.parentElement.clientWidth,h=keep?snow.h:c.parentElement.clientHeight
 if(!w||!h)return
 if(m.open)measured=layout.value
 const r=Math.min(devicePixelRatio||1,2)
 if(!snow||snow.w!==w||snow.h!==h)snow=snowfall(w,h,props.kind,lines(c.parentElement))
 // Standalone dialogs have room to let the flowers continue all the
 // way to the viewport edge. Inline sheets exit through their own edge.
 if(!m.open&&!tail&&(props.kind==='dialog'||props.kind==='alert')){
   const box=c.parentElement.getBoundingClientRect()
   const scale=box.height/h||1
   tail=Math.max(0,Math.ceil((innerHeight-box.bottom)/scale))
   side=Math.max(0,Math.min(98,Math.floor(Math.min(box.left,innerWidth-box.right)/scale)))
 }
 const loose=(!m.open||snow.leaving())&&tail>0
 const extra=loose?tail:0,gutter=loose?side:0
 const width=w+2*gutter,height=h+extra
 const edge=m.open?0:Math.min(1,Math.max(0,1-(m.age-.065)/.23))
 c.style.height=extra?'calc(100% + '+extra+'px)':''
 c.style.width=gutter?'calc(100% + '+gutter*2+'px)':''
 c.style.left=gutter?-gutter+'px':''
 c.style.clipPath=loose&&edge?'inset(0 '+gutter*edge+'px '+extra*edge+'px round '+(props.kind==='alert'?8:16)+'px)':''
 if(c.width!==Math.round(width*r)||c.height!==Math.round(height*r)){
  c.width=Math.round(width*r);c.height=Math.round(height*r)
 }
 const ctx=c.getContext('2d')
 ctx.setTransform(c.width/width,0,0,c.height/height,gutter*c.width/width,0)
 const hue=props.kind==='calendar'?(s.night?'#1d1d1e':'#ffffff'):(s.night?'#151515':'#fbfbf9')
 frame.value=snow.paint(ctx,t,s.night,hue,m,extra,gutter)
 if(m.open&&t>=.999)frame.value={cut:'none'}
})
</script>
<template>
 <div class="h-petal-reveal" :data-kind="kind">
  <div class="h-petal-face" :style="faceStyle"><slot/></div>
  <canvas v-if="motion.open||windy" ref="sheet" aria-hidden="true"
    class="h-petal-deposit" :class="{'h-petal-flight':windy}"/>
 </div>
</template>

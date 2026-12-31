<script setup>
import {computed,ref,useId,watch,nextTick,onBeforeUnmount} from 'vue'
import Icon from '../../Icon.vue'
import Mesh from '../Mesh.vue'
import PetalReveal from '../PetalReveal.vue'
import {paperMotion} from '../paperMotion.js'
import {state as s} from '../../common.js'
import {follow} from '../../g/motion.js'
import {dandelion,wist,vine,bamboo,seed} from './flora.js'
import {notebooks} from './data.js'
const props=defineProps({id:String,v:Object,large:Boolean})
const kind=props.id,bar=kind==='79',puff=kind==='77',headings=['手记','书签','排版'],uid=useId()
const host=ref(),box=ref(),open=ref(false),down=ref(false),hover=ref(false),column=ref(0),preview=ref(-1),row=ref(-1),hidden=ref(true)
const {progress:reveal,motion:petals}=paperMotion(()=>open.value,700,540)
const pose=follow(()=>[+open.value,+hover.value,+down.value,!open.value&&preview.value>=0?preview.value:column.value,bar?reveal.value:0],()=>false,'menus')
const glide=follow(()=>[row.value],()=>false,'menus')
const commands=computed(()=>{
 const v=props.v,saved=[v.saved?'移出收藏':'加入收藏','saved','mark'],pin=[v.pinned?'取消置顶':'置顶此篇','pinned','up'],read=[v.read?'标为未读':'标为已读','read','check']
 if(!bar)return puff?[saved,pin,read]:[read,saved,pin]
 return [notebooks.map((t,i)=>[t,'page','blank',i]),[saved],[['宽字距','wide','open'],['宋体','serif','pencil']]][column.value]
})
const detail=computed(()=>{
 const v=props.v
 return [v.pinned?'已置顶':'',v.saved?'已收藏':'',v.read?'已读':''].filter(Boolean).join(' · ')||(puff?'右击或长按':'未读')
})
const trigger=i=>host.value.querySelectorAll('[aria-haspopup]')[i]
const focus=i=>{row.value=(i+commands.value.length)%commands.value.length;box.value.querySelectorAll('button')[row.value]?.focus({preventScroll:true})}
let point=null,hold=0,gesture,skip=0,guards,anim
function clear(){
 clearTimeout(hold);gesture=undefined;down.value=false
}
function press(e){
 if(!e.isPrimary||e.button!==0)return
 down.value=true
 if(!puff||e.pointerType==='mouse')return
 gesture={x:e.clientX,y:e.clientY}
 hold=setTimeout(()=>{
   if(!gesture)return
   skip=Date.now()+700
   display(0,0,gesture)
   clear()
 },450)
}
function settle(e){
 if(!puff||!open.value||Date.now()>=skip)return
 // The compatibility mouse click after a touch hold would focus the
 // originating button or the backdrop instead of the first menu item.
 if(e.cancelable)e.preventDefault()
 focus(Math.max(row.value,0))
}
function move(e){if(gesture&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>9)clear()}
function fit(){
 const el=box.value
 if(!el||!open.value)return
 const b=trigger(column.value).getBoundingClientRect(),r=el.getBoundingClientRect()
 const k=r.width/el.offsetWidth||1
 const baseX=point?.x??(puff?b.right-r.width:bar?b.left:b.left+b.width/2-r.width/2),baseY=point?.y??(b.bottom+4)
 const x=Math.max(6,Math.min(innerWidth-r.width-6,baseX)),y=Math.max(6,baseY+r.height+8>innerHeight?(point?.y??b.top)-r.height-4:baseY)
 const supported=!!el.showPopover
 const section=host.value.getBoundingClientRect()
 el.style.left=(x-(supported?0:section.x))/k+'px'
 el.style.top=(y-(supported?0:section.y))/k+'px'
 el.style.transformOrigin=Math.min(100,Math.max(0,((point?.x??b.left+b.width/2)-x)/r.width*100))+'% '+(y>=baseY?'top':'bottom')
}
function off(){
 guards?.abort()
 anim?.cancel()
}
function close(restore=true){
 if(!open.value)return
 open.value=false
 off();clear()
 if(reveal.value<=0)hide()
 if(restore)trigger(column.value)?.focus({preventScroll:true})
}
function hide(){
 if(!box.value||open.value)return
 hidden.value=true
 if(box.value.matches?.('[popover]')&&box.value.hidePopover)box.value.hidePopover()
}
watch(reveal,p=>{if(p<=0)hide()})
async function display(i,first=0,anchor=null,takeFocus=true){
 const prev=box.value.getBoundingClientRect(),adjacent=bar&&open.value&&i!==column.value
 point=anchor;preview.value=-1;column.value=i;row.value=first<0?commands.value.length-1:first
 clear();off();hidden.value=false;open.value=true
 if(s.demo)return
 guards=new AbortController()
 const listen=(who,type,fn,capture=false)=>who.addEventListener(type,fn,{capture,signal:guards.signal})
 const outside=e=>{if(!e.composedPath().includes(host.value))close(false)}
 listen(document,'pointerdown',outside,true)
 listen(document,'focusin',outside,true)
 listen(window,'resize',fit)
 listen(document,'scroll',e=>{if(!e.composedPath().includes(box.value))close(false)},true)
 listen(window,'blur',()=>close(false))
 await nextTick()
 if(!box.value||!open.value)return
 if(box.value.showPopover&&!box.value.matches(':popover-open'))box.value.showPopover()
 fit()
 if(adjacent&&!s.still){
   // Changing headings turns the next set of commands out of the
   // bamboo joint. The sheet stays attached to its new trigger.
   const right=prev.x<box.value.getBoundingClientRect().x
   anim=box.value.querySelector('.h-mboard').animate([
     {clipPath:'inset(0 '+(right?'84% 0 0':'0 0 84%')+' round 12px)',opacity:.38},
     {clipPath:'inset(0 0 0 0 round 7px)',opacity:1}
   ],{duration:s.slow?710:284,easing:'cubic-bezier(.22,.76,.18,1)'})
 }
 if(takeFocus)focus(row.value)
}
function toggle(i,e){
 if(Date.now()<skip&&open.value){focus(row.value);return}
 if(open.value&&column.value===i)close()
 else display(i)
}
function context(e){
 if(!puff)return
 e.preventDefault()
 if(Date.now()<skip)return
 skip=Date.now()+500
 display(0,0,e.clientX||e.clientY?{x:e.clientX,y:e.clientY}:null)
}
function action([text,key,icon,num]){
 const v=props.v
 v[key]=key==='page'?num:!v[key]
 close()
}
function keys(e){
 const key=e.key
 preview.value=-1
 if(open.value&&(key==='Escape'||key==='Tab')){
   if(key==='Escape'){e.stopPropagation();e.preventDefault()}
   close();return
 }
 if(key==='ArrowLeft'||key==='ArrowRight'){
   if(!bar)return
   const j=(column.value+(key==='ArrowLeft'?2:1))%3
   if(open.value)display(j)
   else{column.value=j;trigger(j).focus()}
 }else if(key==='Home'||key==='End'){
   if(open.value)focus(key==='Home'?0:-1)
   else if(bar){column.value=key==='Home'?0:2;trigger(column.value).focus()}
   else return
 }else if(key==='ArrowUp'||key==='ArrowDown'){
   const n=key==='ArrowUp'?-1:1
   if(!open.value)display(column.value,n===-1?-1:0)
   else focus(row.value+n)
 }else if(puff&&(key==='ContextMenu'||key==='F10'&&e.shiftKey))display(0)
 else if(open.value&&key.length===1&&key!==' '){
   const k=commands.value.findIndex(([text])=>text.startsWith(key))
   if(k<0)return
   focus(k)
 }else return
 e.preventDefault()
}
function cross(i,e){
 if(e.pointerType==='touch')return
 if(open.value&&column.value!==i)display(i)
 else if(!open.value)preview.value=i
}
watch(()=>[s.disabled,s.zoom],()=>{clear();close(false)})
onBeforeUnmount(()=>{clear();off()})
</script>
<template>
 <div ref="host" class="h-menu" :class="'h-menu'+kind" @keydown="keys" @contextmenu="context" @pointerenter="hover=true" @pointerleave="hover=false;preview=-1;clear()" @pointerup="clear" @pointermove="move" @pointercancel="clear">
  <div v-if="bar" class="h-mbar">
   <Mesh :draw="bamboo" :w="229" :h="51" :pose="pose" :large="large"/>
   <div role="menubar" aria-label="手记菜单">
    <button v-for="(text,i) in headings" :key="text" role="menuitem" aria-haspopup="menu" :aria-controls="uid" :aria-expanded="open&&column===i" :tabindex="column===i?0:-1" @click="toggle(i,$event)" @pointerenter="cross(i,$event)" @pointerdown="press" @focus="preview=-1;column=i">{{text}}</button>
   </div>
   <p aria-live="polite" :style="{opacity:Math.max(0,1-7*reveal)}" :class="{'h-mserif':v.serif,'h-mwide':v.wide}"><Icon v-if="v.saved" name="mark"/>{{notebooks[v.page]}}</p>
  </div>
  <button v-else class="h-mtrigger" :aria-label="puff?'风里的一封信，更多操作':'紫藤花期，阅读操作'" :aria-expanded="open" :aria-controls="uid" aria-haspopup="menu" @pointerdown="press" @touchend="settle" @click="toggle(0,$event)">
   <Mesh :draw="puff?dandelion:wist" :w="puff?86:68" :h="78" :pose="pose" :large="large"/>
   <span><strong>{{puff?'风里的一封信':'紫藤花期'}}</strong><small aria-live="polite">{{detail}}</small></span>
   <span v-if="puff" class="h-mdots" aria-hidden="true">•••</span>
   <Icon v-else name="down" :style="{transform:'rotate('+pose[0]*180+'deg)'}"/>
  </button>
  <div ref="box" :id="uid" :popover="s.demo?null:'manual'"  role="menu" :aria-label="bar?headings[column]:'文章操作'" class="h-mpopup" :hidden="hidden" :inert="!open" :style="{pointerEvents:open?'auto':'none'}">
   <PetalReveal kind="menu" :motion="petals">
   <div class="h-mboard" :style="{transform:'translateY('+(-3*(1-reveal))+'px) scale('+(.99+.01*reveal)+')'}">
    <Mesh v-if="kind==='78'" class="h-mvine" :draw="vine" :w="45" :h="116" :pose="[pose[0],glide[0]]" :large="large"/>
    <button v-for="(a,i) in commands" :key="column+'-'+i" :role="!bar?'menuitem':column===0?'menuitemradio':'menuitemcheckbox'" :aria-checked="bar?(column===0?v.page===a[3]:v[a[1]]):undefined" :data-lit="row===i" tabindex="-1" @focus="row=i" @pointermove="row!==i&&focus(i)" @click="action(a)" :style="{'--breeze':1-Math.max(0,Math.min(1,reveal*2.6-(commands.length-1-i)*.6))}">
     <Mesh v-if="puff" :draw="seed" :w="36" :h="38" :pose="[Math.max(0,1-Math.abs(glide[0]-i)),i,+down]" :large="large"/>
     <Icon v-else-if="bar" :name="(column===0?v.page===a[3]:v[a[1]])?'check':a[2]"/>
     {{a[0]}}
    </button>
   </div>
   </PetalReveal>
  </div>
 </div>
</template>


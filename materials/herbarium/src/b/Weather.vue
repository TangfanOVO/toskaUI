
<script setup>
import {study} from './inkStudy.js'
import {version} from './weave.js'
import Relief from './Relief.vue'
import {computed,inject,nextTick,onBeforeUnmount,ref,watch} from 'vue'
import {selectedNight,state as s,design,changeNight} from '../common.js'
import {gesture,tween,clamp,arrow,follow} from './move.js'
import Bamboo from './Bamboo.vue'
import Life from './Life.vue'
import Ink from './Ink.vue'
import {runnel} from './eave.js'
import Chev from './Chev.vue'
const {i,v}=defineProps({i:Number,v:Object}),uid=inject('bUid')
const trial=design('b'+i)||1
const arc=follow(()=>i===12?s.night:false,1030)
const scapes=['日出山野','薄雾入水','月照松林']
const pageAt=u=>(u%3+3)%3
// The window stays in place. Its paper landscape can move either way,
// including back across page zero, without resetting a half-finished turn.
let target=v.page, gust
const track=ref(v.page)
const layers=computed(()=>{
 const index=Math.floor(track.value)
 return [index,index+1].map(j=>{
   const offset=j-track.value,d=Math.abs(offset)
   // Overlap the far slope with the incoming contour. A short fade at
   // the outer edge keeps the last sliver from popping out when retired.
   let transform='translateX('+(offset*(study?91:86))+'%)',opacity=study?1:Math.min(1,(1-d)*7)
   if(study===2)transform='translateY('+(offset*103)+'%)'
   if(study===3){
     transform='translateX('+(offset*37)+'%) scale('+(1-.1*d)+')'
     opacity=Math.max(0,1-d*1.08)
   }
   const id=pageAt(j)
   const disk=!study&&id===1&&offset<0?clamp((.49-d)/.32,0,1):1
   return {id,d,style:{transform,opacity,'--b-disk':disk}}
 }).filter(k=>k.d<.99999)
})
const blooms=computed(()=>[0,1,2].map(j=>{
  const d=Math.abs(pageAt(track.value-j+1.5)-1.5)
  return .052+.948*Math.max(0,Math.min(1,1-d))**1.28
}))
function travel(dest){
 gust?.()
 const start=track.value,dist=dest-start
 target=dest
 const dt=Math.max(300,Math.min(910,330+490*Math.abs(dist)))
 gust=tween(dt,t=>{track.value=start+dist*t*t*(3-2*t)},()=>{track.value=dest;gust=null})
 v.page=pageAt(dest)
}
function blow(dir){travel(target+dir)}
const swipe=gesture(p=>{
 gust?.();p.at=track.value;p.dest=target
},p=>{track.value=p.at-clamp(p.dx/(p.el.offsetWidth*.84),-1,1)},(p,cancel)=>{
 if(cancel||p.moved)travel(p.dest+(!cancel&&Math.abs(p.dx)>24?(p.dx>0?-1:1):0))
})
watch(()=>v.page,next=>{
 if(i===9&&next!==pageAt(target)){
   gust?.();target=next;track.value=next
 }
})
const pressed=ref(-1)
const tabs=['山林','庭院','池塘'],live=ref(-1),tabRoot=ref()
const poses=computed(()=>tabs.map((_,j)=>j===pressed.value?.24:j===v.page?1:j===live.value?.47:.025))
function tab(j){
 v.page=j;live.value=-1
 tabRoot.value.querySelectorAll('button')[j].focus({preventScroll:true})
}
const documents=['听雨','煎茶','夜游'],branch=ref()
const pressing=ref(-1),focusRow=ref(-1),summary=ref()
const rowEvents=k=>({
 pointerenter:e=>{if(e.pointerType==='mouse')tip.value=k},
 pointerdown:()=>pressing.value=k,
 pointerleave:()=>{tip.value=pressing.value=-1},
 pointerup:()=>pressing.value=-1,pointercancel:()=>pressing.value=-1,
 focus:e=>{if(e.target.matches(':focus-visible'))focusRow.value=k},
 blur:()=>focusRow.value=-1
})
function unfold(){v.open=!v.open}
function fold(){
 if(v.open){v.open=false;summary.value?.focus({preventScroll:true})}
}
const held=ref(false)
const lightStyle=computed(()=>({
  filter:s.mono?'none':'drop-shadow(0 0 7px rgba('+[231-9*arc.value,187+42*arc.value,117+119*arc.value,.56].join(',')+'))',
  translate:(26-52*arc.value)+'px '+(-8-19*Math.sin(Math.PI*arc.value))+'px'
}))
const tip=ref(-1)

const edge=ref(v.open?1:0),moving=ref(false),form=design('b13')||3
const drawerStyle=computed(()=>({
  transform:form===1?'translateX('+(-105*edge.value)+'px)':form===2?'translateY('+(-102*edge.value)+'px)':'none',
  opacity:form===3?1:1-.98*edge.value,
  '--opening':edge.value
}))
const menuRoot=ref()
const menu=['山景','云海','渡口']
// Let the mist uncover each label, without scaling the mountain or bamboo.
// Re-selecting another view halfway through keeps the currently visible ink.
const washes=i===13?menu.map((_,j)=>follow(()=>v.page===j,770)):[]
const views=computed(()=>washes.map((k,j)=>({j,weight:k.value})).filter(k=>k.weight>.001))
function mistMenu(j){
 const t=clamp((edge.value-.46-.104*j)/.33),k=t*t*(3-2*t)
 // The drawer sits on top of its trigger. Until a row is legible, a
 // second tap on the title belongs to the trigger, never to that row.
 const pointerEvents=v.open&&(form===3?k>=.65:edge.value>=.84)?'auto':'none'
 return form===3?{pointerEvents,opacity:k,translate:5*(1-k)+'px '+(5*(1-k))+'px'}:{pointerEvents,translate:(1-edge.value)*(9+j*12)+'px 0'}
}
let settle
function open(b){
 settle?.()
 const from=edge.value
 v.open=b
 const length=Math.abs(Number(b)-from)
 settle=tween((b?660:525)*(.44+.56*length),t=>{
  edge.value=from+(Number(b)-from)*(.5-.5*Math.cos(Math.PI*t))
 },()=>settle=null)
}
function menuKey(e){
 if(!v.open){
  if(['ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();open(true)
   nextTick(()=>menuRoot.value.querySelectorAll('button')[v.page].focus({preventScroll:true}))
  }
  return
 }
 if(e.key==='ArrowRight'||e.key==='Escape'){e.preventDefault();open(false);menuRoot.value.nextElementSibling.focus({preventScroll:true});return}
 const buttons=[...menuRoot.value.querySelectorAll('button')]
 const from=buttons.indexOf(e.target)
 arrow(e,3,from<0?v.page:from,j=>buttons[j].focus({preventScroll:true}))
}
function choose(j,e){
 v.page=j;open(false)
 if(e.detail===0)menuRoot.value.nextElementSibling.focus({preventScroll:true})
}
const slide=gesture(p=>{
  settle?.();moving.value=true;p.from=edge.value
},p=>edge.value=clamp(p.from+(form===2?-p.dy:-p.dx)/106),(p,cancel)=>{
  if(p.moved||cancel)open(cancel?v.open:edge.value>.46)
  moving.value=false
})
watch(()=>v.open,y=>{if(i===13&&!moving.value&&(!settle||s.still))edge.value=Number(y)})
const pull=ref(0),busy=ref(false),falling=ref(0),updated=ref(false)
const pour=computed(()=>[0,1,-1,2,-2][(v.page-(updated.value&&busy.value?1:0))%5])
const charge=ref(0),impact=ref(0)
const progress=computed(()=>Math.min(1,pull.value))
const readout=computed(()=>Math.min(99,Math.floor(progress.value*100)))
// A full drop pinches off before gravity carries it to the water below.
// Keep its top at the seam even when a pointer reverses mid-pull.
const lensPose=computed(()=>falling.value>0?.5+.5*clamp((charge.value-.22)/.132):pull.value*.4)
const lensStyle=computed(()=>{
 const [x,y]=runnel(pour.value),f=lensPose.value
 // Project the same 8 / 28 / 16.55 mesh poses as the renderer. The
 // underside stays attached to this joint until the neck breaks.
 const h=falling.value>0?28+11.15*falling.value:8+8.55*f+62.9*f*(1-f)
 return {left:(x-14)/1.84+'%',top:(y+h-33)/.74+'%',opacity:falling.value===1?0:1}
})
const labelNight=ref(s.night)
watch(arc,phase=>{
 // Keep the same glyphs while the light front crosses their bounds.
 if(phase<.31)labelNight.value=false
 else if(phase>.69)labelNight.value=true
})
const drops=['风停了','春潮初涨','细雨入窗','山径渐明','檐下有声']
const label=computed(()=>busy.value?'刷新中…':pull.value>=1?'松手刷新':pull.value>.01?'继续下拉':updated.value?'已刷新 · 再次下拉':'下拉刷新')
let release,delay
function refresh(){
 if(busy.value)return
 release?.()
 busy.value=true;updated.value=false
 const start=pull.value
 release=tween(935,t=>{
   charge.value=t
   pull.value=t<.22?start+(1.25-start)*Math.sin(t*Math.PI/.44):1.25*Math.exp(-13*(t-.22))
   falling.value=clamp((t-.22)/.34)**1.92
   impact.value=clamp((t-.56)/.44)
   if(t>=.56&&!updated.value){v.page++;updated.value=true}
 },()=>{charge.value=impact.value=pull.value=falling.value=0;busy.value=false;clearTimeout(delay);delay=setTimeout(()=>updated.value=false,2100)})
}
const draw=gesture(p=>{
 p.ignore=busy.value
 if(!p.ignore){release?.();updated.value=false}
},p=>{if(!p.ignore&&!busy.value)pull.value=clamp(p.dy/52,0,1.25)},(p,cancel)=>{
 if(p.ignore||busy.value)return
 if(!cancel&&pull.value>=1)refresh()
 else {const from=pull.value;release=tween(250,t=>pull.value=from*(1-t)**3)}
})
onBeforeUnmount(()=>{gust?.();settle?.();release?.();clearTimeout(delay)})
</script>
<template>
<div v-if="i===9" class="b-wind" :class="'b-gust-'+study">
 <button aria-label="上一景" @click="blow(-1)">
   <Life v-if="study===1||study===3" name="windSprig" direct :multi="blooms"/>
   <Chev dir="left"/>
 </button>
 <button class="b-land" aria-label="左右滑动或点击切换风景" v-on="swipe" @keydown.left.prevent="blow(-1)" @keydown.right.prevent="blow(1)" @click="blow(1)">
  <Life v-if="!study" name="windSprig" direct :multi="blooms"/>
  <span class="b-country">
    <Ink v-for="layer in layers" :key="layer.id" :page="layer.id" :style="layer.style" :resting="layers.length===1"/>
  </span>
  <Life v-if="study===2" name="windSprig" direct :multi="blooms"/>
  <span class="b-scene-title" aria-live="polite"><span :key="v.page">{{scapes[v.page]}}</span><small>　<b>{{v.page+1}}</b> / 3</small></span>
 </button>
 <button aria-label="下一景" @click="blow(1)">
   <Life v-if="study===1" name="windSprig" direct :multi="blooms"/>
   <Chev/>
 </button>
</div>
<div v-else-if="i===10" class="b-trail" :class="'b-route-'+trial">
 <div role="tablist" aria-label="景物分类" ref="tabRoot" @keydown="e=>arrow(e,3,v.page,tab)">
  <Life v-if="trial===1" name="bower" :multi="poses"/>
  <Life v-if="trial===2" name="vine" :multi="poses"/>
  <button v-for="(name,j) in tabs" role="tab" :key="j" :id="uid+'tab'+j" :aria-controls="uid" :aria-selected="v.page===j" :tabindex="v.page===j?0:-1" @pointerenter="e=>{if(e.pointerType==='mouse')live=j}" @pointerleave="live=-1;pressed=-1" @pointerdown="pressed=j" @pointerup="pressed=-1" @pointercancel="pressed=-1" @click="tab(j)">
   <Life v-if="trial===3" name="blossom" :pose="poses[j]"/>
   <span>{{name}}</span>
  </button>
 </div>
 <small role="tabpanel" :key="v.page" :id="uid" :aria-labelledby="uid+'tab'+v.page">{{['松涛、红枫、竹影','玉兰、山茶、白梅','荷叶、睡莲、游鱼'][v.page]}}</small>
</div>
<div v-else-if="i===11" class="b-tree" :class="{opened:v.open}" @keydown.esc="e=>{if(v.open){e.preventDefault();e.stopPropagation();fold()}}" @keydown.left.stop.prevent="fold" @keydown.right.stop.prevent="v.open=true">
 <Bamboo :open="v.open" :page="v.page" :tip="tip" :focus="focusRow" :held="pressing"/>
 <button ref="summary" class="b-summary" :aria-expanded="v.open" :aria-controls="uid" v-on="rowEvents(0)" @click="unfold" @keydown.down.stop.prevent="v.open=true;nextTick(()=>branch.querySelectorAll('button')[v.page].focus())"><strong>山居日记</strong><small v-if="!v.open">{{documents[v.page]}}</small><Chev :dir="v.open?'down':''"/></button>
 <div class="b-reveal" :class="{shown:v.open}" :inert="!v.open" :id="uid">
  <div ref="branch" @keydown="e=>{if(!e.key.startsWith('Arrow')||['ArrowUp','ArrowDown'].includes(e.key))arrow(e,3,v.page,j=>{v.page=j;branch.querySelectorAll('button')[j].focus()})}">
   <button v-for="(doc,j) in documents" :key="doc" :aria-current="v.page===j?'page':null" v-on="rowEvents(j+1)" @click="v.page=j">
    {{doc}}<small>{{v.page===j?['雨打芭蕉','泉水正沸','一弯新月'][j]:'0'+(j+1)}}</small></button>
  </div>
 </div>
</div>
<button v-else-if="i===12" role="switch" aria-label="夜间模式" :aria-checked="selectedNight" class="b-theme" @pointerdown="held=true" @pointerup="held=false" @pointerleave="held=false" @pointercancel="held=false" @click="changeNight(!selectedNight,$event.currentTarget)">
 <span class="b-sky">
   <i :style="lightStyle" :class="{held}"><Relief kind="lunar" :z="arc"/></i>
   <Life name="shade" :pose=".65" direct/>
 </span>
 <span><strong>{{labelNight?'夜色':'白昼'}}</strong><small>切换至{{labelNight?'白昼':'夜色'}}</small></span>
</button>
<div v-else-if="i===13" class="b-drawer" :class="'shape-'+form" @keydown="menuKey">
 <div ref="menuRoot" class="b-menu" :id="uid" :inert="!v.open" :style="form===3?{}:{opacity:clamp((edge-.55)/.45),transform:'translateX('+(-42*(1-edge))+'px)'}">
  <button v-for="(name,j) in menu" :key="name" :aria-current="v.page===j?'page':null" @click="choose(j,$event)" :style="mistMenu(j)">{{name}}</button>
 </div>
 <button class="b-mist" :aria-expanded="v.open" :aria-controls="uid" aria-label="拨开雾，切换侧栏" v-on="slide" @click="open(!v.open)">
  <span class="b-veil" :style="drawerStyle">
   <span class="b-clearing">
    <span v-for="{j,weight} in views" :key="j" class="b-bank" :style="{opacity:weight}">
     <Ink :page="j" :open="edge" mist/>
    </span>
   </span>
   <Life v-if="s.branches" name="bamboo"/>
  </span>
  <span class="b-handle" :style="form===3?{right:(13+25*edge)+'%'}:{}"><Chev dir="left" :style="{rotate:180*edge+'deg'}"/>{{v.open?'收起侧栏':'拨开雾'}}</span>
  <strong aria-live="polite" :style="form===3?{right:34*edge+'%'}:{}">{{menu[v.page]}}</strong>
 </button>
</div>
<button v-else class="b-rain" v-on="draw" aria-label="下拉或点击刷新" :aria-busy="busy" @click="refresh">
 <span class="b-roof">
  <Life name="eave"/>
  <Relief class="b-drop" kind="drips" :pour="pour" :z="pull" :impact="impact" :node="version" :page="falling"/>
  <svg class="b-drop" aria-hidden="true" viewBox="0 0 184 106">
   <g :transform="'translate('+runnel(pour)+')'" stroke="var(--wave)" fill="none">
    <path d="M-2.5 0Q0 1.8 2.5 0" stroke-width=".67"/>
    <g v-if="impact>0" :opacity="1-impact">
      <ellipse cy="49" :rx="43*Math.sqrt(impact)" :ry="6*Math.sqrt(impact)" stroke-width="1.17"/>
      <ellipse cy="49" :rx="27*impact" :ry="4*impact" stroke-width=".6"/>
    </g>
    <g v-else-if="progress>0||busy" :opacity="busy?.61:.3+.7*progress">
      <ellipse cy="49" :rx="6+(busy?1-falling:progress)*10" :ry=".77+(busy?1-falling:progress)*1.56" stroke-width=".87"/>
      <ellipse v-if="progress===1&&!busy" cy="49" rx="23" ry="3.6" stroke-width=".63"/>
    </g>
   </g>
  </svg>
  <Life class="b-lens" name="rainLens" direct plain :pose="lensPose" :style="lensStyle"/>
 </span>
 <span class="b-rain-copy" :class="{ready:progress===1||updated}" aria-live="polite"><strong :key="v.page">{{drops[v.page%drops.length]}}</strong>
  <small>{{label}}<span v-if="!busy&&progress>.01&&progress<1" aria-hidden="true"> · {{readout}}%</span><Chev v-else-if="!busy&&!updated" :dir="progress===1?'up':'down'"/></small>
 </span>
</button>
</template>

<script>
let scaleObserver
function needsScale(){
 const probe=document.createElement('div')
 probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;zoom:2;width:20px;height:1px'
 document.body.append(probe)
 const unscaled=probe.getBoundingClientRect().width<30
 probe.remove()
 return unscaled
}
const needsVisualScale=needsScale()
</script>
<script setup>
import {inject,ref,computed,watch,nextTick,onUnmounted} from 'vue'
import {Toggle,RadioGroupRoot,RadioGroupItem} from 'reka-ui'
import FanFold from './FanFold.vue'
import Plant from './Plant.vue'
import sets from 'gallery-modules'
import Motion from './Motion.vue'
import Icon from './Icon.vue'
import {selectedNight,state as s,animate,pointer,design,changeNight,linked,focusFromPointer} from './common.js'
const vFit={
 mounted(el){
   if(!needsVisualScale)return
   el.classList.add('visual-scale')
   el.style.setProperty('--half-size',el.offsetHeight/2+'px')
   scaleObserver??=new ResizeObserver(rows=>{
     // The scene also has an observer for annotation coordinates. Let that
     // finish measuring before changing the space around the specimen.
     requestAnimationFrame(()=>{
       for(const {target,contentRect} of rows){
         if(target.isConnected)target.style.setProperty('--half-size',contentRect.height/2+'px')
       }
     })
   })
   scaleObserver.observe(el)
 },
 beforeUnmount(el){scaleObserver?.unobserve(el)}
}
const reviewer=inject('jtNotes',null)
const props=defineProps({item:Object,large:Boolean,hideHeading:Boolean})
const id=props.item.id,root=ref(null),hover=ref(-1),lean=ref([0,0]),pressed=ref(false),moving=ref(false)
const variant=design(id)
const study=linked(id)
const touching=ref(-1)
const heads=computed(()=>[0,1,2].map(i=>isPicked('rose',i)?(touching.value===i?.85:1):touching.value===i?.29:hover.value===i?.48:0))
function touchKey(event,i){
 if(!event.repeat&&[' ','Enter'].includes(event.key))touching.value=i
}
let gesture,suppress=false
function grasp(e){
 if(!e.isPrimary||e.button!==0)return
 suppress=false
 gesture={pointer:e.pointerId,start:e.clientX,original:id==='rose'?s.rose:s.page,rail:e.currentTarget,moved:false}
}
function trace(e){
 if(!gesture||gesture.pointer!==e.pointerId)return
 if(!gesture.moved){
  if(Math.abs(e.clientX-gesture.start)<4)return
  gesture.moved=true
  gesture.rail.setPointerCapture(e.pointerId)
 }
 const els=[...gesture.rail.querySelectorAll(id==='pond'?'.number':'[role=radio]')]
 const distance=b=>{const r=b.getBoundingClientRect();return Math.abs(e.clientX-r.left-r.width/2)}
 const index=els.indexOf(els.reduce((m,b)=>distance(b)<distance(m)?b:m))
 if(id==='rose'){s.rose=String(index);touching.value=index}
 else goPage(index+1)
}
function release(e){
 if(!gesture||gesture.pointer!==e.pointerId)return
 touching.value=-1
 if(gesture.moved){
   suppress=true
   const target=gesture.rail.querySelector(id==='pond'?'[aria-current]':'[aria-checked=true]')
   if(target)focusFromPointer(target)
 }
 gesture=null
}
function settled(e){if(suppress&&e.detail){e.stopPropagation();e.preventDefault();suppress=false}}
function withdraw(){
 touching.value=-1
 if(!gesture)return
 if(gesture.moved){
   if(id==='pond')s.page=gesture.original
   else s.rose=gesture.original
   suppress=true
 }
 gesture=null
}
function escapeDrag(e){
 if(e.key==='Escape'&&gesture){e.stopPropagation();e.preventDefault();withdraw()}
}
if(id==='pond'||id==='rose'){
 window.addEventListener('keydown',escapeDrag,true)
 window.addEventListener('blur',withdraw)
 window.addEventListener('pointerup',release)
 onUnmounted(()=>{
   window.removeEventListener('keydown',escapeDrag,true)
   window.removeEventListener('blur',withdraw)
   window.removeEventListener('pointerup',release)
 })
}
function goPage(i,focus=false){
 if(i<1||i>5)return
 s.page=i
 if(focus)nextTick(()=>root.value?.querySelector('[aria-current]')?.focus({preventScroll:true}))
}

function activateFlower(e){if(!e.repeat&&[' ','Enter'].includes(e.key))pressed.value=true}
const name=key=>key+(s.branches?'Twig':'')
const flowerPose=computed(()=>id==='moon'?[pressed.value?(s.moon?.88:.11):s.moon?1:hover.value>=0?.072:0]:[pressed.value?.54:hover.value>=0?1:.89])
const isPicked=(key,i)=>s[key]===String(i)
const segmentPose=computed(()=>[0,1,2].map(i=>isPicked('pick',i)?1:hover.value===i?.41:.014))
function approach(e,index=0){
 if(!pointer.matches||e.pointerType!=='mouse'||s.still)return
 hover.value=index
 if(id==='camellia'){
   const r=e.currentTarget.getBoundingClientRect()
   lean.value=[((e.clientX-r.x)/r.width-.5)*.31,(.5-(e.clientY-r.y)/r.height)*.23]
 }
}
function leave(){hover.value=-1;pressed.value=false;lean.value=[0,0]}
let timer
function clean(){
 touching.value=-1;gesture=null;suppress=false;clearTimeout(timer);leave();moving.value=false
 root.value?.querySelectorAll('.ripple').forEach(x=>x.remove())
}
function flash(el){
 if(!el||s.still)return
 el.getAnimations().filter(a=>a.id==='pick').forEach(a=>a.cancel())
 const motion=animate(el,[{translate:'0 1.8px',opacity:.65},{translate:'0 0',opacity:1}],320)
 if(motion)motion.id='pick'
}
const valid=()=>root.value&&!s.still&&(s.zoom===null||props.large)
if(id==='camellia')watch(()=>s.night,v=>{
 if(!valid())return
 const art=root.value.querySelector('.floret')
   if(variant===1&&!s.branches){
     art.getAnimations().forEach(anim=>anim.cancel())
     animate(art,[{rotate:'0deg'},{rotate:v?'-7deg':'7deg',offset:.4},{rotate:'0deg'}],1290,{easing:'ease-in-out'})
   }
   if(variant===2)animate(art,[{transform:'rotateY(-85deg)'},{transform:'rotateY(0deg)'}],560)
   if(variant===3)animate(art,[{opacity:.2,scale:'.86'},{opacity:1,scale:'1'}],360)
})
if(id==='rose'||id==='trio')watch(()=>id==='rose'?s.rose:s.pick,async v=>{
 if(!valid())return
 await nextTick()
 const el=root.value?.querySelectorAll('[role=radio]')[Number(v)]
 if(id==='rose')flash(el?.querySelector('.phaseLabel'))
 else flash(el?.querySelector('span'))
})
if(id==='pond')watch(()=>s.page,async n=>{
 if(!valid())return
 moving.value=true
 clearTimeout(timer);timer=setTimeout(()=>moving.value=false,112*(s.slow?2.5:1))
 await nextTick()
 const el=root.value?.querySelectorAll('.number')[n-1]
 if(!el)return
 for(const r of root.value.querySelectorAll('.ripple:not(.spent)')){
   r.classList.add('spent')
   r.animate([{opacity:getComputedStyle(r).opacity},{opacity:0}],{duration:156,fill:'both'}).onfinish=()=>r.remove()
 }
 for(let i=0;i<2;i++){
   const ring=el.appendChild(document.createElement('i'))
   ring.className='ripple'
   const fx=animate(ring,[{scale:'.44',opacity:0},{opacity:.56,offset:.18},{scale:'2.04',opacity:0}],750,{fill:'both',delay:i*117*(s.slow?2.5:1)})
   fx.onfinish=()=>ring.remove()
 }
})
watch(()=>[s.reset,s.still],clean)
onUnmounted(clean)
</script>
<template>
 <article ref="root" :class="['specimen',item.family==='g'?'morph-item':id,{large}]" :aria-label="item.title" :data-id="item.id" :data-study="variant">
  <div v-if="!large&&!hideHeading" class="heading">
   <span class="no" :class="{alternate:item.parent}">{{String(item.n).padStart(2,"0")}}</span><h2>{{item.parent?item.plant:item.title}}</h2>
   <button v-if="reviewer" class="scribble" :class="{written:reviewer.count(item)}" :aria-label="'批注'+item.title" @click="reviewer.open(item)"><Icon name="pencil"/><small v-if="reviewer.count(item)">{{reviewer.count(item)}}</small></button>
   <button class="expand" :aria-label="'放大'+item.title" @click="s.zoom=item.index"><Icon name="open"/></button>
  </div>
  <div class="scene">
   <div v-fit class="example" :key="Number(s.branches)" :inert="s.disabled" :aria-disabled="s.disabled">
    <component v-if="item.family" :is="sets[item.family]" :item="item" :large="large"/>
    <Toggle v-else-if="id==='moon'||id==='camellia'" class="bloom" :aria-label="id==='moon'?'收藏':'夜间模式'"
     :model-value="id==='moon'?s.moon:selectedNight" @update:model-value="v=>{if(id==='moon')s.moon=v;else changeNight(v,root.querySelector('.bloom'))}"
     @pointermove="approach($event)" @pointerleave="leave" @keydown="activateFlower" @blur="leave" @keyup="pressed=false" @pointerdown="pressed=true" @pointerup="pressed=false" @pointercancel="leave">
     <span v-if="id==='moon'&&variant===2" class="ribbon"><Icon name="mark"/></span>
     <span v-if="id==='camellia'&&variant===3" class="orbit"><Icon name="sun"/><i></i><Icon name="moon"/></span>
     <span class="floret">
      <Plant :name="name(id)" :pose="flowerPose" :lean="lean" :large="large"/>
     </span>
     <span class="caption" v-if="id==='moon'"><Icon v-if="variant!==2" :name="s.moon?'check':'mark'"/>{{s.moon?'已收藏':'收藏'}}</span>
     <span v-else-if="variant===2" class="twilight"><span :class="{lit:!s.night}">日间</span><span :class="{lit:s.night}">夜间</span></span>
     <span class="caption" v-else-if="variant===1"><Icon :name="s.night?'moon':'sun'"/>{{s.night?'夜间':'日间'}}</span>
    </Toggle>
    <Motion v-else-if="['dew','rail','slider'].includes(id)" :id="id" :large="large"/>
    <RadioGroupRoot v-else-if="id==='trio'" v-model="s.pick" class="segment" orientation="horizontal" aria-label="时间范围">
      <span class="chosen" :style="{transform:'translateX('+Number(s.pick)*100+'%)'}"></span>
      <Plant :name="name('trio')" :pose="segmentPose" :large="large"/>
      <RadioGroupItem v-for="(v,i) in ['今天','本周','本月']" :key="v" :value="String(i)" @pointermove="approach($event,i)" @pointerleave="leave"><span>{{v}}</span></RadioGroupItem>
    </RadioGroupRoot>
    <RadioGroupRoot v-else-if="id==='rose'" v-model="s.rose" :class="'cards stage design'+study" orientation="horizontal" aria-label="月季花期"
      @pointerdown="grasp" @pointermove="trace" @pointerup="release" @pointercancel="withdraw" @click.capture="settled">
     <Plant v-if="study===1" :name="name('raceme')" :pose="heads" :large="large"/>
     <span v-if="study===2" class="evolving" @click="s.rose=String((+s.rose+1)%3)">
       <Plant :name="name('rose')" :pose="[[0,.36,.99][+s.rose]]" :large="large"/>
     </span>
     <RadioGroupItem v-for="(v,i) in ['花苞','初开','盛放']" :key="v" :value="String(i)"
       @pointerdown.left="touching=i" @keydown="touchKey($event,i)" @keyup="touching=-1" @blur="touching=-1"
       @pointermove="approach($event,i)" @pointerleave="leave">
      <span v-if="study===3" class="phase">
       <Plant :name="name(i===0?'rosebud':'rose')" :large="large" :pose="[isPicked('rose',i)?[1,.32,1][i]:hover===i?.18:0]"/>
      </span>
      <span class="phaseLabel"><b v-if="study===1" class="viewMark" aria-hidden="true"></b>{{v}}</span>
     </RadioGroupItem>
    </RadioGroupRoot>
    <nav class="pages" :class="'poolStyle'+study" v-else-if="id==='pond'" aria-label="分页" @keydown.left.prevent="goPage(s.page-1,true)" @keydown.right.prevent="goPage(s.page+1,true)" @keydown.home.prevent="goPage(1,true)" @keydown.end.prevent="goPage(5,true)">
     <button aria-label="上一页" :disabled="s.page===1" @click="goPage(s.page-1)"><Icon name="prev"/></button>
     <div class="water" @pointerdown="grasp" @pointermove="trace" @pointerup="release" @pointercancel="withdraw" @click.capture="settled">
      <span class="wake" aria-hidden="true" :style="{'--where':s.page-1}"></span>
      <button v-for="i in 5" :key="i" class="number" :style="{'--index':i-1,'--turn':[-34,7,72,182,42][i-1]+'deg','--drift':[3,-2,2,-3,2][i-1]+'px'}" :aria-current="s.page===i?'page':undefined" :aria-label="'第'+i+'页'" @click="goPage(i)" @pointerenter="approach($event,i)" @pointerleave="leave">
       <span v-if="study!==3" class="pad" aria-hidden="true"><Plant :name="name('pad')" :large="large" :pose="[i===s.page?1:hover===i?.49:0]"/></span>
       <span v-if="study===3" class="poolBud"><Plant :name="name('pond')" :large="large" :pose="[i===s.page?1:hover===i?.46:.015]"/></span>
       <Transition name="lotus-recede">
       <span v-if="s.page===i && study!==3" class="poolFlower" aria-hidden="true">
        <Plant :name="name(study===2?'crown':'pond')" :pose="[moving?.02:1]" :large="large"/>
       </span>
       </Transition>
       <span class="floatingNumeral">{{i}}</span>
      </button>
     </div>
     <button aria-label="下一页" :disabled="s.page===5" @click="goPage(s.page+1)"><Icon name="next"/></button>
    </nav>
    <FanFold v-else :large="large"/>
   </div>
  </div>
 </article>
</template>

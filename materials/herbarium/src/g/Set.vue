<script setup>
import {focusVisible} from '../f/viewport.js'
import {computed,ref,watch,onBeforeUnmount,useId,nextTick} from 'vue'
import {state as s} from '../common.js'
import {options,initial,multi,binary} from './data.js'
import {follow} from './motion.js'
import {sat} from './forms.js'
import Surface from './Surface.vue'
import Fields from './Fields.vue'
const props=defineProps({item:Object,large:Boolean})
const id=props.item.id,prefix=id.slice(0,2),ui=useId(),labels=options[id]
if(id!=='09')s.values[id]??=initial(id)
const v=id==='09'?{
 get open(){return s.fold},set open(x){s.fold=x},
 body:'集合　西园南门\n出发　周六早上八点\n路线　沿蕨径走到湖边'
}:s.values[id]
const choice=multi.includes(id),flip=prefix==='05',fold=prefix==='09',check=prefix==='14'
const extra=id.startsWith('g')||id==='32a'||id==='43a'
const down=ref(false),hot=ref(false),drag=ref(null),root=ref(),pressed=ref(-1),over=ref(-1)
const pages=['山窗 · 夜里落了一场雨。','花径 · 石阶生出新苔。','水边 · 睡莲已开了。','长堤 · 柳絮浮在水面。','树下 · 小雀啄着果子。','山坳 · 溪声渐近。','石桥 · 燕子低低掠过。','竹院 · 茶刚刚沏好。','归途 · 月亮升了起来。']
const answers=['图书馆门前，白玉兰树下。','周六早八点，雨天顺延。','一本小册和一支铅笔。']
const count=computed(()=>v.picked?.filter(Boolean).length||0)
const aim=()=>{
 const f=drag.value??(binary(id)?+v.open:v.rating??v.index??0)
 const q=labels?.map((_,j)=>choice?+v.picked[j]:+(v.index===j))||[]
 if(id==='60a')for(let j=0;j<3;j++)q.push(+(over.value===j),+(pressed.value===j))
 if(id==='21a')for(let j=0;j<5;j++)q.push(sat(f-j))
 return [f,+hot.value,+down.value,id==='27a'?v.angle:f,...q]
}
const pose=follow(aim,()=>drag.value!=null||down.value&&(id==='21a'||id==='27a'),id)
const progress=computed(()=>sat(pose.value[0]))
const label=['关','开']
const status=computed(()=>binary(id)?(check?v.open?'已确认':'未确认':flip?v.open?'开':'关':v.open?'已打开':'已收起')+(id==='27a'?' · '+v.angle+'°':''):choice?labels.filter((_,i)=>v.picked[i]).join('、'):id==='21a'?v.rating+' 分':id==='57a'?'第 '+(v.index+1)+' 页':labels?.[v.index])
const grid=x=>({gridTemplateRows:sat(x)+'fr',opacity:sat(x*1.35)})
// The bud opens outwards from its narrow base. The paper follows
// the same progress, so reversing a gesture does not replay an entrance.
const spread=(t,origin)=>({
  transformOrigin:origin+'% 0',
  transform:'perspective(340px) rotateX('+(-62*(1-t))+'deg)',
  clipPath:'ellipse('+(129*t)+'% '+(156*t)+'% at '+origin+'% 0)'
})
function accordionKey(e,j){
 const k=({Home:0,End:2,ArrowUp:(j+2)%3,ArrowDown:(j+1)%3})[e.key]
 if(k===undefined||e.altKey||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 focusVisible(root.value.querySelectorAll('.g-accord button')[k])
}
const dragKind=flip||fold||['27a','57a','63a'].includes(id)
let start=null,blocked=false
function escapeDrag(e){
 if(e.key==='Escape'&&start){e.preventDefault();e.stopPropagation();end(true)}
}
function downAt(e){
 if(s.disabled||!e.isPrimary||e.button!==0)return
 down.value=true
 blocked=false
 if(!dragKind)return
 const el=e.currentTarget,rect=el.getBoundingClientRect()
 const extent=fold?Math.max(rect.width*.28,root.value.querySelector('.g-answer').scrollHeight*rect.width/el.offsetWidth):0
 start={el,pointer:e.pointerId,x:e.clientX,y:e.clientY,f:pose.value[0],angle:v.angle,w:rect.width,extent}
 window.addEventListener('keydown',escapeDrag,true)
 window.addEventListener('blur',reset)
 el.setPointerCapture(e.pointerId)
}
function move(e){
 if(!start||e.pointerId!==start.pointer)return
 const dy=e.clientY-start.y,dx=e.clientX-start.x
 const step=fold?dy:dx
 if(!blocked&&Math.abs(step)<4)return
 blocked=true
 const width=start.w
 if(id==='27a')v.angle=Math.round(start.angle+dx*270/width)
 else if(id==='57a')drag.value=Math.max(0,Math.min(pages.length-1,start.f-dx*2.35/width))
 else drag.value=sat(start.f+step/(fold?start.extent:width*(flip?.44:.63)))
}
function end(cancel,e){
 if(e&&start&&start.pointer!==e.pointerId)return
 down.value=false;pressed.value=-1
 if(!start)return
 window.removeEventListener('keydown',escapeDrag,true)
 window.removeEventListener('blur',reset)
 const old=start
 start=null
 if(cancel){blocked=true;if(id==='27a')v.angle=old.angle}
 else if(drag.value!=null){
   if(id==='57a')v.index=Math.round(drag.value)
   else v.open=drag.value>=.5
 }
 drag.value=null
 if(old.el.hasPointerCapture(old.pointer))old.el.releasePointerCapture(old.pointer)
}
function trigger(e){
 if(e.detail&&blocked){blocked=false;return}
 if(id==='57a')v.index=v.index===pages.length-1?v.index-1:v.index+1
 else v.open=!v.open
}
function arrows(e){
 if(e.key==='Escape'&&start){e.preventDefault();e.stopPropagation();end(true);return}
 const dir=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0
 if(id==='57a'&&['Home','End'].includes(e.key)){e.preventDefault();v.index=e.key==='Home'?0:pages.length-1;return}
 if(!dir)return
 if(id==='27a')v.angle=v.angle+dir*15
 else if(id==='57a')v.index=Math.max(0,Math.min(pages.length-1,v.index+dir))
 else if(flip||id==='63a')v.open=dir===1
 else return
 e.preventDefault()
}
function pick(j){
 if(choice)v.picked[j]=!v.picked[j]
 else v.index=id==='60a'&&v.index===j?-1:j
}
function chooseKey(e,j){
 if(choice||id==='60a')return
 const n=labels.length,k=({Home:0,End:n-1,ArrowRight:(j+1)%n,ArrowDown:(j+1)%n,ArrowLeft:(j+n-1)%n,ArrowUp:(j+n-1)%n})[e.key]
 if(k==null)return
 e.preventDefault()
 pick(k);root.value.querySelectorAll('.g-option')[k].focus()
}
function petiole(e){
 if(!e.detail){v.picked.fill(count.value!==4);return}
 const b=e.currentTarget.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
 if(Math.hypot(x,y)<b.width*.166)v.picked.fill(count.value!==4)
 else pick(+(x>0)+2*(y>0))
}
function reset(){end(true);hot.value=false}
watch(()=>[s.zoom,s.disabled],reset)
onBeforeUnmount(reset)
const angles=computed(()=>((v.angle%360)+360)%360)
</script>
<template>
 <Fields v-if="extra" :id="id" :large="large" :v="v"/>
 <div v-else ref="root" class="g-work sl" :data-note="status" :data-work="id" :style="{'--flow':progress}" @pointerenter="hot=$event.pointerType!=='touch'" @pointerleave="hot=false;if(!start)end(true)" @pointerdown="!dragKind&&downAt($event)" @pointerup="end(false,$event)" @pointercancel="end(true,$event)" @keydown="arrows" @keydown.space="down=true" @keyup="down=false" @focusin="hot=true" @focusout="!start&&reset()">
  <button v-if="flip||check" class="g-action" :class="{'g-drag':flip}" :role="flip?'switch':null" :aria-label="flip?'提醒':item.title" :aria-checked="flip?v.open:null" :aria-pressed="check?v.open:null"
    @pointerdown="flip&&downAt($event)" @pointermove="move" @lostpointercapture="start&&end(true,$event)" @click="trigger">
   <Surface :kind="id" :pose="pose" :large="large"/>
   <span v-if="check" class="g-confirm"><span :style="{opacity:progress,transform:'translateX('+((progress-1)*5)+'px)'}">已</span>确认</span>
   <span v-else class="g-layer"><span v-for="(text,j) in label" :aria-hidden="v.open!==!!j" :key="text" :style="{opacity:sat(j?(progress-.49)*2.1:1-2.1*progress),transform:'translateY('+((j-progress)*7)+'px)'}">{{text}}</span></span>
  </button>
  <div v-else-if="fold" class="g-fold">
    <button class="g-fold-head" :aria-expanded="v.open" :aria-controls="ui" :aria-label="id==='09'?'周六的散步计划':'花期有多久？'" @click="trigger" @pointerdown="blocked=false" @pointercancel="end(true)">
      <span class="g-query">{{id==='09'?'周六的散步计划':'花期有多久？'}}<i class="g-chevron" :style="{transform:'rotate('+(45+180*progress)+'deg)'}"/></span>
      <span class="g-reveal" :style="grid(progress)" :id="ui" :aria-hidden="!v.open"><span><span class="g-answer" :style="{transform:id==='09b'?'perspective(250px) rotateX('+(-69*(1-progress))+'deg)':'translateY('+((progress-1)*9)+'px)',clipPath:id==='09c'?'circle('+Math.max(0,(progress-.21)/.79)*136+'% at 82% 0)':null}">{{v.body}}</span></span></span>
      <span class="g-grip" @pointerdown.stop="downAt" @pointermove="move" @lostpointercapture="start&&end(true,$event)"><Surface :kind="id" :pose="pose" :large="large"/></span>
    </button>
  </div>
  <div v-else-if="id==='21a'" class="g-rating">
    <Surface :kind="id" :pose="pose" :large="large"/>
    <input type="range" min="0" max="5" step=".5" aria-label="评分" :aria-valuetext="v.rating+' 分'" v-model.number="v.rating"/>
    <output>{{v.rating.toFixed(1)}} 分</output>
  </div>
  <button v-else-if="id==='27a'" class="g-sample g-drag" @click="trigger" @pointerdown="downAt" @pointermove="move" @lostpointercapture="start&&end(true,$event)" :aria-pressed="v.open" aria-label="开合玉兰，左右旋转">
    <Surface :kind="id" :pose="pose" :large="large"/>
    <span>白玉兰　{{angles}}°</span>
  </button>
  <div v-else-if="id==='57a'" class="g-page">
    <button class="g-drag" aria-label="翻书" @click="trigger" @pointerdown="downAt" @pointermove="move" @lostpointercapture="start&&end(true,$event)">
      <Surface :kind="id" :pose="pose" :large="large"/>
      <span class="g-layer"><span v-for="(line,j) in pages" :key="j" :aria-hidden="v.index!==j" :style="{opacity:sat(1-Math.abs(j-pose[0])*1.14),transform:'rotateX('+(Math.min(1,Math.max(-1,j-pose[0]))*73)+'deg)'}">{{line}}</span></span>
    </button>

    <div class="g-row"><button aria-label="上一页" :disabled="!v.index" @click="v.index--">‹</button><label class="g-jump"><output>{{v.index+1}} / {{pages.length}}</output><i class="g-chevron"/><select aria-label="跳到页码" @keydown.stop v-model.number="v.index"><option v-for="(page,j) in pages" :value="j" :key="j">第 {{j+1}} 页　{{page.split(' · ')[0]}}</option></select></label><button aria-label="下一页" :disabled="v.index===pages.length-1" @click="v.index++">›</button></div>
  </div>
  <div v-else-if="id==='60a'" class="g-accord">
    <div v-for="(text,j) in labels" :key="j">
      <button @keydown="accordionKey($event,j)" :aria-expanded="v.index===j" :aria-controls="ui+j" @click="pick(j)" @pointerdown="pressed=j" @pointerenter="over=j" @pointerleave="over=-1" @focus="over=j" @blur="over=-1">
        <Surface :kind="id" :which="j" :pose="[pose[4+j],pose[7+j*2],pose[8+j*2],0]" :large="large"/>
        {{text}} <i class="g-chevron" :style="{transform:'rotate('+(45+180*pose[4+j])+'deg)'}"/>
      </button>
      <div :id="ui+j" class="g-reveal" :aria-hidden="v.index!==j" :style="grid(pose[4+j])"><div><p :style="spread(pose[4+j],18)">{{answers[j]}}</p></div></div>
    </div>
  </div>
  <button v-else-if="id==='61a'||id==='63a'" class="g-letter" :aria-label="id==='61a'?(v.open?'收起玉兰来信':'玉兰来信'):v.open?'山茶，返回谜面':'冬日绽红，叶厚如革，查看答案'" :class="{'g-drag':id==='63a'}" :aria-expanded="v.open" @click="trigger" @pointerdown="id==='63a'&&downAt($event)" @pointermove="move" @lostpointercapture="start&&end(true,$event)">
   <Surface :kind="id" :pose="pose" :large="large"/>
   <span v-if="id==='61a'" class="g-title">玉兰来信<i class="g-chevron" :style="{transform:'rotate('+(45+180*progress)+'deg)'}"/></span>
   <span v-else class="g-mystery">
    <span :style="{opacity:sat(1-progress*2),transform:'rotateX('+(-69*progress)+'deg)'}">冬日绽红，叶厚如革。猜一猜</span>
    <span class="g-result" :aria-hidden="!v.open" :style="{opacity:Math.max(0,2*progress-1),clipPath:'inset(0 '+(100-100*progress)+'% 0 0)'}">山茶<small>山茶科</small><em>Camellia japonica</em></span>
    <span :style="{opacity:sat(2*progress-1)}" class="g-back">返回谜面</span>
   </span>
   <span v-if="id==='61a'" class="g-reveal" :style="grid(progress)" :aria-hidden="!v.open"><span><span class="g-words" :style="spread(progress,50)">你说要等第一朵花开。今早我推开窗，玉兰已经高过屋檐了。</span></span></span>
  </button>
  <div v-else-if="id==='59a'" class="g-clover" role="group" aria-label="兴趣">
    <button class="g-all" role="checkbox" :aria-checked="count===4?true:count?'mixed':false" aria-label="全选" @click="petiole">
      <Surface :kind="id" :pose="pose" :large="large"/>
    </button>
    <button v-for="(item,j) in labels" :key="item" role="checkbox" :aria-checked="v.picked[j]" @click="pick(j)">{{item}}</button>
  </div>
  <div v-else class="g-choices" :role="choice?'group':id==='08a'?'navigation':'radiogroup'" :aria-label="item.title">
   <Surface :kind="id" :pose="pose" :large="large"/>
   <div class="g-targets">
    <button class="g-option" v-for="(text,j) in labels" :key="text" :role="choice?'checkbox':id==='08a'?null:'radio'" :aria-checked="choice?v.picked[j]:id==='08a'?null:j===v.index" :aria-current="id==='08a'&&v.index===j?'page':null" :tabindex="choice||v.index===j?0:-1" @click="pick(j)" @keydown="chooseKey($event,j)">
      <span :style="{transform:'translateY('+(-2*pose[4+j])+'px)'}">{{text}}</span>

    </button>
   </div>
  </div>
 </div>
</template>

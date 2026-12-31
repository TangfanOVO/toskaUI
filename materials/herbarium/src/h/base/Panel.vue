<script setup>
import {computed,ref,onMounted,watch,onBeforeUnmount,useId} from 'vue'
import {state as s} from '../../common.js'
import {AspectRatio,Separator,Label,FieldRoot,FieldLabel,FieldControl,FieldDescription} from 'reka-ui'
import Icon from '../../Icon.vue'
import Mesh from '../Mesh.vue'
import PetalReveal from '../PetalReveal.vue'
import {paperMotion} from '../paperMotion.js'
import Mail from './Mail.vue'
import {follow} from '../../g/motion.js'
import {sat} from '../../g/forms.js'
import {rush,gallery,whisper,unfurl,ear,plumView,plume,specimens} from './models.js'
const p=defineProps({id:String,v:Object,large:Boolean})
const {id,v}=p,uid=useId(),hot=ref(false),down=ref(false),focus=ref(false),dirty=ref(false)
const letters=['过桥以后，溪流就慢了。','沿着水声，走进一片杉林。','石头缝里长着一株小小的蕨。','叶背有光，像沾了一层盐。','三步之外，水浅得看见沙。','一只白鹭收起了翅膀。','在溪湾坐了一会儿。','回头时，山影已漫过来。','来时的脚印留在对岸。']
const viewport=ref(),drag=ref(false),x=ref(0),y=ref(0),free=ref(0),ratio=[1,4/3,16/9]
const active=ref(-1),open=ref(false),typing=ref(false)
const {progress:unfurlList,motion:petals}=id==='43b'?paperMotion(()=>open.value,490,365):{}
const choices=['白梅','白玉兰','白山茶','白玫瑰','白睡莲','白芍药','月季','樱花','晚香玉','昙花','荷花','铃兰','桂花']
const options=computed(()=>choices.filter(t=>t.includes(v.text.trim())&&t!==v.text.trim()).slice(0,4))
// Hold the current list while the paper folds back. A selection also
// changes the query, but shouldn't flash a fresh set of options on exit.
const paper=ref({rows:[],query:''})
if(id==='43b')watch(()=>[open.value,v.text],([shown])=>{
 if(shown)paper.value={rows:options.value,query:v.text}
},{immediate:true})
const length=computed(()=>Array.from((v.name||'').trim()).length)
const invalid=computed(()=>dirty.value&&length.value<2)
// Keep an unwrapped angle for the spring, but expose a bounded page to
// callers. Crossing the seam must never travel through all the other pages.
const count=specimens.length,wrap=n=>((n%count)+count)%count
const loop=ref(v.page??0)
if(id==='47a')watch(()=>v.page,n=>{
 const from=drag.value?free.value:loop.value
 loop.value=n+count*Math.round((from-n)/count)
},{flush:'sync'})
const aim=()=>{
 if(id==='42a')return [v.progress,+down.value,+hot.value]
 if(id==='43b')return [+focus.value,choices.includes(v.text)?1:Math.min(.76,Array.from(v.text).length*.16),active.value<0?0:(active.value+1)/4]
 if(id==='47a')return [drag.value?free.value:loop.value,+down.value]
 if(id==='99')return [invalid.value?.09:length.value>=2?.76+.24*length.value/12:focus.value?.45+.15*length.value:.19,+invalid.value,+down.value]
 if(id==='101')return [+focus.value,+down.value,v.place?.38+.62*Math.min(1,Array.from(v.place).length/9):0]
 if(id==='102')return [v.frame/2,+hot.value,v.x,v.y]
 return [+v.vertical,+hot.value]
}
const pose=follow(aim,()=>drag.value||id==='42a',id)
const visiblePage=computed(()=>wrap(Math.round(pose.value[0])))
let syncedTop,resize
function syncScroll(){
 const el=viewport.value
 if(!el||id!=='42a')return
 const top=(el.scrollHeight-el.clientHeight)*v.progress
 if(Math.abs(el.scrollTop-top)>.05){el.scrollTop=top;syncedTop=el.scrollTop}
}
function scrolled(){
 const e=viewport.value
 // Keep the requested fraction when the browser has rounded a synthetic scroll to a layout pixel.
 if(e.scrollTop===syncedTop)return
 syncedTop=undefined
 if(e.scrollHeight>e.clientHeight)v.progress=sat(e.scrollTop/(e.scrollHeight-e.clientHeight))
}
onMounted(()=>{
 if(id!=='42a')return
 syncScroll()
 resize=new ResizeObserver(syncScroll)
 resize.observe(viewport.value)
 resize.observe(viewport.value.lastElementChild)
})
onBeforeUnmount(()=>resize?.disconnect())
watch(()=>[v.progress,s.zoom],syncScroll,{flush:'post'})
function suggest(){open.value=true;active.value=-1}
function close(){open.value=false;active.value=-1}
function choose(i){
 if(options.value[i])v.text=options.value[i]
 close()
}
function key(e){
 if(e.isComposing||typing.value)return
 const n=options.value.length
 if(['ArrowDown','ArrowUp'].includes(e.key)&&n){
  e.preventDefault()
  open.value=true
  active.value=active.value===-1?(e.key==='ArrowDown'?0:n-1):(active.value+(e.key==='ArrowDown'?1:-1)+n)%n
 }else if(e.key==='Escape'&&open.value){e.preventDefault();e.stopPropagation();close()}
 else if(e.key==='Enter'){e.preventDefault();choose(active.value)}
}
let start,velocity=0,time,prev,dist
function press(e){
 if(!e.isPrimary||e.button!==0)return
 const el=e.currentTarget,b=el.getBoundingClientRect()
 el.setPointerCapture(e.pointerId)
 x.value=e.clientX;y.value=e.clientY
 velocity=0;time=e.timeStamp;prev=x.value;dist=b.width
 start={x:v.x,y:v.y,index:pose.value[0],page:v.page,progress:v.progress}
 free.value=pose.value[0]
 drag.value=down.value=true
 if(id==='42a')move(e)
}
function move(e){
 if(!drag.value||!e.currentTarget.hasPointerCapture(e.pointerId))return
 const dx=(e.clientX-x.value)/dist,b=e.currentTarget.getBoundingClientRect()
 if(id==='42a')v.progress=sat(((e.clientY-b.y)/b.height-.112)/.776)
 if(id==='47a'){
  const raw=start.index-dx*2.35
  free.value=raw
  velocity=.42*velocity+.58*(prev-e.clientX)/dist*2350/Math.max(10,e.timeStamp-time)
  prev=e.clientX;time=e.timeStamp
 }
 if(id==='102'){v.x=sat(start.x-dx*2);v.y=sat(start.y-(e.clientY-y.value)/b.height*2)}
}
const step=n=>v.page=wrap(n)
function release(e,cancel=false){
 if(!drag.value)return
 if(cancel){
  if(id==='42a')v.progress=start.progress
  if(id==='102'){v.x=start.x;v.y=start.y}
 }else if(id==='47a'){
  if(Math.abs(e.clientX-x.value)<4){
   const b=e.currentTarget.getBoundingClientRect()
   step(v.page+((e.clientX-b.left)/b.width<.36?-1:1))
  }else step(Math.round(free.value+(e.timeStamp-time>130?0:Math.max(-.84,Math.min(.84,velocity*.16)))))
 }
 drag.value=down.value=false
}
const gesture={pointerdown:press,pointermove:move,pointerup:release,pointercancel:e=>release(e,true),lostpointercapture:e=>release(e,true)}
watch(()=>[s.disabled,s.zoom],()=>{close();down.value=hot.value=false;if(drag.value)release(null,true)})
function adjust(e){
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home'].includes(e.key))return
 e.preventDefault()
 if(e.key==='Home'){v.x=.5;v.y=.5}
 else if(e.key==='ArrowUp'||e.key==='ArrowDown')v.y=sat(v.y+(e.key==='ArrowUp'?-.1:.1))
 else v.x=sat(v.x+(e.key==='ArrowLeft'?-.1:.1))
}
</script>
<template>
<section v-if="id==='42a'" class="h-b-stream">
 <div ref="viewport" role="region" aria-label="沿溪读札" :id="uid" tabindex="0" @scroll="scrolled">
  <h3>沿溪读札</h3><p v-for="line in letters" :key="line">{{line}}</p>
 </div>
 <div role="scrollbar" :aria-controls="uid" aria-label="阅读进度" tabindex="0" aria-orientation="vertical" :aria-valuenow="Math.round(v.progress*100)"
  @keydown.down.prevent="v.progress=sat(v.progress+.1)" @keydown.up.prevent="v.progress=sat(v.progress-.1)" @keydown.page-up.prevent="v.progress=sat(v.progress-.5)" @keydown.page-down.prevent="v.progress=sat(v.progress+.5)" @keydown.home.prevent="v.progress=0" @keydown.end.prevent="v.progress=1"
  v-on="gesture" @pointerenter="hot=true" @pointerleave="hot=false"><Mesh :w="40" :h="144" :draw="rush" :pose="pose" :large="large"/></div>
</section>
<div v-else-if="id==='43b'" class="h-b-suggest">
 <label :for="uid">花名</label>
 <div class="h-b-input"><Mesh :w="48" :h="48" :draw="whisper" :pose="pose" :large="large"/>
  <input :id="uid" role="combobox" aria-autocomplete="list" :aria-expanded="open" :aria-controls="uid+'-menu'" :aria-activedescendant="active>=0?uid+'-'+active:null" maxlength="40"
   v-model="v.text" placeholder="试试输入「白」" autocomplete="off" @focus="focus=true;suggest()" @click="suggest" @blur="focus=false;close()" @input="suggest" @keydown="key" @compositionstart="typing=true" @compositionend="typing=false;suggest()">
  <button v-if="v.text" aria-label="清空花名" @mousedown.prevent @click="v.text='';$event.currentTarget.previousElementSibling.focus();suggest()"><Icon name="close"/></button></div>
 <PetalReveal v-show="open||unfurlList>0" class="h-b-list" :motion="petals" :inert="!open" :aria-hidden="!open">
 <div :id="uid+'-menu'" role="listbox" aria-label="花名建议" class="h-b-menu" :style="{height:(12+38*Math.max(1,paper.rows.length))+'px'}">
  <TransitionGroup name="h-b-match">
  <div v-for="(t,i) in paper.rows" :id="uid+'-'+i" :key="t" role="option" :aria-selected="i===active" @pointermove="active=i" @mousedown.prevent @click="choose(i)">{{t}}<Icon name="next"/></div>
  <small key="custom" v-if="!paper.rows.length">保留「{{paper.query}}」</small>
  </TransitionGroup>
 </div></PetalReveal>
 <small>可选建议，也可自己填写</small>
</div>
<section v-else-if="id==='47a'" class="h-b-gallery" tabindex="0" aria-roledescription="轮播" aria-label="花事小卷" @keydown.left.prevent="step(v.page-1)" @keydown.right.prevent="step(v.page+1)" @keydown.home.prevent="step(0)" @keydown.end.prevent="step(count-1)">
 <div class="h-b-rail" v-on="gesture"><Mesh :w="280" :h="128" :pose="pose" :draw="gallery" :large="large"/></div>
 <div class="h-b-controls">
  <button aria-label="上一幅" @click="step(v.page-1)"><Icon name="prev"/></button>
  <span aria-live="polite"><Transition name="h-b-word"><span class="h-b-caption" :key="visiblePage"><b>{{specimens[visiblePage]}}</b><small>{{String(visiblePage+1).padStart(2,'0')}} / {{String(count).padStart(2,'0')}}</small></span></Transition></span>
  <button aria-label="下一幅" @click="step(v.page+1)"><Icon name="next"/></button>
 </div>
</section>
<FieldRoot v-else-if="id==='99'" name="specimen" required :invalid="invalid" class="h-b-field">
 <FieldLabel>标本名</FieldLabel>
 <div class="h-b-input">
 <FieldControl v-model="v.name" placeholder="给标本取名" maxlength="12" @focus="focus=true" @pointerdown="down=true" @pointerup="down=false" @pointerleave="down=false" @pointercancel="down=false" @blur="dirty=true;focus=false" @keydown.enter="dirty=true"/>
 <Mesh :w="64" :h="64" :large="large" :draw="unfurl" :pose="pose"/>
 </div>
 <FieldDescription aria-live="polite"><span :class="{'h-b-warn':invalid}">{{invalid?'至少写两个字':length>=2?'名称可用':'请写 2 到 12 个字'}}</span><small>{{length}} / 12</small></FieldDescription>
</FieldRoot>
<Mail v-else-if="id==='100'" :v="v" :large="large"/>
<div v-else-if="id==='101'" class="h-b-label">
 <Label :for="uid" @pointerdown="down=true" @pointerleave="down=false" @pointerup="down=false" @pointercancel="down=false">
  <Mesh :w="52" :h="42" :draw="ear" :pose="pose" :large="large"/>采集地
 </Label>
 <input :id="uid" maxlength="30" @focus="focus=true" @blur="focus=false" v-model="v.place" placeholder="轻点左侧标签">
</div>
<div v-else-if="id==='102'" class="h-b-scape">
 <div><AspectRatio :ratio="ratio[v.frame]" class="h-b-view" tabindex="0" role="group" aria-label="拖动取景，方向键微调，Home 居中" @keydown="adjust" @pointerenter="hot=true" @pointerleave="hot=false" v-on="gesture">
  <Mesh :w="260" :h="240" :pose="pose" :draw="plumView" :large="large"/>
 </AspectRatio></div>
 <div class="h-b-controls"><button v-for="(name,i) in ['1 : 1','4 : 3','16 : 9']" :key="name" :aria-pressed="v.frame===i" @click="v.frame=i">{{name}}</button></div>
</div>
<div v-else class="h-b-verse">
 <div class="h-b-pair" :style="{'--turn':pose[0]}">
  <p>飞鸟入林</p>
  <Separator :orientation="v.vertical?'vertical':'horizontal'" :decorative="false" @pointerenter="hot=true" @pointerleave="hot=false">
   <Mesh :w="112" :h="112" :draw="plume" :pose="pose" :large="large"/>
  </Separator>
  <p>暮色入水</p>
 </div>
 <div class="h-b-controls"><button v-for="(name,i) in ['分段','分栏']" :key="name" :aria-pressed="v.vertical===!!i" @click="v.vertical=!!i">{{name}}</button></div>
</div>
</template>

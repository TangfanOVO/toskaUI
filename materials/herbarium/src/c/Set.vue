<script setup>
import {computed,ref,onMounted,onBeforeUnmount,nextTick,watch} from 'vue'
import {state as s,animate} from '../common.js'
import Art from './Art.vue'
import Icon from '../Icon.vue'
import {usePen} from './pen.js'
import {sat,ease} from './ink.js'
import {nodes,ponds,flatStudy} from './connections.js'

const props=defineProps({item:Object,large:Boolean})
const {id,slot:n}=props.item
const hot=ref(false),down=ref(false),focus=ref(false),field=ref(null),list=ref(null)
const art=computed(()=>({n,large:props.large,hot:hot.value||focus.value,down:down.value}))
const start=()=>[
 {text:''},{on:false,text:''},{reply:'',seq:0},{done:0,seq:0},{text:'晚一点，去听雨。',state:0},
 {step:1},{who:0,log:[[],[]],pair:[false,false]},{here:0,mark:0,furthest:2},{q:'',top:0,hit:-1,seq:0},
 {text:'',time:'',saved:'',seq:0},{done:false,num:0,seq:0},{link:1,seq:0,pulse:0},
 {pages:[''],page:0,pulse:0},{idx:0,pulse:0},{read:false,open:false},{time:1,saved:-1},{page:0}
][n]
s.values[id]??=start()
const v=s.values[id]
// The live edge belongs to the tendril (36) or the bird's flight (55).
// Reversals keep the current phase, including while the field has focus.
const quote=ref(),replyId=id+(props.large?'_preview':'_card')+'_reply'
const disclosure=n===1||n===14
const expanded=()=>Boolean(n===1?v.on:v.open)
const run=ref(disclosure&&expanded()?1:0),incoming=ref(false)
if(disclosure){
 let frame
 watch([expanded,()=>s.still,()=>s.disabled,()=>s.slow],([on,still,disabled,slow])=>{
  cancelAnimationFrame(frame)
  const from=run.value,target=Number(on)
  if(n===14&&(from>.995||from<.53))incoming.value=!on
  if(still||disabled||from===target){run.value=target;return}
  const duration=(n===14?(on?1880:1210):620)*(slow?2.5:1),start=performance.now()
  function advance(now){
   const u=sat((now-start)/duration)
   run.value=on?Math.min(1,from+u):Math.max(0,from-u)
   if(run.value!==target)frame=requestAnimationFrame(advance)
  }
  frame=requestAnimationFrame(advance)
 })
 onBeforeUnmount(()=>cancelAnimationFrame(frame))
}
const vine=computed(()=>ease(run.value))
const answerFold=computed(()=>{
 const k=ease((run.value-.17)/.8)
 return {gridTemplateRows:k+'fr',clipPath:'inset(0 '+(100*(1-ease((run.value-.24)/.64)))+'% 0 0)'}
})
function leaveReply(e){
 if(!e.isComposing&&v.on){e.stopPropagation();v.on=false;quote.value?.focus({preventScroll:true})}
}
function callStyle(message){
 // Only one complete sentence at a time. A slow pass of the bird must
 // never splice the beginning of one sentence to the end of the next.
 const phase=(run.value-.103)/.31
 const k=message?ease((phase-.42)/.58):ease(1-phase/.42)
 return {visibility:k?'visible':'hidden',opacity:k,translate:'0 '+((message?6:-5)*(1-k))+'px'}
}
const seen=ref(Boolean(v.read))
function reminder(){
 if(!v.open)seen.value=v.read
 v.open=!v.open
 v.read=true
}
const active=()=>s.values[id]===v
const delay=(ms,fn,token=v.seq)=>setTimeout(()=>{if(active()&&token===v.seq)fn()},ms*(s.slow?2.5:1))
const stamp=()=>new Date().toTimeString().slice(0,8)
const pop=el=>animate(el,[{opacity:.4,translate:'0 3px'},{opacity:1,translate:'0'}],390)
function stop(){v.seq++;v.busy=false}
function answer(){
 if(v.busy){stop();v.reply='';return}
 v.reply='';v.seq++;v.busy=true
 const text='小满过后，梅子黄。'
 const put=()=>{
   v.reply+=text[v.reply.length]
   if(v.reply.length<text.length)delay(112,put)
   else v.busy=false
 }
 delay(1450,put)
}
// 在内存里实际分块读写样例。暂停后不把未完成的读取计入进度。
const total=128*1024
function transfer(){
 if(v.busy)return stop()
 if(v.done===total)v.done=0
 if(!v.done){
   v.target=new Uint8Array(total)
   const data=Uint8Array.from({length:total},(_,i)=>(i*113+i%53)%256)
   v.source=new Blob([data])
 }
 v.error='';v.busy=true
 const token=++v.seq
 const part=async()=>{
  const begin=v.done
  try{
   const chunk=await v.source.slice(begin,begin+4096).arrayBuffer()
   if(!active()||token!==v.seq)return
   v.target.set(new Uint8Array(chunk),begin)
   v.done+=chunk.byteLength
   if(v.done<total)delay(132,part,token)
   else v.busy=false
  } catch(e){
   if(active()&&token===v.seq){v.error='读取中断，请继续';v.busy=false}
  }
 }
 part()
}
function retry(){
 if(v.state===2){v.state=3;delay(305,()=>{v.state=0});return}
 if(!v.text.trim()||v.state%2===1)return
 v.state=1
 delay(640,()=>{v.copy=v.text;v.state=2})
}
function handoff(){
 const target=1-v.who
 v.log[target].push(stamp())
 v.who=target
}
const entries=[
 '沿着溪水往北走','石桥下有几尾青鱼','白鹭站在浅滩上','苔色没过了石阶','转弯是一丛野姜花','再往前就听见了海','柳荫里停着一条船','岸边的人在晒网','风吹开了半扇窗','一阵花香飘了出来'
]
const query=computed(()=>v.q?.trim()||'')
const searching=ref(false)
const found=computed(()=>entries.map((line,i)=>{
 const date='06.'+String(i+1).padStart(2,'0')
 const at=(date+line).indexOf(query.value),end=at+query.value.length
 const cut=(text,base)=>{
   const a=Math.max(0,at-base),b=Math.max(0,end-base)
   return [text.slice(0,a),text.slice(a,b),text.slice(b)]
 }
 return {date:cut(date,0),text:cut(line,date.length),i,at}
}).filter(o=>o.at!==-1))
const offset=ref(0),over=ref(-1),scrubbing=ref(false)
const selected=computed(()=>found.value.findIndex(row=>row.i===v.hit))
const mask=computed(()=>found.value.map(({i})=>({id:i,hit:v.hit===i})))
const searchPose=computed(()=>v.hit>=0?3:query.value?(found.value.length?2:-1):searching.value?1:0)
function chooseResult(index){
 const row=found.value[index]
 if(!row)return
 v.hit=v.hit===row.i?-1:row.i
 over.value=-1
 v.seq++
}
function seekResult(step){
 if(!found.value.length)return
 const n=found.value.length,base=over.value<0?selected.value:over.value
 const i=base<0?(step<0?n-1:0):(base+n+step)%n
 over.value=i
 const el=list.value
 if(i*32<el.scrollTop)go(i)
 else if((i+1)*32>el.scrollTop+el.clientHeight)go(Math.max(0,i-2))
}
function keySearch(e){
 if(e.isComposing)return
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();seekResult(e.key==='ArrowUp'?-1:1)
 }else if(e.key==='Enter'){
  e.preventDefault();chooseResult(over.value>=0?over.value:selected.value>=0?selected.value:0)
 }else if(e.key==='Escape'){
  e.stopPropagation();e.preventDefault();filter()
 }
}
function remember(){
 if(!list.value)return
 offset.value=list.value.scrollTop/32
 if(n===7){
  v.here=Math.min(entries.length-1,Math.round(offset.value))
  v.furthest=Math.max(v.furthest,Math.min(entries.length-1,v.here+2))
 }
 if(n===8&&!v.q)v.top=list.value.scrollTop
}
function go(i){
 if(!list.value)return
 list.value.scrollTop=i*32
 remember()
}
function filter(e){
 const q=e?.target.value||''
 if(!v.q)v.top=list.value.scrollTop
 v.q=q;v.hit=-1;v.seq++;over.value=-1
 nextTick(()=>{
  if(!list.value)return
  list.value.scrollTop=q?0:v.top
  remember()
  if(!q)field.value?.focus()
 })
}
// 保存与落花分开。输入法组字中不提交，手动存入会作废待处理的那一次。
function saveDraft(){
 if(!v.text.trim()||!active())return
 v.seq++
 v.saved=v.text
 v.time=stamp()
 v.busy=false
}
function draft(e){
 v.text=e.target.value
 v.seq++
 v.busy=!!v.text.trim()
 if(!v.busy){v.time='';v.saved='';return}
 if(!e.isComposing)delay(680,saveDraft)
}
// 两个端口均在当前页面，只有收到确认才完成。离开页面或作废后关闭端口。
function localPair(sync){
 if(v.busy)return stop()
 if(n===11&&v.link===1){v.link=0;v.detached=true;v.pulse++;return}
 if(!sync)v.detached=false
 v.busy=true;v.done=false;v.error=''
 const token=++v.seq
 const seq=sync?v.num+1:token
 const recv=ack=>{
  if(!active()||token!==v.seq||ack!==seq)return
  if(sync){v.done=true;v.num=ack;v.time=stamp()}else v.link=1
  v.busy=false
 }
 delay(sync?1270:800,()=>{
   const {port1,port2}=new MessageChannel()
   const close=()=>{port1.close();port2.close()}
   port2.onmessage=({data})=>{
    if(!active()||token!==v.seq){close();return}
    if(sync)v.archive=data
    port2.postMessage(sync?v.archive.seq:data.seq)
   }
   port1.onmessage=e=>{recv(e.data);close()}
   port1.postMessage({seq,text:sync?'花期手记':'连接测试'})
   setTimeout(()=>{
    close()
    if(active()&&v.seq===token&&v.busy){v.error='回执超时，点按重试';v.busy=false}
   },2000)
 })
}
const {surface,copy,pose,queue}=n===12?usePen(v,field):{}
function createPage(){
 v.page=v.pages.push('')-1
 nextTick(()=>field.value?.focus({preventScroll:true}))
}
const ticks=[['08:20','经过芦苇滩'],['13:45','白莲初开'],['18:36','暮色映到水面']]
// 指针、键盘与点按共用同一个提交函数。松开前只用局部草稿绘制。
const flow=ref(null)
let gesture=null,cancelClick=false
function pointAt(e,b){
 return {x:258*(e.clientX-b.left)/b.width,y:e.clientY-b.top}
}
function hold(e){
 if(!e.isPrimary||e.button!==0||gesture||v.busy||s.disabled)return
 const b=e.currentTarget.getBoundingClientRect(),p=pointAt(e,b)
 const target=e.target.closest('button')||e.currentTarget
 gesture={...p,b,id:e.pointerId,start:v.here,moved:false}
 target.setPointerCapture(e.pointerId)
 cancelClick=false
 if(n===7)pull(e)
}
function pull(e){
 const q=gesture
 if(!q||e.pointerId!==q.id)return
 const {x,y}=pointAt(e,q.b),dx=x-q.x,dy=(y-q.y)*((n===4?106:104)/q.b.height)
 if(n===7){
   go(Math.round(sat((y*96/q.b.height-12)/72)*9))
   return
 }
 if(Math.hypot(dx,dy)>4)q.moved=true
 if(!q.moved)return
 if(n===4)flow.value=.67*sat((dy+.22*dx)/43)
 if(n===11){
   flow.value=v.link?1-sat(Math.hypot(dx,dy)/48):sat((q.x<129?dx:-dx)/52)*.77
 }
 if(n===13)flow.value=sat((x-ponds[0][0])/(ponds[2][0]-ponds[0][0]))
}
function release(e,cancel=false){
 const q=gesture
 if(!q||e.pointerId!==q.id)return
 if(!cancel)pull(e)
 const outside=e.clientX<q.b.left-12||e.clientX>q.b.right+12||e.clientY<q.b.top-12||e.clientY>q.b.bottom+12
 if(n===7){
   if(cancel||outside)go(q.start)
 }else{
   cancelClick=cancel||outside||q.moved
   if(!cancel&&!outside&&q.moved){
     if(n===4&&flow.value>.32)retry()
     if(n===11&&(v.link?flow.value<.5:flow.value>.42))localPair(false)
     if(n===13)moveTo(Math.round(2*flow.value))
   }
 }
 gesture=null;flow.value=null
}
function tap(e,fn){
 if(!cancelClick||e.detail===0)fn()
 cancelClick=false
}
const steps=['采集','整理','确认','归档']
const stepCaption=['开始采集','完成整理','确认继续','完成归档','已完成 · 再来一次']
const current=computed(()=>Math.min(3,v.step))
const nodeOrder=computed(()=>[current.value,...[0,1,2,3].filter(i=>i!==current.value)])
function pickStep(i){
 if(i===current.value)v.step=(v.step+1)%5
 else if(i<current.value)v.step=i
}
function moveTo(i){
 if(i===v.idx)return
 v.reverse=i<v.idx
 v.idx=i
 v.seq=(v.seq||0)+1
 if(i===2)delay(845,()=>{if(v.idx===2)v.pulse++})
}
const history=[['01.18','梅枝初萌'],['03.02','第一片叶'],['04.13','庭中花开'],['06.24','青梅入夏']]
const version=computed(()=>Math.round(v.time))
let scrub=null
function scrubStart(e){
 if(e.isPrimary&&e.button===0){scrub={id:e.pointerId,value:v.time};scrubbing.value=true}
}
function scrubEnd(e,cancel=false){
 if(!scrub||e.pointerId!==scrub.id)return
 const b=e.currentTarget.getBoundingClientRect()
 if(cancel||e.clientX<b.left||e.clientX>b.right||e.clientY<b.top-18||e.clientY>b.bottom+18){
   v.time=scrub.value
   e.currentTarget.value=String(v.time)
 }else v.time=version.value
 scrub=null;scrubbing.value=false
}
function timelineKey(e){
 const k=e.key
 const delta=['ArrowRight','ArrowUp'].includes(k)?1:['ArrowLeft','ArrowDown'].includes(k)?-1:0
 if(!delta)return
 e.preventDefault()
 v.time=Math.max(0,Math.min(3,version.value+delta))
}
const pages=[['一　疏影','清晨推开窗，','白梅还挂着露。'],['二　暗香','午后起了风，','有一朵落在书里。'],['三　归鸟','天色慢慢暗了，','枝头还留着雪。']]
const turn=ref(0),direction=ref(1)
const towards=computed(()=>turn.value>=.5?1:0)
const nextPage=computed(()=>(v.page+3+direction.value)%3)
const visiblePage=computed(()=>towards.value?nextPage.value:v.page)
let pointer=null,frame=0
function pauseTurn(){cancelAnimationFrame(frame);frame=0}
function begin(e){
 if(e.button!==0||!e.isPrimary||s.disabled||pointer)return
 pauseTurn()
 pointer={id:e.pointerId,moved:false,start:e.clientX,origin:turn.value*direction.value,width:e.currentTarget.getBoundingClientRect().width}
 e.currentTarget.setPointerCapture(e.pointerId)
}
function slide(e){
 if(!pointer||pointer.id!==e.pointerId)return
 const delta=(pointer.start-e.clientX)/pointer.width
 if(Math.abs(delta)>.018)pointer.moved=true
 if(!pointer.moved)return
 const q=pointer.origin+delta
 direction.value=q>=0?1:-1
 turn.value=sat(Math.abs(q))
}
function finishTurn(back){
 pauseTurn()
 const initial=turn.value,goal=back?0:1
 const ms=(s.slow?2.5:1)*Math.sqrt(Math.abs(goal-initial))*(back?369:534)
 const start=performance.now()
 const run=now=>{
  const u=s.still||ms<1?1:sat((now-start)/ms)
  turn.value=initial+(goal-initial)*ease(u)
  if(u<1)frame=requestAnimationFrame(run)
  else{
    frame=0
    if(!back)v.page=nextPage.value
    turn.value=0
    direction.value=1
  }
 }
 run(start)
}
function flip(dir){
 if(pointer||s.disabled)return
 // A reverse command rewinds the same turn at its current angle.
 if(turn.value>0&&dir!==direction.value)return finishTurn(true)
 direction.value=dir
 finishTurn(false)
}
function address(index){
 if(index===v.page)return finishTurn(true)
 if(turn.value>0&&index!==nextPage.value){
   v.page=visiblePage.value
   turn.value=0
 }
 flip((index-v.page+3)%3===1?1:-1)
}
function end(e,cancel=false){
 if(!pointer||pointer.id!==e.pointerId)return
 const rect=e.currentTarget.getBoundingClientRect()
 if(e.clientY<rect.top-16||e.clientY>rect.bottom+16)cancel=true
 if(!cancel)slide(e)
 const tap=!pointer.moved&&!cancel
 pointer=null
 if(tap){
   const px=(e.clientX-rect.left)/rect.width
   if(px>.768){
     const index=Math.max(0,Math.min(2,Math.floor((e.clientY-rect.top)*3/rect.height)))
     address(index)
   }else flip(px>.5?1:-1)
 }else finishTurn(cancel||turn.value<.31)
}
function pageLine(i,j){
 const u=turn.value
 if(!u)return {opacity:i?0:1}
 const dir=direction.value
 if(flatStudy===1){
   const k=i?1-u:u
   return {opacity:sat((.6-k)*4),transformOrigin:dir>0?'left':'right',transform:'perspective(440px) rotateY('+dir*(i?-1:1)*k*128+'deg)'}
 }
 if(flatStudy===2){
   const k=i?u:1-u
   const d=119*sat((k-.2)*1.55)-28
   const angle=(dir>0)!==!!i?91:269
   return {opacity:sat((k-.39)*5),maskImage:'linear-gradient('+angle+'deg,#000 '+d+'%,transparent '+(d+28)+'%)'}
 }
 // Bend each line to a different angle, like flexible paper. Resurface
 // the title, both lines, the page number and the selected bud together.
 if(i!==towards.value)return {opacity:0}
 const k=2*Math.min(u,1-u)
 const bow=ease(k**[1.24,1.61,.814][j])
 const angle=dir*(i?-1:1)*bow*[34,54,49][j]
 return {opacity:1-(j?.48:.32)*bow,transformOrigin:'0 50%',transform:'perspective(740px) rotateX('+angle+'deg)'}
}
onMounted(async()=>{
 if(n!==7&&n!==8)return
 // 放大层打开之后才有排版高度。
 await nextTick()
 const restore=()=>{
  if(!list.value||!list.value.clientHeight)return
  if(n===7)go(v.here)
  if(n===8&&!v.q)list.value.scrollTop=v.top
 }
 if(list.value?.clientHeight)restore()
 else requestAnimationFrame(restore)
})
watch(()=>s.zoom,()=>{
 if(!props.large&&s.zoom===null){
   if(n===7)go(v.here)
   if(n===8&&!v.q&&list.value)list.value.scrollTop=v.top
 }
})
watch(()=>s.disabled,blocked=>{
 if(blocked){scrub=null;scrubbing.value=false;gesture=null;flow.value=null;down.value=hot.value=focus.value=false;pointer=null;turn.value=0;cancelAnimationFrame(frame);frame=0}
})
onBeforeUnmount(()=>cancelAnimationFrame(frame))
</script>
<template>
<div class="cc" :class="'cc-'+n" @focusin="focus=true" @focusout="focus=false" @pointerenter="hot=$event.pointerType==='mouse'" @pointerleave="hot=down=false" @pointerdown="down=true" @pointerup="down=false" @pointercancel="down=false">
 <template v-if="n===0">
   <label class="cc-write">
    <input v-model="v.text" aria-label="写一句话" maxlength="60" placeholder="写一句话…" autocomplete="off">
    <Art v-bind="art" :z="v.text.trim()?.36+.64*sat(v.text.length/9):0"/>
   </label>
   <div class="cc-row"><button v-if="v.text" @click="v.text=''">清空</button><small>{{v.text.length}} / 60</small></div>
 </template>
 <template v-else-if="n===1">
   <button ref="quote" class="cc-quote" @click="v.on=!v.on" :aria-pressed="v.on" :aria-controls="replyId" :aria-expanded="v.on" @keydown.esc="leaveReply">
    <Art v-bind="art" :z="vine" immediate/>
    <span><strong>“往山下去看海。”</strong><small>{{v.on?'取消引用':'引用这句'}}</small></span>
   </button>
   <div class="cc-answer" :id="replyId" :style="answerFold" :inert="!v.on" :aria-hidden="!v.on">
    <div><input v-model="v.text" aria-label="引用回复" placeholder="写下回应…" maxlength="80" @keydown.esc="leaveReply"></div>
   </div>
 </template>
 <template v-else-if="n===2">
   <button class="cc-side" @click="answer">
    <Art v-bind="art" :busy="v.busy&&!v.reply" :z="v.reply?1:v.busy?.34:0"/>
    <span><strong aria-live="polite">{{v.reply||(v.busy?'等一封回信…':'青梅何时熟？')}}</strong><small>{{v.busy?'取消':v.reply?'再问一次':'等回信'}}</small></span>
   </button>
 </template>
 <template v-else-if="n===3">
   <button class="cc-shoot" @click="transfer">
    <span class="cc-row"><strong>花期样本.bin</strong><span>{{v.busy?'暂停':v.done===total?'重新传输':v.done?'继续':'开始传输'}}</span></span>
    <Art v-bind="art" :z="v.done/total" :aux="+(v.done===total)" :immediate="!v.busy&&v.done!==total"/>
   </button>
   <div class="cc-row" role="progressbar" aria-label="本地分片传输" :aria-valuenow="v.done/total*100" aria-valuemin="0" aria-valuemax="100"><small>{{v.error||('本地 · '+v.done/1024+' / 128 KB')}}</small><small>{{Math.floor(v.done/total*100)}}%</small></div>
 </template>
 <template v-else-if="n===4">
  <input v-model="v.text" :readonly="v.state!==0" aria-label="保留的原文" maxlength="64" placeholder="填写后下拉重试">
  <button class="cc-side" :disabled="!v.text.trim()||v.state%2===1" @pointerdown="hold" @pointermove="pull" @pointerup="release" @pointercancel="release($event,true)" @lostpointercapture="release($event,true)" @click="tap($event,retry)">
   <Art v-bind="art" :immediate="flow!==null" :z="flow??(v.state===3?.38:v.state===1?.55:1)" :aux="v.state"/>
   <small role="status">{{v.state===2?'本地副本已写入':v.state===1?'写入本地副本…':v.state===3?'模拟连接中断…':'连接超时，原文已保留'}}</small>
   <span class="cc-action">{{v.state===2?'重现失败':v.state===0?'重试':'请稍候'}}</span>
  </button>
 </template>
 <template v-else-if="n===5">
   <div class="cc-nodes" @keydown.left.stop.prevent="v.step=Math.max(0,v.step-1)" @keydown.right.stop.prevent="pickStep(current)">
    <Art v-bind="art" :z="v.step" :aux="v.step" :info="{over}"/>
    <button v-for="i in nodeOrder" :key="i" :class="{ 'cc-shoot':i===current }" :style="{left:nodes[i][0]/260*100+'%',top:(nodes[i][1]-29)/96*100+'%'}"
     @click="pickStep(i)" :aria-current="i===current?'step':null" :disabled="i>current" :aria-label="i===current?stepCaption[v.step]:'回到'+steps[i]" @pointerenter="over=i" @pointerleave="over=-1">
     <span>{{steps[i]}}</span><small v-if="i===current&&v.step===4">已完成<br>再来一次</small><small v-else-if="i===current">{{stepCaption[v.step]}}</small>
    </button>
   </div>
   <div class="cc-row">
    <button class="cc-back" v-if="v.step>0" @click="v.step--">退一步</button>
   </div>
 </template>
 <template v-else-if="n===6">
   <div class="cc-row cc-tasks"><button v-for="(name,i) in ['唐赴','青枫']" :key="name" :aria-pressed="v.pair[i]" @pointerenter="over=i" @pointerleave="over=-1" @focus="over=i" @blur="over=-1" @click="v.last=i;v.pair[i]=!v.pair[i]"><span class="checkMark" aria-hidden="true"><Icon name="check"/></span>{{name}} · {{['校字','配图'][i]}}</button></div>
   <button class="cc-flow" @click="handoff"><Art v-bind="art" :z="v.who" :pulse="+v.pair[0]+2*v.pair[1]" :info="{pair:v.pair,over,last:v.last}"/><span>{{v.who?'交给唐赴':'交给青枫'}}</span></button>
   <div class="cc-row"><small v-for="(row,i) in v.log" :key="i">{{row.length?'接手 '+row.at(-1):i?'等待交接':'初稿在手'}}</small></div>
 </template>
 <template v-else-if="n===7">
   <div class="cc-stack">
    <Art v-bind="art" :z="v.mark" :aux="offset" :info="{over,mark:v.mark,furthest:v.furthest,lengths:entries.map(e=>e.length)}"/>
    <div class="cc-scroll" ref="list" tabindex="0" role="region" aria-label="短文，滚动记录位置" @scroll="remember">
     <button v-for="(txt,i) in entries" :key="i" :aria-current="i===v.mark?'location':null" @pointerenter="over=i" @pointerleave="over=-1" @click="v.mark=i">{{txt}}</button>
    </div>
    <div class="cc-seek" tabindex="0" role="slider" aria-orientation="vertical" aria-label="拖动露珠定位阅读行" aria-valuemin="1" aria-valuemax="10" :aria-valuenow="v.here+1"
     @pointerdown="hold" @pointermove="pull" @pointerup="release" @pointercancel="release($event,true)" @lostpointercapture="release($event,true)" @keydown.up.prevent="go(Math.max(v.here-1,0))" @keydown.down.prevent="go(Math.min(v.here+1,9))" @keydown.home.prevent="go(0)" @keydown.end.prevent="go(9)"></div>
   </div>
   <div class="cc-row"><button @click="v.mark=v.here">记住第 {{v.here+1}} 行</button><button @click="go(v.mark)">回到第 {{v.mark+1}} 行</button></div>
 </template>
 <template v-else-if="n===8">
   <div class="cc-stack" :class="{'cc-query':!!query}">
    <Art v-bind="art" :z="searchPose" :aux="offset" :pulse="v.seq" :info="{rows:mask,over,selected,query:query.length}"/>
    <div class="cc-row">
     <label><input ref="field" :value="v.q" aria-label="检索手记" placeholder="搜日期或文字…" autocomplete="off" @focus="searching=true" @blur="searching=false" @input="filter" @keydown="keySearch"></label>
     <button v-if="v.q" @click="filter()">清空</button>
    </div>
    <div class="cc-scroll" ref="list" tabindex="0" role="region" aria-label="检索结果" @scroll="remember">
     <button v-for="(o,i) in found" :key="o.i" @click="chooseResult(i)" @pointerenter="over=i" @pointerleave="over=-1" @focus="over=i" @blur="over=-1" :class="{'cc-candidate':over===i}" :aria-pressed="v.hit===o.i">
       <small>{{o.date[0]}}<mark>{{o.date[1]}}</mark>{{o.date[2]}}</small>
       <span>{{o.text[0]}}<mark>{{o.text[1]}}</mark>{{o.text[2]}}</span>
     </button>
     <small v-if="!found.length" role="status">没有找到，换个词试试。</small>
    </div>
   </div>
   <small class="cc-search-status" role="status"><template v-if="v.hit>=0">第 {{v.hit+1}} 行 · {{entries[v.hit]}}</template><template v-else-if="query&&found.length">找到 {{found.length}} 条</template></small>
 </template>
 <template v-else-if="n===9">
  <label class="cc-write" :data-writing="v.text">
   <Art v-bind="art" :z="+!!v.time" :immediate="!v.time"/>
   <textarea aria-label="暂存草稿" rows="1" placeholder="记下刚才的念头…" maxlength="256" :value="v.text" @input="draft" @compositionend="draft" @keydown.ctrl.enter.prevent="saveDraft" @keydown.meta.enter.prevent="saveDraft"></textarea>
  </label>
  <div class="cc-row"><button :disabled="!v.text" @click="draft({target:{value:''}})">清空</button><button v-if="v.busy" @click="saveDraft">立即暂存</button><small v-else role="status">{{v.time?'本页暂存 '+v.time:'停笔自动暂存'}}</small></div>
 </template>
 <template v-else-if="n===10">
  <button class="cc-shoot" @click="localPair(true)">
   <Art v-bind="art" :z="v.done?1:v.busy?.72:0" :busy="v.busy"/>
   <span class="cc-row"><span>原稿</span><strong>{{v.busy?'取消同步':v.done?'再次同步':'本地同步'}}</strong><span>副本</span></span>
  </button>
  <small role="status">{{v.error||(v.busy?'等候回执…':v.done?'回执 '+v.num+' · '+v.time:'仅在此页演示')}}</small>
 </template>
 <template v-else-if="n===11">
  <button class="cc-side" @pointerdown="hold" @pointermove="pull" @pointerup="release" @pointercancel="release($event,true)" @lostpointercapture="release($event,true)" @click="tap($event,()=>localPair(false))">
   <Art v-bind="art" :busy="v.busy" :pulse="v.pulse" :info="{linked:!!v.link,detached:v.detached,dragging:flow!==null}" :immediate="flow!==null" :z="flow??(v.link?1:v.busy?.865:0)"/>
   <strong role="status">{{v.error||(v.busy?'正在重连…':v.link?'本地连接正常':'连接已断开')}}</strong>
   <small>{{v.busy?'取消':v.link?'断开连接':'重新连接'}}</small>
  </button>
 </template>
 <template v-else-if="n===12">
  <div class="cc-stack" ref="surface">
   <button class="cc-create" @click="createPage" aria-label="新建一页">
    <Art v-bind="art" :info="pose" :z="+pose.writing" :pulse="pose.tap"/>
    <span>＋ 新建</span>
   </button>
   <div class="cc-sheet">
    <div class="cc-row"><button aria-label="前一页" @click="v.page--" :disabled="!v.page">‹</button><small>{{v.page+1}} / {{v.pages.length}}</small><button aria-label="后一页" @click="v.page++" :disabled="v.page===v.pages.length-1">›</button></div>
    <div class="cc-paper">
      <textarea ref="field" aria-label="手记内容" rows="3" v-model="v.pages[v.page]" placeholder="在这里写字…" maxlength="300" @input="queue" @scroll="queue" @compositionupdate="queue" @compositionend="queue"></textarea>
      <div ref="copy" class="cc-copy" aria-hidden="true"><i></i></div>
    </div>
   </div>
  </div>
 </template>
 <template v-else-if="n===13">
   <button class="cc-flow" @click="moveTo(2)" :disabled="v.idx===2" aria-label="跳到最新">{{v.idx===2?'已到最新':'跳到最新'}}</button>
   <div class="cc-pond" @pointerdown="hold" @pointermove="pull" @pointerup="release" @pointercancel="release($event,true)" @lostpointercapture="release($event,true)">
    <Art v-bind="art" :z="flow??v.idx/2" :pulse="v.pulse" :info="{reverse:v.reverse,over,dragging:flow!==null}" :immediate="flow!==null" :aux="+(v.idx===2&&!!v.pulse)"/>
    <div class="cc-ticks"><button v-for="([time],i) in ticks" :key="i" @pointerenter="over=i" @pointerleave="over=-1"
        :style="{left:ponds[i][0]/258*100+'%'}" :aria-current="v.idx===i?'time':null" @click="tap($event,()=>moveTo(i))"><span>{{time}}</span></button></div>
   </div>
   <strong aria-live="polite">{{ticks[v.idx][1]}}</strong>
 </template>
 <template v-else-if="n===14">
  <button class="cc-side" :aria-expanded="v.open" @click="reminder" @keydown.esc="v.open=false">
    <span>
     <span class="cc-call">
      <strong :aria-hidden="v.open" :style="callStyle(false)">{{(v.open?seen:v.read)?'提醒已读':'一条新提醒'}}</strong>
      <strong :aria-hidden="!v.open" :style="callStyle(true)">别忘了给兰草浇水</strong>
     </span>
     <small>{{v.open?'收起':v.read?'查看提醒':'打开提醒'}}<Icon name="down"/></small>
    </span>
    <Art v-bind="art" :z="run" :info="{incoming}" immediate/>
  </button>
 </template>
 <template v-else-if="n===15">
  <label class="cc-seasons">
   <Art v-bind="art" :z="v.time" :info="{over}" :immediate="scrubbing"/>
   <input type="range" aria-label="历史版本" :aria-valuetext="history[version].join(' ')" :value="v.time" min="0" max="3" step=".01" @input="v.time=Number($event.target.value)" @change="v.time=version" @pointerdown="scrubStart" @pointerup="scrubEnd" @pointercancel="scrubEnd($event,true)" @keydown="timelineKey">
  </label>
  <div class="cc-ticks"><button v-for="([time],i) in history" :key="i" @pointerenter="over=i" @pointerleave="over=-1" :aria-current="version===i?'time':null" @click="v.time=i"><span>{{time}}</span></button></div>
  <div class="cc-row"><strong>{{history[version][1]}}</strong><button :disabled="version===v.saved" @click="v.saved=version">{{v.saved===version?'当前版本':'采用这一版'}}</button></div>
 </template>
 <template v-else>
  <div class="cc-turn" role="region" tabindex="0" aria-label="点右侧梅苞选页，拖动或用方向键翻页" @keydown.left.stop.prevent="flip(-1)" @keydown.right.stop.prevent="flip(1)" @pointerdown="begin" @pointermove="slide" @pointerup="end" @pointercancel="end($event,true)" @lostpointercapture="end($event,true)">
   <div v-for="i in [0,1]" :key="i" :aria-hidden="towards!==i" :style="{visibility:i&&!turn?'hidden':'visible'}">
    <strong :style="pageLine(i,0)">{{pages[i?nextPage:v.page][0]}}</strong>
    <p><span v-for="j in [1,2]" :key="j" :style="pageLine(i,j)">{{pages[i?nextPage:v.page][j]}}</span></p>
   </div>
   <Art v-bind="art" :info="{page:v.page,next:nextPage,turn:turn}" immediate/>
  </div>
  <div class="cc-row"><button @click="flip(-1)">‹ 上一页</button><small>{{visiblePage+1}} / 3</small><button @click="flip(1)">下一页 ›</button></div>
 </template>
</div>
</template>

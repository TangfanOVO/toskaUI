<script setup>
import {computed,ref,watch,nextTick,onBeforeUnmount,onMounted} from 'vue'
import {state as s} from '../../common.js'
import Icon from '../../Icon.vue'
import {follow} from '../../g/motion.js'
import {date,ordinal,mdays,limit,parts,add,monthFrom,monthIndex,clamp} from './data.js'
import {wood} from './wood.js'
import {blossoms} from './flowers.js'
import Mesh from '../Mesh.vue'
import Bloom from './Bloom.vue'
const p=defineProps({id:String,start:[String,Number],end:[String,Number],large:Boolean})
const emit=defineEmits(['pick','cancel'])
const kind=+p.id,year=kind>=97,month=kind===95||kind===96,day=!month&&!year,range=![91,95,97].includes(kind)
const startOf=x=>year?clamp(Math.floor((x-4)/12)*12+4,1,9988):month?Number(x.slice(0,4)):clamp(monthIndex(x),0,limit)
const page=ref(startOf(p.start)),focus=ref(p.start),anchor=ref(null),hover=ref(null),pressed=ref(null),root=ref()
const direction=ref(1),drag=ref(null)
const first=year||month?1:0,last=year?9988:month?9999:limit
const rowSize=day?7:4
const title=pos=>year?pos+' — '+(pos+11):month?pos+' 年':+monthFrom(pos).slice(0,4)+' 年 '+ +monthFrom(pos).slice(5)+' 月'
const rank=v=>year?v-page.value:month?+v.slice(5)-1:ordinal(v)-ordinal(monthFrom(page.value)+'-01')
const cells=computed(()=>{
 if(!day)return Array.from({length:12},(_,i)=>({id:year?page.value+i:date(page.value,i+1),text:year?page.value+i:i+1+'月',full:year?(page.value+i)+'年':page.value+'年'+(i+1)+'月 '+blossoms[i]}))
 const ym=monthFrom(page.value),[y,m]=parts(ym)
 const empty=(ordinal(ym+'-01')-1)%7
 return Array(empty).fill(null).concat(Array.from({length:mdays(y,m)},(_,i)=>({id:date(y,m,i+1),text:i+1,full:y+'年'+m+'月'+(i+1)+'日'})))
})
const effective=computed(()=>{
 const a=anchor.value??p.start,b=anchor.value!==null?hover.value??a:p.end??p.start
 return a<=b?[a,b]:[b,a]
})
const display=v=>year?v+' 年':month?Number(v.slice(0,4))+' 年 '+Number(v.slice(5))+' 月':Number(v.slice(5,7))+' 月 '+Number(v.slice(-2))+' 日'
const summary=computed(()=>{
 const [a,b]=effective.value
 if(anchor.value!==null&&(hover.value==null||hover.value===anchor.value))return kind===94?display(anchor.value)+' · 请选择结束日期':'再选一次确定终点'
 if(!range)return month?display(a)+' · '+blossoms[+a.slice(5)-1]:display(a)
 if(year)return a+' – '+b+' 年 · '+(b-a+1)+' 年'
 if(month)return (a.slice(0,4)===b.slice(0,4)?+a.slice(5)+' 月':display(a))+' 至 '+display(b)+' · '+(monthIndex(b)-monthIndex(a)+1)+' 个月'
 return (a.slice(0,4)===b.slice(0,4)?'':a.slice(0,4)+'年')+display(a)+' 至 '+(a.slice(0,4)===b.slice(0,4)?'':b.slice(0,4)+'年')+display(b)+' · '+(ordinal(b)-ordinal(a)+1)+' 天'
})
const edge=v=>v===effective.value[0]||v===effective.value[1]
const inside=v=>v>=effective.value[0]&&v<=effective.value[1]
// One continuous bed per physical row. The same geometry covers weeks,
 // partial months, quarters and years, including ranges that cross a page.
const rowBands=computed(()=>{
 const list=cells.value
 const lines=Math.ceil(list.length/rowSize)
 return Array.from({length:lines},(_,row)=>{
   const selected=list.slice(row*rowSize,(row+1)*rowSize).flatMap((cell,i)=>cell&&inside(cell.id)?[i]:[])
   const a=selected[0]??0,b=selected.at(-1)??0
   const show=selected.length>0
   return {
     left:'calc('+a*100/rowSize+'% + 2px)',right:'calc('+(rowSize-1-b)*100/rowSize+'% + 2px)',
     ...(day?{top:'calc('+row+' * var(--h-dweek) + 3px)',height:'calc(var(--h-dweek) - 6px)'}:
       {top:'calc('+row*100/lines+'% + 3px)',bottom:'calc('+(lines-1-row)*100/lines+'% + 3px)'}),
     opacity:show?1:0,'--h-di':row
   }
 })
})
const selected=v=>v>=p.start&&v<=(p.end??p.start)
const stamp=v=>year?clamp((rank(v)+1)/12,0,1):0
const ring=ref(null)
const probe=computed(()=>year&&hover.value!==null&&anchor.value===null?hover.value:null)
const age=follow(()=>[stamp(effective.value[0]),stamp(!range&&probe.value!==null?probe.value:effective.value[1]),+(hover.value!==null),+(pressed.value!==null),+range,probe.value===null?0:stamp(probe.value)],()=>false,'97')
function yearAt(e){
 const r=e.currentTarget.getBoundingClientRect()
 const x=(e.clientX-r.left)*172/r.width-82.5,y=((e.clientY-r.top)*103/r.height-48)/.87
 const radius=Math.hypot(x,y)
 return radius>56?null:page.value+clamp(Math.round(radius/3.65)-1,0,11)
}
function grabRing(e){
 const v=yearAt(e)
 if(v===null||e.button!==0||!e.isPrimary)return
 e.currentTarget.setPointerCapture(e.pointerId)
 ring.value={from:v,prev:anchor.value,pointer:e.pointerId,moved:false}
 pressed.value=v;hover.value=v
}
function scanRing(e){
 if(e.pointerType==='touch'&&!ring.value)return
 hover.value=yearAt(e)
 if(ring.value&&range&&hover.value!==null&&hover.value!==ring.value.from){
   ring.value.moved=true
   anchor.value=ring.value.prev??ring.value.from
 }
}
function releaseRing(e){
 const d=ring.value
 if(!d||e.pointerId!==d.pointer)return
 const value=hover.value
 ring.value=null;hover.value=null;pressed.value=null
 if(e.type!=='pointerup'||value===null){anchor.value=d.prev;return}
 pick(value)
}
function clear(){
 anchor.value=null;hover.value=null;pressed.value=null;drag.value=null;ring.value=null
}
const focusCurrent=()=>nextTick(()=>root.value?.querySelector('button[data-value="'+focus.value+'"]')?.focus({preventScroll:true}))
function reset(){
 clear()
 page.value=startOf(p.start)
 focus.value=p.start
}
defineExpose({focusCurrent,reset,anchor,clear})
function cancel(e){
 if(anchor.value!==null){e.preventDefault();e.stopPropagation();clear();focus.value=p.start;page.value=startOf(p.start);focusCurrent();return}
 if([91,94].includes(kind)){e.preventDefault();e.stopPropagation();emit('cancel')}
}
function pick(v){
 focus.value=v
 if(!range){emit('pick',v);return}
 if(anchor.value===null){anchor.value=v;hover.value=v;return}
 const a=anchor.value
 clear()
 emit('pick',a<v?a:v,a<v?v:a)
}
function move(v,focusIt=true){
 const index=year?v:month?Number(v.slice(0,4)):monthIndex(v),max=page.value+(year?11:0)
 if(index<page.value||index>max){
   direction.value=index<page.value?-1:1
   page.value=startOf(v)
 }
 focus.value=v
 if(focusIt)focusCurrent()
 if(anchor.value!==null)hover.value=v
}
function shift(directionBy,years=false,focusIt=false){
 const delta=directionBy*(year?12:month?1:years?12:1)
 const target=clamp(page.value+delta,first,last)
 if(target===page.value)return
 const diff=target-page.value
 direction.value=Math.sign(diff)
 page.value=target
 hover.value=null
 const v=focus.value
 if(year)focus.value=clamp(v+diff,target,target+11)
 else if(month)focus.value=date(target,+v.slice(5))
 else focus.value=add(v,diff)
 if(focusIt){focusCurrent();if(anchor.value!==null)hover.value=focus.value}
}
function key(e,v,index){
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const idx=index%rowSize
 const changes={ArrowUp:-rowSize,ArrowDown:rowSize,ArrowLeft:-1,ArrowRight:1,Home:-idx,End:rowSize-idx-1}
 if(e.key==='PageUp'||e.key==='PageDown')shift(e.key==='PageUp'?-1:1,e.shiftKey,true)
 else if(Object.hasOwn(changes,e.key)){
   const n=changes[e.key]
   move(year?clamp(v+n,1,9999):month?monthFrom(clamp(monthIndex(v)+n,0,limit)):add(v,0,n))
 }else return
 e.preventDefault();e.stopPropagation()
}
let block=false,timer
function begin(e,v){
 if(e.button!==0||!e.isPrimary)return
 pressed.value=v;block=false
 if(!range)return
 drag.value={pointer:e.pointerId,from:v,prev:anchor.value,moved:false}
}
function trace(e){
 const d=drag.value
 if(!d||d.pointer!==e.pointerId)return
 const target=root.value.getRootNode().elementFromPoint?.(e.clientX,e.clientY)?.closest('[data-value]')
 if(!target||!root.value.contains(target))return
 const v=year?Number(target.dataset.value):target.dataset.value
 if(v!==d.from)d.moved=true
 if(d.moved){
   anchor.value=d.prev??d.from
   hover.value=v
 }
}
function release(e){
 if(ring.value){releaseRing(e);return}
 pressed.value=null
 const d=drag.value
 if(!d||d.pointer!==e.pointerId)return
 drag.value=null
 if(d.moved){
   block=true
   clearTimeout(timer);timer=setTimeout(()=>block=false,450)
   if(e.type==='pointercancel'||!root.value.contains(root.value.getRootNode().elementFromPoint?.(e.clientX,e.clientY))){
     anchor.value=d.prev;hover.value=null
   }else {
     const v=hover.value??d.from
     pick(v);focusCurrent()
   }
 }
}
function click(e,v){if(block&&e.detail){block=false;return}pick(v)}
watch(()=>[p.start,p.end],()=>{
 if(!selected(focus.value)||focus.value!==p.start&&focus.value!==(p.end??p.start)){page.value=startOf(p.start);focus.value=p.start}
 clear()
})
watch(()=>[s.zoom,s.disabled],clear)

onMounted(()=>{
 document.addEventListener('pointerup',release,true)
 document.addEventListener('pointercancel',release,true)
})
onBeforeUnmount(()=>{
 clearTimeout(timer)
 document.removeEventListener('pointerup',release,true)
 document.removeEventListener('pointercancel',release,true)
})
</script>
<template>
<div class="h-dboard" :class="{'h-dmonthly':month,'h-dtimber':year,'h-ddaily':day}" ref="root" @keydown.esc="cancel" @pointermove="trace">
 <div class="h-dhead">
  <button :aria-label="year?'前十二年':month?'上一年':'上个月'" :disabled="page===first" @click="shift(-1,$event.shiftKey)"><Icon name="prev"/></button>
  <div class="h-dtitle" aria-live="polite"><span :key="page">{{title(page)}}</span></div>
  <button :aria-label="year?'后十二年':month?'下一年':'下个月'" :disabled="page===last" @click="shift(1,$event.shiftKey)"><Icon name="next"/></button>
 </div>
 <div v-if="year" class="h-dwood" @pointerdown="grabRing" @pointermove="scanRing" @pointerleave="!ring&&(hover=null)" @lostpointercapture="releaseRing">
  <Mesh :w="172" :h="103" :pose="age" :draw="wood" :large="large"/>
 </div>
 <section :aria-label="title(page)">
  <div class="h-ddays" v-if="day" aria-hidden="true"><span v-for="wd in '一二三四五六日'" :key="wd">{{wd}}</span></div>
  <div class="h-dgrid" :style="day?{'--h-dweeks':Math.ceil(cells.length/7)}:null" role="group" :aria-label="title(page)" @pointerleave="!drag&&(hover=null)">
   <template v-if="range"><i v-for="(line,r) in rowBands" :key="'strip'+r" aria-hidden="true" class="h-dband" :style="line"/></template>
   <template v-for="(c,j) in cells" :key="j">
    <button v-if="c" :data-value="c.id" :aria-label="c.full" :aria-pressed="anchor===null?selected(c.id):c.id===anchor" :tabindex="focus===c.id?0:-1"
     :class="{'h-dedge':edge(c.id),'h-din':inside(c.id),'h-dhot':anchor!==null,'h-dkey':hover===c.id,'h-dscan':year&&probe===c.id,'h-dbegin':effective[0]===c.id,'h-dend':effective[1]===c.id}"
     :style="{'--dt':Math.min(7,Math.abs(rank(c.id)-rank(effective[0]))),'--dx':direction}"
     @pointerenter="!drag&&($event.pointerType==='mouse'||$event.pointerType==='pen')&&(hover=c.id)" @focus="focus=c.id"
     @pointerdown="begin($event,c.id)" @click="click($event,c.id)" @keydown="key($event,c.id,j)">
     <Bloom v-if="month" :index="j" :selected="edge(c.id)" :between="inside(c.id)" :hover="hover===c.id" :pressed="pressed===c.id" :large="large"/>
     <Transition name="h-dpetal">
      <div class="h-dstamp" v-if="kind===92&&edge(c.id)" :key="c.id===effective[0]?0:1">
       <Bloom :index="c.id===effective[0]?0:2" stamp selected :hover="hover===c.id" :pressed="pressed===c.id" :large="large"/>
      </div>
     </Transition>
     <span :key="c.id" v-if="!month">{{c.text}}</span>
     <span v-else :key="'month'+c.id" class="h-dmonth-text"><em>{{j+1}}</em>月</span>
    </button>
    <span v-else></span>
   </template>
  </div>
 </section>
 <div v-if="kind!==91" class="h-dsummary" aria-live="polite"><span :key="summary">{{summary}}</span></div>
</div>
</template>

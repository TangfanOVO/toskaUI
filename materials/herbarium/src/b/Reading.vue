<script setup>
import {inject} from 'vue'
import Surface from '../g/Surface.vue'
const large=inject('bLarge',false)
import {sites} from './inkStudy.js'
import {onThread,tangent,stations,around,targets} from './weave.js'
import Relief from './Relief.vue'
import {computed,ref,nextTick,onBeforeUnmount,watch} from 'vue'
import {state as s,animate,design} from '../common.js'
import {gesture,tween,clamp} from './move.js'
import Life from './Life.vue'
import Envelope from './Envelope.vue'
import Chev from './Chev.vue'
const {i,v}=defineProps({i:Number,v:Object})

const inbox=[['暮霭','灯下飞来了第一只萤。'],['池畔','荷叶上有一颗星星。'],['竹林','晚风把绿光送进了林子。']]
function read(n){
 v.doc=v.doc===n?-1:n
 if(!v.seen.includes(n))v.seen.push(n)
}
const trial=design('b'+i)||1
const under=ref(-1),budding=ref(1),pointerDate=ref(-1)
let dateStop
function bloomDate(){
 dateStop?.()
 dateStop=tween(515,q=>budding.value=1-(1-q)**3)
}
const day=computed(()=>new Date(v.day)),now=new Date(),cal=ref()
const year=computed(()=>day.value.getFullYear()),m=computed(()=>day.value.getMonth())
const phase=computed(()=>m.value>7&&m.value<11?'果':m.value===11||m.value<2?'苞':'花')
const days=computed(()=>new Date(year.value,m.value+1,0).getDate())
const first=computed(()=>(new Date(year.value,m.value,1).getDay()+6)%7)
function select(d,focus=false){
 const old=year.value*12+m.value;budding.value=0;v.day=d.getTime();bloomDate()
 if(focus)nextTick(()=>cal.value?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true}))
 const next=year.value*12+m.value
 if(old!==next)animate(cal.value,[{transform:'translateX('+(next>old?9:-9)+'px)',opacity:.27},{opacity:1,transform:'none'}],320)
}
function month(k,focus=false){
 const j=m.value+k,limit=new Date(year.value,j+1,0).getDate()
 select(new Date(year.value,j,Math.min(day.value.getDate(),limit)),focus)
}
function keyDate(e){
 const d=day.value.getDate(),t={ArrowLeft:d-1,ArrowRight:d+1,ArrowUp:d-7,ArrowDown:d+7,Home:1,End:days.value}[e.key]
 if(t!==undefined){e.preventDefault();select(new Date(year.value,m.value,t),true)}
 else if(/^Page(Up|Down)$/.test(e.key)){e.preventDefault();month(e.key==='PageUp'?-1:1,true)}
}
const labels=['花粉','蜂群','果实','种子']
const leg=ref(stations[v.node??0]),crawl=computed(()=>onThread(leg.value))
const bearing=ref(tangent(leg.value,1)),feet=ref([.5,.5,.5])
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const smooth=t=>t*t*(3-2*t)
let stop,goal=v.node
function pluck(n){
 stop?.()
 const from=leg.value,d=around(from,stations[n]),dist=Math.abs(d),dir=Math.sign(d)
 goal=v.node=n
 if(dist<.04){feet.value=[.5,.5,.5];return}
 const start=bearing.value,turn=delta(start,tangent(from,dir))
 const prepare=26+48*Math.abs(turn),total=prepare+86+3.77*dist
 stop=tween(total,t=>{
   const time=t*total
   if(time<prepare){
     const f=time/prepare,k=.3*Math.sin(Math.PI*f)
     bearing.value=start+turn*smooth(f)
     feet.value=[.5+k,.5-k,.5]
     return
   }
   const u=(time-prepare)/(total-prepare),walked=d*(.52*u+.48*smooth(u))
   leg.value=from+walked
   bearing.value=tangent(leg.value,dir)
   const stride=.48*Math.sin(walked*Math.PI/5.92)*Math.min(1,u*12,(1-u)*12)
   feet.value=[.5+stride,.5-stride,.5]
 },()=>{leg.value=stations[n];feet.value=[.5,.5,.5];stop=null})
}
// Keep a second copy in the enlarged preview at the same station.
watch(()=>v.node,n=>{
 if(i!==7||goal===n)return
 stop?.();goal=n;leg.value=stations[n];bearing.value=tangent(leg.value,1);feet.value=[.5,.5,.5]
})
const flying=ref(false),passing=ref(-1)
let flight
const projects=['山居','水岸'],box=ref(),letter=ref(),hovering=ref(-1),picking=ref(false),offset=ref([0,0]),archiveType=design('b8')||1
function rim(c){
 const front=c.parentElement.querySelector('.b-rim')
 const ctx=front.getContext('2d')
 front.width=c.width;front.height=c.height
 ctx.drawImage(c,0,0)
}
function point(r){return [r.left+r.width*.5,r.top+r.height*.5]}
function home(){
 const paper=letter.value.querySelector('.b-env')
 const z=box.value.offsetWidth/box.value.getBoundingClientRect().width
 const [x,y]=point(paper.getBoundingClientRect())
 return {paper,z,x:x-offset.value[0]/z,y:y-offset.value[1]/z}
}
function nestPoint(n,{x,y,z,paper}){
 if(n<0)return [0,0,1]
 const holder=box.value.querySelectorAll('.b-basket')[n]
 const r=holder.getBoundingClientRect(),scale=.381
 return [(r.left+r.width*.51-x)*z,(r.top+r.height*.167+r.width*scale*.325-y)*z,r.width*scale*z/paper.clientWidth]
}
function place(n,rollback=false){
 const prev=v.mail,el=box.value.querySelectorAll('.b-nest')[n],take=n===prev&&!rollback
 const midway=flying.value&&letter.value.querySelector('.b-env').getBoundingClientRect()
 flight?.cancel()
 const a=home(),paper=a.paper
 const [fromX,fromY,fromS]=midway?[(midway.left+midway.width/2-a.x)*a.z,(midway.top+midway.height/2-a.y)*a.z,midway.width*a.z/paper.clientWidth]:picking.value?[...offset.value,1.08]:nestPoint(prev,a)
 const [x,y,size]=nestPoint(take?-1:n,a)
 const f=(x,y,r,s)=>({transform:'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+s+')'})
 const frames=[f(fromX,fromY,prev<0?2:-9,fromS),{...f(x*.56+fromX*.44,y*.56+fromY*.44-(picking.value?7:25),-14,.97),offset:.47},f(x,y,take||n<0?0:-9,size)]
 flying.value=!s.still
 flight=animate(paper,frames,picking.value?321:530,{easing:'cubic-bezier(.28,.21,.22,1)'})
 if(flight)flight.onfinish=()=>flying.value=false
 v.mail=take?-1:n
 if(el&&!rollback&&!take)animate(el.querySelector('.b-basket'),[{transform:'none'},{transform:'translateY(2px) scale(1.02,.966)',offset:.76},{transform:'none'}],picking.value?439:704)
}
const drag=gesture(p=>{
 const targets=[...box.value.querySelectorAll('.b-nest')],source=targets.indexOf(p.el)
 if(source>=0&&source!==v.mail){p.ignore=true;return}
 flight?.cancel();flying.value=false
 const a=home()
 p.lift=[(p.x-a.x)*a.z,(p.y-a.y)*a.z]
 p.targets=targets.map(el=>el.getBoundingClientRect())
 if(source===-1&&v.mail===-1)picking.value=true
},(p,e)=>{
 if(p.ignore)return
 if(p.moved){picking.value=true;offset.value=[p.dx+p.lift[0],p.dy+p.lift[1]]}
 hovering.value=p.targets.findIndex(r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)
},(p,cancel)=>{
 if(p.ignore)return
 if(p.moved){
  if(!cancel&&hovering.value>=0&&hovering.value!==v.mail)place(hovering.value)
  else place(v.mail,true)
 }
 offset.value=[0,0];hovering.value=-1;picking.value=false
})
onBeforeUnmount(()=>{stop?.();dateStop?.();flight?.cancel()})
</script>
<template>
<div v-if="i===5" class="b-inbox" @keydown.esc="v.doc=-1">
 <div class="b-inbox-title"><strong>夜间来信</strong><small aria-live="polite">{{v.seen.length===3?'已读完':3-v.seen.length+' 封未读'}}</small>
 <button v-if="v.seen.length" @click="v.seen=[];v.doc=-1" class="b-link">重标未读</button></div>
 <button v-for="([name,text],j) in inbox" :key="name" :class="{seen:v.seen.includes(j)}" :aria-expanded="v.doc===j" @pointerenter="e=>{if(e.pointerType==='mouse')passing=j}" @pointerleave="passing=-1" @focus="passing=j" @blur="passing=-1" @click="read(j)">
  <span class="b-light" :style="{'--tilt':[19,-13,34][j]+'deg'}"><Life :angle="[.2,-.29,.38][j]" name="star" :lean="[passing===j?-.19:0,passing===j?.28:0]" :pose="v.seen.includes(j)?v.doc===j?.25:0:1"/><i/></span>
  <span>{{name}}</span><small>{{v.doc===j?'收起':v.seen.includes(j)?'已读':'未读'}}</small><Chev :dir="v.doc===j?'up':'down'"/>
  <span class="b-reveal" :class="{shown:v.doc===j}" :aria-hidden="v.doc!==j"><span>{{text}}</span></span>
 </button>
</div>
<div v-else-if="i===6" class="b-cal" :class="'b-date-'+trial">
 <div class="b-month">
  <button aria-label="上个月" @click="month(-1)"><Chev dir="left"/></button>
  <button aria-label="回到今天" @click="select(new Date())"><Life v-if="s.branches" :name="phase==='果'?'fruit':'blossom'" :pose="phase==='苞'?.12:1"/>
   <span aria-live="polite">{{year}} 年 {{m+1}} 月<small>{{phase==='苞'?'含苞':phase==='果'?'结实':'花期'}} · {{day.getDate()}} 日</small></span>
  </button>
  <button aria-label="下个月" @click="month(1)"><Chev/></button>
 </div>
 <div class="b-month-days" ref="cal" role="group" aria-label="选择日期" @keydown="keyDate">
  <small v-for="w of '一二三四五六日'" :key="w">{{w}}</small>
  <button v-for="j in days" :key="j" :aria-pressed="day.getDate()===j" :tabindex="day.getDate()===j?0:-1"
    :aria-current="now.getFullYear()===year&&now.getMonth()===m&&now.getDate()===j?'date':null" :aria-label="year+'年'+(m+1)+'月'+j+'日'"
    :style="{gridColumnStart:j===1?first+1:null}" @pointerenter="e=>{if(e.pointerType==='mouse')under=j}" @pointerleave="under=-1"
    @pointerdown="pointerDate=j" @pointerup="pointerDate=-1" @pointercancel="pointerDate=-1" @blur="pointerDate=-1"
    @click="select(new Date(year,m,j))">
    <span v-if="day.getDate()===j" class="b-bloomdate">
      <Surface kind="32a" :large="large" :pose="[pointerDate===j?.45:budding,0,0,0]"/>
    </span>
    <span v-else-if="under===j||pointerDate===j" class="b-calhover"><Life name="blossom" :pose="pointerDate===j?.52:0" plain/></span>
    <span class="b-daynum">{{j}}</span>
   </button>
 </div>
</div>
<div v-else-if="i===7" class="b-network shape-1">
 <Relief class="b-silk" kind="silk"/>
 <svg viewBox="0 0 254 146" aria-hidden="true"><g fill="none" stroke="currentColor">
  <g v-for="(path,j) in targets" :key="j">
   <path :d="path" stroke-width="19" opacity="0" pointer-events="stroke" style="cursor:pointer" @click="pluck(j)"/>
  </g>
 </g></svg>
 <span class="b-spider" :style="{left:crawl[0]/2.54+'%',top:crawl[1]/1.46+'%',transform:'translate(-50%,-50%) rotate('+bearing+'rad)'}"><Life name="spider" direct plain :multi="feet"/></span>
 <button v-for="([x,y],j) in sites" :key="j" :style="{left:x/2.54+'%',top:y/1.46+'%',translate:'-50% '+(y<60?'-100%':'0')}" :aria-pressed="v.node===j" @click="pluck(j)">{{labels[j]}}</button>
 <small aria-live="polite" :key="v.node">{{['花粉随蜂去','蜂访花，助结果','果中藏着种子','种子生根，又开花'][v.node]}}</small>
</div>
<div v-else ref="box" class="b-projects" :class="'filing-'+archiveType">
 <button ref="letter" class="b-mail" :class="{picking,flying,stored:v.mail>=0}" v-on="drag" @click="v.mail===-1?place(0):place(v.mail)">
  <span class="b-origin">
   <svg v-if="v.mail>=0" viewBox="0 0 26 24" width="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 10 9 16M3 10H15Q22 10 22 17V20"/></svg>
   <Envelope :art="s.branches" :open="picking?.24:0" :style="{translate:offset[0]+'px '+offset[1]+'px'}"/>
  </span>
  <span class="b-mail-title"><strong>春日来信</strong><small aria-live="polite">{{v.mail===-1?(picking?'松手放入巢中':'拖动信件归档'):projects[v.mail]+' · 取回'}}</small></span>
 </button>
 <button v-for="(name,j) in projects" :key="name" class="b-nest" v-on="drag" :class="{ready:hovering===j}" :aria-pressed="v.mail===j" :aria-label="name+(v.mail===j?' · 取回':' · 归档')" @click="place(j)">
  <span class="b-basket">
   <Life :name="j?'rushes':'nest'" @drawn="rim" :pose="hovering===j?1:v.mail===j?.44:0"/>
   <Envelope v-if="v.mail===j&&!flying&&!picking" :art="s.branches"/><canvas class="b-rim" aria-hidden="true"/>
  </span>
  <span class="b-filing-label">{{name}}<small>{{v.mail===j?1:0}} 封</small></span>
 </button>
</div>
</template>

<script setup>
import {computed,ref,watch,nextTick,onBeforeUnmount,useId} from 'vue'
import {state as s} from '../common.js'
import {paperMotion} from '../h/paperMotion.js'
import Pose from '../h/tint/Pose.vue'
import {scroll} from './models.js'
import Icon from '../Icon.vue'
const p=defineProps({v:Object,large:Boolean})
const os=navigator.platform
const pages=['雨后初晴','松下听泉','湖上夜归'],words=['石阶上还湿着，南窗已照进日光。','水声一阵一阵，从松针间漏下来。','船头转过芦丛，月亮也跟着转了弯。']
const open=ref(false),hover=ref(false),dialog=ref(),trigger=ref(),field=ref(),search=ref(''),pos=ref(0),uid=useId()
const {progress:t}=paperMotion(()=>open.value,425,285)
// A frond grows along the diagonal. Each opposite pair unfurls a little
// later near the tip, then the margins meet beyond the edge of the paper.
const frond=computed(()=>{
 const x=t.value
 if(x>=1)return 'none'
 const a=x*(1.74-.74*x),path=[]
 for(let j=0;j<=132;j++){
   const angle=-.48+j/132*2.56
   const offset=angle-.76
   const edge=.5+.5*Math.cos(offset*23+.59*Math.sin(8*offset)+.7)
   const lobe=(.8+.2*Math.cos(12*offset))*(1-edge)*Math.sin(Math.PI*Math.min(1,x*1.35))
   const reach=156*a*(1+.17*Math.cos(offset*3))*(1-.117*lobe)
   path.push((7+reach*Math.cos(angle))+'% '+(8+reach*Math.sin(angle))+'%')
 }
 return 'polygon(0 0, '+path.join(',')+', 0% '+(x*150)+'%)'
})
const marked=computed(()=>p.v.saved.includes(p.v.page))
function mark(){
 const v=p.v
 v.saved=marked.value?v.saved.filter(i=>i!==v.page):[...v.saved,v.page]
}
const items=computed(()=>[
 ...pages.map((name,i)=>({name,tag:'打开',go:()=>p.v.page=i})),
 {name:marked.value?'取消收藏':'收藏此篇',tag:'花签',go:mark},
 {name:p.v.reading?'收起正文':'展开正文',tag:'阅读',go:()=>p.v.reading=!p.v.reading}
].filter(d=>(d.name+d.tag).includes(search.value.trim())))
function show(){
 if(s.disabled)return
 pos.value=0;search.value='';open.value=true
 if(s.demo)dialog.value.open=true
 else if(!dialog.value.open)dialog.value.showModal()
 nextTick(()=>field.value?.focus({preventScroll:true}))
}
function hide(){open.value=false}
function choose(i){
 if(!open.value||!items.value[i])return
 items.value[i].go();hide()
}
function hot(e){
 if(e.isComposing)return
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();open.value?hide():show();return
 }
 if(!open.value)return
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hide();return}
 if(e.target!==field.value)return
 if(e.key==='Enter'){e.preventDefault();choose(pos.value)}
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault()
   const n=items.value.length
   if(n)pos.value=(pos.value+n+(e.key==='ArrowDown'?1:-1))%n
   if(!s.demo)nextTick(()=>dialog.value?.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'}))
 }
}
watch(()=>[s.disabled,s.zoom],hide)
watch([t,open],()=>{if(!open.value&&t.value===0&&dialog.value?.open){dialog.value.close();trigger.value?.focus({preventScroll:true})}},{flush:'post'})
onBeforeUnmount(()=>dialog.value?.close())
</script>
<template>
 <div class="i-command" @keydown="hot">
  <button class="i-list" ref="trigger" @click="show" aria-haspopup="dialog" :aria-expanded="open" @pointerenter="hover=true" @pointerleave="hover=false">
   <Pose :draw="scroll" :w="62" :h="74" :goal="[+open,+hover]" :large="large"/>
   <span>打开命令</span><kbd>{{/Mac/.test(os)?'⌘':'Ctrl'}} K</kbd>
  </button>
  <div class="i-article" aria-live="polite">
   <Transition name="i-breathe" mode="out-in"><strong :key="v.page">{{pages[v.page]}}</strong></Transition>
   <small v-if="marked">已收藏</small>
   <div class="i-fold" :class="{expanded:v.reading}" :aria-hidden="!v.reading"><div>{{words[v.page]}}</div></div>
  </div>
  <dialog class="i-dialog" aria-label="文稿命令" ref="dialog" @cancel.prevent="hide" @click.self="hide" :style="{'--turn':t}">
   <div class="i-commands" :inert="!open" :style="{clipPath:frond}">
    <header>
     <Pose :draw="scroll" :w="62" :h="74" :goal="[+open,+!!search]" :large="large"/>
     <input ref="field" role="combobox" aria-label="搜索命令" :aria-expanded="open" aria-autocomplete="list" :aria-controls="uid" :aria-activedescendant="items.length?uid+'-'+pos:undefined" placeholder="搜索命令或篇名" v-model="search" @input="pos=0" maxlength="50"/>
     <button @click="hide" aria-label="关闭命令"><Icon name="close"/></button>
    </header>
    <div role="listbox" aria-label="可用命令" :id="uid" :style="{height:Math.max(1,items.length)*44+'px'}">
     <div role="option" v-for="(item,i) in items" :id="uid+'-'+i" :key="item.name" :aria-selected="pos===i" @pointermove="pos=i" @mousedown.prevent @click="choose(i)">
       {{item.name}}<small>{{item.tag}}</small>
     </div>
     <div v-if="!items.length" role="status">没找到相关命令</div>
    </div>
   </div>
  </dialog>
 </div>
</template>

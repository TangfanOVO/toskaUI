<script setup>
import {computed,ref,nextTick,watch} from 'vue'
import {state as s} from '../../common.js'
import {clamp,pad,mdays} from './data.js'
const p=defineProps({value:String,clock:Boolean,tracking:Boolean,pending:Boolean,label:String,bad:Boolean})
const emit=defineEmits(['input','commit','part'])
const node=ref(),labels=p.clock?['时','分']:['年','月','日'],sizes=p.clock?[2,2]:[4,2,2]
const segments=computed(()=>p.pending?['','','']:p.value.split(p.clock?':':'-'))
const min=p.clock?0:1
const max=i=>p.clock?[23,59][i]:[9999,12,mdays(+segments.value[0],+segments.value[1])||31][i]
function change(i,s){
 const v=segments.value.slice()
 v[i]=s
 emit('input',v.join(p.clock?':':'-'))
}
function point(e,i){
 const node=e.currentTarget
 if(node.getRootNode().activeElement===node)return
 e.preventDefault()
 select(i)
}
function focus(e,i){
 emit('part',i)
 e.target.select()
}
function select(i){
 if(s.demo)return
 const el=node.value.querySelectorAll('input')[i]
 if(el){el.focus({preventScroll:true});el.select()}
}
function adjust(i,delta){
 const n=+segments.value[i]||min
 const v=segments.value.slice()
 const top=max(i)
 const boundary=!p.clock&&i===0
 const next=delta==='home'?min:delta==='end'?top:boundary?clamp(n+delta,min,top):min+((n-min+delta)%(top+1-min)+(top+1-min))%(top+1-min)
 v[i]=pad(next,sizes[i])
 if(!p.clock&&i!==2&&+v[2]>mdays(+v[0],+v[1]))v[2]=pad(mdays(+v[0],+v[1]))
 emit('input',v.join(p.clock?':':'-'))
 nextTick(()=>select(i))
}
function type(e,i){
 const s=e.target.value.replace(/\D/g,'').slice(0,sizes[i])
 e.target.value=s
 change(i,s)
 if(s.length===sizes[i]&&i<sizes.length-1)nextTick(()=>select(i+1))
}
function blur(i){
 const s=segments.value[i]
 if(s&&s.length<sizes[i])change(i,s.padStart(sizes[i],'0'))
 emit('commit')
}
function key(e,i){
 if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return
 const el=e.target,caret=el.selectionStart===el.selectionEnd
 if(e.shiftKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return
 if(caret&&((e.key==='ArrowLeft'&&el.selectionStart>0)||(e.key==='ArrowRight'&&el.selectionEnd<el.value.length)))return
 if(caret&&/^\d$/.test(e.key)&&el.value.length===sizes[i]){
   const pos=Math.min(sizes[i]-1,el.selectionStart)
   el.setSelectionRange(pos,pos+1)
 }
 switch(e.key){
  case 'ArrowUp':adjust(i,1);break
  case 'ArrowDown':adjust(i,-1);break
  case 'Home':adjust(i,'home');break
  case 'End':adjust(i,'end');break
  case 'ArrowLeft':select(i-1);break
  case 'ArrowRight':case '/':case '-':case ':':select(i+1);break
  case 'Enter':e.target.blur();break
  default:return
 }
 e.preventDefault()
 e.stopPropagation()
}
function paste(e,i){
 const text=e.clipboardData.getData('text/plain').trim()
 const match=text.match(p.clock?/^(\d{1,2}):(\d{1,2})$/:/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/)
 if(!match)return
 e.preventDefault()
 emit('input',match.slice(1).map((s,j)=>s.padStart(sizes[j],'0')).join(p.clock?':':'-'))
 nextTick(()=>select(i))
}
// Animate the outgoing value on a separate clipped, aria-hidden layer.
 // Keep the editable input in place so selection, undo and IME survive.
watch(segments,(values,previous)=>{
 if(s.still||s.disabled||!node.value)return
 const controls=node.value.querySelectorAll('.h-ddigit')
 values.forEach((value,i)=>{
   if(value===previous[i])return
   const cell=controls[i],input=cell.querySelector('input'),old=cell.querySelector('i')
   for(const el of [input,old])el.getAnimations().filter(a=>!a.transitionProperty).forEach(a=>a.cancel())
   if(p.tracking)return
   const editing=input.getRootNode().activeElement===input
   const opts={duration:(editing?250:365)*(s.slow?2.5:1),easing:'cubic-bezier(.2,.75,.24,1)'}
   const sign=+value>=+previous[i]?1:-1
   if(!editing&&previous[i].length===sizes[i]){
     old.textContent=previous[i]
     old.animate([{opacity:.78,transform:'translateY(0)'},{opacity:0,transform:'translateY('+(-sign*15)+'px)'}],opts)
   }
   input.animate([{opacity:editing?.74:.2,transform:'translateY('+(sign*(editing?3:11))+'px)'},{opacity:1,transform:'translateY(0)'}],opts)
 })
},{flush:'post'})
</script>
<template>
<div ref="node" class="h-dsegments" :class="{'h-dclock':clock}" role="group" :aria-label="label">
 <template v-for="(name,i) in labels" :key="name">
  <div class="h-ddigit"><i aria-hidden="true"></i>
  <input :value="segments[i]" role="spinbutton" :aria-label="label+name" :aria-invalid="bad||undefined" :aria-valuemin="min" :aria-valuemax="max(i)" :aria-valuenow="segments[i]?+segments[i]:undefined" :maxlength="sizes[i]" :size="sizes[i]" :class="{'h-dyear':sizes[i]===4}" inputmode="numeric" autocomplete="off" :placeholder="pending?(i?'––':'––––'):name"  @input="type($event,i)" @blur="blur(i)" @focus="focus($event,i)" @mousedown.left="point($event,i)" @keydown="key($event,i)" @paste="paste($event,i)"/></div>
  <span v-if="!clock||!i" aria-hidden="true">{{clock?'∶':name}}</span>
 </template>
</div>
</template>

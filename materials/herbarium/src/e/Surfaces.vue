<script setup>
import {computed,nextTick,onBeforeUnmount,onMounted,ref,shallowRef,watch} from 'vue'
import {
 SplitterGroup,SplitterPanel,SplitterResizeHandle,
 TooltipProvider,TooltipRoot,TooltipTrigger,TooltipContent,TooltipArrow,
 AlertDialogRoot,AlertDialogTrigger,AlertDialogPortal,AlertDialogOverlay,AlertDialogContent,
 AlertDialogTitle,AlertDialogDescription,AlertDialogCancel,AlertDialogAction
} from 'reka-ui'
import {state as s} from '../common.js'
import Shoot from './surfaces/Shoot.vue'
import PetalReveal from '../h/PetalReveal.vue'
import {paperMotion} from '../h/paperMotion.js'
const p=defineProps({item:Object,large:Boolean})
const {id,slot:n}=p.item
s.values[id]??=n===4?{ratio:50}:n===5?{remind:false}:{removed:false}
const v=s.values[id],root=ref(),open=ref(false),active=ref(false)
const {progress:confirmPaper,motion:petals}=n===6?paperMotion(()=>open.value,580,420):{}
const blocked=computed(()=>s.disabled||(!p.large&&s.zoom!==null))
const panel=ref(),dragging=ref(false)
const ratio=()=>Math.min(68,Math.max(32,+v.ratio||50))
const start=n===4?ratio():50
function layout([left,right]){
 if(right!=null&&!blocked.value)v.ratio=Math.round(left*100)/100
}
function resize(value){
 const first=panel.value
 if(first&&Math.abs(first.getSize()-value)>.006)first.resize(value)
}
function divide(){if(!blocked.value)resize(50)}
if(n===4)watch(()=>[v.ratio,blocked.value],()=>{if(!blocked.value)resize(ratio())},{flush:'post'})

// The button is a real toggle. A long touch reads the tooltip without
// dispatching its compatibility click as a change to the reminder.
let clock,timeout,hold,read=false,mute=false
function clear(){clearTimeout(clock);clearTimeout(timeout);hold=null}
function press(e){
 if(!e.isPrimary||blocked.value||e.button!==0)return
 clear();read=false;active.value=true;mute=false
 if(e.pointerType!=='touch')return
 hold=[e.pointerId,e.clientX,e.clientY]
 clock=setTimeout(()=>{
   read=true;open.value=true
   timeout=setTimeout(()=>open.value=false,4300)
 },420)
}
function move(e){if(hold&&hold[0]===e.pointerId&&Math.hypot(e.clientX-hold[1],e.clientY-hold[2])>9)cancel()}
function release(){active.value=false;hold=null;clearTimeout(clock)}
function cancel(){mute=false;if(hold){read=true;open.value=false}release()}
function toggle(e){
 if(read&&e.detail){e.preventDefault();e.stopImmediatePropagation();read=false;return}
 if(!blocked.value){mute=true;v.remind=!v.remind;open.value=false}
}
function show(value){open.value=!blocked.value&&value&&!mute}

// Keep the portal in the book's shadow tree and in an enlarged native
// dialog's top layer. A portal on document.body would be inert there.
const portal=shallowRef(null)
onMounted(()=>{if(n===6)portal.value=root.value.closest('dialog,.book')})
function restoreFocus(){
 nextTick(()=>{
   if(!blocked.value)root.value?.querySelector(v.removed?'.es-undo':'.es-remove')?.focus({preventScroll:true})
 })
}
function undo(){v.removed=false;restoreFocus()}
watch(blocked,b=>{if(b){clear();open.value=active.value=dragging.value=false}})
onBeforeUnmount(clear)
</script>
<template>
<div v-if="n===4" ref="root" class="es es-split" :class="{measuring:dragging}">
 <SplitterGroup direction="horizontal" :keyboard-resize-by="2" @layout="layout">
  <SplitterPanel ref="panel" :default-size="start" :min-size="32" class="es-column" aria-label="东窗">
   <div><strong>东窗</strong>
   <small><time>06:30</time><i>{{ Math.round(v.ratio) }}%</i></small>
   <p>雨停了，竹尖还挂着水。</p></div>
  </SplitterPanel>
  <SplitterResizeHandle class="es-stalk" :disabled="blocked" :tabindex="blocked?-1:0"
   aria-label="调整东窗与西窗宽度" :aria-valuetext="'东窗 '+Math.round(v.ratio)+'%，西窗 '+(100-Math.round(v.ratio))+'%'"
   :hit-area-margins="{fine:0,coarse:2}" @dragging="dragging=$event" @dblclick="divide" @keydown.enter.prevent="divide"
   @pointerenter="active=true" @pointerleave="active=false" @pointercancel="active=false">
   <Shoot kind="bamboo" :large="large" :value="(v.ratio-50)/18" :intent="dragging?1:active?.36:0"/>
   <svg viewBox="0 0 42 16" aria-hidden="true"><path d="M11 4 7 8l4 4M31 4l4 4-4 4"/></svg>
  </SplitterResizeHandle>
  <SplitterPanel :default-size="100-start" :min-size="32" class="es-column" aria-label="西窗">
   <div><strong>西窗</strong>
   <small><time>17:20</time><i>{{ 100-Math.round(v.ratio) }}%</i></small>
   <p>夕阳斜进来，照亮半册书。</p></div>
  </SplitterPanel>
 </SplitterGroup>
</div>
<div v-else-if="n===5" ref="root" class="es es-tip">
 <TooltipProvider :delay-duration="270">
  <TooltipRoot :open="open" @update:open="show" :disabled="blocked">
   <TooltipTrigger class="es-tip-button" :aria-pressed="!!v.remind" :disabled="blocked"
    @focus="mute=false" @blur="mute=false" @pointerdown="press" @pointerup="release" @pointermove="move" @pointerleave="cancel"
    @pointercancel="cancel" @click.capture="toggle" @contextmenu.prevent>
    <Shoot kind="glory" :large="large" :value="v.remind?1:0" :intent="open?1:active?.5:0"/>
    <span>{{v.remind?'已设提醒':'开花提醒'}}</span>
   </TooltipTrigger>
   <TooltipContent class="es-hint" side="top" position-strategy="absolute"  :side-offset="large?6:8" :collision-padding="8">
    {{v.remind?'取消晨间赏花提醒':'每天 06:30 提醒我赏花'}}
    <TooltipArrow class="es-arrow" :width="12" :height="5"/>
   </TooltipContent>
  </TooltipRoot>
 </TooltipProvider>
</div>
<div v-else ref="root" class="es es-note">
 <AlertDialogRoot :open="open||confirmPaper>0" @update:open="show">
  <Shoot kind="kaki" :large="large" :value="v.removed?1:0" :intent="open?1:active?.45:0"/>
  <span role="status"><strong>{{v.removed?'已移除':'霜降小记'}}</strong>
    <span>{{v.removed?'霜降小记':'院里的柿子熟了。'}}</span>
  </span>
  <button v-if="s.demo&&!v.removed" class="es-remove" @click="show(true)">移除</button>
  <AlertDialogTrigger v-else-if="!v.removed" class="es-remove" :disabled="blocked" aria-label="移除霜降小记"
   @pointerenter="active=true" @pointerleave="active=false" @blur="active=false">移除</AlertDialogTrigger>
  <button v-else type="button" class="es-undo" :disabled="blocked" @click="undo">撤销</button>
  <component :is="s.demo?'div':AlertDialogPortal" v-if="portal&&(!s.demo||open||confirmPaper>0)" :to="s.demo?null:portal">
   <AlertDialogOverlay v-if="!s.demo" class="es-dim" :style="{opacity:open?1:confirmPaper}"/>
   <component :is="s.demo?'div':AlertDialogContent" class="es-alert" :inert="!open" @close-auto-focus.prevent="restoreFocus" @keydown.left.stop @keydown.right.stop>
    <PetalReveal kind="alert" :motion="petals">
    <div class="es-paper">
    <div class="es-summary">
     <Shoot kind="seal" :large="large" :value="0" :intent="1"/>
     <div>
      <AlertDialogTitle class="es-title">移除「霜降小记」？</AlertDialogTitle>
      <AlertDialogDescription class="es-explain">只在本页移除，可撤销。</AlertDialogDescription>
     </div>
    </div>
    <div class="es-actions" :style="{opacity:Math.max(0,(confirmPaper-.69)/.31)}">
     <button v-if="s.demo" class="es-cancel" @click="show(false)">取消</button>
     <AlertDialogCancel v-else class="es-cancel">取消</AlertDialogCancel>
     <button v-if="s.demo" class="es-confirm" @click="v.removed=true;show(false)">确认移除</button>
     <AlertDialogAction v-else class="es-confirm" :disabled="!open||confirmPaper<.81" @click="v.removed=true">确认移除</AlertDialogAction>
    </div>
    </div>
    </PetalReveal>
   </component>
  </component>
 </AlertDialogRoot>
</div>
</template>

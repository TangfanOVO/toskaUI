<script setup>
import {ref,computed,watch} from 'vue'
import {state as s} from '../common.js'
import Pose from '../h/tint/Pose.vue'
import {skiff} from './models.js'
import Icon from '../Icon.vue'
const p=defineProps({v:Object,large:Boolean})
const file=ref(),pick=ref(),over=ref(false),down=ref(false),warning=ref('')
const suffix=computed(()=>p.v.name.match(/.([.]([A-Za-z0-9]{1,8}))$/)?.[1]||'')
const stem=computed(()=>p.v.name.slice(0,p.v.name.length-suffix.value.length))
const size=computed(()=>{
 const bytes=p.v.size
 if(bytes<1024)return bytes+' B'
 return bytes<1048576?(bytes/1024).toFixed(1)+' KB':(bytes/1048576).toFixed(1)+' MB'
})
function receive(files){
 down.value=over.value=false
 if(s.disabled||!files?.length)return
 if(files.length!==1){warning.value='一次放入一个文件';return}
 const f=files[0]
 p.v.name=f.name;p.v.size=f.size;warning.value=''
 if(file.value)file.value.value=''
}
function drop(e){
 if(e.dataTransfer.items?.[0]?.webkitGetAsEntry?.()?.isDirectory){
   over.value=down.value=false;warning.value='请选择文件';return
 }
 receive(e.dataTransfer.files)
}
function clear(){
 if(s.disabled)return
 p.v.name='';p.v.size=0;warning.value=''
 pick.value.focus({preventScroll:true})
}
watch(()=>[s.zoom,s.disabled],()=>down.value=over.value=false)
</script>
<template>
 <div class="i-boat" :class="{over}" @dragover.prevent="over=!s.disabled" @dragleave="e=>{if(!e.currentTarget.contains(e.relatedTarget))over=false}" @drop.prevent="drop">
  <input ref="file" type="file" hidden @change="receive($event.target.files)"/>
  <button class="i-port" ref="pick" @click="!s.demo&&file.click()" @pointerdown="down=true" @pointerup="down=false" @pointercancel="down=false" @pointerleave="down=false">
    <Pose :draw="skiff" :goal="[+!!v.name,+over,+down]" :w="128" :h="88" :large="large"/>
    <span aria-live="polite"><strong :title="v.name"><template v-if="v.name&&!over"><span>{{stem}}</span>{{suffix}}</template><template v-else>{{over?'松开放入':'点选或拖入文件'}}</template></strong>
     <small>{{v.name?size+'　重新选择':'仅在本机预览'}}</small></span>
  </button>
  <div><small role="status">{{warning}}</small><button v-if="v.name" @click="clear">移除<Icon name="close"/></button>
    <button v-else @click="receive([{name:'春日短笺.txt',size:326}])">放入示例<Icon name="plus"/></button></div>
 </div>
</template>

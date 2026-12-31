<script setup>
import {computed,ref,watch} from 'vue'
import {TreeRoot,TreeItem} from 'reka-ui'
import {state as s} from '../common.js'
import Icon from '../Icon.vue'
import Sprig from './Sprig.vue'
import {groves,sites} from './data.js'
const p=defineProps({v:Object,large:Boolean})
const picked=computed(()=>sites.find(t=>t.name===p.v.place))
const hot=ref(''),held=ref(''),focus=ref('')
const owns=row=>row.value.children?.some(t=>t.name===p.v.place)
function select(event,row){
 // Reka emits both select and toggle on a click, only select on Enter/Space.
 if(!row.hasChildren)return
 event.preventDefault()
 if(event.detail.originalEvent.type!=='keydown')return
 const key=row._id
 p.v.expanded=p.v.expanded.includes(key)?p.v.expanded.filter(k=>k!==key):[...p.v.expanded,key]
}
watch(()=>[s.disabled,s.zoom],()=>hot.value=held.value=focus.value='')
</script>
<template>
<TreeRoot class="sl sl-grove" :data-note="v.place" selection-behavior="replace" :items="groves" v-model:expanded="v.expanded" :get-key="node=>node.name"
 :model-value="picked" @update:model-value="node=>{if(node)v.place=node.name}" :disabled="s.disabled"
 aria-label="观花地点" v-slot="{flattenItems}" @pointerleave="hot=held=''" @pointerup="held=''" @pointercancel="held=''" @keyup="held=''">
 <TransitionGroup name="sl-grow">
  <TreeItem v-for="row in flattenItems" :key="row._id" v-bind="row.bind" class="sl-row" :style="{'--twig':row.index}"
   @select="select($event,row)" @toggle="!row.hasChildren&&$event.preventDefault()" v-slot="{isExpanded,isSelected}"
   @pointerenter="hot=$event.pointerType==='mouse'?row._id:''" @pointerdown="held=row._id" @pointerleave="held=''"
   @focus="focus=row._id" @blur="focus=held=''" @keydown.space.enter="held=row._id">
    <Icon name="next" v-if="row.hasChildren" class="sl-fork"/>
    <Sprig kind="willow" :variant="row.index" :parent="row.hasChildren" :last="row.index===1" :large="large"
      :level="row.hasChildren?Number(isExpanded):isSelected?1:.14" :hot="hot===row._id||focus===row._id" :held="held===row._id" :enter="!row.hasChildren"/>
    <span>{{row._id}}</span>
    <small v-if="!isExpanded&&owns(row)">{{v.place}}</small>
    <Icon v-if="isSelected" class="sl-tick" name="check"/>
  </TreeItem>
 </TransitionGroup>
</TreeRoot>
</template>

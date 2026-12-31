<script setup>
import {computed} from 'vue'
import {state as s} from '../common.js'
import {initial,names,palette} from './list.js'
import Dye from './Dye.vue'
import Paths from './Paths.vue'
import Commands from './Commands.vue'
import Pocket from './Pocket.vue'
import Order from './Order.vue'
const p=defineProps({item:Object,large:Boolean})
const id=p.item.id
const panel={104:Dye,105:Dye,106:Paths,107:Commands,108:Pocket,109:Order}[id]
s.values[id]??=initial(id)
const v=s.values[id]
const caption=computed(()=>id==='104'?v.color+' · '+v.alpha+'%':id==='105'?v.colors.map(c=>names[palette.indexOf(c)]).join(' · '):id==='106'?'第 '+(v.depth+1)+' 层':id==='107'?'第 '+(v.page+1)+' 篇':id==='108'?v.name?'已选择':'待选择':v.order.map(x=>x+1).join(' · '))
</script>
<template><div class="h-ui i-ui" :data-piece="id" :data-note="caption"><component :is="panel" :v="v" :id="id" :large="large" :key="s.reset"/></div></template>

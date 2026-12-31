<script setup>
import menus from './menus/Panel.vue'
import dates from './dates/Panel.vue'
import tint from './tint/Panel.vue'
import base from './base/Panel.vue'
import {state as s} from '../common.js'
import {specimens} from './base/data.js'
import {area,initial} from './data.js'
import {computed} from 'vue'
const p=defineProps({item:Object,large:Boolean})
const id=p.item.id,view={menus,dates,tint,base}[area(id)]
s.values[id]??=initial(id)
const value=s.values[id]
// Keep review captions concise and omit free text, addresses and form values.
const context=computed(()=>{
 const v=value
 if(id==='42a')return '阅读 '+Math.round(v.progress*100)+'%'
 if(id==='43b')return v.text?'已输入':'待输入'
 if(id==='47a')return '第 '+(v.page+1)+' 幅 · '+specimens[v.page]
 if(id==='51a')return ['破晓','午后','入夜'][v.page]
 if(id==='81')return '题名 '+v.title.length+' 字'
 if(id==='82')return '已送 '+v.sent+' 封'
 if(id==='83')return v.failed?'断图':'头像 '+(v.index+1)
 if(id==='84'||id==='85')return '已选 '+v.selected.length
 if(id==='86'||[92,93,94,96,98].includes(+id))return v.start+' 至 '+v.end
 if(id==='99'||id==='101')return (v.name||v.place)?'已填写':'待填写'
 if(id==='100')return {idle:'待寄',sent:'已模拟寄出',error:'未寄出'}[v.result]
 if(id==='102')return ['1 ∶ 1','4 ∶ 3','16 ∶ 9'][v.frame]
 if(id==='103')return v.vertical?'分栏':'分段'
 return v.date||v.month||v.year||null
})
</script>
<template><div class="h-ui" :data-piece="id" :data-note="context"><component :is="view" :id="id" :v="value" :large="large" :key="s.reset"/></div></template>

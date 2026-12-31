<script setup>
import {provide} from 'vue'
import {state as s} from '../common.js'
import Viewing from './Viewing.vue'
import Reading from './Reading.vue'
import Weather from './Weather.vue'
const props=defineProps({item:Object,large:Boolean})
const i=props.item.slot
const defaults=[
 {pin:false},{turn:0},{marks:[]},{page:0,open:false},{open:false,doc:-1},{seen:[],doc:-1},
 {day:Date.now()},{node:0},{mail:-1},{page:0},{page:0},{open:true,page:0},{},{open:false,page:0},{page:0}
]
s.values[props.item.id]??=defaults[i]
const v=s.values[props.item.id]
provide('bLarge',props.large)
provide('bUid',props.item.id+(props.large?'_preview':'_card'))
</script>
<template>
<div class="b-set" :class="'b-slot-'+i" :data-b="i">
 <Viewing v-if="i<5" :i="i" :v="v"/>
 <Reading v-else-if="i<9" :i="i" :v="v"/>
 <Weather v-else :i="i" :v="v"/>
</div>
</template>

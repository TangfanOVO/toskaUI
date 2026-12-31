<script setup>
import {follow} from '../../g/motion.js'
import Mesh from '../Mesh.vue'
const p=defineProps({draw:Function,w:Number,h:Number,goal:Array,extra:{type:Array,default:()=>[]},large:Boolean})
const pose=follow(()=>p.goal,()=>false,'tint')
</script>
<template><Mesh :draw="draw" :w="w" :h="h" :pose="[...pose,...extra]" :large="large"/></template>

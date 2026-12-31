<script setup>
import {ref,onMounted} from 'vue'
import {state as s} from '../../common.js'
import Mesh from '../Mesh.vue'
import {monthly} from './flowers.js'
import {follow} from '../../g/motion.js'
const p=defineProps({index:Number,stamp:Boolean,selected:Boolean,between:Boolean,hover:Boolean,pressed:Boolean,large:Boolean})
const draw=monthly(p.index)
const ready=ref(!p.stamp||s.still)
onMounted(()=>ready.value=true)
const pose=follow(()=>[!ready.value?.27:p.selected?1:p.hover?.89:p.between?.81:p.index===7?.68:.49,+p.hover,+p.pressed],()=>false,'95')
</script>
<template><Mesh :w="54" :h="48" :draw="draw" :pose="pose" :large="large"/></template>

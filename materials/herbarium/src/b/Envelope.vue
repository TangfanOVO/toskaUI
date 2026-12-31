<script setup>
import Relief from './Relief.vue'
defineProps({open:{type:Number,default:0},art:Boolean})
</script>
<template>
 <span class="b-env" aria-hidden="true"><Relief kind="mail" :z="open"/></span>
</template>

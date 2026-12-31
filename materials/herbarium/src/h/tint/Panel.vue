<script setup>
import Avatar from './Avatar.vue'
import Choices from './Choices.vue'
import Pigment from './Pigment.vue'
const p=defineProps({id:String,v:Object,large:Boolean})
</script>
<template>
 <Avatar v-if="id==='83'" :v="v" :large="large"/>
 <Choices v-else-if="id==='84'||id==='85'" v-bind="p"/>
 <Pigment v-else v-bind="p"/>
</template>

<script setup>
import Choices from './Choices.vue'
import Cards from './Cards.vue'
defineProps({item:Object,large:Boolean})
</script>
<template>
  <Choices v-if="item.slot<4" :item="item" :large="large"/>
  <Cards v-else :item="item" :large="large"/>
</template>

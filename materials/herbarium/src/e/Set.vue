<script setup>
import Fields from './Fields.vue'
import Surfaces from './Surfaces.vue'
defineProps({item:Object,large:Boolean})
</script>
<template>
  <Fields v-if="item.slot<4" :item="item" :large="large"/>
  <Surfaces v-else :item="item" :large="large"/>
</template>

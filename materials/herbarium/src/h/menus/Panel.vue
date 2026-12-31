<script setup>
import Menu from './Menu.vue'
import Navigation from './Navigation.vue'
import Window from './Window.vue'
import Delivery from './Delivery.vue'
defineProps({id:String,v:Object,large:Boolean})
</script>
<template>
 <Menu v-if="['77','78','79'].includes(id)" :id="id" :v="v" :large="large"/>
 <Navigation v-else-if="id==='80'" :v="v" :large="large"/>
 <Delivery v-else-if="id==='82'" :v="v" :large="large"/>
 <Window v-else :id="id" :v="v" :large="large"/>
</template>


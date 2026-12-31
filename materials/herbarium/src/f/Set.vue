<script setup>
import {state as s} from '../common.js'
import Lookup from './Lookup.vue'
import Grove from './Grove.vue'
import Name from './Name.vue'
const props=defineProps({item:Object,large:Boolean})
const id=props.item.id
s.values[id]??=(id==='f1'?{flower:'白梅'}:id==='f2'?{place:'月洞门',expanded:['前庭']}:{title:'檐下初晴'})
const v=s.values[id]
</script>
<template>
 <Lookup v-if="id==='f1'" :v="v" :large="large"/>
 <Grove v-else-if="id==='f2'" :v="v" :large="large"/>
 <Name v-else :v="v" :large="large"/>
</template>

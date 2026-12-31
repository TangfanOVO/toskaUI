<script setup>
import {computed} from 'vue'
import {tide} from './tide.js'
const props=defineProps({active:Boolean})
const progress=tide(()=>props.active,660)
const wave=Math.PI*2
const petals=Array.from({length:100},(_,i)=>i/100*wave)
const clamp=x=>Math.max(0,Math.min(1,x))
function expand(t,cx,cy,rotation,radius){
 const p=clamp(t)
 if(!p)return ''
 const width=radius*(.04*Math.min(1,p*14)+.96*(p<.45?.33*(p/.45)**1.58:.33+.67*((p-.45)/.55)**1.7))
 const amplitude=Math.min(1,p*6)*Math.min(1,(1-p)*5)
 const path=petals.map(a=>{
    const f=a+rotation+(1-p)*.47,petal=Math.max(.0001,.5+.5*Math.cos(f*5))**.47
    const r=width*(1-amplitude*(.53-.51*petal+.022*Math.cos(3*a+.4)))
    return [(cx+r*Math.cos(a)).toFixed(2),(cy+r*Math.sin(a)).toFixed(2)].join(' ')
 })
 return 'M'+path.join('L')+'Z'
}
const shape=computed(()=>expand(progress.value,42,19,.06,53))
</script>
<template>
 <svg class="h-mwash" viewBox="0 0 84 38" aria-hidden="true" preserveAspectRatio="none">
  <path :d="shape"/>
 </svg>
</template>


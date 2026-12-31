<script setup>
import Relief from './Relief.vue'
import {onMounted,ref,watch} from 'vue'
import {seed} from '../loft.js'
import {state as s} from '../common.js'
defineOptions({inheritAttrs:false})
const props=defineProps({page:{type:Number,default:0},mist:Boolean,open:{type:Number,default:0}})
const fog=ref([])
function paintFog(el,layer){
 const ctx=el.getContext('2d')
 const im=ctx.createImageData(el.width,el.height),pixels=im.data
 const {cos,sin,max,min,exp}=Math
 const grain=seed(753+layer*337+props.page)
 const center=[73,169,119][layer],lift=[44,51,74][layer],span=[65,62,79][layer]
 const light=s.night?[191,211,222]:[245,246,243]
 const phase=layer*2.91+props.page*.71
 // Each bank follows a different saddle. Turbulence erodes its upstream
 // end, while the tail breaks into thinning, overlapping slips of fog.
 for(let x=0;x<el.width;x++){
   const a=x*.5,t=(a-center)/span
   const bend=lift+9*sin(a*.041+phase)+2.1*cos(a*.087-phase)+4*t
   const amp=6+2*sin(a*.082+phase)+3*cos(a*.036+1.1*phase)
   const fade=exp(-t*t*1.45)*min(1,x/58,(el.width-x)/58)
   for(let y=0;y<el.height;y++){
     const b=y*.5,z=b-bend
     const curl=.67*sin(b*.34+cos(a*.123)+phase)+.23*cos(b*.81+sin(a*.21))
     const drift=z+1.9*sin(a*.12+curl)+1.04*cos(a*.34+b*.07)+.67*curl
     const f=exp(-drift*drift/(amp*amp+9))
     const g=.42*exp(-((drift+9+curl)**2)/19)*(.57+.43*sin(a*.11+phase))
     const h=.41*exp(-((drift-11+1.5*curl)**2)/27)*(.57+.43*cos(a*.14))
     const weight=fade*(f+g+h)*(.83+.17*curl+.13*grain())
     const k=(y*el.width+x)*4
     pixels[k]=light[0];pixels[k+1]=light[1];pixels[k+2]=light[2]
     pixels[k+3]=(s.night?139:206)*weight
   }
 }
 ctx.putImageData(im,0,0)
}
function paint(){if(props.mist)fog.value.forEach(el=>paintFog(el,+el.dataset.layer))}
onMounted(paint)
watch(()=>[s.night,props.page],paint)
</script>
<template><Relief v-bind="$attrs" class="b-ink" kind="land" :page="page" :mist="mist" :z="open"/>
 <template v-if="mist"><canvas v-for="k in [0,1,2]" ref="fog" :key="k" :data-layer="k" class="b-fog" aria-hidden="true" width="540" height="200" :style="{translate:([-13,7,-19][k]*open)+'px '+([-3,-9,5][k]*open)+'px',opacity:1-open*(.26+k*.14)}"/></template>
</template>

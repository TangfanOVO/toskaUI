<script setup>
import {ref,computed,onBeforeUnmount,watch} from 'vue'
import {FormRoot,FieldRoot,FieldControl,FieldLabel} from 'reka-ui'
import {state as s} from '../../common.js'
import {follow} from '../../g/motion.js'
import Mesh from '../Mesh.vue'
import {seedMail} from './models.js'
const {v,large}=defineProps({v:Object,large:Boolean})
const busy=ref(false),press=ref(false),over=ref(false),tried=ref(false),form=ref()
function validAddress(address){
 const [local,domain,...extra]=address.split('@')
 if(!local||!domain||extra.length||local.length>64||/^\.|\.$|\.\.|[\s<>(),;:"]/.test(local))return false
 return domain.includes('.')&&domain.split('.').every(part=>/^[\p{L}\d](?:[\p{L}\d-]{0,61}[\p{L}\d])?$/u.test(part))
}
const error=computed(()=>!v.name.trim()?'请填写花名':!validAddress(v.address.trim())?'请填写完整邮箱':'')
const growth=computed(()=>.04+.13*Math.min(1,Array.from(v.name.trim()).length/3)+.11*Math.min(1,v.address.trim().length/12)+(error.value?0:.12))
const pose=follow(()=>[v.result==='sent'?1:busy.value?.78:growth.value+.14*over.value,Number(v.result==='error'),+press.value],()=>false,'100')
let timer
function abort(){
 clearTimeout(timer)
 busy.value=press.value=over.value=false
}
function submit(){
 if(busy.value)return
 tried.value=true
 if(error.value){
  form.value.querySelectorAll('input')[Number(!!v.name.trim())].focus()
  return
 }
 busy.value=true
 v.result='idle'
 timer=setTimeout(()=>{
  busy.value=false
  v.result=v.fail?'error':'sent'
  v.fail=false
 },s.still?50:s.slow?1900:800)
}
watch(()=>[v.name,v.address],()=>{abort();v.result='idle'},{flush:'sync'})
watch(()=>[s.disabled,s.zoom],abort)
onBeforeUnmount(abort)
</script>
<template>
<div ref="form">
<FormRoot class="h-b-mail" :aria-busy="busy" @submit.prevent="submit" novalidate>
 <FieldRoot v-for="(k,i) in ['name','address']" :key="k" :name="k" :invalid="tried&&!!error&&!!v.name.trim()===!!i">
  <FieldLabel>{{i?'邮箱':'花名'}}</FieldLabel>
  <FieldControl v-model="v[k]" :inputmode="i?'email':'text'" :maxlength="i?80:24" :placeholder="i?'name@example.com':'想寄哪一种种子'" :readonly="busy" autocomplete="off"/>
 </FieldRoot>
 <p aria-live="polite" :class="{'h-b-warn':tried&&error||v.result==='error'}">{{tried&&error?error:v.result==='error'?'未寄出，内容已保留':v.result==='sent'?'已模拟寄出 '+v.name:'本地演示，不会发送邮件'}}</p>
 <div class="h-b-bottom"><label><input type="checkbox" v-model="v.fail" :disabled="busy">模拟失败</label>
 <button type="submit" :disabled="busy" @pointerdown="press=true" @pointerup="press=false" @pointerenter="over=true" @pointerleave="press=false;over=false" @pointercancel="press=false">
 <Mesh :draw="seedMail" :w="64" :h="52" :pose="pose" :large="large"/>{{busy?'寄送中':v.result==='error'?'重试':v.result==='sent'?'再寄一封':'寄出'}}
 </button></div>
</FormRoot>
</div>
</template>

<script setup>defineProps({dir:String})</script>
<template><svg class="b-chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 3l5 5-5 5" :transform="'rotate('+({up:-90,down:90,left:180}[dir]||0)+' 8 8)'"/></svg></template>

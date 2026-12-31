<script setup>
defineProps({name:String})
const paths={
 mono:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM12 3v18',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 plus:'M12 4v16M4 12h16',
 mark:'M5.5 4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v17L12 16.6 5.5 21z',

 block:'M20.6 12a8.6 8.6 0 1 1-17.2 0 8.6 8.6 0 0 1 17.2 0ZM6 6l12 12',
 blank:'M6 5H18Q21 5 21 8V16Q21 19 18 19H6Q3 19 3 16V8Q3 5 6 5Z',
 up:'M12 20V4M5 11l7-7 7 7',down:'m5 9 7 7 7-7',
 bell:'M5 17c1-1.4 1-3.8 1-7a6 6 0 1 1 12 0c0 3.2 0 5.6 1 7H5zm5 3c1.1 1.1 2.9 1.1 4 0M12 2v2',

 moon:'M20.5 14.3A9 9 0 0 1 9.7 3.5a9 9 0 1 0 10.8 10.8Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 timer:'M10 2h4m3 5 2-2M9 6a8 8 0 1 1-3 2m6 6 3.6-4M2 11h4m-5 4h4m-2 4h3',
 reset:'M4 10a8.4 8.4 0 1 1 1 7M4 4v6h6',
 heart:'M12 20C10 18 3 14 3 8.8 3 3.1 9.4 2.2 12 7c2.6-4.8 9-3.9 9 1.8C21 14 14 18 12 20Z',
 send:'m3 10 18-7-6.7 18-3.1-7.7L3 10Zm8.2 3.3L21 3',
 lamp:'M9 18v-1c0-3-4-3.8-4-8a7 7 0 0 1 14 0c0 4.2-4 5-4 8v1ZM10 21h4',
 pencil:'m14.3 5.7 4 4M4 16 16.6 3.4a1.6 1.6 0 0 1 2.3 0l1.7 1.7a1.6 1.6 0 0 1 0 2.3L8 20l-5 1 1-5Z',
 open:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 fold:'M4 8c5 0 12-3 16-5 0 10-3 16-10 16A6 6 0 0 1 4 8Zm-2 14 13-11',
 turn:'M4 10a8 8 0 1 1 1 7M4 4v6h6M9 8l6-1v10l-6-1z',
 wave:'M3 12c0 6 18 6 18 0M1 16c0 7 22 7 22 0M12 2Q5 12 12 12T12 2Z',
 close:'m5 5 14 14M5 19 19 5',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',check:'m4 12 5 5L20 6',
 leaf:'M12 21C14 10 7 5 2 4q1 11 10 11M12 19C12 9 16 5 22 3q1 11-10 12'
}
</script>
<template><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path v-if="name==='mono'" d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none"/><path :d="paths[name]"/></svg></template>

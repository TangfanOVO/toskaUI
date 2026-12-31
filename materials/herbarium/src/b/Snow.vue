<script setup>
import Relief from './Relief.vue'
import {watch,ref} from 'vue'
import {state as s,animate} from '../common.js'
import {gesture,clamp} from './move.js'
import Life from './Life.vue'
const {v}=defineProps({v:Object})
const frost=ref(),map=ref(),area=ref(),cleared=ref(0),angle=ref(0),sag=ref(0)
let cover,matte,total,lastBurst=0,leaf,pack
function powder(el){pack=el;if(leaf)crystal(leaf)}
function crystal(el){
 leaf=el
 // Preserve the cutouts and saw teeth of the model. Powder settles on bright
 // ridges. The edge and curled underside remain translucent.
 const w=el.width,h=el.height
 cover=document.createElement('canvas');cover.width=w;cover.height=h
 const ctx=cover.getContext('2d'),img=el.getContext('2d').getImageData(0,0,w,h),d=img.data
 const snow=pack?.getContext("2d").getImageData(0,0,w,h).data
 // A separate ink layer preserves the original red-channel mask used to
 // place the powder, including the edges that have already been rubbed.
 if(s.mono&&map.value){
   map.value.width=w;map.value.height=h
   const print=new Uint8ClampedArray(d)
   for(let k=0;k<print.length;k+=4){
     const x=print[k]*.143+print[k+1]*.246+print[k+2]*.052
     const y=s.night?254-x:6+x
     print[k]=y;print[k+1]=y+3;print[k+2]=y+5
   }
   map.value.getContext('2d').putImageData(new ImageData(print,w,h),0,0)
 }
 matte=[];total=0
 let seed=4919
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3]||d[i]<d[i+1]*1.38){d[i+3]=0;continue}
   const x=i/4%w,y=Math.floor(i/4/w)
   const f=.34*Math.sin(x*.27+Math.sin(y*.32))+.3*Math.cos(y*.145+x*.09)+noise()
   const k=116+d[i]*.56+f*21
   if(snow?.[i+3]){
    for(let j=i;j<i+3;j++)d[j]=snow[j]+f*4
    d[i+3]*=clamp(.98+f*.12-y/h*.13)
   }else{d[i]=k;d[i+1]=k+13;d[i+2]=k+26;d[i+3]*=clamp(.92+f*.24-y/h*.19)}
   if(s.mono){
     const shade=.21*d[i]+.7*d[i+1]+.09*d[i+2]
     const y=s.night?232-.8*shade:shade
     d[i]=y;d[i+1]=y+3;d[i+2]=y+6
   }
   if((x+y*7)%5===0){matte.push(i+3);total+=d[i+3]}
 }
 ctx.putImageData(img,0,0);paint()
}
function paint(){
 if(!cover||!frost.value)return
 const c=frost.value,w=c.width=cover.width,h=c.height=cover.height
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(cover,0,0)
 ctx.globalCompositeOperation='destination-out'
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=w*.226
 for(const [x0,y0,x,y] of v.marks){
   ctx.beginPath();ctx.moveTo(x0*w,y0*h);ctx.lineTo(x*w+.05,y*h);ctx.stroke()
   for(let j=0;j<31;j++){
     const a=2.39996*j+x0*16,r=w*(.118+.021*Math.sin(j*4+y*36))
     ctx.beginPath();ctx.arc(x*w+r*Math.cos(a),y*h+r*Math.sin(a),w*(.014+.011*Math.sin(a*7)),0,Math.PI*2)
     ctx.fill()
     if(j%2){
       ctx.save()
       ctx.globalCompositeOperation='source-over'
       const xx=Math.floor(x*w+r*Math.cos(a)),yy=Math.floor(y*h+r*Math.sin(a))
       if(xx>=0&&xx<w&&yy>=0&&yy<h){
         const rr=1+(j%5)*.35
         ctx.drawImage(cover,xx,yy,rr,rr,xx,yy,rr,rr)
       }
       ctx.restore()
     }
   }
 }
 const d=ctx.getImageData(0,0,w,h).data
 cleared.value=total?Math.round(100-100*matte.reduce((a,j)=>a+d[j],0)/total):0
 if(cleared.value>78){ctx.clearRect(0,0,w,h);cleared.value=100}
}
watch(()=>v.marks.length,paint,{flush:'post'})
function flurry(x,y){
 if(s.still||performance.now()-lastBurst<46)return
 lastBurst=performance.now()
 for(let i=0;i<9;i++){
   const mote=document.createElement('i'),dx=(Math.random()-.5)*72,dy=3+Math.random()*15
   mote.style.cssText='left:'+(x*100+Math.random()*15-7)+'%;top:'+(y*100+Math.random()*12-6)+'%;width:'+(1.2+Math.random()**2*2.5)+'px'
   area.value.append(mote)
   const a=animate(mote,[{transform:'translate(0,0)'},{transform:'translate('+dx*.57+'px,-'+dy+'px)',opacity:.78,offset:.22},{transform:'translate('+dx+'px,'+(28+29*Math.random())+'px)',opacity:0}],450+Math.random()*330,{easing:'ease-in'})
   a.onfinish=()=>mote.remove()
 }
}
function mark(p,e){
 if(cleared.value===100)return
 const x=clamp((e.clientX-p.r.left)/p.r.width),y=clamp((e.clientY-p.r.top)/p.r.height)
 if(p.px!==undefined&&Math.hypot(p.px-x,p.py-y)<.022)return
 v.marks.push([p.px??x,p.py??y,x,y]);p.px=x;p.py=y
 if(v.marks.length>410)v.marks.splice(0,42)
 flurry(x,y)
}
function dip(p,e){
 if(!s.still){angle.value=clamp(((e.clientX-p.r.x)/p.r.width-.5)*17,-7,7);sag.value=5+e.pressure*4}
 mark(p,e)
}
const wipe=gesture((p,e)=>{p.from=v.marks.length;dip(p,e)},dip,(p,cancel)=>{
 angle.value=0;sag.value=0
 if(cancel)v.marks.splice(p.from)
 else if(cleared.value>75)flurry(.6,.45)
})
function expose(){
 if(cleared.value===100){
   v.marks=[];animate(frost.value,[{clipPath:'inset(0% 0% 100% 0%)',opacity:.1},{clipPath:'inset(0%)',opacity:1}],640)
   for(let i=0;i<4;i++)setTimeout(()=>{if(area.value)flurry(.23+i*.15,.21+i*.07)},i*70)
   return
 }
 for(const x of [.28,.51,.74])v.marks.push([x,0,x,1])
 flurry(.57,.52)
}
</script>
<template>
<div class="b-row b-frost">
 <button ref="area" class="b-leaf" aria-label="擦去积雪" v-on="wipe" @click="e=>{if(e.detail===0)expose()}">
  <span class="b-leaf-body" :style="{transform:'translateY('+sag+'px) rotate('+angle+'deg)'}">
   <Life name="maple" :style="{opacity:s.mono?0:1}" @drawn="crystal"/><canvas v-show="s.mono" ref="map" class="b-inkmap" aria-hidden="true"/><Relief kind="frost" class="b-frost-map" @drawn="powder"/><canvas class="b-frosted" ref="frost" aria-hidden="true"/>
  </span>
 </button>
 <div><strong aria-live="polite">{{cleared===100?s.mono?'枫叶':'枫红':cleared?'显色 '+cleared+'%':'扫去新雪'}}</strong>
 <span class="b-thaw" aria-hidden="true" :style="{'--fraction':cleared/100}"/>
 <button class="b-link" @click="expose">{{cleared===100?'重新落雪':'全部拂去'}}</button></div>
</div>
</template>

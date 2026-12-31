import {V,P,S,C,TAU,seed} from '../loft.js'
import {inkStudy} from './connections.js'
import {ball,wire,mix,tone} from './wildForms.js'
// Paired fore- and hindwings are separate corrugated membranes. Their 
// crossveins sample the very same surface during upstroke and downstroke.
function beeWing(b,k,back){
 const key=back?2:1
 const hingeX=back?-3:1
 const pigment=0xbfb294
 const radius=back?15.2:20
 function at(t,q,f){
    const wave=S(P*t),width=(back?2.76:3.64)*wave**.66*(1.12-(back?.43*t:.08*t))
    const angle=.58+.66*f+(back?-.18:.23)
    const sweep=.85+.44*back-.49*f
    const len=radius*t
    const foreshorten=.59
    const rise=len*S(angle)+wave*1.11+.11*C(q*18)
    const span=k*(len*C(angle)*C(sweep)+q*width*S(sweep))
    const x=hingeX-len*C(angle)*S(sweep)+q*width*C(sweep)-.32*wave
    const y=2+(k<0?.91:1)*span*foreshorten+rise*Math.sqrt(1-foreshorten**2)
    const z=k*3.1-span*Math.sqrt(1-foreshorten**2)+rise*foreshorten+.94*wave*q*q
    return V(x,y,z)
 }
 b.sheet(19,12,(t,v,f)=>at(t,v*2-1,f),9,pigment,key,k+back*.13)
 const hue=0x9c8361
 const rib=(t1,t2,q1,q2,width,hue,arc=0,n=5)=>{
  wire(b,f=>Array.from({length:n+1},(_,i)=>{
   const t=i/n,q=mix(q1,q2,t)+arc*S(P*t)
   return at(mix(t1,t2,t),q,f)
  }),width,hue,0,n,3,key)
 }
 for(const q of [-1,1])rib(0,1,q,q,.22,hue,0,12)
 for(let j=0;j<4;j++){
   const q=-.9+j*.54
   rib(0,.99,q+.14,q,j===2?.18:.112,hue,-.23,10)
   for(let i=1;i<5;i++){
     const t=(.25+i)/5
     rib(t,t+.018,q,Math.min(1,q+.51),.086,hue,.04,2)
   }
 }

}
// Wings have separate hinges, asymmetric leading and trailing edges,
// a narrow forewing root and a widened hindwing anal field. The longitudinal
// ribs, crossveins and pterostigma bend with their own membrane.
function odonaWing(b,k,back){
 const key=(k<0?4:1)+Number(back),scheme=inkStudy-1
 const fore=[.29,.045,.204][scheme],hind=[-.66,-.95,-.691][scheme]
 const tilt=[.86,.63,.77][scheme]
 const r=back?34.2:38.6
 const hue=k<0?0x88a3a0:0x769096
 const at=(t,q,f)=>{
   const arc=Math.max(0,S(P*t)),nodus=.46
   const l=t*r,wave=arc**.55,root=(back?1.32-.67*t:.64+.56*t)
   const w=wave*(back?4.82:3.82)*root
   const edge=.31*S(t*P*2)+(back?-.67:0)*arc
   const sweep=(back?hind:fore)+(back?.36:.387)*(.5-f)+.043*arc+.017*k
   const chord=q*w+edge+.57*Math.max(0,t-nodus)
   const camber=.76*arc*(.5-.87*q*q)+.13*S(q*16+arc*1.61)
   const angle=(k<0?.148:.236)+.84*(f-.5)+.108*arc
   const stroke=l*C(angle),height=l*S(angle)+camber
   const span=k*(stroke*C(sweep)-chord*S(sweep))
   const co=Math.sqrt(1-tilt*tilt)
   return V((back?-2.14:2.33)+stroke*S(sweep)+chord*C(sweep),
     2.4+k*1.04+span*tilt+height*co,-k*1.91-span*co+height*tilt+.63*wave*q*q)
 }
 b.sheet(32,16,(t,v,f)=>at(t,2*v-1,f),9,(t,v)=>tone(k<0?0xb7dadb:0xd1dfe5,0xbda87d,back?.6*(1-t)**7:0),key,k+back*.13)
 const rib=(a,z,q1,q2,size,pigment=hue,bulge=0,n=4)=>{
   wire(b,f=>Array.from({length:n+1},(_,j)=>{
     const u=j/n
     return at(mix(a,z,u),mix(q1,q2,u)+bulge*S(P*u),f)
   }),size,pigment,0,n,3,key)
 }
 rib(0,1,1,1,t=>.255+.189*(1-t)**3,0x647875,0,24)
 rib(0,.14,-.13,.03,t=>.62-.46*t,0x506d5f,0,6)
 rib(0,.21,.4,-.48,t=>.29-.15*t,0x9aad87,.07,7)
 rib(0,1,-1,-1,.137,hue,0,24)
 rib(.01,.46,.44,.95,.161,hue,-.1,9)
 rib(0,.982,.23,.61,.152,0x5c8186,.16,18)
 rib(.18,.982,.38,.07,.129,hue,-.18,15)
 rib(.27,.91,.16,-.59,.116,hue,-.24,14)
 rib(.01,.67,-.25,-.96,.138,hue,.18,12)
 rib(.06,.48,-.37,-.97,.119,hue,-.22,9)
 if(back)for(let i=0;i<4;i++)rib(.043,.16+.059*i,.03,-.99,.112,hue,-.16,6)
 const rnd=seed((back?178:274)+k)
 for(let i=1;i<=12;i++){
   const t=.04+.071*i+.021*rnd()
   const d=.04*rnd()
   rib(t,t-.015,.97,.54,.14,hue,.013,2)
   rib(t-.015,t+d,.54,-.12,.11,hue,.034,2)
   rib(t+d,t+.04,-.12,-.95,.115,hue,-.058,2)
 }
 // A denser nodus and an amber-brown stigma, bounded by the costa.
 rib(.462,.475,.49,1,.275,0x476267,0,3)
 b.sheet(6,3,(t,v,f)=>at(.759+.124*t+.011*v,.486+v*.511,f),0,0x99532e,key)
 rib(.76,.887,.55,.57,.209,0x744a35,.026,5)
}
function beeBody(b,mono){
 const rand=seed(454)
 // The abdomen tapers section by section; bands follow the exoskeleton.
 const abdomen=(u,q)=>{
   const r=5.17*Math.max(.001,S(P*u))**.66*(.87+.22*u)
   const t=TAU*q
   const ridge=1-.031*Math.cos(u*36)
   return V(-22+18*u,.16+1.54*S(P*u)+r*C(t)*ridge,r*S(t)*ridge)
 }
 b.sheet(46,24,abdomen,mono?38:0,(u,q)=>{
   const pigment=.5+.5*C(u*29+q*.1)
   return tone(0x28231f,0xe8b03f,Math.min(1,Math.max(0,(pigment-.34)*6))*(.74+.26*C(q*TAU))*(u<.1?.11:1))
 })
 ball(b,-1,1,0,7.3,6.94,6.45,0xa07037,14,-.15)
 for(let j=0;j<280;j++){
   const a=TAU*rand(),q=2*rand()-1,d=Math.sqrt(1-q*q)
   const n=V(d*C(a),d*S(a),q)
   const x=n.x*7.15-1,y=1+n.y*6.67,z=n.z*6.3
   const len=.49+1.3*rand()
   const color=n.y<-.43?0x5d3b21:j%4===1?0x81552a:j%8?0xe9b36f:0xf5d38b
   wire(b,[[x,y,z],[x+n.x*len-.91,y+n.y*len+.37,z+n.z*len]],t=>.19*(1-.89*t),color,0,2,3)
 }
 ball(b,7,.04,0,5.35,4.95,5.16,0x493222,13,-.15)
 for(let k of [-1,1]){
  ball(b,8.23,.8,3.9*k,2.42,3.45,1.74,0x171c21,11,-.32)
  ball(b,8.62,2.01,5.37*k,.56,.79,.31,0xd1c2a5,5,-.42,mono?39:0)
  wire(b,[[10,2,2*k],[12,5,3*k],[16,7,4*k],[17,6.25,5*k]],.35,0x4c3526,0,9)
  wire(b,[[10,-2,k],[12,-3,2*k],[12,-5,2*k]],.64,0x654635,0,5)
 }
 wire(b,[[10,-2.6,0],[13.1,-6.7,-.5],[14.8,-10.2,0]],.38,0x84533f)
}
function dragonBody(b){
 // Long, jointed abdomen with a narrow waist and clear annuli.
 for(let i=0;i<10;i++){
   const x=-3.4-3.48*i,y=.016*i*i
   const w=1.82-.093*i+(i>7?.34:0)
   b.sheet(10,11,(t,q)=>{
     const r=w*(.73+.29*S(t*P)**.41)
     return V(x-3.65*t,y+.27*t,C(q*TAU)*r).add(V(0,S(q*TAU)*r,0))
   },0,(t,q)=>tone(t>.77?0x84c1b1:0x143b47,t>.77?0x92d0b4:0x388989,.5+.5*S(q*TAU)))
 }
 for(const k of [-1,1]){
   wire(b,[[-38.1,1.47,0],[-39,1.46+k*.55,.33],[-40,1.59+k*.67,.45]],.37,0x233331)
 }
 ball(b,.7,.35,0,6.78,4.29,4.47,0x428475,13,-.12)
 for(const k of [-1,1]){
   for(let j=0;j<3;j++){
    wire(b,[[1+j*1.97,3.65,k*1.78],[-1+j*2,.55,k*4.19],[-2+j*2,-1.7,k*3.31]],.57,j===1?0x93b884:0x1f5558,0,6,4)
   }
 }
 ball(b,8,.07,0,3.85,3.42,3.91,0x20474c,11)
 for(const k of [-1,1]){
   ball(b,8.52,1.04,k*2.3,3.86,3.81,3.28,(t,q)=>{
     const up=.33+.37*S(q*TAU)-.13*C(q*TAU)+.086*S(59*q+31*t)
     return tone(0x091d20,0x68aa86,.78*up)
   },17,-.09)
   ball(b,9.26,2.64,k*5.13,.73,.26,.34,0xbcdac8,6,-.32)
   wire(b,[[10.24,.87,.45*k],[11.94,1.93,.71*k],[13.77,2.31,2.09*k]],t=>.25-.19*t,0x655541,0,5,4)
   ball(b,10.96,-1.11,k*.96,1.74,.98,1.29,0x577a4c,7,-.24)
   wire(b,[[11.17,-1.28,k*.88],[11.94,-2.09,k*1.12],[11.39,-2.68,k*.4]],t=>.43-.32*t,0x584331,0,6,4)

 }
}
function legs(b,bee){
 for(const k of [-1,1])for(let j=0;j<3;j++){
   const foot=j===2?10:j===1?1:-8
   const reach=bee?12.7:11.65
   const pin=f=>{
    const dx=foot-(bee?4:2)*f
    const y=-reach+5.4*f+.6*k
    return [[j*3-4,-1.59,2*k],[foot*.7+1.21,-4.2+.89*f,4.41*k],[dx*.93-(j%2?1:-2),y+2.5,5.8*k],[dx,y,5.45*k],[dx+1.71,y-.21,5.35*k],[dx+2.31,y+.32,5.33*k]]
   }
   wire(b,pin,t=>bee?.67-.48*t:.431-.287*t,bee?0x624327:0x513929,0,10,4,3)
   if(bee&&j===0){
     b.oval(f=>V(-7.18-2.86*f,-8.4+3.41*f,5.35*k),[2.15,2.97,1.71],0xd58f2b,0,3,7,-.31)
     for(let l=0;l<7;l++){
       b.oval(f=>V(-7.32-2.86*f+1.49*C(l*2),-8.14+3.41*f+1.72*S(l*2),6.51*k),[.56,.58,.49],0xecd069,0,3,4)
     }
   }
 }
}
export function insect(b,bee,mono=false){
 if(bee)beeBody(b,mono)
 else dragonBody(b)
 legs(b,bee)
 for(const k of [-1,1])for(const hind of [false,true])(bee?beeWing:odonaWing)(b,k,hind)
 if(bee&&mono){
   // Only the bee's cuticle, antennae, legs and veins are filled with ink.
   // The transparent membrane, eye glints and open stripes keep their own marks.
   for(let i=2;i<b.data.length;i+=4)if(b.data[i]===0)b.data[i]=37
 }
}

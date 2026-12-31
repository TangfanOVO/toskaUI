import {V,TAU,C,S,polar,seed} from '../../loft.js'

import {state as s} from '../../common.js'
import {leaf} from '../../botany.js'
// The dark latewood follows the cambium, not perfect circles. A sidewall and
// a second cut face let the slab turn without exposing the back of a decal.
const edge=(a,r)=>r*(1+.048*S(3*a+.045*r)+.021*S(5*a)+.017*S(a*9+.08*r)+.012*S(a*16-.02*r))
function point(a,r,z=0){
 const p=polar(a,edge(a,r),z+.18*S(a*7)*r/38)
 p.x+=2.8*(r/38-1);p.y+=1.36*C(r*.051)
 return p
}
function timber(b){
 const wood=(t,u)=>{
   const a=u*TAU
   const k=.9+.026*S(67*a)*t+.022*S(t*81+1.3*S(a*3))+.023*S(17*t)+.012*C(41*a)
   return [k,k*.775,k*.546]
 }
 for(const z of [0,-7])b.sheet(62,104,(t,u)=>point(TAU*u,.01+36*t,z),s.mono?1:0,wood)
 b.sheet(15,174,(t,u)=>{
   const a=u*TAU
   const r=35.7+(.44*S(a*27+t)+.38*C(a*66)+1.25+S(a*13)*.6)*Math.min(1,(1-t)*12,t*12)
   return point(a,r,.09-7.1*t)
 },4,(t,u)=>{const k=.43+.064*S(TAU*u*27)+.084*C(TAU*u*66)-.1*t;return [k,k*.76,k*.64]})
 for(let i=1;i<=12;i++){
   const radius=i*2.83+.42*S(i*2.1)
   for(const depth of [.14,-7.14])b.sheet(4,108,(t,u)=>point(u*TAU,radius+t*(.76+.21*C(u*TAU*4+i)),depth),0,(t,u)=>{
     const k=.52+.22*t+.048*C(TAU*u*5)
     return [k,k*.695,k*.43]
   })
 }
 const rng=seed(1024)
 for(let i=0;i<6;i++){
   const a=i*2.388,r=22+13*rng()
   b.sheet(8,3,(t,u)=>point(a+.013*S(9*t)+.015*(u-.5)*t,r+(35.75-r)*t,.22),0,0x624938)
 }
 b.oval(point(.3,.52,.2),[1.13,1.18,.28],0x654333)
}
function trace(b){
 b.sheet(7,115,(t,u,f)=>point(TAU*u,.61+33.7*f+(t-.5)*(1.45+.46*f),.5+.13*S(t*Math.PI)),0,0x563923,1)
}
export function wood(r,[start,end,hot,press,range,probe],art,w,h){
 const tip=-.42+.107*hot-.158*press,turn=-.22+.24*end
 const offset=-.17
 const common={x:w*.5,y:h*.47,rx:tip+offset,ry:-.12+.15*start,rz:turn,scale:1.28}
 if(art)r.part('芽',b=>{
   // Fine moss on the bark, kept outside the selectable annual rings.
   const rng=seed(609)
   for(let j=0;j<21;j++){
     const a=3.17+.93*rng(),root=point(a,36.3,-1)
     const tip=root.clone().add(polar(a+.84*(rng()-.5),2.2+4.7*rng(),rng()*3))
     leaf(b,root,tip,.81+1.05*rng(),.92*rng(),.68-rng(),j%3?0x58815e:0x8c9a55)
   }
 },common)
 r.part('trunk'+s.mono,timber,{...common,emphasis:s.mono?.19:null})
 r.part('age',trace,{...common,values:[0,end],emphasis:.87})
 if(range){
   if(probe>.012)r.part('scout',trace,{...common,z:1.1,values:[0,probe],emphasis:1})
   r.part('first',trace,{...common,values:[0,start],emphasis:.85})
   // Each narrow heartwood annulus is individually articulated. Expanding
   // through the interval creates a wave instead of flashing all the rings.
   for(let i=1;i<=12;i++){
     const inside=Math.max(0,Math.min(1,end*12-i+1,i-start*12+1))
     if(inside>0)r.part('age'+i,b=>b.sheet(3,94,(t,u,f)=>point(TAU*u,2.83*i+.42*S(i*2.1)-1*f+1.88*f*t,.34),0,0x9b5734,1),{...common,values:[0,inside],emphasis:inside*.53})
   }
 }
}


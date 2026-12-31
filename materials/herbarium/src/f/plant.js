import {V,P,S,C,polar,TAU,frame} from '../loft.js'
import {leaf,plum,flower,bud} from '../botany.js'

import {names} from './data.js'
const types=['plum','cherry','lily','rose']
const cap=x=>Math.max(0,Math.min(1,x))
export function dimensions(kind,art){
 if(kind==='willow')return [46,44]
 if(kind==='hosta')return [art?91:69,82]
 return [art?106:82,84]
}

// Keep the ovary pinned to the stem. Preview opens the petals only partway.
function specimen(rig,k,[u,h,d],art){
 rig.dense=true
 const index=names.indexOf(k),lotus=index===2
 const x=art?60:41,y=lotus?39:41
 const axis=V(.14,lotus?.65:.29,1).normalize()
 const r=lotus?33:index===3?32:31
 const a=axis.clone().multiplyScalar(-.21*r)
 if(art)rig.part('shoot',b=>{
   if(lotus){
     // Split in the floating pad runs from the rim all the way to the petiole.
     b.sheet(18,66,(t,v)=>{
       const q=-1.33+v*5.96
       const f=t*(1+.039*S(6*q)+.027*C(15*q))
       return V(-15+f*40*C(q),-13+f*16*S(q),-10-f*10*S(q)+2*f*f*C(4*q))
     },3,0x557566)
     b.tube([V(-15,-13,-10),V(-6,-10,-8),a,V()],1.45,0x6d8556,4)
   }else{
     const t=V(-31,-15,-10)
     b.tube([V(-57,-31,-7),t,V(-19,-13,-6),a,V(0,0,-1)],q=>2.25-1.46*q,0x735445)
     leaf(b,t,V(-55,9,-9),7.6,3,.28,0x54765e,0,0,.083)
     leaf(b,V(-20,-13,-6),V(7,-37,-7),8,-4,-.25,0x416956,0,0,.094)
     b.tube([t,V(-35,-3,-6),V(-34,12,-4)],.94,0x785343)
     bud(b,V(-34,12,-4),V(-.18,1,.34),4.7,index?0xf6bac6:0xfff5f4)
   }
 },{x,y})
 rig.part('head',b=>{
   if(index<2)plum(b,V(),axis,r,types[index],1,.02,991+index*6,.25)
   else{
     b.oval(a,[6,5,5],0x58774e,3)
     flower(b,V(),axis,r,types[index],1,.07,383,.44)
   }
 },{x,y,values:[0,cap(u+.095*h-.21*d)],rx:.07*d-.05*h,ry:.08*h,emphasis:u})
}

// Willow leaves turn their midrib first. The lower tip lags as the branch opens.
function willow(rig,[u,h,d],art,parent,variant,last){
 const amount=cap(u+.19*h-.21*d),stretch=parent?.29+.71*u:1
 if(art)rig.part('stem',b=>{
   const a=parent?V(-9,-1,-3):V(-10,1,-3)
   if(parent){
     b.tube([V(-13,6,-4),a,V(-10,-9,-3),V(-11,-23,-3)],q=>.94-.27*q,0x8b764e)
   }else{
     const t=last?[V(-11,23,-3),V(-12,8,-3),a,V(-3,-3,-2)]:[V(-11,23,-3),V(-12,8,-3),a,V(-10,-9,-3),V(-11,-23,-3)]
     b.tube(t,.81,0x83714c)
   }
   // Both blades share the tip of this petiole, even on a folded parent.
   b.tube([a,V(parent?-10:-7,-3,-2),V(parent?-8:-2,-2,0)],.83,0x77834f,4,12,6)
 },{scale:[1,stretch,1]})
 for(let j=0;j<(parent||art?2:1);j++){
   const sign=variant%2?1:-1
   const tilt=parent?(j?.32-.83*amount:.49+.19*amount):.62-.76*amount-.46*j+.07*sign
   const len=(j?20.8:parent?27:23.5)+S(variant*.91+2*j)
   rig.part('blade'+j,b=>{
     const at=(t,v,f)=>{
        const arc=S(P*t),w=(j?4.21:5.1)*Math.pow(Math.max(0,arc),.84)*(.72+.32*t)
        const roll=sign*(.51-.84*t+(.46-.41*f)*(1.15-t))
        const side=v*w*(1+.065*S(64*t)*v*v)
        return V(len*t,side*C(roll)+arc*(2.82+1.44*C(j+variant))-t*t*(10.7-2.3*f)+1.6*v*v*arc,side*S(roll)+arc*2.9+sign*t*t)
     }
     b.sheet(25,9,(t,v,f)=>at(t,2*v-1,f),3,[0x527858,0x718750,0x91a866][j],1,variant+2*j)
     b.tube(f=>[0,.18,.5,.83,1].map(t=>at(t,0,f).add(V(0,0,.16))),t=>.3-.23*t,0xb7b681,4,11,4,1)
   },{x:parent?15:21,y:22+2*stretch,z:0,rz:tilt,rx:-.2+j*.21,scale:(j?.86:.99)*(.94+.06*u),values:[0,cap((1+.2*j)*amount-.2*j)],emphasis:parent?.05+.26*u:u})
 }
}

// Hosta plantaginea. The six tepals share a long throat before the lips bend
// apart. Filaments originate inside that tube, behind the collar.
function hosta(rig,[u,h,d,writing],art){
 const x=art?36:20,y=56
 const open=cap(u+.12*h-.22*d)
 const axis=V(.51,.64,.81).normalize(),q=frame(axis)
 const at=(a,r,z)=>polar(a,r,z).applyQuaternion(q)
 if(art)rig.part('scape',b=>{
   b.tube([V(-26,-17,-4),V(-10,-10,-2),V(-4,-6,-1),V()],q=>1.88-.72*q,0x718a5d)
   leaf(b,V(-19,-14,-3),V(-22,25,-5),9.3,-5,.34,0x5a795c)
   leaf(b,V(-16,-13,-4),V(22,-15,-4),8.6,4,-.3,0x3c6951)
   b.tube([V(-10,-10,-2),V(-12,0,-2),V(-8,10,-2)],1.1,0x728754)
   bud(b,V(-8,10,-2),V(.06,1,.33),4.5,0xe2e0d5)
 },{x,y})
 rig.part('bloom',b=>{
   b.oval(V(),[2.3,3.2,2],0x71965f,3,0,9,-.68)
   for(let i=0;i<6;i++){
     const a=i*TAU/6+.3,outer=i%2
     b.sheet(33,13,(t,v,f)=>{
       const l=cap((t-.31)/.69),g=cap(f+(outer?.32:-.33)*f*(1-f)),u=v*2-1
       const r=2+2*S(P*t)+3*l+(outer?.47:0)+g*(22*l*l-1.7*l)
       const w=(1-.74*l**5)*(.59+.26*l)*u
       const side=(.29+.61*g)*l*u*(1-.91*l**6)*7
       const z=52*t+(1-g)*l*1.6-g*(17*l**4+3*u*u*l*l)+S(i*5)*l-3*u*u*l**6
       return at(a+w*(1-.63*g*l)+.15*l,r*(1-.8*(1-g)*l**7)+1.4*l*u*u+.28*S(9*v+i)*l,z).add(at(a+P/2,side,0))
     },1,outer?0xf5effb:0xfffef4,1,i)
   }
   for(let i=0;i<7;i++){
     const a=i*2.4
     const tip=f=>at(a,i?1.7+6.1*f:1,34+f*((i?13:20)+S(i)*4))
     b.tube(f=>[at(a,1,20),at(a,1.9,28),tip(f)],.43,0xfff4c1,0,11,5,1)
     b.oval(tip,[.96,1.5,.79],i?0xc8994a:0xe6e99a,0,1,5,-.6)
   }
 },{x,y,rz:.06*h-.12*d-.09*writing,values:[0,open],emphasis:u})
}

export function draw(rig,p,art,pose){
 if(p.kind==='willow')willow(rig,pose,art,p.parent,p.variant,p.last)
 else if(p.kind==='hosta')hosta(rig,pose,art)
 else specimen(rig,p.kind,pose,art)
}

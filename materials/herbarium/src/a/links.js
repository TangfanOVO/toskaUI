import {Garden,V,TAU,C,S,P,frame,polar,path,seed} from '../loft.js'
import {leaf,twig,bud} from '../botany.js'
const {max,min,abs,pow}=Math
const trunk=0x60734c
const cup=t=>max(0,S(t*P))
const tint=(h,u)=>[h>>16&255,h>>8&255,h&255].map(n=>n*u/255)
const point=(w,h)=>(x,y,z=0)=>V(x-w/2,h/2-y,z)
export const parts={
 7:[246,101,3],
 8:[246,81,3],
 10:[218,88,1],
 14:[278,82,2],
 15:[106,236,5],
 16:[48,48,1]
}

function chimes(b,art){
 const p=point(...parts[7])
 const arc=path([p(5,68,-7),p(19,31,-10),p(62,18,-11),p(111,10,-8),p(169,12,-9),p(216,22,-11),art?p(222,26,-12):p(236,36,-9)])
 b.tube(arc.points,t=>1.87-1.5*t+.133*S(8*t),0x81936b,0,74,8)
 for(const [j,u] of [.246,.529,.779].entries()){
   const base=arc.getPoint(u)
   b.sheet(12,7,(t,v)=>{
     const shift=(v-.5)*4*cup(t)
     return base.clone().add(V(t*(5+j)+shift*.38,2.2*t+shift*.86,-.74+2*cup(t)))
   },3,0x9daf6c)
 }
 if(!art)b.oval(arc.getPoint(1),[1.45,2.4,1.64],0xb4bea2)
 if(art){
    leaf(b,arc.getPoint(0),p(22,94,-9),6.7,-3,.48,trunk)
    leaf(b,arc.getPoint(.091),p(61,7,-22),9,5,.5,trunk)
    leaf(b,arc.getPoint(.946),p(242,55,-18),7.15,3.6,.34,trunk)
 }
 for(const [j,u] of [.246,.529,.779].entries()){
   const root=arc.getPoint(u)
   const channel=j+1,sign=j===1?-1:1,radius=[20,21,19.4][j]
   const hook=f=>p(40+83*j+sign*(5.5*f-1.2)+(j===0?5.2:j===2?-2.1:0)*f,[49,39,52][j]-6.5*f,1+5*f)
   const onBell=(a,r,h,f)=>{
     const axis=frame(V(sign*(.17-.49*f),-1,.054+1.27*f))
     return polar(a,r,h).applyQuaternion(axis).add(hook(f))
   }
   b.tube(f=>[root,root.clone().lerp(hook(f),.54).add(V(-5*sign,1,2)),hook(f).add(V(0,6,-2)),hook(f)],t=>1.25-.33*t,0x859878,0,18,7,channel)
   for(let k=0;k<5;k++)b.sheet(9,7,(t,v,f)=>{
     const a=TAU*k/5+(v-.5)*cup(t)
     return onBell(a,t*6,t*3-3,f)
   },3,0x9aa76b,channel,k)
   b.sheet(10,26,(t,u,f)=>onBell(TAU*u,6.3*t,2+.63*t*t,f),0,0xfaf0d9,channel)
   b.sheet(37,85,(t,u,f)=>{
     const a=u*TAU+.13*S(t*4+j)
     const lip=(.39+.98*f)*t**5*(.41+.098*C(6*a))
     const l=28+8*f+1.4*S(j*8)
     const r=radius*(.14+.72*cup(t)**.52+.33*t*t+lip)*(.695+.56*f)
     const dr=r*(1+.018*C(6*a)+.016*S(9*a+t))
     return onBell(a,dr,t*l+(3.65*C(6*a)+.71*S(15*a))*t**7-2*f*t**9,f)
   },1,0xf1efe4,channel,.35*j)
   for(let k=0;k<6;k++){
     const a=k*P/3+1.4
     const center=f=>onBell(a,6+2*f+1.3*C(k),18+16*f+2*C(k*9),f)
     b.tube(f=>[hook(f),onBell(a,4,14,f),center(f)],.59,0xeee7ce,0,7,5,channel)
     b.oval(center,[1.58,2.48,1.54],0xe9a748,0,channel,9)
   }
 }
}
function shoots(b,art){
 const p=point(...parts[8])
 const stem=twig(b,[p(4,63,-13),p(40,61,-10),p(74,65,-12),p(121,58,-7),p(164,62,-8),p(204,60,-10),p(242,62,-15)],1.88,0x80704f)
 const at=x=>{
   let lo=0,hi=1
   for(let pass=0;pass<14;pass++){
     const u=(lo+hi)/2
     if(stem(u).x<x-123)lo=u
     else hi=u
   }
   return stem((lo+hi)/2)
 }
 if(art){
   for(const [x,u,v,w] of [[9,25,76.5,4.25],[86,73,77,4.1],[151,169,75,4.75],[228,241,72.5,3.95]]){
     const base=at(x),sign=u>x?1:-1
     const start=base.clone().add(V(sign*2,-2.4,-2))
     b.tube([base,start],.82,trunk,4,4,6)
     leaf(b,start,p(u,v,-17),w,sign*2,.19,0x789273)
   }
 }
 for(let j=0;j<3;j++){
   const cx=41+j*82,key=j+1,side=j===1?1:-1
   const base=at(cx),shoulder=f=>base.clone().add(V(-side*(.8+1.55*f),5+4.7*f,5))
   b.tube(f=>[base,base.clone().lerp(shoulder(f),.44).add(V(-side*1.3,0,1)),shoulder(f)],t=>1.19-.34*t,trunk,4,14,8,key)
   for(const dir of [0,side]){
     const top=!dir
     const attach=f=>top?shoulder(f):shoulder(f).lerp(base,.30)
     const node=f=>attach(f).add(top?V(-side*(1+f),3.4,1.45):V(dir*(4.6+4*f),1+f,-1.75))
     b.tube(f=>[attach(f),attach(f).lerp(node(f),.5).add(V(0,.6,.35)),node(f)],t=>.84-.22*t,trunk,4,12,6,key)
     const blade=(t,u,f)=>{
       const x=2*u-1,k=cup(t),phase=1.1*j+.5*dir
       const length=top?16+f*(25.5+.57*S(phase)):6.6+f*(8.3-.41*j)
       const flare=top?-side*((3.4+2.6*C(phase))*(1-f)-f*4.35):dir*(11.4+f*10.2)
       const bulge=top?(-side*(1.3+f*2.2)):dir*1.2
       const dx=t*flare+k*bulge,dy=length*t+k*(top?.2:-1.4)
       const e=length+P*C(P*t)*(top?.2:-1.4),r=flare+P*C(P*t)*bulge,len=Math.hypot(e,r)
       const width=(top?4.6+f*9.7:3.3+f*2.35)*k**.83*(1.03-.10*t)
       const w=x*width*(1+.042*S(t*14+phase+x))*(1-.032*C(75*t+phase)*x**6)
       const curl=(top?.56:.35)*(1-.7*f)+.23*C(4*t+phase)+.14*t*t
       const cross=C(curl)*w
       return node(f).add(V(dx+cross*e/len,dy-cross*r/len,(top?3.6:-1.1)*k+S(curl)*w+.115*abs(w)+.57*S(5*t+.8*j)*t))
     }
     b.sheet(55,25,blade,3,top?0x92ba85:0x73966a,key,top?818:817)
   }
 }
}

// The audio thumb follows the exact line used by the polyline and the
// blade. Values are mapped to the vein's visible endpoints.
export function midY(t,f){return 39+15*S(P*t+.27)-9*S(P*t)**2+f*(7*t-2)*cup(t)}
function ear(b,art){
 const p=point(...parts[10])
 const at=(t,u,f)=>{
   const x=2*u-1
   const asym=x>0?1:.78
   const pleat=1+.047*C(31*t+x*2)+.02*S(62*t+2*u)
   const w=x*31*cup(t)**.69*(1.31-.62*t)*asym*pleat
   const y=midY(t,f)-w+7*x*x*cup(t)*C(4*t+1.9)
   const z=.17*abs(w)+w*.27*S(8*t)+3*C(5*t)+.85*S(32*t+7*x)*x*x*min(1,cup(t)*8)-4*cup(t)*f
   return p(21+176*t+19*abs(x)*cup(t)*S(4*t-.43),y,z)
 }
 // The petiole continues the midrib. Both side shoots branch from the
 // same collar and only pass behind the main blade after the fork.
 const base=at(0,.5,0),collar=p(13,46,1)
 b.tube([p(4,53,-2),collar,base],t=>1.83-.68*t,0x769163,0,16,9)
 if(art){
   const shoot=(elbow,start,tip,w,bend,roll)=>{
     b.tube([collar,elbow,start],t=>1.23-.54*t,trunk,0,10,7)
     const mid=leaf(b,start,tip,w,bend,roll,trunk)
     b.tube(Array.from({length:16},(_,i)=>mid(i/16).add(V(0,0,.12))),t=>.53-.49*t,0x91a776,0,24,5)
   }
   // Tuck the tips behind the broad blade across the whole water load.
   shoot(p(16,44,-3),p(20,43,-10),p(74,17,-18),12.6,9.4,.31)
   shoot(p(16,45,-3),p(20,43.25,-9),p(58,62,-19),9.4,-6.7,.22)
 }
 b.sheet(94,36,at,3,0x74ab86,1)
 const midStart=b.data.length/4
 b.tube(f=>Array.from({length:21},(_,i)=>at(i/20,.5,f).add(V(0,0,.24))),t=>1.17-.48*t,0xb4c79d,0,42,6,1)
 const midEnd=b.data.length/4
 b.flow=[midStart,midEnd]
 for(let i=0;i<8;i++)for(const k of [-1,1]){
   const start=.027+i*.1+(k>0?.026:0)
   b.tube(f=>[0,.3,.58,.86,1].map(u=>at(start+.151*u,.5+k*.48*u,f).add(V(0,0,.28))),t=>.34-.27*t,0x95b093,0,15,5,1)
 }
}
function ribbon(b,art){
 const p=point(...parts[14])
 for(const side of [-1,1]){
   const root=p(139+116*side,70,-7)
   const at=(t,u,f)=>{
     const spread=72+15*f
     const w=(u*2-1)*cup(t)**.64*6.4
     return p(139+side*(116-spread*t)+w*.39,70-26*t-20*cup(t)+w*C(2*t+.14)+2*f*t,root.z+(7+3*side)*t+5*cup(t)+w*S(3*t))
   }
   b.sheet(59,16,at,3,0x80b499,side<0?1:2)
   leaf(b,root,p(139+(side<0?103:97)*side,side<0?16:21,-13),5,side*13,.38,trunk,side<0?1:2,6)
   leaf(b,root,p(139+(side<0?76:86)*side,side<0?60:53,2),4.68,side*9,.1,trunk,side<0?1:2,-9)
   if(art)leaf(b,root,p(139+130*side,side<0?17:8,-19),5,side*7,.5,trunk)
 }
 b.tube([p(54,40),p(139,41),p(224,40)],.67,0x9eab81,0,49,6)
}
function wisteria(b,art){
 const p=point(...parts[15])
 const curve=path([p(26,3,-6),p(37,19,-4),p(43,44,-8),p(35,67,-6),p(29,97,-9),p(37,132,-5),p(28,181,-8),p(40,229,-7)])
 const at=(t,k=0)=>curve.getPointAt(t).add(V(k,0,0))
 const paint=(base,size,az,key,seed,side=1)=>{
   const flower=f=>base.clone().add(V(side*size*(.53+.31*f),size*(-.41-.16*f),4))
   b.tube(f=>[base,base.clone().lerp(flower(f),.54).add(V(side*2,2,1)),flower(f)],.82,0x8d9b77,0,9,5,key)
   for(let j=0;j<5;j++){
     const dir=az+2.28*j
     const axis=frame(V(side*.45+S(seed)*.11,-.79,.73))
     const color=[0xd7bfef,0x9977b7,0xc7add5,0xe3d8e9,0x8d68ad][j]
     b.sheet(19,13,(t,u,f)=>{
        const x=2*u-1
        const aperture=.25+.73*f
        const r=t*size*(.18+.69*aperture)*(j===0?1.13:.8)
        const w=cup(t)**.47*x*size*(.13+.44*aperture)
        const h=t*size*(1.26-.28*f)+w*x*.33+.08*size*C(6*u)*t*t
        return polar(dir,r,h).add(polar(dir+P/2,w)).applyQuaternion(axis).add(flower(f))
     },0,(t,u)=>tint(color,.69+.32*t+.052*C(21*u+seed)+.037*S(66*u+t)),key,j)
   }
   b.oval(f=>flower(f).add(V(1,-size*.3,size*.5)),[1.24,1.21,1],0xe0b66b,0,key,7)
 }
 // The top tuft remains attached to the toggle. Every lower node has
 // an independent opening channel and is aligned with its own menu row.
 // The menu clip reveals the vine. Stretching a second spline behind
 // that clip pulled the middle of the stem off the fixed leaf nodes.
 b.tube(curve.points,t=>1.43-.88*t,0x778460,0,112,8)
 if(art){
   leaf(b,at(.016),p(76,15,-16),10,-6,.42,trunk)
   leaf(b,at(.43),p(8,160,-18),9,-6,.41,trunk)
   leaf(b,at(.73),p(65,195,-12),8.7,4,.46,trunk)
 }
 for(let j=0;j<9;j++)paint(at(.018+.018*j),13.5-.57*j,.72*j,1,j,j%2?1:-1)
 for(let j=0;j<4;j++){
   const t=.299+.18*j,key=j+2
   paint(at(t),15.8-.35*j,.32*j,key,j*11+3,1)
   paint(at(t+.028),12.77-.45*j,.71*j,key,j+3,-1)
   paint(at(t+.061),10.42,.98+j*.18,key,j+8,1)
   paint(at(t+.079),8.4,.27*j,key,10+j,-1)
   if(art)paint(at(t+.103),7.4,.61*j,key,14+j,1)
 }
}
function kernel(b,art){
 for(let k=0;k<3;k++){
  const base=V(4*C(k*2),4*S(k*2),-2*k)
  b.sheet(17,28,(t,u,f)=>{
    const a=TAU*u,r=cup(t)**.7*(6+.44*C(5*a)+.62*S(17*t+9*a))
    return base.clone().add(V(r*S(a)+(k-1)*8*f,17*(t-.5)-3*k*f,r*C(a)))
  },0,(t,u)=>tint(0xbb8553,.78+.19*cup(t)+.042*C(33*u)),1)
 }
}
const constructors={7:chimes,8:shoots,10:ear,14:ribbon,15:wisteria,16:kernel}
export function buildLink(slot,art){
 const b=new Garden()
 constructors[slot](b,art)
 const g=b.geometry()
 g.userData.kind=slot===7?7:9
 g.userData.flow=b.flow
 return g
}

export function wetVein(g,f){
 if(!g.userData.flow)return
 const [start,end]=g.userData.flow,{tissue,tint}=g.attributes
 for(let j=start;j<end;j++){
   const x=tissue.getY(j)
   const wet=min(1,max(0,(f-x)*37))
   tint.setXYZ(j,.39+.47*wet,.57+.34*wet,.46+.25*wet)
 }
 tint.needsUpdate=true
}

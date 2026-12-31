import {V,S,C,P,TAU,seed} from '../loft.js'
import {ease,sat} from './ink.js'
import {petalStudy} from './connections.js'
import {ball,wire,mix,tone,blade,bud} from './wildForms.js'
// Rachis at the cambered centreline; shorter barbs on the leading edge.
function feather(b,o,to,w,hue,rot=0,wear=.05,line=true,side=1){
 const span=Math.hypot(to[0],to[1]),nx=-to[1]/span,ny=to[0]/span
 const point=(t,q)=>{
   const t1=t+.012*S(23*t+q*7)
   const vane=w*Math.max(.002,S(P*t))**.68*(1+.21*q)*(.8+.55*t)
   const dist=vane*(q+wear*q**7*S(43*t1))+.13*w*S(P*t)
   return V(o[0]+to[0]*t+nx*dist*C(rot),o[1]+to[1]*t+ny*dist*C(rot),
    side*(o[2]+to[2]*t+dist*S(rot)+.92*S(P*t)-.33*q*q))
 }
 b.sheet(12,7,(t,v)=>point(t,2*v-1),0,(t,v)=>{
  const q=v*2-1
  return tone(hue,0xe5c899,.54*Math.abs(q)**7+.12*(v+.5*t)+.057*S(33*t+q*6))
 })
 if(line)wire(b,[0,.37,.75,.96].map(t=>point(t,0).add(V(0,0,.08*side))),t=>.145-.09*t,0xa28c72,0,6,3)
}
function wing(b,variant,k){
 // Long primaries under secondaries, two overlapping rows of coverts.
 for(let i=0;i<7;i++){
   const len=31-1.7*i
   feather(b,[3+i*.62,-2.45+i*.88,1.38+i*.42],[len,-13+i*.3,1.88],2.84-i*.09,
     i%2?0x403837:0x292730,-.22+.023*i,.069,true,k)
 }
 for(let row=0;row<2;row++){
   for(let j=0;j<6;j++){
    const phi=-.99+j*.27
    const x=row*4.55+2.4+.97*j,y=phi*5.14+2.8-.76*row
    const dx=10+row*2.73+1.25*S(phi),dy=-4-1.5*row+3.5*C(phi*2)-j*.79
    feather(b,[x,y,6.1+1.23*(1-row)-Math.abs(j-2.5)*.21],[dx,dy,1.5],2.57,
      j%3?0x76533b:0x3e332f,-.22+.15*row,.13,j%2===0,k)
   }
 }
 for(let i=0;i<6;i++){
   const x=1+i*1.22
   feather(b,[x,1.1+i*.83,8.31],[9.2,-4.5+i*.13,.77],2.5,i%2?0x80563f:0x593d2e,-.16,.15,false,k)
 }
 for(let i=0;i<2;i++)feather(b,[8.2+i*5.41,5.2-i*2.67,9.43],[-1.31,-4.58,0],.94,i?0xe9dac3:0xc7b194,.1,.06,false,k)
}
function trunk(b,variant){
 const rnd=seed(738)
 const broad=variant===0?1.14:variant===1?.81:1
 const envelope=(t,q)=>{
   const a=q*TAU,r=Math.max(.0003,S(t*P))**.58*(1.19-.37*t)
   return V(-19+46*t,1.6-8.4*t+14.2*broad*r*C(a),13.1*r*S(a))
 }
 b.sheet(31,40,envelope,0,(t,q)=>{
   const p=1-C(q*TAU)
   return tone(0x695346,0xf6e1bd,(p-.41)*.97+.21*S(t*9))
 })
 for(let k of [-1,1]){
  // Belly: modest relief where the contour feathers overlap.
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    const t=.11+i*.071+(j%2)*.025,q=.262+j*.042+rnd()*.012
    const p=envelope(t,q)
    feather(b,[p.x,p.y,p.z-.15],[3.1+2*rnd(),-2.4+3.27*t-.41*rnd(),.04],1.76,
      j<2?0xc4b497:i%2?0xe7d6bf:0xe2cfb6,.31,.1,false,k)
  }
 }
 for(const k of [-1,1]){
   // Mantle, scapulars and short rump feathers overlap before the tail splits.
   for(let j=0;j<8;j++){
     const q=.119+.022*j,p=envelope(.57+.016*j,q)
     feather(b,[p.x,p.y,p.z-.11],[14.4+2.23*C(j),-6.7+.44*j,-2.88],2.74,j%2?0x675441:0x7c5944,-.17,.09,true,k)
   }
   for(let j=0;j<5;j++){
     const q=.183+.022*j,p=envelope(.717+.015*j,q)
     feather(b,[p.x,p.y,p.z-.71],[14.9-.32*j,-5.77+.35*j,-3.48],2.49,j<3?0x605142:0x785437,-.24,.095,true,k)
   }
   for(let j=0;j<6;j++){
     const p=envelope(.245+.033*j,.223+.024*j)
     feather(b,[p.x,p.y,p.z-.51],[7.2+.24*j,-5.82+.38*j,1.22],2.4,j%3?0xb89c76:0xbda27e,.14,.1,false,k)
   }
 }
 // Tapered, shallowly notched tail.
 for(let i=0;i<6;i++){
   const d=i-2.5
   feather(b,[17,-5+d*.54,-.52+d*.4],[30-1.1*Math.abs(d),-10+d*1.17,1.3],2.5,i%2?0x4d4843:0x353538,-.48+.13*i)
 }
}
function sparrowHead(b,variant){
 const rnd=seed(93)
 const fields=(t,q)=>{
   const x=-1+2*t,d=Math.sqrt(Math.max(.0001,1-x*x))
   const y=C(q*TAU)*d,z=S(q*TAU)*d
   const nape=ease((t-.49)/.5)
   const throat=ease(-y)
   return V(12.35*x+4.25*nape+throat*.87,10.84*y+1.1*t-nape*(3.1-.76*y)+.54*C(t*P*1.63),10.84*z*(1.02+.18*nape))
 }
 // The dark eye stripe and ear patch wrap around both cheeks.
 const plumage=(t,q)=>{
   const p=fields(t,q)
   const {x,y}=p,edge=.43*S(x*.83+y*1.66)
   const cap=ease(.5+.51*(y-4.24+.245*x-edge-.56*S(x*.39)))
   const black=ease(.63+.62*(2.08-.07*x+edge-y))*ease(.5+.6*(y+.48+.19*x-edge))*ease(.55-.32*x)
   const ear=1-ease((((x-3.68)/2.47)**2+((y+2.14)/2.13)**2-.77)*1.63)
   const bib=ease((-7-x)*.51)*ease((-2.91-y)*.54)*ease(1.2-(y+4.31)**2*.083)
   const shade=Math.max(black,ear,.88*bib)
   const cheek=tone(0xb3a490,0xffedd7,.69+.25*S(.54*x+.2*y))
   const crown=tone(0x654431,0xc89c70,(y-3)/11)
   const marks=tone(0x231e1e,0x48372e,t)
   const join=ease((x-6+.58*S(2*y))/7)
   const neck=tone(0xb49168,0x735744,ease((y+8)/7))
   return cheek.map((v,i)=>mix(mix(mix(v,crown[i],cap),marks[i],shade),neck[i],join))
 }
 b.sheet(58,84,fields,0,plumage)
 // Short overlapping facial feathers grow away from the bill. Both root
 // and tip lie on the skull; the middle bows slightly above the cheek.
 for(let i=0;i<663;i++){
   const start=.064+rnd()*.817,q=rnd(),p=fields(start,q)
   const crown=p.y>4.3,loose=crown||p.x>5
   const span=.034+rnd()*.048+(loose?.018:0)
   const shift=(p.z>0?1:-1)*(.009+rnd()*.008)*(crown?.43:p.y<0?.63:1)
   const grain=1+(rnd()-.445)*.49
   const color=plumage(start,q).map(v=>v*grain)
   const width=.00119+.00197*rnd()
   const projection=.17+rnd()*(loose?.42:.25)
   b.sheet(4,2,(u,w)=>{
     const phi=q+shift*u+(2*w-1)*width*S(P*u)**.57
     const r=fields(start+u*span,phi)
     const center=r.clone().sub(V((start-.5)*5,-.1,0)).normalize()
     return r.addScaledVector(center,-.037+.052*u+projection*S(P*u*.88))
   },0,color)
 }
 for(let k of [-1,1]){
   ball(b,-5.91,1.71,9.63*k,2.01,1.81,1.14,0xad8e69,12)
   ball(b,-5.99,1.68,10.29*k,1.68,1.55,1.01,0x17161a,13)
   ball(b,-6.37,2.04,11.23*k,.42,.38,.23,0xfff3e3,5)
   wire(b,[[-7.81,1.86,9.22*k],[-7,3.01,10.1*k],[-5.24,3.33,10.14*k],[-3.99,2.2,10.41*k]],t=>.12+.12*S(t*P),0xc6ac84,0,8,4)
 }
 // Upper and lower mandible meet at a sharp point, with a fine gape.
 for(const k of [-1,1]){
   b.sheet(9,12,(t,v)=>{
    const w=(1-t)**.81
    return V(-10-9.22*t,-.73-2.12*t+k*(.11+S(v*P)*w*(k===1?3:1.83)),C(v*P)*3.51*w)
   },0,(t,v)=>tone(0x302a27,0xb49c77,(1-t)*.43+.29*C(P*v)))
 }
 wire(b,[[-10,-.8,2.68],[-13,-1.59,2],[-18.72,-2.83,.13]],.21,0xd0a46d)
}
function perch(b){
 wire(b,[[8,-5,-2],[30,-2,0],[49,.2,0],[68,0,1],[91,-4,0],[104,-6,-1]],t=>1.41+.41*S(t*4)+.17*C(t*46),0xb38a5f,4,31,9)
 wire(b,[[18,-4,.28],[27,1,.32],[30,6,.3]],.86,0x684332,4,8)
 wire(b,[[29,5,.26],[25,6.25,.33],[23,8,.3]],.55,0x7b5b46,4,5)
 wire(b,[[69,-.16,.09],[78,2.47,.08],[81,5,.13]],.78,0x795643,4,6)
 wire(b,[[77,1.94,.23],[82,1.41,.22],[87,1.5,.17]],.57,0x7a5b38,4,5)
}
function toes(b,i){
 const x=i?8:-2,z=i?2.87:-.87
 const claw=i?0xd4b088:0xb59776
 wire(b,f=>[[x+4,14-4*f,z],[x+.3,8.12-2.6*f,z*.83],[x+.66,2.62,z*.45],[x,1.4,z*.56]],t=>1.08-.51*t,claw,0,11,6,1)
 for(let j=0;j<4;j++){
   const side=j===3?1:-1
   const toe=side*(j===3?4.41:2.52+j*1.41)
   const depth=j===3?1.41:2.51+.16*j
   wire(b,[[x,1.77,z*.56],[x+toe*.4,1.92,1.32],[x+toe,1.03,depth],[x+toe-.11,-.24,depth]],t=>.68-.21*t,claw,0,7,5)
   wire(b,[[x+toe-.11,-.24,depth],[x+toe-.64*side,-1.5,1.72],[x+toe-1.01*side,-1.94,.86]],t=>.44-.36*t,0x896c5a,0,4,4)
 }
}
export function sparrow(stage,s,variant){
 stage.dense=true
 const {z,h,d,art}=s
 const interval=(a,b)=>ease((z-a)/(b-a))
 const pose=petalStudy
 const release=pose===1?.57:pose===2?.62:.542
 const glance=pose===1?0:interval(0,.135)-interval(.292,.423)
 const dip=interval(release-.194,release-.081)-interval(release-.046,release+.048)
 const hop=pose===2?S(P*interval(.21,.415)):0
 const soar=sat((z-release)/(1-release))
 const soaring=soar*soar*(1.56-.56*soar)
 const recoil=interval(release,release+.076)*(1-interval(release+.076,.96))*S(24*(z-release))
 const spread=interval(release-.075,release+.079),thrust=interval(release-.018,release+.112)
 const sweep=interval(.315,.453)-interval(.468,.57)
 const shift=pose===2?8*interval(.21,.415):0
 stage.part('perch',perch,{x:0,y:70,z:0})
 if(art)stage.part('hawthorn',b=>{
   blade(b,21,-3,-1,-16,14,3,4.72,0x588260,-2.68)
   blade(b,26,-2,0,-16,-10,1,4.6,0x739d6a,2.1)
   wire(b,[[21,-3,.3],[20,3,1],[15,7,2]],.75,0x634732)
   bud(b,15,7,2,0xc98385,.92)
 },{x:0,y:70,z:0,rz:-.057*recoil})
 if(soaring>.988)return
 const crouch=dip*.951+.22*d
 const angle=[-.18,.18,-.037][variant]+.083*h-.024*d+.08*glance+.032*sweep-.19*thrust+.056*S(soar*P*3)
 // Recede into the distance before crossing the upper margin. Keep all
 // joints (including the toes) in one local space during the departure.
 const away=pose===3?interval(.55,.967):0
 const scale=1-.91*away
 // Return on a separate arc, head first, from the opposite side of the perch.
 const inbound=s.info?.incoming&&pose===3
 const x=51-shift+(inbound?36:pose===3?-30:-119)*soaring+.93*glance
 const y=46+3.66*crouch-10*hop-(pose===3?43:69)*soaring-6.13*thrust+1.46*S(soar*P*5)+(inbound?7*S(soar*P):0)
 const project=(u,v)=>[x+scale*(C(angle)*u-S(angle)*v),y-scale*(S(angle)*u+C(angle)*v)]
 const [headX,headY]=project(-13.02+.69*glance,8.34+1.71*h-.81*d-1.82*glance+.71*thrust)
 stage.part('back',b=>trunk(b,variant),{x,y,scale,z:scale*2.31,rz:angle,ry:.1-.29*soaring,rx:.073})
 stage.part('mask',b=>sparrowHead(b,variant),{x:headX,y:headY,scale,z:6.68*scale,ry:-.12+.41*h-.24*soaring-.5*glance,rz:angle-.06-.21*h+.19*d+.25*glance-.093*thrust})
 for(let i=0;i<2;i++){
    const k=i?1:-1
    const cycle=S(soar*P*5.5+.42+.16*k)
    const flap=.121*dip+spread*(1.14+.729*cycle)
    const [wx,wy]=project(-4.1,3.72)
    stage.part('wing'+i,b=>wing(b,variant,k),{x:wx,y:wy,z:scale*(2.88+8.65*k),rz:angle-.073+flap+.034*d,rx:k*(.16+.23*spread),ry:-k*.48*spread,scale:[(1.03+.12*spread)*scale,(1+.31*spread)*scale,scale]})
    stage.part('feet'+i,b=>toes(b,i),{x:x-.93*glance+scale*2.51*thrust,y:y+scale*(24-3.66*crouch-3.24*thrust),scale,z:0,rz:thrust*.48,values:[0,crouch]})
 }
}

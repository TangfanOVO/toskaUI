import {Euler,Quaternion} from 'three'
import {S,C,P,V} from '../../loft.js'
import {ease,sat} from '../../g/forms.js'
const fold=(b,side)=>{
 b.sheet(20,22,(t,u)=>V(side*(28-28*t),(2*u-1)*17*(1-.993*t),.9+1.12*S(P*t)*S(P*u)),1,0xe4d0b3)
 b.tube([[side*27.92,16.9,.95],[side*14,8.5,.98],[0,0,.92]],.32,0x876656,4,11,5)
}
function base(b){
 b.sheet(12,21,(t,u)=>V(56*u-28,t*34-17,.4*S(P*u)),1,0xb9a390)
 b.sheet(25,18,(t,u)=>V((2*u-1)*28*(1-.995*t),-17+t*19,1.75+.79*S(t*P)+.61*t),1,0xfff5e3)
 for(const sign of [1,-1])b.tube([[sign*27.8,-16.9,1.7],[sign*14,-7.5,2.8],[0,2,2.3]],.36,0x937359,4,13,5)
}
function flap(b){
 b.sheet(24,18,(t,u)=>V((2*u-1)*28*(1-.975*t),-21*t,t-1.13*S(t*P)*S(P*u)),1,0xffefd6)
 for(const sign of [1,-1])b.tube([[sign*27.8,0,0],[sign*14.2,-10.5,.5],[0,-21,1]],.41,0x8f6952,4,15,6)
}
function petal(b,i){
 b.sheet(18,16,(t,u)=>{
   const q=2*u-1,w=(S(P*t)**.58)*(.68+.62*t)
   return V(q*w*6.4,16*t-1.4*t**6*C(q*4),3.5*S(t*P)*q*q+2.3*t*t+.3*S(8*q+t+i))
 },2,i%2?0xffdae1:0xf8aabf)
}
// A petal starts inside the pocket, behind the two folds. Only once its
// base clears the upper edge can it unfurl, rotate and drift toward us.
function scatter(r,t,i,x,y,q,art){
 if(!t)return
 for(let j=0;j<(art?4:3);j++){
   const u=sat((t-.195-.045*j)/(.795-.036*j))
   const rise=ease(u/.34)
   const fly=sat((u-.34)/.66)
   const arc=S(P*fly),side=j%2?1:-1
   const size=(.77+.096*j)*(1-ease((fly-.67)/.33))
   if(!size||u===0)continue
   const lean=.27*side*S(3*fly)+j*.81
   const drift=[30,33,9,14][j]+1.7*i
   const tip=V((j-1.32)*5.85*(1-.8*fly)+side*(drift*fly+(8-j)*arc)+S(5*j)*arc*4,
      -16+34.5*rise+(j<2?13:19)*fly+[12,8,14,18][j]*arc, .55+.077*j+8*fly)
   const axis=tip.applyQuaternion(q)
   const twist=new Euler((lean+2.42*fly)*ease(fly/.28),.31*arc*side,-.17*side*rise-(.52+.14*j)*side*arc-.95*fly)
   const angle=new Euler().setFromQuaternion(q.clone().multiply(new Quaternion().setFromEuler(twist)))
   const stretch=.014+.986*ease(fly/.24)
   r.part('drift'+i+j,b=>petal(b,j),{
      x:x+axis.x,y:y-axis.y,z:axis.z,rx:angle.x,ry:angle.y,rz:angle.z,
      scale:[size*(.46+.54*rise),size,size*stretch]
   })
 }
}
export function letter(r,[flapForce,hot,down,t1=0,t2=0,t3=0],art,w,h){
 const x=w*.49,y=h*.66+1.8*down-1.5*flapForce
 const tilt=new Euler(-.19,.11-.16*flapForce,.13-.09*down+.09*hot-.16*flapForce)
 const q=new Quaternion().setFromEuler(tilt)
 const root={x,y,rx:tilt.x,ry:tilt.y,rz:tilt.z}
 r.part('mail',b=>{base(b);fold(b,-1);fold(b,1)},root)
 const f=sat(.07*hot+.06*down+.98*flapForce)
 // As the hinge passes vertical the fold lies behind the opening.
 const axis=V(0,17,3.1-4.8*ease((f-.36)/.48)).applyQuaternion(q)
 const hinge=q.clone().multiply(new Quaternion().setFromAxisAngle(V(1,0,0),-3.48*f))
 const a=new Euler().setFromQuaternion(hinge)
 r.part('flap',flap,{x:x+axis.x,y:y-axis.y,z:axis.z,rx:a.x,ry:a.y,rz:a.z})
 ;[t1,t2,t3].forEach((t,i)=>scatter(r,t,i,x,y,q,art))
}

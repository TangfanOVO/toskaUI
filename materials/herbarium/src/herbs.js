import {V,TAU,P,C,S,frame,path,polar,curve,seed,linear as mix} from './loft.js'
import {leaf,twig,plum,bud} from './botany.js'
export function trio(b,branched=false){
 const vein=branched?twig(b,[[-179,-4,-17],[-140,-22,-14],[-97,-18,-16],[-49,-24,-13],[4,-14,-11],[78,-20,-13],[140,-9,-13],[179,14,-14]],3.25):null
 for(let i=0;i<3;i++){
   const x=(i-1)*120,p=V(x,-1,11),axis=V([-.22,.12,.27][i],.31,1)
   if(vein){
     const start=vein([.165,.49,.81][i])
     b.tube([start,start.clone().lerp(p,.47).add(V(-6,2,-2)),p.clone().addScaledVector(axis,-8)],1.42,0x745446,4)
   }
   plum(b,p,axis,39,['ink','plum','cherry'][i],i+1,.04,32+i*567,.47*i)
 }
 if(vein){
   for(const [t,x,y] of [[.336,-57,12],[.655,61,-6]]){
     const a=vein(t),q=V(x,y,-16)
     b.tube([a,a.clone().lerp(q,.6).add(V(4,0,0)),q],1.04)
     bud(b,q,V(-.7,.84,.24),5.5)
   }
 }
}
export function fern(b,branched=false){
 const rng=seed(613),root=V(-22,-28,2)
 if(branched)b.tube([[-91,-108,-31],[-53,-79,-11],[-27,-48,-3],root],1.72,0x8d684e,4,22)
 // Paired pinnules hinge about the central vein. The pulvinus droops after the leaflets fold.
 for(let j=0;j<4;j++){
   const apex=[V(-149,6,-5),V(-87,61,28),V(61,65,-14),V(127,1,18)][j]
   const bend=[V(-12,22,3),V(-16,11,9),V(3,18,-10),V(11,24,18)][j]
   const spine=f=>[root,root.clone().lerp(apex,.36).add(bend.clone().multiplyScalar(.76)).add(V(0,-f*6,3*f)),
     root.clone().lerp(apex,.71).add(bend).add(V(0,-f*16,4*f)),apex.clone().add(V((j-1.5)*-6*f,-f*(29+8*S(j*3.8)),f*12))]
   const curves=[0,.5,1].map(f=>path(spine(f*f)))
   b.tube(f=>spine(f*f),t=>.945-.62*t,0x8b8851,4,28,6,j+1)
   const count=[16,14,16,19][j]
   for(let i=0;i<count;i++)for(const sign of [-1,1]){
     const u=.072+.911*(i+(sign+1)*.102)/count
     const len=(11+(j%2?11:13)*Math.pow(S(u*P),.73))*(.92+rng()*.13),sweep=.87+.4*u+.16*rng()
     const hue=[0x55783b,0x598548,0x79a14c,0x578948,0x4b7540][Math.floor(5*rng())]
     const progression=.43-(u*.88)+.11*S(i)
     const hinges=curves.map((line,h)=>{
       const p=line.getPoint(u),axis=line.getTangent(u),side=V(-axis.y,axis.x,0).normalize()
       const off=axis.clone().cross(side)
       const e=h*.5+(h===1?progression*.59:0)
       const tilt=mix(.29*S(j*3+u*5)+.061*i/count,1.10+.047*C(7*u+1.21*j)+.031*S(2.5*i),e)
       const rail=side.multiplyScalar(sign*C(tilt)).addScaledVector(off,S(tilt))
       const a=sweep*(1-.34*e)
       const vec=axis.clone().multiplyScalar(C(a)).addScaledVector(rail,S(a))
       return {p,rail,vec,off,w:axis.clone().multiplyScalar(-S(a)).addScaledVector(rail,C(a))}
     })
     b.sheet(22,10,(t,v,f)=>{
       const {p,vec,w,off}=hinges[2*f],x=v*2-1
       const width=3.66*S(P*t)**.48*(.91+.23*t)*(1-.15*u)
       return p.clone().addScaledVector(vec,t*len).addScaledVector(w,width*x+1.9*S(P*t)).addScaledVector(off,2.5*S(P*t)+.81*x*x+.32*Math.abs(x)*S(t*P)+.6*x*S(i)-1.5*t*t)
     },3,hue,j+1,u)
   }
 }
 b.oval(root,[3.4,2.4,2.7],0x728149,0)
}

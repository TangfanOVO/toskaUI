import {V,S,C,P,TAU,seed} from '../loft.js'
import {sat,ease} from './ink.js'
export const mix=(a,b,k)=>a+(b-a)*k
export function tone(a,b,k){
 const u=sat(k)
 return [16,8,0].map(n=>mix(a>>n&255,b>>n&255,u)/255)
}
export const ball=(b,x,y,z,w,h,d,col,n=7,r=0,kind=0)=>b.oval(V(x,y,z),[w,h,d],col,kind,0,n,r)
export const wire=(b,pts,r,color=0x775c40,type=0,n=6,m=5,key=0)=>b.tube(pts,r,color,type,n,m,key)
export function blade(b,x,y,z,dx,dy,dz,width,col,bow=1.6,roll=.45,tooth=0){
 const span=Math.hypot(dx,dy),nx=-dy/span,ny=dx/span
 const bladeAt=(t,q)=>{
   const swell=S(t*P)
   const notch=1-tooth*(.5+.5*S(9*P*t-1.4*q))**2
   const side=q*width*notch*Math.max(.001,swell)**.9*(.76+.46*t)
   const arc=side*C(roll*(1.4*t-.12))+swell*(bow+1.2*t)
   return V(x+dx*t+nx*arc,y+dy*t+ny*arc,
     z+dz*t+swell*(2-.91*Math.abs(q))-side*S(roll*(1.4*t-.12))+.14*S(t*38+q*5))
 }
 b.sheet(tooth?34:15,8,(t,v)=>bladeAt(t,2*v-1),3,col,0,x*1.2+y*.99)
 wire(b,Array.from({length:6},(_,j)=>bladeAt(j/5,0).add(V(0,0,.12))),t=>.29*(1-.9*t),0x9da774,0,8,4)
}
export function bud(b,x,y,z,hue=0xb26269,scale=1){
 ball(b,x,y,z,3.2*scale,4.5*scale,3.1*scale,hue,9)
 for(let i=0;i<5;i++){
  const a=i*TAU/5+.3
  b.sheet(7,4,(t,v)=>{
    const q=v*2-1,theta=a+.77*S(t*P)**.78*q
    const r=(1+2.6*S(t*P*.82))*scale
    return V(x+C(theta)*r,y+(-4.4+6.1*t+t*t*S(a*3.11))*scale,z+S(theta)*r)
  },3,0x708054)
 }
}
export function blossom(b,pink,variant,mono=false){
 const rng=seed(pink?29:150)
 // Hollow bowls with independently rolled, slightly cleft lips.
 for(let row=0;row<(variant===0?1:2);row++){
  const count=variant===1?7:5
  for(let j=0;j<count;j++){
   const phi=TAU*(j+.47*row)/count+(rng()-.5)*.2,sz=15.8+2*rng()-row*3
   const wide=sz*(variant===1?.372:.51)
   const bend=(rng()-.35)*.28
   b.sheet(18,14,(t,v,f)=>{
    const q=2*v-1,k=t**1.39,rim=S(t*P)**.53
    const side=wide*rim*(.66+.5*t)*q
    const l=sz*(t-.09*k*Math.exp(-q*q*18)+.028*k*S(q*10+j))
    const theta=phi+t*bend+(.09+.13*row)*S(t*P)
    const cup=.28+.46*(1-f)+.16*row+.14*C(j*7.9)
    const radial=2+l*C(cup)+q*q*rim*1.55
    const h=1.4*row+S(cup)*l+rim*(1.5*q*q+1.63*q+.23*C(q*13+t*6))-1.3*t*t*t
    return V(C(theta)*radial-S(theta)*side,S(theta)*radial+C(theta)*side,h)
   },mono?41:pink?2:1,pink?0xedacac:0xfff5ea,1,phi)
  }
 }
 const core=mono?40:0
 ball(b,0,0,2,4.1,4.1,2.1,0xa76c29,9,0,core)
 for(let i=0;i<38;i++){
   const a=i*2.39996,d=1+4.4*Math.sqrt(i/38),l=6.3+rng()*3.3-d*.39
   const x=C(a)*d,y=S(a)*d
   wire(b,[[x*.38,y*.38,2],[x*.77,y*.72,l*.72],[x,y,l]],.197,0xf6cf86,core,4,4)
   ball(b,x,y,l,.61,.42,.45,i%3?0xf5bf49:0xee902b,4,a,mono&&i>=17?37:core)
 }
}
export function floretSpray(b,k,pink){
 wire(b,[[k*26,-22,-4],[k*18,-9,-4],[k*7,-3,-3],[0,0,0]],1.52,0x866548,4,16,7)
 blade(b,k*18,-9,-4,-5*k,33,-6,5.4,0x839456,-2*k,-.63*k)
 blade(b,k*19,-10,-4,-26*k,-5,2,4.7,0x71875c,3.7*k,.42*k)
 blade(b,k*11,-5,-4,-k*21,9,-2,5.1,0x61745e,-2.2*k,.34)
 wire(b,[[k*18,-9,-4],[k*25,3,-5],[k*24,12,-4]],.86,0x677339,0,8)
 bud(b,k*24,13,-4,pink?0xe78783:0xdfd6c4,.93)
}
// Restrict the grain to the envelope. Each achene carries a beak and a whorl
// of filaments, all defined in its own tangential basis.
function pappus(b,origin,n,size,count,rng,loose,drift=0){
 const u=n.clone().cross(Math.abs(n.z)>.94?V(0,1,0):V(0,0,1)).normalize()
 const v=n.clone().cross(u)
 const pt=(along,right=0,forward=0)=>origin.clone().addScaledVector(n,along*size).addScaledVector(u,right*size).addScaledVector(v,forward*size)
 const L=loose?14.4:15.75
 wire(b,[pt(-1.1),pt(1,.1),pt(3)],t=>size*(.081+(loose?1.15:.72)*S(t*P)**.69),loose?0xc09055:0x94603c,0,5,5)
 wire(b,[pt(2.8),pt(9,drift*.47),pt(L,drift)],size*(loose?.528:.19),loose?0xd3b375:0xd8c4a1,loose?37:0,4,3)
 const gold=rng()>.35?0xe6dcc4:0xcfbfa9
 for(let i=0;i<count;i++){
   const a=TAU*(i+rng()*.42)/count,r=(loose?9:6.4)*(.73+.37*rng()),h=2.7+4.4*rng()
   const tint=loose?(i%4===0?0x8d7753:i%3?0xf3e8ca:0xc8ab70):i%5?0xfcf8e8:gold
   const w=(loose?.315:.186)*(.73+rng()*.38)
   b.sheet(3,3,(t,m)=>{
    const off=w*(1.3-.78*t),angle=m*TAU,k=t*(.78+.22*t),f=L+h*t+.8*S(t*P)
    return pt(f,drift+r*C(a)*k+off*C(angle),r*S(a)*k+off*S(angle))
   },(loose?i%3:!(i%4))?37:0,tint)
 }
}
export function clock(b,variant,art=false){
 const rnd=seed(8798)
 ball(b,-.6,-.1,-.7,4.88,4.43,4.31,0xc6a070,10)
 const n=[74,133,art?128:107][variant]
 for(let i=0;i<n;i++){
  const z=2*(i+.5)/n-1,phi=2.39996*i+.16*rnd()
  const d=Math.sqrt(1-z*z)
  const axis=V(d*C(phi),d*S(phi),z)
  const r=(variant===0?.78:.89)+.16*rnd()
  const offset=V(0,0,0).addScaledVector(axis,3.83)
  if(variant===2&&axis.dot(V(.823,.566,-.106))>.983)continue
  pappus(b,offset,axis,r,variant===0?8:variant===1?12:14,rnd,false,.89*(rnd()-.5))
 }
 if(variant===2)for(let j=0;j<(art?23:15);j++){
   const phi=j*2.39996,d=.39*Math.sqrt(j/16)
   const axis=V(d*C(phi),d*S(phi),Math.sqrt(1-d*d))
   pappus(b,V().addScaledVector(axis,3.74),axis,.81,13,rnd,false,.88*rnd())
 }

}
export function flier(b){
 pappus(b,V(0,0,0),V(.11,.98,-.16).normalize(),1.14,31,seed(2729),true,.82)
}
export function pad(b,variant){
 const ripple=(t,r)=>{const a=.28+5.84*r
   const R=(.97+.043*S(a*7.1)+.017*C(23*a))*t
   return V(20*C(a)*R,20*S(a)*R,1.82*t*t+.59*S(6*a)*t*t+.22*S(14*a)*t)
 }
 b.sheet(13,64,(t,r)=>ripple(t,r),8,variant===0?0x445936:variant===1?0x657c44:0x546633)
 for(let i=0;i<17;i++){
    const u=i/16
    wire(b,[0,.36,.73,.94].map(v=>ripple(v,u+.011*S(v*P)).add(V(0,0,.12))),t=>.2-.145*t,i%4?0x7e9666:0xb7b985,0,6,3)
 }
 wire(b,Array.from({length:35},(_,i)=>ripple(1,i/34)),.33,0x698368,0,48,4)
 ball(b,0,0,.28,1.65,1.42,.8,0x9d9f6c,6)
}

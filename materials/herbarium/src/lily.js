import {V,P,TAU,C,S,polar,frame,seed} from './loft.js'
export function lily(b){
 const q=frame(V(.16,.835,.63)),rng=seed(143)
 const at=(a,r,z)=>polar(a,r,z).applyQuaternion(q).add(V(-1,-12,0))
 const ranks=[[8,64,13.6,1.424],[8,57,13.7,1.223],[7,52,12.8,1.05],[7,43,9,.77],[6,37,6.8,.48]]
 for(const [j,[n,len,width,beta]] of ranks.entries()){
   for(let i=0;i<n;i++){
     const a=2.31*j+TAU*(i+.095*rng())/n,k=rng()*TAU
     const reach=len*(.909+.147*rng()),w=width*(.86+.19*rng())
     const tilt=beta+.19*rng()-.104
     b.sheet(38,22,(u,v,f)=>{
       const t=.5-.5*C(u*P),x=2*v-1
       const e=.18+.82*f+(.38-.17*j)*f*(1-f)
       const arch=tilt*e+.072*S(t*P)+.077*S(k+t*2.1)+.034*t**4
       const side=w*S(P*t)**.65*(1.16-.47*t)*x*(1+.035*S(18*t+k)+.049*x)
       const spoon=.48*x*side+side*(.28*C(k)+.073*S(t*5+k))+.27*S(x*7+t+k)*S(t*P)+.21*S(17*x+t)*S(P*t)
       const r=3+t*reach*S(arch)-spoon*C(arch)
       const theta=a+.138*t*C(k)+side/Math.max(16,r)*.8
       return at(theta,r,t*reach*C(arch)+spoon*S(arch)+.35*j-(3.5+.47*j)*S(P*t)+4.7*S(2*k)*t**4)
         .add(polar(a+P/2,side*(1-.8*r/Math.max(16,r))).applyQuaternion(q))
     },2,0xffe7e2,1,j+k/7)
   }
 }
 b.oval(at(0,0,8),[8.1,6.6,7.1],0xb48844,0)
 for(let i=0;i<93;i++){
   const a=i*2.4,r=.17+.83*i/93
   const p=(t,f)=>at(a+.44*t,2.4+r*t*(5+8*f),3+18*t*(1-.36*r)+3.1*S(t*P)+1.73*t*C(a))
   b.tube(f=>[p(0,f),p(.31,f),p(.73,f),p(1,f)],t=>.73-.45*t,0xeec475,0,11,5,1)
   b.oval(f=>p(1,f),[.56,1.42,.63],i%3?0xffdb87:0xd49138,0,1,6,-.34)
 }
}

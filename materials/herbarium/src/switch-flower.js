import {V,P,TAU,S,C,seed,polar,frame} from './loft.js'
// Opening follows the fraction of the track, not a separate playback clock.
// Each petal folds along its midrib and rolls its shoulders around the ovary.
export function switchFlower(b){
 const count=5,rng=seed(51219)
 const axis=f=>frame(V(.17-.32*f,.29-.19*f,1))
 const turn=(v,f)=>v.applyQuaternion(axis(f)).add(V(0,-3.6*(1-f),0))
 for(let i=0;i<count;i++){
  const a=1.21+i*TAU/count+.088*(rng()-.5)
  const r=21.6*(1-.068*rng())
  const broad=8.26*(.93+.13*rng())
  const k=rng(),layer=i%2
  b.sheet(23,18,(t,v,f)=>{
    const x=v*2-1,s=S(P*t)
    const petal=s**.44*(.59+.82*t)
    const w=broad*petal*(1+.05*x+.065*S(t*7+a))
    const notch=3.3*t**3*Math.exp(-x*x*15*s**.6)
    const u=(r-2)*t-notch+.29*S(8*t+x*6+k)*s
    const fan=x*w,fold=.98-f*.86
    const radial=2+u*(.60+.40*f)+(1-f)*(2*s-1.33*t**4)-fold*fan*fan*.043
    const h=1+layer*s*1.81+u*(.84-.77*f)+s*(1-2.4*f)+f*t**3*(1+2*k)+x*x*w*.26+1.26*x*t*S(a+3*t)+.27*C(17*x+8*t)*s
    const phi=a+.31*(1-f)+.13*s+.085*x*s
    return turn(polar(phi,radial,h).add(polar(phi+P*.5,fan*(.665+.335*f)+.29*s*S(a))),f)
  },1,t=>{const q=1-(1-t)**2;return [.942+.052*q,.59+.363*q,.67+.29*q]},1,a)
 }
 // A short receptacle joins the petal roots, including the oblique bud.
 b.sheet(9,32,(t,v,f)=>{
   const a=v*TAU,r=7.65*Math.pow(t,.58)*(1-.44*f)
   return turn(polar(a,r,6.3*t*(1-f)+.46*t-.68),f)
 },1,0xe8beba,1)
 const m=10
 b.oval(f=>turn(V(0,0,4+12*(1-f)),f),[2.15,2.15,1.74],0xe5ad4d,5,1,10)
 for(let i=0;i<m;i++){
   const a=TAU*i/m+.3,rad=(4.49)+.72*rng(),h=7.2+rng()*1.8
   const tip=f=>turn(polar(a,rad*(.53+.47*f),h+10*(1-f)),f)
   b.tube(f=>[turn(V(0,0,2+11*(1-f)),f),turn(polar(a,rad*(.39+.18*f),5+11*(1-f)),f),tip(f)],.25,0xae6c32,5,5,5,1)
   b.oval(tip,[.65,.81,.65],i%3?0xefbe5d:0xad6e32,5,1,5,a)
 }
}
// The closed tip of the leaf follows the same curve as the flower base.
export function petiole(b){
 const bow=t=>V(-42+84*t,2.8*S(t*P*2)-1.3*S(t*P),0)
 b.oval(bow(1),[2.54,2.54,2.54],0x82926d,4,0,9)
 b.tube(Array.from({length:15},(_,i)=>bow(i/14)),t=>.95+.23*C(7*t),0x426147,4,54,8)
 for(const [where,dx,dy,w] of [[.23,22,13,5.1],[.48,18,-12,4.6]]){
  const p=bow(where)
  b.sheet(27,10,(t,v,f)=>{
   const r=Math.max(0,Math.min(1,(f-where+.36)*2)),s=S(P*t),x=2*v-1
   const a=dy*(.56+.44*r),wide=w*x*s**.78*(.62+.38*r),l=dx*(.65+.35*r),k=Math.hypot(a,l)
   return p.clone().add(V(t*l-a*wide/k,t*a+l*wide/k+Math.sign(dy)*2.9*s,3.1*s+1.9*t+.35*wide+.64*Math.abs(wide)))
  },3,0x568773,1,where*.5)
 }
}

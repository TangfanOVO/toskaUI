import {V,S,C,P} from './loft.js'
// One fan-shaped lamina with a central cleft. The two lobes unfold
// around the same petiole. The veins sample the blade at every pose.
export function lamina(b){
 const at=(t,u,f)=>{
   const q=2*u-1,split=q-.043
   const a=(1.26+.034*S(q*4))*q
   const notch=.318*Math.exp(-Math.abs(split)*14)
   const l=30*(.948+.084*C(4.7*q-.35)-notch+.026*S(q*23)+.017*C(42*q)+.007*S(q*78))
   const r=.16+l*t
   const phi=a*(.46+.54*f)+(.09-.14*f)*S(t*P)
   const pleat=(.7+1.04*(1-f))*S(q*16+.32*S(5*t))+.29*S(q*32)
   return V(r*S(phi),r*C(phi),t*(pleat+(3.74-2.37*f)*q*q+1.72*S(q*5+1.2)*t*t)+2.36*S(t*P))
 }
 b.sheet(26,106,at,3,(t,u)=>[.69+.27*t+.035*C(97*u),.56+.18*t+.025*S(93*u),.221+.03*S(69*u)+.079*t],1)
 for(let i=1;i<=8;i++){
   const u=i/9
   for(const side of [0,-1,1]){
     const samples=side?[.48,.6,.77,.95]:[0,.15,.32,.48]
     b.tube(f=>samples.map(t=>at(t,u+side*.065*(t-.48),f).add(V(0,0,.11))),t=>side?.116-.074*t:.17-.053*t,0xe0b859,4,9,4,1)
   }
 }
}
export function fan(rig,[open,hot,down],art){
 const f=Math.min(1,Math.max(0,.04+.96*open+.113*hot*(1-open)-.098*down))
 const x=37,y=43
 rig.part('petiole',b=>{
   const start=V(-9,-12),mid=V(-3,-7)
   b.tube([start,mid,V()],t=>.97-.46*t,0x967444,4)
   if(art){
     b.tube([start,mid.clone().add(V(-3,1,-1)),V(-10,-1,-2)],t=>.74-.31*t,0x967444,4)
   }
 },{x,y})
 if(art)rig.part('rear',lamina,{x:x-10,y:y+1,z:-2,scale:.49,rz:1.14,ry:-.38,values:[0,.27+.42*f]})
 rig.part('blade',lamina,{x,y,rz:-.29+.145*f-.047*hot+.039*down,ry:.46-.31*f+.22*down,rx:-.18+.12*hot,values:[0,f],emphasis:f})
}

// A crozier unrolls from its rooted end. Integrate the tangent instead
// of scaling a closed rosette. Each pinna has its own moving local frame.
const clamp=x=>Math.min(1,Math.max(0,x))
const soft=x=>clamp(x)**2*(3-2*clamp(x))
function leaflet(b,index,side){
 const size=(21.7+2.27*S(index*6.4))*(1-.62*(index/32)**2)
 const mid=(t,u,f)=>{
   const v=2*u-1,envelope=Math.max(0,S(P*t))**.67
   const width=(2.27+1.43*f)*envelope*(1.32-.59*t)*(1-.107*C(31*t)*v*v)
   const curl=4.2*t*t-1.36*envelope+.21*index/32
   const along=size*t*(.52+.48*f)
   const angle=.26+1.02*f+.18*S(index*3.24)+.22*t
   const across=v*width-.52*envelope
   return V(side*(along*S(angle)+across*C(angle)),
     -along*C(angle)+across*S(angle)-curl*.5,
     1.03*envelope+.88*curl+.4*across*C(2*t+index)+4.4*t*(1-f))
 }
 b.sheet(25,12,mid,3,(t,u)=>{
   const v=.75+.24*t+.07*C(index)+.055*C(34*t+u)+.06*S(32*u)
   return [.38*v,.59*v,.335*v]
 },1)
 b.tube(f=>[0,.23,.44,.65,.91].map(t=>mid(t,.5,f).add(V(0,0,.13))),t=>.24-.18*t,0xb8c77d,4,12,4,1)
}
export function frond(r,[f,hot,press],art,w,h){
 const p=clamp(f+.035*hot*(1-f)-.022*press)
 const sections=32
 let x=40,y=11,z=0
 const step=3.55
 if(art)r.part('scale',b=>leaflet(b,3,1),{x,y,z:-4,rz:.45,ry:-.39,scale:.91,values:[0,.62]})
 for(let k=0;k<sections;k++){
    const t=(k+.5)/sections,tail=Math.max(0,t-p*.985)
    const a=(.34-.48*p-.136*S(P*p)+.19*p*S(t*7.6-1.1)-(5.92*tail+5*tail*tail))
    const spread=soft((p-t*.73+.052)/.335)
    r.part('stem'+k,b=>{
      b.tube([V(0,.19,0),V(0,-step*.45,0),V(0,-step-.19,0)],()=>1.05-.6*t,0x728354,4,3,6)
      if(k>=2&&k%2===0)leaflet(b,k,k%4===0?1:-1)
    },{x,y,z,rz:a,values:[0,spread],emphasis:.18+.24*spread})
    x+=step*S(a);y+=step*C(a);z=.99*S(11*t)+t*2
 }
}

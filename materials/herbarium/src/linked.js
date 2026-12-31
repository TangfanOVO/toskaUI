import {V,C,S,P,TAU,seed,frame,polar} from './loft.js'
import {leaf} from './botany.js'

// Stem, midrib and folded lamina. Growth is measured along the vein rather
// than screen x, including the branches that fill under the opening flower.
export function blade(b,style=1){
 const mid=t=>V(-69+138*t,4*S(1.85*P*t+.58)+3*S(4.4*t-.66)-1+10*t**6,1.6*S(5.4*t))
 const cross=(t,v,f)=>{
    const a=2*v-1,s=Math.max(.00001,S(P*t)),side=Math.sign(a)
    const serration=1-.021*(.5+.5*C(t*219+.41*side))**2*Math.abs(a)**7
    const w=style===1?16.4*(1.2-.43*t):style===2?14.5*(.69+.57*t):17.3*(.95+.082*C(17*t+.2*a))
    const span=a*w*s**(style===2?.61:.84)*serration*(1+.037*S(t*27+1.2*a)+.047*a)
    const angle=.36*C(4.79*t+.6)+.27*S(9.2*t-.8)-.17*side+.19*S(t*P)*f
    const p=mid(t)
    p.y+=span*C(angle)+1.24*s*S(t*14+a)+1.6*t*f
    p.x+=s*(2.1*a+2.3*a*a-1.1*a*S(t*9.3))
    p.z+=span*S(angle)-.044*span*span*(.26+.62*C(4*t+1))+1.43*s*a*S(12*a+21*t)+1.8*s*side*a
    return p
 }
 b.sheet(160,36,cross,3,0x437461,1,style)
 b.tube(f=>[0,.18,.4,.62,.8,.94,1].map(t=>cross(t,.5,f).add(V(0,0,.12))),t=>.16+.54*(1-t),0x809463,3,72,6,1)
 if(style===2){
   const p=mid(.09)
   leaf(b,p,V(-33,-20,-1),7,-3,.61)
   leaf(b,p,V(-14,-17,-2),8,-5,.3)
 }
 if(style===3)for(const [t,r] of [[.23,1.43],[.65,2.42],[.7,1.13]]) b.oval(f=>cross(t,.21,f).add(V(0,0,r*.32)),[r,r*.9,r],0x9cc6c6,6,1,12)
}

export function lens(b,style=1){
 // Lower meniscus constrained by the contact line. The top rises as the
 // droplet collects its volume. Lateral shear comes from the pointer.
 b.sheet(68,80,(t,v,f)=>{
   const phi=TAU*v,a=t*P, h=C(a), top=Math.max(0,h),lo=Math.max(0,-h)
   const squeeze=1-f,cone=style===3?.42:style===1?.035:.12
   const width=(21.2+2*squeeze)*S(a)*(1-.07*h-cone*top**2+.09*lo)*(1+.012*C(3*phi+.93)*S(a))
   const floor=style===1?.19:.38
   const y=h*(20+1.4*f-1.8*squeeze)+floor*17*lo**3+top**4*(style===3?3.7:.62)+.41*S(a)*C(phi)
   return V(width*C(phi)+(style===3?-.97:1.3)*top**2,y,width*S(phi))
 },6,0xe4f9ff,1)
}


// One lily pad per address. The notch follows the petiole, and the veins
// radiate around the numeral instead of crossing its centre.
export function pad(b,art=false){
 b.sheet(32,128,(t,v,f)=>{
   // Keep a continuous lily pad under the numeral. Split only its outer lip.
   const cut=Math.min(1,Math.max(0,(t-.36)/.64))
   const a=.78+v*TAU+cut*((.5-v)*(.32+.12*f)+.054*S(14*v+2*t))
   const r=(19.9+1.9*f)*t**.74*(1+.032*S(5*a)+.014*S(12*a)+.009*S(27*a-.32))
   return V(C(a)*r,.83*S(a)*r+f*1.26*C(a),t**2*(2.7+.34*S(13*a))+.8*S(4*a)*t+f*S(a)*t)
 },8,0x3a6253,1)
 if(art)for(const [x,y,z] of [[-13,-8,1.7],[-10,-10,.86]])b.oval(V(x,y,5),[z,z*.8,z],0xdcffff,6,0,10)
}
export function nymphaea(b,art=false){
 const rng=seed(1503)
 if(art)for(let i=0;i<3;i++){
   const a=1.82*i+.4
   leaf(b,V(0,0,-6),polar(a,29,-4),8,1,.04)
 }
 for(const [j,[n,r,wide]] of [[10,27,5.85],[10,23,5.8],[8,19,4.4],[8,16,3.91]].entries()){
  for(let i=0;i<n;i++){
   const a=2.33*j+TAU*(i+rng()*.19)/n,angle=.13*S(11*a),length=r*(.85+.21*rng())
   b.sheet(23,14,(t,v,f)=>{
    const x=2*v-1
    const u=.2+.8*f,theta=.17+u*(1.39-j*.26)+.19*S(P*t)+angle
    const side=wide*x*S(P*t)**.726*(1.09-.07*t)*(.91+.14*C(7*a))
    const bend=.84*x*side+.22*side*C(4.12*a)+1.23*t*t*S(2.7*a+t*4)
    const p=polar(a+.165*t*S(a),6+t*(length-6)*S(theta)-bend*C(theta),t*length*C(theta)+j*.92+bend*S(theta)+S(3.14*t))
    return p.add(polar(a+P/2,side))
   },2,0xffeae9,1,j+.67*i)
  }
 }
 // A recessed stigma with a pleated rim, ringed by petaloid stamens.
 // Their roots and tips are sampled on different radii as the cup opens.
 const cup=5.3
 b.sheet(19,97,(t,v)=>{
    const a=v*TAU,r=cup*t*(1+.036*C(13*a))
    return polar(a,r,8+1.9*t*t+.36*t*S(13*a)+.22*C(a)*t)
 },0,(t,v)=>[.45+t*.25+.07*C(v*TAU*13),.29+t*.205,.203+t*.06])
 const ranks=[[23,5.7,9.4,1.47],[18,4.46,10.4,1.43],[14,3.15,11.3,1.35],[11,2.38,12,1.12]]
 for(const [j,[n,len,z,w]] of ranks.entries()){
   for(let i=0;i<n;i++){
     const a=2.45*j+TAU*(i+.24*rng())/n,h=z+1.2*rng(),k=rng(),root=cup-.35-.48*j
     const axis=(t,f)=>polar(a+(.075+.13*k)*t,root+len*t*(.33+.67*f)+.64*S(t*P+k),5+(h-5)*t+1.33*S(P*t))
     b.sheet(13,7,(t,v,f)=>{
        const x=v*2-1,u=w*x*(.14+Math.max(0,S(P*t))**.54)
        return axis(t,f).add(polar(a+P/2,u,.49*u*x-.21*C(3*x)))
     },0,(t,v)=>[.79+.16*t,.485+.27*t+.05*k,.27+.17*t+.035*k],1)
     b.oval(f=>axis(.9,f),[.46,.93,.54],i%3?0xe5b876:0xffdf92,0,1,5,a-P/2)
   }
 }
}

// The two faces of the fold are distinct sets of pinnules. Each pair closes
// from its base toward the common axis, delayed with distance from the node.
export function rachis(b,art=false,sign=0){
 const point=(t,f)=>V(-130+253*t,-.98+4.42*S(t*6.17-.42)+1.27*C(12.9*t)-2.46*t+f*(6*t*t+2.23*S(2.8*t)) + sign*3.2*f*S(t*P),1.32*S(6*t))
 b.tube(f=>Array.from({length:19},(_,i)=>point(i/18,f)),t=>.88-.74*t,0x84905b,4,63,6,1)
 const rng=seed(1517+sign)
 for(let i=0;i<28;i++)for(const side of [-1,1]){
   if(sign&&side!==sign)continue
   const u=.024+(i+(side>0?.22:0))*.0353
   const l=(6.3+13.4*S(P*u)**.87)*(1+rng()*.18),tip=rng()*1.19,skew=.093*rng()
   const w=(1.72+2.1*S(P*u))*(1+rng()*.21)
   const sweep=S(i*.81+.63*side),ripple=C(i*1.32-.81*side)
   // Leaflets roll along a blade and rise at the pulvinus separately.
   // Pitch projects the blade onto the stem plane without stretching it.
   const bank=.23+.26*sweep+.11*ripple
   const pitch=.17+.14*ripple+.11*S(u*9+side)
   const turn=.048*sweep+.024*ripple
   b.sheet(22,10,(t,v,f)=>{
     const x=v*2-1
     const e=f===.5?Math.max(.01,Math.min(.99,1.42-1.93*u+skew)):f
     const angle=.23+.84*e+.139*t-.19*u+.085*S(i*4.2)+.09*S(u*16)+e*turn
     const tilt=.87-.73*e+tip*.37*S(3*t)+.14*C(3*i)-.185*S(17*u)+e*bank*(.58+.77*t)
     const len=l*(t*.94+.016)*C(e*pitch),radius=w*x*Math.max(.0001,S(t*P))**.55
     const curl=radius*C(tilt)+.69*S(t*P)
     const p=point(u,f)
     p.x+=len*C(angle)-S(angle)*curl
     p.y+=side*(len*S(angle)+C(angle)*curl)
     p.y+=t*3.4*S(u*6.8+.92)*(1-.3*e)
     p.z+=l*.43*S(t*2.46)*(.96-.64*e)+radius*S(tilt)+.78*x*x*S(P*t)+1.9*t*t*S(6*u)+l*t*S(e*pitch)
     return p
   },3,[0x48664d,0x50784f,0x61895b,0x597248][i%4],1,u)
 }
 if(art&&sign!==-1){
   const p=point(.025,0)
   b.tube([p,[-119,4,-5],[-112,9,-4],[-111,14,-4]],.59,0x859266,4)
   for(let i=0;i<42;i++){
     const a=i*2.4,x=-111+(4+i*.066)*C(a),y=14+(3+i*.058)*S(a)
     b.tube([[-111,14,-4],[x,y,-3]],.196,0xffcecf,0,3,4)
     b.oval(V(x,y,-3),[.55,.57,.61],0xf3bca9,0,0,5)
   }
 }
 b.oval(point(0,0),[1.8,1.49,1.9],0x859856,0)
}

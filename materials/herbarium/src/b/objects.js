import {thread,spoke,radii,count} from './weave.js'
import {V,S,C,P,TAU,seed,polar} from '../loft.js'
import {runnel} from './eave.js'
import {maplePoint} from './maple.js'
import {land} from './valley.js'

const study=Number(new URLSearchParams(location.search).get('paperStudy'))||1
const paper=21,wax=22
export const shapes={mail:[120,152],note:[152,75],silk:[254,146],petiole:[13,92],lunar:[38,38],drips:[184,106],frost:[121,102],land:[270,100],fall:[32,32]}
// Sample across sloping edges to avoid a square hidden under a painted flap.
function fold(b,corners,color,bow=.6){
 const [a,q,r,end=a]=corners.map(p=>V(...p))
 const sample=(t,v)=>a.clone().lerp(q,v).lerp(end.clone().lerp(r,v),t)
 b.sheet(10,21,(t,v)=>{
   const p=sample(t,v)
   p.z+=bow*S(P*v)*S(P*t)+.088*S(19*v+4*t)
   return p
 },paper,color)
 for(const [from,to] of [[a,q],[q,r],[r,end],[end,a]]){
   if(from.distanceTo(to)<.1)continue
   b.tube([from,from.clone().lerp(to,.48).add(V(0,0,.13)),to],t=>.42-.12*S(P*t),color,paper,9,5)
 }
}
function seal(b,k){
 const rad=a=>12.2+.67*S(5*a+1)+.71*S(3*a)+.37*C(8*a+.62)
 b.sheet(28,74,(t,v)=>{
   const a=v*TAU,d=rad(a)*Math.min(1,t*1.19)
   const rim=2.44*Math.exp(-((t-.78)**2)*260)
   return polar(a,d,1.53+rim+.14*S(a*9)*t-2*Math.max(0,t-.86)*7)
 },wax,(t,v)=>[.54+.15*S(t*P)+.032*C(11*v),.177+.12*t,.16+.047*t])
 const ring=(r,z,w,hue)=>b.sheet(8,57,(t,v)=>polar(TAU*v,r+w*C(TAU*t),z+w*S(TAU*t)),wax,hue)
 ring(8.5,1.59,.55,0xb9563f)
 for(let i=0;i<5;i++){
   const a=TAU*i/5+.71
   b.sheet(14,8,(t,v)=>{
     const f=2*v-1
     const p=polar(a,.55+(6.45+.37*S(8*i))*t-.68*t**4*C(f*4),1.33+1.17*S(P*t)+.57*f*f*t)
     return p.add(polar(a+1.57,f*2.51*Math.max(.001,S(t*P))**.65*(.42+.93*t)))
   },wax,0xd17c59)
   b.oval(polar(a+.36,2.54,2.26),[.41,.5,.51],0xe7ae6c,22)
 }
 b.oval(V(0,0,2.47),[1.62,1.54,1.12],0xeaad70,22)
}
function paperSprig(b,x,y,z){
 const p=t=>V(x+32*t,y+12*t+1.8*S(t*5),z+1.6*S(t*4))
 b.tube([p(0),p(.34),p(.6),p(1)],.69,0x958454,0,16,6)
 for(const [i,a,l] of [[.24,1.7,14],[.46,-.4,16],[.71,1.25,12],[.76,.53,11]]){
  b.sheet(18,9,(t,v)=>{
   const u=2*v-1
   const d=Math.max(.00001,S(t*P))
   return p(i).add(polar(a,t*l,1.5*d+.37*t+u*1.63*d)).add(polar(a+1.57,d**.69*u*3.28+d*S(i*7)))
  },3,0x78956d)
 }
}
function mail(stage,{z=0,art}){
 const tilt=.035+.09*z
 const point=(x,y,h)=>({x:60+x*C(tilt)-y*S(tilt),y:112-y*C(tilt)-x*S(tilt),z:h,rz:tilt,order:'ZXY'})
 stage.part('mail',b=>{
    fold(b,[[-55,32,-3],[55,32,-3],[55,-33,-3],[-55,-33,-3]],0xb59778)
    fold(b,[[-54,30,-1],[54,30,-1],[54,-24,-1],[-54,-24,-1]],0xe5d6c0)
    fold(b,[[-55,32,0],[5,-8,1.6],[2,-26,1],[-55,-33,0]],0xd7c0a4)
    fold(b,[[55,32,.12],[55,-33,0],[-3,-21,1.4],[-7,-7,1.7]],0xefe3ce)
    fold(b,[[-55,-33,1],[-3,4,2.44],[4,4,2.44],[55,-33,1]],0xe3cfb3)
    if(study===2){
      for(const y of [-21,19])b.tube([[-55,y,3],[0,y+.7,4],[55,y,3]],.75,0xaa7960,21)
    }
    if(art&&study!==3)paperSprig(b,15,-27,5)
 },point(0,0,0))
 const a=-Math.min(1,z)*2.86
 stage.part('fold',b=>{
   const h=study===2?-25:-42
   fold(b,[[-55,0,0],[55,0,0],[4,h,2.6],[-4,h,2.6]],0xf2e7d2,1.9)
   b.tube([[-46,-3,.95],[0,h+3,3.3],[46,-3,1.06]],t=>.55,0xc6a984,paper,27,6)
   if(study===1)sealAt(b,0,h+3,4)
   if(study===2)sealAt(b,0,h-1,4)
   if(study===3){
     paperSprig(b,-14,-31,7)
     b.tube([[-54,-1,3],[0,-31,9],[54,-1,3]],1.04,0x9c6952,21,19,7)
   }
 },{...point(0,32,2.06),rx:a})
 function sealAt(b,x,y,z){
   const first=b.pos[0].length
   seal(b)
   for(const arr of b.pos)for(let i=first;i<arr.length;i+=3){arr[i]+=x;arr[i+1]+=y;arr[i+2]+=z}
 }
}
function note(stage,{night,z}){
 stage.part('page'+night,b=>{
   const p=(t,v)=>V((145-12*Math.max(0,t-.7)-8*Math.abs(t-.44))*(v-.5)+1.4*S(3*t),64*(.5-t)+1.55*S(5*v+3*t)-2.25*Math.abs(2*v-1)**6,3*S(3*P*v)-1.1*S(v*24+3*t)-1.7*t*t)
   b.sheet(18,72,p,paper,night?0x22303b:0xeee5d4)
   for(const side of [-1,1]){
     const seam=Array.from({length:16},(_,i)=>p(.12+.38*i/15,.5+side*.495*(1-i/15)).add(V(0,0,.52)))
     b.tube(seam,.37,night?0x2d3b45:0xd2c1a5,paper,17,6)
   }
   for(const v of [.02,.49,.985])b.tube([p(0,v),p(.31,v),p(.71,v),p(1,v)],.34,night?0x394551:0xcbb89a,paper,17,5)
 },{rx:.21*(1-z)})
}
function petiole(stage,{z=1}){
 stage.part('fern',b=>{
   const p=t=>V(2.36*C(6.4*t+1.18),46-92*t,.71*C(17*t))
   b.tube([0,.18,.43,.74,.88,1].map(p),.99,0x718c71,3,35,7)
   for(const [k,a,l] of [[.32,2.1,11],[.68,1.03,10],[.48,2.06,7]]){
     b.sheet(16,8,(t,v,f)=>p(k).add(polar(a+.31*f,l*t,1.48*S(t*P)+.94*v)).add(polar(a+1.57,(2*v-1)*1.52*S(t*P))),3,0x81ae77,1)
   }
 },{values:[0,z]})
}
function silk(stage){
 stage.part('silk',b=>{
   const point=([x,y])=>V(x-127,73-y,0)
   const line=(at,r)=>b.tube([0,.5,1].map(t=>point(at(t))),()=>r,0x94a2a3,28,5,6)
   for(let i=0;i<count;i++){
     line(t=>spoke(i,t),.34)
     for(const k of radii)line(t=>thread(i,k,t),.265)
     // A few condensed drops cling to actual knots.
     if(i%4!==1)b.oval(point(spoke(i,radii[1+(i*5)%6])),[.8,.82,.69],0xc8ddd9,6,0,5)
   }
 })
}
function lunar(stage,{z}){
 stage.part('luna',b=>{
   const rnd=seed(312)
   const globe=(t,v)=>{
     const a=TAU*v,q=P*t
     const r=18.16+.079*S(a*17+q*26)+.045*C(q*45)
     return V(C(a)*S(q),S(a)*S(q),C(q)).multiplyScalar(r)
   }
   b.sheet(50,86,globe,25,(t,v)=>{
     let p=globe(t,v).multiplyScalar(.055)
     const pool=(x,y,w,h)=>Math.exp(-((p.x-x)**2/w**2+(p.y-y)**2/h**2))
     const d=.91-rnd()*.035-.17*(pool(-.51,.14,.33,.48)+pool(-.23,.39,.24,.2)+pool(.42,-.04,.32,.21)+pool(.66,.31,.13,.12))
     return [d-.03,d,d+.04]
   })
 },{ry:.81*(1-z),rz:.21*(1-z),values:[z]})
}
function drips(stage,{pour,z,impact,page:fall,node:variant}){
 // Beads collect against the lower rolled lip. The main pendant and
 // these smaller beads are placed using the same tile-space landmarks.
 const [x0,y0]=runnel(pour)
 const clamp=t=>Math.min(1,Math.max(0,t))
 for(const side of [-1,1]){
   const [xi,yi]=runnel(pour+side)
   const bead=b=>b.oval(V(),[2.37,2.54,2.27],0xbcd9de,6,0,14)
   if(variant===2){
     const f=clamp(1.28*fall+(side===1?.22:0))
     const k=(.58+z*.58)*(1-f**5)
     stage.part('secondary'+side,bead,{x:xi,y:yi+2.6+z*4.9+44*f*f,scale:[k,k*(1.2+z*1.5),k]})
   }else if(variant===3){
     const t=clamp(1.55*z-(side>0?.47:.02))
     const k=1.14*S(P*t)
     stage.part('runoff'+side,bead,{x:x0+(1-t)*side*3.15,y:y0-(1-t)*(y0-23),scale:[k,k*1.52,k]})
   }else{
     const t=fall>0?0:clamp(1.10*z-(side>0?.14:.01))
     const k=(.82+.41*S(P*t))*(1-clamp((t-.81)/.19))*(fall>0?S(P*impact/2):1)
     const crest=5.41+1.54*S((pour+(side<0?3:4))*2.18)-.69*C(pour+(side<0?3:4))
     stage.part('lip'+side,bead,{x:xi+(x0-xi)*t,y:yi+(y0-yi)*t+1.32-crest*Math.sqrt(S(P*t)),scale:[k*1.27,k,k],rz:-.51*side*C(P*t)})
   }
 }
 for(let i=-2;i<=2;i++)if(Math.abs(i-pour)>1){
   const [x,y]=runnel(i)
   const k=.58+.2*S(i*7+1)+.27*z
   stage.part('pearl'+i,b=>b.sheet(24,27,(t,v)=>polar(TAU*v,2.26*Math.max(.001,S(t*P))**.65*(.5+.79*t),-6.8*t),6,0xbbcfe4),{x,y,z:0,rx:-P/2,scale:k})
 }
 if(impact>0&&impact<1){
   const [x,y]=runnel(pour)
   for(let j=1;j<=8;j++){
     const side=j%2?1:-1
     const t=clamp(impact*(1.08+.26*C(2.6*j))-.072*(j%3))
     const k=(1-.6*t)*(1+.29*S(2*j))*clamp((1-t)*8)
     stage.part('splash'+j,b=>b.oval(V(),[.83,1.3,1.05],0xbbcfe4,6,0,6),{
       x:x+side*(4+t*(10+3*j)),y:y+49-4*t*(1-t)*(7+1.7*j+3.5*C(j*3)),scale:k,rz:j-t*2.2})
   }
 }
}
function frost(stage){
 stage.part('ice',b=>{
  const center=V(-2,-28,1),origin=maplePoint(7,0,0)
  const p=(j,t,v)=>maplePoint(j,v,t).sub(origin).multiply(V(-36,-36,36)).add(center)
  const rnd=seed(704)
  for(let j=1;j<14;j+=2){
   const point=(t,v)=>{
     const u=v*2-1
     const q=p(j,t,u)
     const cover=.65+.46*C(q.y*.32+1.41*C(q.x*.31))+.27*S(q.x*1.25)
     q.z+=.42+Math.max(.05,cover)*(.5+2.3*(1-t**4))+.23*C(q.y*1.83)
     return q
   }
   b.sheet(47,53,point,27,(t,v)=>[.78+.12*t,.82+.1*t,.87+.105*t])
   for(let n=0;n<58;n++){
     const t=rnd()**.6*.93,v=rnd()
     const r=.32+rnd()**2*.79
     b.oval(point(t,v),[r*1.45,r,r*.67],0xe0e7eb,27,0,4)
   }
  }
 })
}
function fall(stage){
 stage.part('petal',b=>b.sheet(24,17,(t,v)=>{
   const r=Math.max(.001,S(t*P))**.64
   return V((v-.5)*14*r,22*t-11,3*t*t+1.8*(2*v-1)**2+.76*S(6*t+4*v))
 },1,0xf4d6cf))
}
export const things={mail,note,petiole,silk,lunar,drips,frost,land,fall}

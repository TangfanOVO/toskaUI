import {V,S,C,P,TAU,polar,seed} from '../../loft.js'
const clamp=x=>Math.max(0,Math.min(1,x))
const curve=t=>Math.max(.00001,S(P*t))
const tint=(hex,f)=>[(hex>>16&255)*f/255,(hex>>8&255)*f/255,(hex&255)*f/255]
const add=(v,x,y,z)=>v.clone().add(V(x,y,z))

// A canal down the blade, a convex reverse and a raised midrib share
// the same deformed centre line so the vein follows the twist.
function blade(b,o,tip,width,k,channel=0,serrated=false){
 const d=tip.clone().sub(o),side=V(-d.y,d.x,0).normalize()
 const at=(t,v,f)=>{
  const u=channel?.15+.85*f:1,arc=curve(t)
  const a=.52*S(2*k)+.81*(t-.52)+.37*(1-u)
  const w=v*width*arc**.77*(1+.28*(t-.5))*(serrated?1+.086*S(28*t):1)*u
  const mid=d.clone().multiplyScalar(u*t)
  return o.clone().add(mid).addScaledVector(side,w*C(a)+arc*width*(.2*S(k)+.82*(1-u)))
    .add(V(0,u*width*(.48*arc-.19*t*t),w*S(a)+width*u*(.38*arc+.26*v*v*arc)-.52*width*t*t*u))
 }
 b.sheet(19,8,(t,v,f)=>at(t,v*2-1,f),3,(t,v)=>tint(k%2?0x7e997c:0x64897b,.79+.09*t+.14*v+.05*C(51*t)),channel,k)
 b.tube(f=>[0,.2,.55,.8,1].map(t=>add(at(t,0,f),0,0,.1)),t=>(.049*width+.09)*(1-.84*t),0xa7ab7d,4,11,4,channel)
}
// The heads are alternate in height. The x coordinate remains hit-testable
// even while the slender stems answer a press.
export function location(i,version){
 if(version===2){
   const [x,y]=[[52,22],[30,40],[78,41],[50,54],[17,17],[91,15],[16,65],[88,72],[59,82]][i]
   return [x,y]
 }
 if(version===3)return [18+26.6*i,26+S(i*.81)*9+8*C(i*3.1)]
 return [16+26.2*i,31-[10,-8,13,-7,10,-6,13,-8,9][i]]
}
function ray(b,i){
 const r=seed(i*106+931),offset=TAU*r()
 const count=13+i%3
 for(let j=0;j<count;j++){
   const a=TAU*j/count+offset+(r()-.5)*.093
   const len=(9.7+r()*1.96)*(j%2?1:.92),width=(2.01+r()*.64)
   const flip=r()-.5
   b.sheet(17,10,(t,v,f)=>{
     const u=2*v-1,c=curve(t),k=.05+.95*f
     const angle=(1-k)*(1.46-.18*t)+.16*(j%2)-.55*k*t+.085*S(i*8+j)
     const radial=2.11+t*(len*C(angle)+.7*k)+.52*c
     const side=u*width*(1+.24*t)*c**.43*(.52+.48*k)
     const bend=.88*c*(u*u+.36)+flip*t*t*u
     const p=polar(a+.065*S(t*4+j),radial,t*len*S(angle)+bend+1.2*c)
     return p.add(polar(a+P*.5,side,.22*t*S(v*8+i)))
   },1,(t,v)=>tint(j%3===0?0xfaf2e7:0xfff9f2,.78+.24*t+.035*C(v*17+j)),1,j*.73+i*2)
 }
 b.oval(V(0,0,-.92),[3.36,3.46,2],0x808851,3,0,6)
}
function disks(b,i){
 b.oval(V(0,0,1.15),[4.24,4.2,1.49],0xd8a042,0,0,8)
 for(let j=0;j<29;j++){
   const a=2.4*j+.31*i,d=Math.sqrt(j+.25)*.72
   b.oval(polar(a,d,2.65-.072*d*d),[.54,.55,.68],j%3?0xe6b14d:0xf5cf76,0,0,3)
 }
}
function stalk(b,i,x,y,version){
 const base=version===2?V((48-x)*.8,y-92,-5):version===3?V(-7,y-65,-6):V((127-x)*.117+6*C(i),y-65+2*S(i),-8)
 const mid=base.clone().multiplyScalar(.72).add(V(4*C(i),3,-1))
 const joint=V(2.3*S(i),-10,-2)
 // The tip follows the pressed receptacle while both leaf joints stay fixed.
 b.tube(f=>[base,mid,joint,V(0,-1.7*f,-.91)],t=>.85-.48*t,0x849168,4,15,6,1)
 const sign=i%2?-1:1
 blade(b,mid,add(mid,14*sign,8+6*C(i),2),3.49,i,0,true)
 if(i===0||i===4||i===8)blade(b,mid,add(mid,-11*sign,16,1),3.83,i+3,0,true)
}
export function daisies(rig,m,version,art){
 for(let i=0;i<9;i++){
   const [g,h,d]=m[i],[x,y]=location(i,version)
   const open=clamp(.14+.86*g+h*(.22-.21*g)-.17*d)
   const tilt=.29*S(1.67*i)+.09*C(i*.32)+.15*d
   const z=i%2?4:0
   if(art)rig.part('stalk'+i,b=>stalk(b,i,x,y,version),{x,y,z,values:[0,d]})
   const transform={x,y:y+1.7*d,z,rx:tilt-.26*(1-open),ry:.27*C(i*3.3)+.14*h,rz:tilt*.7,scale:(version===2?.85:.99)*(.83+.215*g+.072*h-.045*d),values:[0,open],emphasis:g}
   rig.part('ray'+i,b=>ray(b,i),transform)
   rig.part('disk'+i,b=>disks(b,i),{...transform,scale:transform.scale*(.26+.74*g),emphasis:.048+.19*(1-g)})
 }
}
function oliveTwig(b,art,flip){
 const q=V(-14,-9,-4),o=V(-6,-2,-2)
 b.tube([q,V(-6,-2,-2),V(2,1,-1),V(5,4,-1)],.97,0x91745c,4,10,6)
 blade(b,o,V(9,16,-3),4.8,flip,1)
 blade(b,o,V(-13,10,-2),3.51,2,1)
 if(art){
   blade(b,V(2,1,-1),V(16,9,-2),3.4,1,1)
 }
 const p=f=>V(6+f,-.3-4*f,1.5+f)
 b.tube(f=>[V(2,1,-1),V(3.4,1,.2),p(f)],.95,0x71855e,4,7,5,1)
 b.oval(p,[4.5,6.62,4.57],flip%2?0x647749:0x597261,0,1,13,-.68)
 b.oval(f=>add(p(f),-2.84,4.95,.5),[1.18,.74,.97],0x99916a,0,1,6,-.75)
}
export function olives(rig,m,version,art){
 const [g,h,d]=m[0]
 const y=17+d*2
 rig.part('olive',b=>oliveTwig(b,art,version),{x:18,y,z:0,values:[0,clamp(g-.29*d)],rz:.13*C(version*2)-.32*h-.28*d,ry:.18*h,scale:.91+.06*g-.075*d,emphasis:g})
}
const fleur=Number(new URLSearchParams(window.location.search).get('fleur'))||2
function violetPetal(b,i){
 const angle=(fleur===1?[2.31,.7,-.75,-2.32]:fleur===2?[2.74,1.01,-.512,-1.97]:[2.23,.41,-1.05,-2.66])[i]
 const r=(fleur===1?[32.2,33.3,34.5,31.8]:fleur===2?[31.1,34.3,32.35,31.9]:[32.8,34,32.2,32.5])[i]
 b.sheet(34,27,(t,v,f)=>{
   const q=v*2-1,u=curve(t)
   const side=fleur===1?q*(14.75+i*.61)*u**.54*(.265+1.46*t)*(1-.052*C(16*t+2*i)):
     q*(fleur===2?17.61+.98*C(i):16.7+.61*S(i))*u**.58*(.21+1.53*t)*(1-(fleur===2?.052:.097)*C((fleur===2?15:27)*t+4*i)+.1*S(i)*q*u)
   const envelope=fleur===2?Math.min(1,5*u):1
   const curl=(.076*S(v*11+i*.8)*t**3+.069*S(8*t+i)+(fleur===1?0:.123*S(v*17+i*.92)*t**5+.08*q*C(i*2)))*envelope
   const a=angle+.13*(1-f)*(t-.75)+.12*S(4*t+i)*u
   const lift=(1-f)*(1.39-.26*t)+.24-.35*t+.047*i+curl
   const shape=fleur===1?r*t-1.81*t**5*C((q+.1)*5.2)+.49*S(v*21+i)*t**6:
     r*t-(fleur===2?2.1:4.1)*t**5*C((q+.11)*5.25)+(fleur===2?.62:1.44)*S(v*(fleur===2?17:31)+i)*t**6
   const d=(fleur===1?2.3:1.38)+(fleur===2?shape*envelope+r*t*(1-envelope):shape)*C(lift)
   const z=shape*S(lift)+u*(4.2*q*q+2.71)+.82*t*t*S(v*14+i)
   return polar(a,d,z).add(polar(a+P*.5,side*(.44+.56*f),t*q*(i-.92)*(fleur===1?1:2.55)*envelope))
 },1,(t,v)=>tint(i%2?0xa985ad:0xcf9fc2,.88+.12*t+.042*C(v*17+i)-(fleur===1?0:.22*(1-t)*C(11*v+i*.22)**4)),1,i*1.02)
}
function green(b,art){
 b.oval(V(0,0,-3),[7.1,7.8,4.2],0x75835a,3)
 // The stamens and petals emerge from the same closed throat.
 b.tube([[0,0,-2],[0,0,1.5],[0,0,3.8]],t=>2.24-1.46*t,0x7d825b,3,8,8)
 for(let i=0;i<4;i++){
  const a=.66+i*P/2
  blade(b,V(0,0,-4),polar(a,16,-7),3.2,2*i)
 }
 if(art){
   b.tube([[0,0,-4],[6,-13,-8],[-4,-27,-7],[-9,-39,-6]],1.74,0x7d825b)
   blade(b,V(-4,-27,-7),V(-39,-3,-6),9.21,3,0,true)
   blade(b,V(2,-19,-8),V(40,3,-9),8.14,1,0,true)
   blade(b,V(-4,-27,-7),V(19,-34,-7),5.13,4,0,true)
 }
}
function anthers(b){
 for(let i=0;i<6;i++){
   const a=i*P/3+.14,k=i%3===0?5.4:4.09
   b.tube([V(),polar(a,k*.6,5),polar(a,k,9+i%3)],.46,0xffedcb,0,9,5)
   b.oval(polar(a,k,9+i%3),[1.58,fleur===1?.78:1.05,.85],0xfac97e,0,0,7,a)
 }
 b.oval(V(0,0,7),[2.5,2.3,2.5],0xcaaa68)
}
export function violet(rig,m,version,art){
 const complete=m[4][0]
 if(version===2){
   for(let i=0;i<4;i++){
     const [g,h,d]=m[i],x=25.5+51*i,y=24+2*d
     rig.part('green'+i,b=>green(b,art),{x,y,scale:.55})
     for(let j=0;j<4;j++)rig.part('petal'+i+j,b=>violetPetal(b,j),{x,y,values:[0,clamp(.05+g*.95+h*.22)],scale:.55,emphasis:g})
     rig.part('centre'+i,anthers,{x,y,scale:.64*complete+.01,z:3,emphasis:1})
   }
   return
 }
 rig.part('green',b=>green(b,art),{})
 for(let i=0;i<4;i++){
   const [g,h,d]=m[i]
   rig.part('petal'+i,b=>violetPetal(b,i),{values:[0,clamp(.026+g*.953+.26*h*(1-g)-.15*d)],emphasis:g,rx:.05*C(i)+.12*h,ry:.02+.039*S(i*5.6),rz:.036*S(i)+.034*d,z:i%2?.9:0})
 }
 rig.part('centre',anthers,{scale:.01+(fleur===1?1.23:1.47)*complete,z:3,emphasis:.06})
}

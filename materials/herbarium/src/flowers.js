import {seed,orient,bloom,bud} from './夜露/rose.js'
import {corolla,floralTube,blade} from './夜露/moon.js'
import {V,S,C,P,TAU,polar,frame,linear} from './loft.js'
import {leaf,twig,leafBranch} from './botany.js'
// Capture the original growth surfaces, before tessellation, at three stages.
// The same point on a whorl is tracked from bud through half-opening.
class Skins{
 xyz=[];tri=[];petals=[];parts=[]
 dew(){}
 skin(n,m,fn,info,space){
   const [tag,light,,k]=info(.58,.4,fn(.58,.4))
   this.parts.push({fn,tag,light,n,m,k,space})
 }
}
const shade=(h,s)=>[h>>16&255,h>>8&255,h&255].map(v=>s*v/255)
function graft(b,make,style,key=1){
 const all=(key?[0,.5,1]:[0]).map(f=>{const beds=new Skins();make(beds,f);return beds.parts})
 all[0].forEach(({tag,light,n,m,k,space},i)=>{
   const [h,t,a,c,v=1,lag=0]=style(tag,k,i,n,m)
   const count=key&&all[0][i].tag===all[1][i]?.tag?key:0
   const sample=f=>all[count?f*2:0][i].fn
   const at=(r,u,f)=>{
     const time=space?space(r):r
     const p=sample(f)(time,u).multiplyScalar(v)
     if(f===.5&&lag){
       const into=lag>0?1:0
       p.lerp(sample(into)(time,u).multiplyScalar(v),Math.abs(lag)*(.15+.85*r))
     }
     return p
   }
   b.sheet(a||n,c||m,at,t,shade(h,.54+.46*light),count,k||i)
 })
}
export function moon(b,twigOn=false){
 const axis=[.49,.18,.94],q=orient(axis),pivot=V(-.29,.018,.14),unit=36.5
 const local=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(pivot)
 if(twigOn)graft(b,bed=>{
   // Sample the actual flattened stem, including the raised central rib.
   const joint=blade(bed,[[-4.76,2.37,-1.7],[-4.29,2.25,-1.52],[-3.51,1.93,-1.46],[-2.66,1.19,-1.5],[-2.24,.38,-1.32]],.47,2.36,1.17)
   blade(bed,[joint(.21),[-4.45,1.33,-1.28],[-4.08,-.37,-1.41],[-4.52,-2.33,-1.23]],.38,.22,.88)
   blade(bed,[joint(.347),[-2.1,2.17,-1.87],[-1.32,2.035,-2.03],[-.31,1.74,-2.41]],.35,1.28,.63)
   floralTube(bed,[joint(.52),[-3.27,1.31,-1.31],[-3.28,.2,-1.19],[-2.84,-.66,-.95],[-1.68,-.55,-.73],local(0,0,-1.08),local(0,0,-.63)],.95)
 },(tag,k,i,n)=>tag===1?[0x32594a,3,64,16,unit]:[0x966553,4,n>30?44:10,8,unit],0)
 graft(b,(bed,f)=>{
   corolla(bed,pivot,q,seed(6341),1,.87*(1-f),1)
   if(f>0)return
   // The white tepals wrap over the stamens. The outer two ranks are longer
   // and clasp the cup from below, sharing the open blossom's insertion.
   const axis=orient([.48,.62,.64]),socket=local(0,0,-.24)
   const inv=q.clone().invert()
   for(const part of bed.parts){
     // The ribbed tube and receptacle are the fixed hinge of every tepal.
     if(part.tag===8.25||part.tag===8.5)continue
     const at=part.fn
     if(part.tag===3||part.tag===4){
       const rank=Math.floor(part.k),outer=rank<2
       const mid=at(.46,.5).sub(pivot).applyQuaternion(inv)
       const az=Math.atan2(mid.y,mid.x),phase=part.k*8.496
       const height=(outer?1.96:1.85)+.105*C(phase)-.042*rank
       part.fn=(u,v)=>{
          const x=2*v-1,belly=Math.max(0,S(u*P))**.66
          const r=.085*(1-u)+(.61-.034*rank)*belly+.029+.012*S(5*u+phase)+.024*x
          const a=az+.48*u+.075*S(u*6+phase)+x*(outer?.134:.56)*(.91-.3*u)
          const z=.035+height*u+.081*rank-.025*x*x+.023*C(phase+u*4)
          const tip=polar(a,r+(outer?.13*u**6:0),z).applyQuaternion(axis).add(socket)
          const m=Math.min(1,u/.24)
          return at(u,v).lerp(tip,m*m*(3-2*m))
       }
     }else part.fn=(t,u)=>{
       const p=at(t,u).sub(pivot).applyQuaternion(inv)
       return V(.52*p.x,.52*p.y,.56+.71*p.z).applyQuaternion(axis).add(socket)
     }
   }
 },(tag,k,i,n,m)=>{
   if(tag===3)return [k<1?0xb67a69:0xe3b394,1,27,6,unit,.34]
   if(tag===4)return [k<3?0xe8eeeb:0xfefcf6,1,34,18,unit,.31-.12*(Math.floor(k)-2)]
   if(tag===8.5)return [0xffebc2,9,18,48,unit]
   if(tag===8.25)return [0xddac87,4,14,28,unit]
   return [tag===6?0xf5be52:tag===7?0xffffdf:0xffe9c1,0,n>21?10:5,5,unit]
 })
}
export function rose(b,twigOn=false){
 const axis=[.26,.28,.95],center=[-12,-9,7],q=orient(axis)
 const foot=V(0,0,-.632*57).applyQuaternion(q).add(V(...center))
 if(twigOn){
 const neck=foot.clone().lerp(V(...center),.54)
 const stem=leafBranch(b,[[-119,-108,-54],[-86,-75,-44],[-57,-47,-38],foot,neck],[
 [.28,-137,-8,-10,17,-2,.57,0x365f46],[.39,-100,-13,-13,14,6,.67],[.34,-149,-49,-19,15,-4,-.2],
 [.66,72,-69,-28,22,-17,-.32],[.71,55,-47,-31,12,9,.6]
 ],2.7)
 b.oval(foot,[5.2,5.6,6.1],0x526943,3)
 const branch=twig(b,[stem(.48),[-60,-14,-36],[-76,1,-28],[-98,22,-17]],1.8,0x666638,1.41)
 leaf(b,branch(.53),V(-55,44,-18),10,6,.16,0x598152,0,0,.1)
 const budroot=branch(1),dir=V(-.52,.84,.24).normalize()
 // The smaller carousel mesh still needs a full neck inside the calyx.
 b.tube([branch(.955),budroot,budroot.clone().addScaledVector(dir,5.5)],t=>1.44+.73*t,0x5f763f,4,10,8)
 graft(b,bed=>bud(bed,budroot.clone().addScaledVector(dir,15).toArray(),dir.toArray(),15,.92,671,true),
 tag=>tag===0?[0xef939e,2,14,12]:[0x598252,3,14,7],0)
 }
 graft(b,(bed,f)=>bloom(bed,center,axis,57,1,.07+.93*f,77,2),(tag,k,i,n,m)=>{
   if(tag===0)return [k<1?0xffd8cf:k<2?0xffc1bb:0xfe9799,2,44,46,1,.09*(2-Math.floor(k))]
   if(tag===1)return [0x51693e,3,12,6]
   return [tag===17?0xffbd5a:0xffdc9b,0,6,5]
 })
}
// Irregular broad lobes, with one shoulder tucked below its neighbour.
// Lay a new ring in the gaps left by the previous ring, measuring the rim.
export function tea(b,p,normal,r){
 const q=frame(normal),rng=seed(277)
 const at=(a,w,h)=>polar(a,r*w,r*h).applyQuaternion(q).add(p)
 let last=[]
 const profiles=[[7,1.05,1.67],[6,1.00,1.38],[6,.93,1.1],[5,.85,.91],[5,.77,.72],[4,.72,.52],[4,.61,.32],[3,.57,.19]]
 for(const [j,[n,L,beta]] of profiles.entries()){
  const out=[]
  for(let i=0;i<n;i++){
   const edge=Math.floor(i*last.length/n),l=last[edge],u=last[(edge+1)%last.length]
   const apex=(j?l+((u-l+TAU)%TAU)*.51:i*TAU/n)+.103*(rng()-.5)
   const k=rng()*TAU,sweep=.27+.19*S(1.75*k),length=L*(.942+.1*rng())
   const tilt=beta+.118*S(2*k),tuck=.09+.038*C(3*k),arch=.116+.04*C(k)
   const step=P/n*(1.28+.17*rng()),dip=.048*rng()+.025,fold=.44*S(4.1*k)
   const local=(t,v,f,face=1)=>{
     const x=v*2-1,x2=x*x,g=.23+.77*f,opening=g+(.32-j*.07)*g*(1-g)
     const notch=Math.exp(-((x-fold)**2)*20)
     const scallop=.033*S(k+x*5)+.011*C(k*5+x*12)+.004*C(x*22-k)+.0028*S(41*x+2*k)-dip*notch
     const a=apex+x*step*(.54+.46*S(t*1.92))-sweep*(1-t)+.041*S(4*t+k)
     const tip=1-.265*x2+scallop+.066*x*S(k)
     const reach=.039+t*(length*tip-.039)
     const flare=arch*S(P*t)*(.95-.5*x2)+.052*S(k+4*t)*t
     const roll=t**4*(.017+.114*(1+S(k+x*3))*(1-x2))
     const turn=tilt*opening+flare+tuck*x+.024*S(8*x+3*t+k)+.009*S(16*x+7*t+k)+.018*S(4*a+2*t)+roll+.014*S(t*13+k+x*4)*S(P*t)
     const radius=.046*(1-j*.112)+reach*S(turn)
     const gravity=.102*radius**2
     const w=at(a,radius,reach*C(turn)+j*.006+.007*face*(1-x2)*S(P*t))
     w.y-=r*gravity
     return w
   }
   b.sheet(39,46,local,2,shade(j<2?0xd82f42:j<5?0xd82c43:0xc7203c,1+.069*S(k)),1,k)
   out.push(apex)
  }
  last=out
 }
 b.oval(at(0,0,.53),[8,8,8],0x75152c,2)
 for(let i=0;i<31;i++){
   const a=i*2.4,tip=at(a,.018+.088*rng(),.60+.065*rng())
   b.tube([at(a,.028,.44),at(a-.17,.072,.56),tip],.34,0xf2b061,0,5,4)
   b.oval(tip,[.8,.52,.65],0xfac776,0,0,5,a)
 }
 for(let j=0;j<5;j++){
  b.sheet(12,10,(t,v)=>at(j*TAU/5+(v-.5)*(1.5-t),.064+t*.32,-.12+.17*t+.04*S(v*P)),3,0x56703d)
 }
}

export function rosebud(b,branched=false){
 const dir=V(.38,.86,.37).normalize()
 if(branched){
   const a=twig(b,[[-86,-110,-43],[-50,-64,-22],dir.clone().multiplyScalar(-49)],2.48)
   leaf(b,a(.52),V(-113,-34,-25),18,-12,.32)
   leaf(b,a(.73),V(43,-53,-14),21,-7,-.56)
 }
 graft(b,(bed,f)=>bud(bed,[0,0,0],dir.toArray(),46+7*f,.96,674,true),
    tag=>tag===0?[0xffc6cc,2,23,16]:[0x608355,3,16,9])
}

// A single inflorescence. The receptacles rise from individual nodes, and
// the unselected flowers curl back into the same small calyces.
export function inflorescence(b,art=false){
 const spine=art?twig(b,[[-153,-53,-9],[-130,-44,-8],[-103,-41,-10],[-54,-48,-18],[-12,-42,-14],[52,-37,-17],[105,-42,-12],[147,-35,-8]],2.52,0x546039):null
 const attachment=[.19,.49,.78]
 if(art){
  for(const [t,x,y,w,roll] of [[.31,-49,-1,12,.11],[.25,-139,-9,9,-.26],[.59,58,-3,12,.59],[.9,145,-3,10,-.25],[.46,-67,-52,7,.56]])
    leaf(b,spine(t),V(x,y,-21),w,3,roll,0x3e6943,0,0,.092)
 }
 for(let j=0;j<3;j++){
  const x=100*(j-1)
  function place(f){
    const radius=[35,35,33][j]*(.53+.47*f)
    const axis=[[-.26,.91,.34],[.22,.58,.84],[-.13,.27,.96]][j].slice()
    axis[0]+=[-.19,-.23,.43][j]*(1-f)
    axis[1]+=(1-f)*.75
    const norm=V(...axis).normalize(),base=V(x+(j-1)*(1-f)*3,-15+f*(j?18:19),-4+f*8)
    const p=base.clone().addScaledVector(norm,-radius*.654)
    return {radius,base,axis,p}
  }
  if(art){
   const a=spine(attachment[j])
   const join=f=>place(f).p.lerp(place(f).base,.58)
   b.tube(f=>[a,V(a.x*.44+x*.56,-35,-12),place(f).p,join(f)],t=>1.57-.54*t,0x658151,4,24,8,j+1)
   b.oval(f=>place(f).p.lerp(join(f),.54),[3.29,3.8,3.72],0x526d42,3,j+1,12)
  }
  graft(b,(bed,f)=>{
   const {base,axis,radius}=place(f)
   if(!j)bud(bed,base.toArray(),axis,radius,1,225,true)
   else bloom(bed,base.toArray(),axis,radius,.98,j===1?.12+.31*f:.69+.29*f,72+j*53,2)
  },(tag,k,i,n)=>{
   if(tag===0)return [j===0?0xffada5:k<1?0xffc7c0:k<2?0xfeb7aa:0xf68d88,2,31,31,1,.066*(2-Math.floor(k))]
   if(tag===1)return [0x547048,3,14,7]
   return [tag===17?0xffbd5a:0xffdc9b,0,5,4]
  },j+1)
 }
}

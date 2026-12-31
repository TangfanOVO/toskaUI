import {hollyhock,narcissus,teaHeart} from './garden.js'
import {V,P,TAU,S,C,polar,seed,path} from '../../loft.js'
import {leaf,flower,plum,bud,twig} from '../../botany.js'
import {osmanthus,drop,windflower} from '../../g/forms.js'
export const blossoms=['白梅','杏花','桃花','牡丹','石榴','荷花','蜀葵','桂花','菊花','木芙蓉','山茶','水仙']
function radial(b,index){
 const forms={
   1:[5,1,.54,.48,.95,0xffe2d9],
   2:[5,1,.565,.57,1.05,0xf6bbbe],
   4:[6,1,.55,.44,.86,0xe97154],
   8:[17,4,.114,.87,1.05,0xf4cd70],
   9:[6,2,.64,.46,1.03,0xf9d7dc],
 }
 const [count,layers,width,profile,lg,color]=forms[index]
 const rng=seed(348+index)
 for(let layer=0;layer<layers;layer++){
   const rank=layer/layers,n=count-2*layer
   for(let j=0;j<n;j++){
     const a=TAU*(j+.12*rng())/n+layer*2.39-.38+.06*index
     const length=20.5*lg*(1-.48*rank)*(.82+.23*rng())
     const tilt=1.48-.95*rank+.36*(rng()-.36),shift=2*rng()-1
     const W=length*width*(.94+.22*rng())
     b.sheet(index===8?14:20,index===8?6:16,(t,v,f)=>{
       const x=2*v-1,u=.5-.49998*C(P*t),s=S(P*u)**profile
       const curl=S(P*u)*(.24-.12*f)*(1-rank*.65),theta=.23+tilt*f
       const tip=index===2?.11*Math.exp(-x*x*51):0
       const L=length*u*(1-tip*u**5+.028*C(6*x+a)*u**3)
       const ripple=(index===4?.12:.031)*S(16*x+j)*u**5
       const radius=1.4+L*S(theta)+length*curl
       const z=.57+L*C(theta)+length*(ripple+s*(.083*x*x+.087*x*shift)+.025*u*S(j+7*x))
       const phase=a+.23*u*shift+.27*x*W/length
       return polar(phase,radius,z).add(polar(phase+P/2,x*W*s*(.39+.52*f)*(.84+.32*u)))
     },2,color,1,a)
   }
 }
 b.oval(V(0,0,2),[3.4,3.4,2.8],0xd59946)
 for(let j=0;j<18;j++){
   const a=j*2.4,s=2.4+2.9*rng(),z=4.3+1.7*rng()
   const pt=f=>polar(a,s*(.48+.52*f),z)
   b.tube(f=>[V(0,0,2),polar(a,1.2,z*.66),pt(f)],.17,0xd9a568,0,4,4,1)
   b.oval(pt,[.54,.44,.65],0xfcce71,0,1,4)
 }
}
// Peony guard petals open around a tuft of curled petaloids. In the lotus,
// three pointed tiers spread to expose a perforated, flaring receptacle.
function summer(b,lotus){
 const rng=seed(lotus?65:43)
 const whorls=lotus?
   [[8,21.4,.329,1.68],[7,18.6,.36,1.31],[6,15.4,.38,.95]]:
   [[6,20.1,.52,1.65],[7,18.8,.49,1.31],[8,15.2,.47,1.21],[10,11.3,.32,.99],[10,8.9,.25,.76]]
 whorls.forEach(([count,L,width,spread],k)=>{
   const rank=k/whorls.length
   for(let i=0;i<count;i++){
     const a=TAU*(i+.08*rng())/count+2.39996*k+.14
     const skew=rng()-.5,len=L*(.93+.125*rng()),curl=.07+.04*rng()
     const tilt=spread+.21*skew
     b.sheet(15,13,(t,u,f)=>{
       const x=u*2-1,v=.5-.49996*C(t*P),wave=S(v*P)
       const op=.31+.69*f,theta=.185+(tilt-.185)*op
       const bell=lotus?wave**.95*(1.42-.79*v):wave**.415*(.67+.71*v)
       const fringe=lotus?.007*S(5*x+a):(.037*C(10*x+i)+.021*S(20*x+k)+.029*S(5*x+k))*(1+.7*rank)
       const length=(v+fringe*v**4+.087*skew*x*v*v)*len
       const r=(lotus?1.95:1.42)+length*S(theta)+wave*len*curl
       const z=length*C(theta)+rank*3.6+len*(.075*x*x*bell-.103*wave+skew*.19*x*v+fringe*v*v)
       const w=x*width*len*bell*(.49+.51*op),angle=a+v*skew*.22+(lotus?.02:.17)*x
       return polar(angle,r,z).add(polar(angle+P*.5,w))
     },lotus?1:2,(t,u)=>lotus?[1,.9-.26*t**3,.86-.09*t*t]:[.967-.081*rank,.55+.21*t-.18*rank,.67+.14*t-.155*rank],1,a)
   }
 })
 if(lotus){
   b.sheet(8,30,(t,u)=>polar(TAU*u,1.5+t*2.61,6.99*t),0,0xc9a343)
   b.oval(V(0,0,7),[4.1,4.1,.45],0xdeb94b)
   for(let j=0;j<9;j++)b.oval(polar(j*2.399,1.04*Math.sqrt(j),7.36),[.48,.48,.29],0x988034,0,0,4)
 }else b.oval(V(0,0,6.3),[2.89,2.89,1.08],0xeaad5e)
 for(let j=0;j<32;j++){
   const a=j*2.399,r=(lotus?4.3:1.7)+1.65*rng(),h=(lotus?6.8:8.6)+1.67*rng()
   const tip=f=>polar(a,r*(.84+.16*f),h)
   b.tube(f=>[polar(a,1.99,2.4),polar(a,r*.89,5),tip(f)],.135,0xeca54a,0,4,4,1)
   b.oval(tip,[.5,.48,.74],0xf9cd6e,0,1,4)
 }
}
export function head(b,i){
 if(i===0)plum(b,V(),V(0,0,1),19.6,'plum',1,.09,137)
 else if(i===3||i===5)summer(b,i===5)
 else if(i===6)hollyhock(b)
 else if(i===11)narcissus(b)
 else if(i===10){flower(b,V(),V(0,0,1),19.2,'camellia',1,.09,51+i);teaHeart(b)}
 else if(i===7)osmanthus(b,39)
 else radial(b,i)
}
function calyx(b,base){
 b.tube([base,base.clone().lerp(V(.35,0,0),.46),V()],t=>1.16+.36*t,0x758251,4,7,6)
 for(let a=0;a<5;a++)b.sheet(7,5,(t,u)=>{
   const v=(u-.5)*2
   return polar(a*TAU/5+v*.63*(.3+S(t*P)**.67),1+t*4,-3+3.63*t+.56*Math.abs(v)*S(t*P))
 },3,0x698154)
}
export function monthly(i){
 return (r,[f,h,d],art,w,height)=>{
   const x=w/2,y=height/2+2*(1-f)+d,rz=i*2.39-.185*f+.19*h
   if(art)r.part('leaves',b=>{
     calyx(b,V(0,-1,-7))
     leaf(b,V(0,-1,-7),V(-20,5+7*C(i),-7),4.8,2,.39,0x5f7550,1,-3)
     leaf(b,V(0,-1,-7),V(20,-9+6*S(i),-8),4.8,-3,-.29,0x496746,1,4)
   },{x,y,rz:i*.55,values:[0,f]})
   r.part('flower',b=>head(b,i),{x,y,rz,rx:-.54+.36*f+.24*d-(i===6?.17:i===11?.10:0),ry:.26*C(i+.5)-.13*h,scale:(i===7?1.46:1)*(.77+.27*f+.036*h-.11*d),values:[0,f],emphasis:f})
 }
}
export function branch(r,[d,m,hot,press,open,pulse,_,part],art,w,h){
 const pos={x:w/2,y:h/2+3}
 const t=(.24+.75*d)*(1-.55*pulse)+.075*pulse*(1-d)
 if(art)r.part('bough',b=>{
   const path=twig(b,[[-29,-27,-6],[-12,-14,-4],[-8,1,-7],[11,11,-7],[20,24,-6]],2)
   leaf(b,path(.23),V(9,-25,-8),5.2,-2,.26,0x698354)
   leaf(b,path(.5),V(-28,17,-8),6.2,1,.44,0x4e7051)
   calyx(b,path(.49))
   bud(b,path(.96),V(.66,.84,.4),3)
 },pos)
 r.part('plum',b=>plum(b,V(),V(0,0,1),24,'cherry',1,.1,67),{...pos,rx:-.83+.58*t-.19*pulse,ry:-.36+.54*m+.14*press+.21*part,rz:.52*m+.25*hot+.13*pulse,values:[0,t],emphasis:.58+.36*hot,scale:1+.075*hot-.12*press+.055*pulse})
}
export function sky(r,[start,end,focus,hot,down,left,right],art,w,h){
 // A leaf's bend and its suspended water use the same centre function.
 const at=(x,f)=>V((x-.5)*(w-26),10*S(P*x)-5*S(TAU*x)-6*f*S(P*x),0)
 const bend=Math.min(1,.17+.18*hot+.57*down+.35*Math.max(left,right))
 r.part('arc'+art,b=>{
   const blade=(x,v,f)=>{
     const p=at(x,f),q=v*2-1,y=12.8*q*S(P*x)**.74,a=.71+.35*C(TAU*x)
     p.y+=y*C(a)
     p.z+=y*S(a)+Math.abs(q)*.62+S(P*x)*((1-q*q)*1.56+q*q*.54*S(22*x+q))
     return p
   }
   b.sheet(112,23,blade,3,(x,v)=>{
     const k=.86+.12*C(4*x)+.08*S(17*v+3*x)+.19*v
     return [.35*k,.545*k,.361*k]
   },1)
   const rib=(t,v,f)=>blade(t,v,f).add(V(0,0,.36))
   b.tube(f=>Array.from({length:21},(_,i)=>rib(i/20,.5,f)),t=>.17+.44*(1-t),0xb9c589,4,46,4,1)
   for(let j=0;j<12;j++)for(const d of [-1,1]){
     const t=.069+j*.061+(d+1)*.014
     b.tube(f=>[0,.25,.5,.75,1].map(u=>rib(t+.16*u,.5+d*.456*u*(1.49-.49*u),f)),
       u=>.15-.09*u,0x92af74,4,9,3,1)
   }
   if(art)leaf(b,at(0,0),V(-37,-12,-7),4.35,-5,.46,0x738960)
 },{x:w/2,y:h/2+4,values:[0,bend]})
 for(const dir of [0,1]){
   const pt=at(dir?end:start,bend),active=(dir?focus:1-focus)*hot
   const xx=dir?end:start,pulse=dir?right:left
   const width=12.8*Math.max(0,S(P*xx))**.74,angle=.71+.35*C(TAU*xx)
   const lip=width*C(angle),depth=(dir?-1:1)*width*S(angle)+3.1
   const spread=Math.max(0,1-Math.abs(start-end)*13)
   r.part('pearl'+dir,drop,{x:w/2+pt.x,y:h/2+4-pt.y+(dir?1:-1)*(lip+3.4+.7*active+spread*Math.max(0,5.9-lip)),z:depth,values:[0,.12+.29*active+.29*pulse],scale:[.84+.21*active-.08*down-.045*pulse,.84+.15*active+.035*pulse,.84]})
 }
}

export function spread(r,[d,m,hot,press,open,pulse,_,part],art,w,h){
 r.dense=true
 const f=.45+.18*d+.37*open+.39*pulse*(1-2*open)
 if(art)r.part('foliage',b=>{
   calyx(b,V(0,-2,-5))
   leaf(b,V(0,-2,-5),V(-25,-15,-6),5.7,-3,.25,0x638060)
   leaf(b,V(0,-2,-5),V(15,24,-7),6.2,2.4,-.5,0x55715d)
 },{})
 r.part('corolla',windflower,{rx:-.65+.42*f+.13*pulse,ry:-.24+.43*m+.13*press+.16*part,rz:.12*m+.36*open+.14*pulse,values:[0,f,f],emphasis:f,scale:.77+.17*open+.03*hot-.07*press})
}
export function leaves(r,[span,focus,hot,open,left,right,part],art,w,h){
 const x=w*.44,y=h*.5
 const node=i=>V(-11,-16*i-4,0)
 if(art)r.part('stem',b=>{
   const mid=path([[-12,-25,-2],node(1),[-16,-6,-2],node(-1),[-6,20,-1]])
   b.tube(mid.points,t=>1.18*(1-.94*t)**.83,0x594336,4,44,8)
   leaf(b,mid.getPoint(.69),V(-24,20,-7),3.8,1,-.3,0x799167)
 },{x,y})
 for(const i of [-1,1]){
   const active=(1+focus*i)*.5*hot,pulse=i===1?right:left
   r.part('sprig'+i,b=>{
     const axis=leaf(b,V(),V(33,15,-3),10.6,-4,-i*.17,i===1?0x78965e:0x4b7964,1,-11)
     b.tube(f=>[0,.12,.31,.62,.93].map(t=>axis(t,f).add(V(0,0,.33))),.42,0xa4a366,4,19,4,1)
   },{x:x+node(i).x,y:y-node(i).y,rx:.23+.38*active+.29*pulse,ry:.16*i-.52*active+.14*part*active,rz:.13+.25*active-.32*pulse,scale:.94+.19*span,values:[0,.75-.62*span-.11*active],emphasis:active})
 }
}
export function fan(r,[span,focus,hot,open,left,right,part],art,w,h){
 const x=w*.5,y=h*.59
 for(const i of [-1,1]){
   const active=(1+i*focus)*.5*hot,pulse=i===1?right:left
   r.part('leaf'+i,b=>{
     const vein=leaf(b,V(),V(i*19,29,1),8.6,-3*i,-i*.16,i===1?0x78965e:0x4b7964,1,5)
     b.tube(f=>[0,.12,.31,.62,.93].map(t=>vein(t,f).add(V(0,0,.33))),.42,0x9fb477,4,19,4,1)
     if(art)leaf(b,V(),V(i*13,14,-3),4,i*2,.39,0x698b5c)
   },{x,y,rz:-i*(.26+.32*span+.26*active+.55*open+.28*pulse),rx:.26-.14*i+.19*pulse,ry:.26*part*active,scale:.79+.06*active,values:[0,hot],emphasis:active})
 }
}

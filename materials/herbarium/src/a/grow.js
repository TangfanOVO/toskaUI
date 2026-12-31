import {Garden,V,P,C,S,TAU,polar,frame,path,seed} from '../loft.js'
import {leaf,plum,bud,twig} from '../botany.js'

const {abs,pow,min,max,exp}=Math
const v=(...p)=>V(...p)
const bell=t=>Math.max(0,S(P*t))
const tinted=(c,b)=>[c>>16&255,c>>8&255,c&255].map(n=>n*b/255)
const mid=0x6f815d
function ginkgo(g){
 // The rear fan is fixed in both versions. Only the facing petiole bends
 // when opening a copy. Depth is separated even at the tightest overlap.
 function fan(reach,origin,heading,tone,opening=0){
   const pose=opening?1:0, phase=reach*.67
   const seam=(t,s,f)=>{
     const spread=.798+.038*S(phase)+.093*f
     const a=heading+opening*f+spread*(s+.019*S(s*4))
     const split=.226*exp(-19*abs(s-.041))+.061*exp(-35*abs(s-.48))+.044*exp(-29*abs(s+.49))
     const r=reach*t*(.987-.126*s*s-split+.028*C(13*s+phase)+.022*S(31*s)+.018*S(62*s))
     const fold=.18*C(3*s+.48*t)+.035*S(23*s+t)+.014*C(84*s+.28*t)
     return origin(f).add(v(r*S(a),r*C(a),reach*t*(fold+.03*s+.075*f)))
   }
   g.sheet(31,116,(t,u,f)=>seam(t,2*u-1,f),0,(t,u)=>tinted(tone,.79+.26*t+.062*S(132*u+t)+.02*S(311*u+phase)),pose)
   for(let i=0;i<14;i++){
     const a=-.926+1.852*i/13
     g.tube(f=>[.04,.24,.52,.77,.96].map(t=>seam(t,a,f).add(v(0,0,.15))),t=>.169-.065*t,0xefcc85,0,11,5,pose)
     for(let k of [-1,1]){
      g.tube(f=>[.47,.61,.8,.982].map(t=>seam(t,a+k*(t-.47)*.083,f).add(v(0,0,.12))),.095,0xe4bd79,0,7,4,pose)
     }
   }
 }
 const back=()=>v(-5,-12,-11),front=f=>v(-.6+5*f,-15+2*f,6+4*f)
 fan(49,back,-.41,0xb78b4b)
 fan(44.5,front,.008,0xf0c77c,.904)
 g.tube([v(0,-41,-4),v(-3.6,-31,-9),v(-6,-18,-11),back()],t=>1.09-.42*t,0xa3874c,0)
 g.tube(f=>[v(.9,-41,-3),v(-1+2*f,-31,1),v(-1.7+4.6*f,-22,5),front(f)],t=>1.02-.28*t,0xc59051,0,23,7,1)
}
// The flying piece and the stationary twig have separate canvases.
// Both use the same model-space joint while docked.
const mapleJoint=v(0,-42,-12)
const samaraJoint=v(29+.54*11.8,-25-.84*11.8,-1)
function maple(g,art){
 const center=v(0,-10,1)
 g.tube(f=>[mapleJoint,[-1.6,-29,-4],[-.4,-18+3*f,-1],center],1.1,0xb07850,0,19,6,1)
 for(let i=-3;i<=3;i++){
  const a=i*.684+.009, l=51-abs(i)*8.2
  const at=(t,u,f)=>{
   const width=l*(.235*t**.67+.09)*bell(t)**.77*(1-.112*sinTooth(t)*abs(u)**5)
   const d=t*l,xx=u*width
   return center.clone().add(v(d*S(a)+xx*C(a),d*C(a)-xx*S(a)-6*f*t*t,(.63*C(i)+.56*f)*7*bell(t)+.09*l*t*S(i)+.51*xx*S(t*4.2+a)+1.36*u*u*bell(t)))
  }
  const sinTooth=t=>pow(.5+.5*S(t*53),4)
  g.sheet(51,13,(t,u,f)=>at(t,u*2-1,f),0,(t,u)=>tinted(i%2?0xcf7a58:0xb55d4c,.8+.22*bell(t)+.12*u),1)
  g.tube(f=>[0,.29,.72,.92].map(t=>at(t,0,f).add(v(0,0,.23))),t=>.47-.33*t,0xeaac7c,0,10,5,1)
  for(let h=1;h<6;h++)for(let s of [-1,1]){
   const t=h*.128
   g.tube(f=>[at(t,0,f),at(t+.08,.46*s,f),at(t+.154,.94*s,f)].map(p=>p.add(v(0,0,.21))),.12,0xe4966b,0,7,4,1)
  }
 }
}
function mapleTwig(g){
 const base=twig(g,[[36,-40,-18],[21,-42,-15],mapleJoint,[-17,-38,-14],[-35,-24,-13]],1.74)
 leaf(g,base(.43),v(35,-24,-15),5.1,2,.34,0x907555)
 leaf(g,base(.78),v(-36,-40,-16),4,1.7,.21,mid)
}
function samara(g,art){
 const root=v(29,-25,-1)
 const blade=(t,u,f)=>{
   const width=bell(t)**.38*(12+2*S(4*t)+.7*S(16*t))*u
   const height=5*bell(t)-7*t*t*f
   const x=61*t+5*bell(t)+height
   return root.clone().add(v(-x+width*.61+4*S(3.55*t),48*t+16*bell(t)+width*.84+height,4*bell(t)+7*t*f+.52*width*S(7*t)))
 }
 g.sheet(62,42,(t,u,f)=>blade(t,2*u-1,f),0,(t,u)=>tinted(0xd99979,.64+.3*bell(t)+.055*S(16*u+9*t)+.123*t),1)
 for(let j=0;j<=12;j++){
   g.tube(f=>[.02,.17,.35,.58,.7,.9,1].map(t=>blade(t,(-.94+j*.15)*(.47+.53*t),f).add(v(0,0,.32))),t=>(j===11?.91:.23)*(1-.63*t),0xebbd97,0,21,5,1)
 }
 // The seed coat rolls over its own ribs. They share the skin's normals
 // and stay attached to the kernel on both sides during the flip.
 const shell=(t,u)=>{
   const a=TAU*u,r=bell(t)**.63*(1.08-.18*t)
   const ridge=(.5+.5*C(15*a+2*t+.37*S(4*a)))**3
   const x=(8.1*r+.29*ridge*bell(t))*S(a)
   const y=23*t-11.8+.39*S(3*a)*bell(t)
   return root.clone().add(v(.84*x-.54*y,.54*x+.84*y,(6.17*r+.37*ridge*bell(t))*C(a)))
 }
 g.sheet(33,114,shell,0,(t,u)=>tinted(0xb17846,.81+.16*bell(t)+.065*C(15*TAU*u+t)+.033*S(159*u+t*41)))
 const calyx=shell(.01,.17)
 for(let j=0;j<4;j++){
   const a=TAU*j/4+.21
   g.sheet(10,9,(t,u)=>{
     const phase=a+(u-.5)*1.77
     const x=(6.6*bell(t*.83)**.77)*S(phase)
     const y=t*8-.65
     return calyx.clone().add(v(.83*x-.54*y,.54*x+.83*y,(5.5*bell(t*.83)**.77)*C(phase)))
   },0,0x906a44)
 }
}
// The fruit detaches from the pedicel, leaving the branch at rest.
function samaraTwig(g){
   const stem=twig(g,[[42,-43,-22],samaraJoint,[30,-21,-13],[18,-7,-19],[-13,20,-22]],2.3)
   leaf(g,stem(.68),v(38,34,-22),9,3,.31,mid)
   leaf(g,stem(.42),v(-19,-34,-14),9,-2,.22,mid)
}
function rue(g,art){
 const p=twig(g,[[-24,-39,-1],[-11,-18,-1],[-4,1,-3],[13,23,-8],[13,32,-8]],2.06)
 for(let i=0;i<7;i++){
  const from=p(i*.117+.15),sign=i%2?1:-1
  const to=from.clone().add(v(sign*(29-i*1.18),16-i*.82,4+i*.38))
  if((art&&i===1)||i>1){
    const first=g.pos[0].length
    leaf(g,from,to,10.1-i*.56,3*sign,.49,0x77a272,i===2?1:0,i===2?-4:0,.014)
    if(i===2){
     // Undo raises the drooping leaflet around its own node. Vary
     // the curl along its length, never translate the attachment.
     for(let h=0;h<2;h++)for(let j=first;j<g.pos[h].length;j+=3){
       const f=1-h*.5,t=g.data[4*(j/3)+1],a=f*(2.32+.28*t),b=g.pos[h]
       const x=b[j]-from.x,y=b[j+1]-from.y
       b[j]=from.x+x*C(a)-y*S(a)
       b[j+1]=from.y+x*S(a)+y*C(a)
       b[j+2]+=t*(5*f+9*S(P*f))
     }
    }
   }
 }
 leaf(g,p(1),v(25,44,-8),6,1,.12,mid)
}
export function seal(g,art,core=true){
 const node=v(-2,-6,-5),len=art?35:40,rng=seed(149)
 if(art){
   const stem=twig(g,[[-42,-42,-18],[-28,-25,-13],[-11,-15,-14],[7,-4,-16],[23,18,-13],[42,24,-16]],2.93)
   g.tube([stem(.44),v(-6,-10,-10),node],t=>1.7-.52*t,mid,4,12,8)
   bud(g,stem(.845),v(-.16,.74,.13),7)
   leaf(g,stem(.23),v(-38,6,-26),6,2,.63,mid)
 }
 // The closed cup turns towards the reader, rather than being replaced by an icon.
 const norm=[0,.5,1].map(f=>frame(v(.41-.22*f,.97-.73*f,.53+.63*f)))
 const point=(a,r,h,f)=>polar(a,r,h).applyQuaternion(norm[f*2]).add(node)
 for(let j=0;j<5;j++){
  const dir=TAU*j/5-.32
  g.sheet(20,14,(t,u,f)=>{
    const calyx=point(dir+(u-.5)*bell(t)**.63*1.52,1.3+12.9*S(2.04*t)**.72,t*20-1,f)
    return calyx.lerp(point(dir+(u-.5)*bell(t)*1.82,t*15,t*4+1.1*S(t*8),f),f)
  },3,0x698361,2,j)
 }
 for(let j=0;j<8;j++){
   const layer=j<5?0:1,a=j*(layer?TAU/3:TAU/5)+.41+layer*.15
   const length=len*(layer?.54:.97)*(.92+.13*rng())
   const phase=rng()-.5
   g.sheet(38,28,(t,u,f)=>{
     const x=2*u-1
     const bloom=Math.max(0,f*(1+.23*layer)-.23*layer)
     const open=.17+(layer?1.1:1.38)*bloom+.053*phase
     const w=x*length*(layer?.53:.545)*bell(t)**.51*(.52+.49*t+.22*bloom)
     const flare=1+.046*S(6*x+phase)+.028*S(11*x)+.018*C(22*x+phase)
     const radial=t*length*flare*S(open)+length*bell(t)*(.298-.19*f)
     const height=t*length*C(open)+bell(t)*6*f+w*x*.42+4.2*phase*t+(1.66*S(7*x+phase)+.52*C(19*x))*t*t
     const turn=a+.2*t*(1-f)+phase*.1
     const a0=a+x*(layer?1.18:.725)+t*.51
     const cup=point(a0,(layer?9.3:11.86)*bell(t)**.72*(1.17-.38*t+.041*x+.045*phase),t*(layer?30:34)+.32*x*bell(t),f)
     const unfolded=polar(turn,radial,height).add(polar(turn+P/2,w)).applyQuaternion(norm[f*2]).add(node)
     return cup.lerp(unfolded,bloom)
   },1,0xfff4e9,1,phase)
 }
 if(!core)return
 for(let i=0;i<35;i++){
   const a=i*2.4,r=3+9*rng(),h=10+9*rng()
   const tip=f=>point(a,r*(.38+.62*f),h-1.5*f,f)
   g.tube(f=>[node,point(a,r*.28,7,f),tip(f)],.39,0xfce5b9,0,6,4,2)
   g.oval(tip,[.87,1.15,.78],0xefbf6e,0,2,6,i)
 }
 g.oval(node,[5,5,5],0xc49e62,0)
}
export function sealInk(model,value){
 // Pigment travels from the stamens up the veins as the blossom opens.
 const {tissue,tint}=model.attributes
 for(let j=0;j<tissue.count;j++){
   if(tissue.getW(j)!==1||tissue.getZ(j)!==1)continue
   const u=tissue.getX(j)-.5,t=tissue.getY(j),seed=tint.getW(j)
   const ripple=.5*C(27*u+2*t)+.27*S(67*u+seed*8)+.08*C(133*u+9*t)
   const h=.915+.11*t+.074*ripple-.055*abs(u)+.042*seed
   const lip=max(0,1-.71*t**4-.54*(abs(u)*2)**3+.14*ripple)
   const k=min(1,max(0,(value-.27)*2.85-t*1.15+.09*ripple))*lip
   tint.setXYZ(j,h*(1-.054*k),h*(.99-.589*k),h*(.99-.513*k))
 }
 tint.needsUpdate=true
}
function rubbing(g,art){
 const start=g.pos[0].length
 const base=v(-29,-33,0)
 const a=leaf(g,base,v(24,37,-3),25,10,-.23,0x93c998,1,-9,.09)
 // Interpolate the sampled leaf in each pose, including the rolled tip.
 // Growing the same rib across three meshes keeps its arc on the tissue.
 function onBlade(t,q,f){
   const x=min(65.999,t*66),y=min(20.999,(q+1)*10.5),r=Math.floor(x),c=Math.floor(y)
   const row=g.pos[f*2]
   const point=(i,j)=>v().fromArray(row,start+3*((r+i)*22+c+j))
   const edge=point(1,0).lerp(point(1,1),y-c)
   return point(0,0).lerp(point(0,1),y-c).lerp(edge,x-r)
 }
 function nerve(count,track,w,phase){
   g.sheet(count,6,(t,u,f)=>{
     const [x,y]=track(t),d=w*(1-.73*t),angle=u*TAU
     const p=onBlade(x,y,f)
     const tangent=onBlade(x+.002,y,f).sub(p).normalize()
     const width=onBlade(x,y+.004,f).sub(p).normalize()
     const normal=tangent.clone().cross(width).normalize()
     const binormal=normal.clone().cross(tangent).normalize()
     const tip=d*(.91+.09*S(14*t+phase))
     return p.addScaledVector(binormal,tip*C(angle)).addScaledVector(normal,tip*(S(angle)*.58-.64+1.1*f))
   },0,(t,u)=>tinted(0x98b997,.77+.12*C(6*u+phase)+.12*bell(t)),1,phase)
 }
 nerve(51,t=>[.002+.982*t,0],.98,0)
 for(const side of [-1,1])for(let k=0;k<5;k++){
    const fork=.085+.143*k+.029*side
    const path=t=>[fork+.202*t+.032*t*t,side*(.925*t+.037*S(5*t))]
    nerve(26,path,.71-.032*k,k)
    for(let j=0;j<3;j++){
      const [x,y]=path(.27+.19*j)
      nerve(12,t=>[x+.095*t,y+side*(.095*t+.044*t*t)],.29,k+j)
    }
 }
 g.tube([[-36,-45,0],[-34,-41,-1],base],1.4,0xc39557)
 if(art)leaf(g,a(.02),v(-37,-3,-14),6.4,4,.55,mid)
}
function pod(g,art){
 const base=v(-11,-25,-8),stem=twig(g,[[-30,-43,-12],[-17,-40,-6],[-12,-32,-7],base],2.75,mid)
 const local=(x,y,z)=>base.clone().add(v(.947*x+.322*y,.947*y-.322*x,z))
 // Five valves. First the seams part at the apex, then each valve
 // turns back on itself. Seeds rise through the throat before spreading.
 for(let j=0;j<5;j++){
  const a=TAU*j/5+.34
  const at=(t,u,f)=>{
   const turn=t*(4.12+.26*C(3*j))
   const curl=f===0?0:f===.5?turn*.39:turn
   const mouth=13*(1-C(curl))+8*t
   const r=f===0?16.5*bell(t)**.69*(1.13-.46*t)+.44:
     f===.5?mouth+7*bell(t)**.9:mouth+.94
   const y=f===0?65*t:f===.5?41*S(curl)+7*t-2*bell(t):16*S(curl)+12*t
   const half=(.633*(1-f)+f*(.16+.26*bell(t)))*(1-.948*t**13)
   const phi=a+u*half-.18*t+.57*f*t+.06*f*S(j*8)
   const w=r-.97*S(3.14159*t)*u*u+.22*C(u*10)
   return local(w*S(phi),y-.66*bell(t)*u*u+1.6*f*t*S(2*j),w*C(phi))
  }
  g.sheet(48,21,(t,u,f)=>at(t,u*2-1,f),3,mid,1,j)
  g.sheet(41,4,(t,u,f)=>{
    const p=at(t,.94+.06*u,f)
    return p.add(v(.16*S(a),.078,.16*C(a)))
  },0,(t,u)=>tinted(0xc6bc77,.65+.17*bell(t)+.09*C(3*u)),1,j)
 }
 for(let i=0;i<5;i++){
   const x=[-20,16,1,27,-11][i],y=[36,42,49,57,69][i],z=[18,8,23,-3,3][i]
   const centre=f=>f===0?local(2*S(i*5),16+i*8,1.3*C(i*4)):
      f===.5?local(3.1*S(i*4),24+i*8,2.8*C(i*4)):local(x,y,z)
   g.sheet(13,21,(t,u,f)=>{
      const b=u*TAU,r=3.55*bell(t)**.77*(.96+.024*C(6*b)+.08*S(i))
      return centre(f).add(v(r*S(b)+1.2*(t-.5)*S(i*7),8.5*(t-.5),r*C(b)))
   },0,(t,u)=>tinted(0xac724b,.78+.17*bell(t)+.04*C(45*u)),1)
 }
 for(const [k,x,y,h] of [[.38,-27,-14,5],[.82,10,-26,6],[.69,-19,-6,4]])leaf(g,stem(k),v(x,y,6),h,1,-.55,mid,1,-5)
 if(art){
   leaf(g,stem(.41),v(-34,37,-22),9,10,.48,mid,1,-6,.19)
   leaf(g,stem(.58),v(40,-8,-20),8,-7,.29,mid,1,-11,.13)
 }
}
function bells(g,art){
 const stalk=twig(g,[[-32,-44,-15],[-29,-13,-9],[-23,20,-6],[-11,34,0],[8,34,2],[20,29,3]],2.13,mid)
 if(art)leaf(g,stalk(.03),v(-35,40,-20),9,7,.5,mid,1,-6)
 for(const [x,y,z,r,n,slant] of [[20,15,3,14,.99,-.21],[-6,4,1,12,.65,.13],[-5,-17,3,14,.31,-.11]]){
   const hook=v(x,y,z),q=frame(v(slant,-1,.36))
   const at=(a,u,h,f)=>polar(a,r*u,r*h).applyQuaternion(q).add(hook).add(v(4*f*h*h,2*f*h,0))
   const base=stalk(n)
   g.tube([base,base.clone().lerp(hook,.48).add(v(6,5,1)),hook],1.06,0xa8b591,0)
   g.sheet(31,60,(t,u,f)=>{
     const a=u*TAU,L=1.415+t**6*(.16*C(6*a)+.036*S(a*3)), lip=t**6*(.31+.096*C(6*a))
     return at(a,.54*bell(t)**.56+.16*t+.36*t*t+lip+.047*S(6*a)*t*t, t*L,f)
   },1,0xfff8ee,1,x)
   for(let i=0;i<6;i++)g.oval(f=>at(i*P/3,.31,1.37+.115*C(i),f),[.98,1.63,.82],0xe5b458,0,1,7)
 }
}
function shoot(g,art){
 const stem=twig(g,[[-44,-9,-5],[-33,-10,-5],[-9,-6,0],[4,-2,2],[26,3,5],[38,8,3]],1.84,mid)
 leaf(g,stem(.15),v(-7,20,3),8,-8,.41,0x95b68a,1,-4)
 leaf(g,stem(.4),v(19,-17,8),9,-7,.38,0x86a781,1,4)
 leaf(g,stem(.64),v(44,17,4),10,5,.41,0x98c987,1,-7)
 if(art){
   leaf(g,stem(.12),v(-11,-27,-4),7,-3,.42,mid)
   bud(g,stem(.48),v(.3,.83,.17),6.2)
 }
}
function cone(g,art){
 const rand=seed(335)
 // The stalk lies on the same axis as the outer index. Both turn about
 // the centre of the cone, leaving the tips clear of the graduations.
 const origin=v(0,-36,-5)
 g.tube([v(0,-47,-9),v(.42,-41,-7),origin,v(0,-30,-4)],t=>2.25+.9*t,0x906442,0)
 if(art){
   for(let m of [-1,1])for(let i=0;i<4;i++){
     const x=m*(24+5.4*i),y=24-13.3*i+(m<0?3:-.6)
     g.tube(f=>[origin,v(m*11,-32,-12),v(x*.74,-17+y*.46,-18),v(x,y+4.3*f,-17+2*S(i))],t=>1.13-.94*t,i%2?0x769786:0x638676,0,23,6,1)
   }
 }
 g.oval(v(0,-6,0),[12,32,13],0x694632,0,0,22)
 for(let j=0;j<62;j++){
   const h=j/62,a=j*2.4+rand()*.04
   const r=13+16*bell(h)**.78*(1.4-h),size=.72+rand()*.24-.24*h
   const z=1.03*j-38,tip=(18+1.8*S(j))*size
   g.sheet(19,21,(t,u,f)=>{
     const x=(2*u-1),edge=1-t**8*.62
     const spread=r*size*(.84+.42*f)
     const l=.35*r+(spread-.35*r)*(t**.78)+3*bell(t)*size+2.4*C(2.21*x)*t
     const w=x*14*size*(.37+.68*S(2.44*t))*edge
     const y=z+tip*t-4*x*x*(.48+.34*t)+1.76*C(7*t)*t-3*f*t*t
     return v(S(a)*l+C(a)*w,y,C(a)*l-S(a)*w)
   },0,(t,u)=>tinted(0xe0af82,.44+.49*t+.05*S(8*u+t)+.05*S(58*u+8*t)+.049*C(22*t*t)),1,j+1)
 }
}
function shield(g,art){
 const p=v(-4,19,-6)
 if(art){
   g.tube([[38,42,-13],[9,42,-8],p],t=>2-t,mid,0)
   g.tube([[16,41,-9],[21,40,-17],[19,40,-23]],.95,mid,0)
   leaf(g,v(19,40,-23),v(-34,-5,-18),12,-7,.54,mid)
 }
 const at=(t,u,f)=>{
   const x=2*u-1
   const w=x*bell(t)**.65*48*(1.22-t)*(1+.036*S(23*t+x))
   return v(-4+S(3.4*t)*6+w,19-51*t-9*f*t*t+22*x*x*bell(t)**.47*(1.47-t),-6+15*bell(t)+.49*abs(w)+.7*S(14*t-2*u))
 }
 g.sheet(61,57,at,3,0x80bf9c,1)
 for(let i=0;i<7;i++)for(let dir of [-1,1]){
   const a=i*.115
   g.tube(f=>[0,.29,.63,.97].map(k=>at(.02+a+.18*k,.5+dir*.5*k,f).add(v(0,0,.22))),t=>.46-.39*t,0x9fc1a5,0,12,4,1)
 }
}
// A four-lobed corolla for each point. The two joined pairs bend away
// from the common throat independently as the rating crosses each half.
const leftPair=f=>max(0,min(1,2*f)),rightPair=f=>max(0,min(1,2*f-1))
export function lobes(f){
 return [leftPair(f),rightPair(f)]
}
function osmanthus(g,art){
 const base=v(0,art?4:0,-4)
 if(art){
   const branch=path([[-33,-43,-21],[-13,-36,-19],[-3,-25,-14],base])
   g.tube(branch.points,t=>2.44-t,0x718064)
   leaf(g,branch.getPoint(.23),v(40,-27,-20),9.1,3,.21,0x70895d)
 }
 for(let j=0;j<4;j++){
   const a=P*(.25+.5*j)+.044*S(5*j)
   const left=C(a)<0
   g.sheet(29,30,(t,u,f)=>{
     const x=2*u-1,spread=.714
     const open=spread+(1-spread)*f
     const r=(2.1+(35.8+1.9*C(5*j))*t)*open*(1-.044*exp(-11*x*x)*t*t+.017*C(9*x+t))
     const side=x*(16.4+2.54*t)*bell(t**1.23)**.5*(.62+.38*open)
     const angle=a+.034*S(5*t+j)-.021*t
     const bend=bell(t)*((1-open)*25+5.4+1.05*C(11*x))
     const z=(1-open)*38*t+5.3*t+bend+5.2*x*x*bell(t)+1.5*S(t*6+j)*x+2.2*S(t*5+j*3)*t
     return base.clone().add(polar(angle,r,z)).add(polar(angle+P/2,side))
   },0,(t,u)=>tinted(0xffc85b,.86+.2*t),left?1:2,1+j)
 }
 g.oval(base.clone().add(v(0,0,6)),[8.5,8.5,5.8],0xc36c2d,0,0,15)
 for(let i=0;i<2;i++){
   const tip=base.clone().add(v((i-.5)*9.3,1.9-i*3,14))
   g.tube([base,base.clone().lerp(tip,.62),tip],1.66,0xf8cd68,0)
   g.oval(tip,[2.8,5.1,2.7],0xffecaf,0,0,11,.29+i*.16)
 }
}
export function scentInk(g,f,night){
 const {tissue,tint}=g.attributes
 const [a,b]=lobes(f)
 for(let i=0;i<tissue.count;i++){
   const k=tissue.getW(i)
   if(!k)continue
   const open=k===1?a:b
   const u=tissue.getX(i)*2-1,t=tissue.getY(i)
   const tone=.76+.32*t+.042*C(62*u+3*t)+.023*S(81*u+6*t)+.066*exp(-28*u*u)+.042*C(21*u+3*t)
   const grey=night?.69:.89
   tint.setXYZ(i,tone*(grey+(1.11-grey)*open),tone*(grey+(.58+.31*t-grey)*open),tone*(grey+(.096+.42*t-grey)*open))
 }
 tint.needsUpdate=true
}
function glory(g,art){
 const q=frame(v(.11,.24,1))
 const at=(a,r,z)=>polar(a,r,z).applyQuaternion(q)
 if(art){
  const stem=twig(g,[[-33,-46,-21],[-8,-30,-12],[4,-15,-14],[-3,2,-17],[22,27,-24],[40,24,-21]],1.96)
  const throat=at(0,0,-27)
  g.tube([stem(.39),v(-2,-11,-21),throat],1.2,mid,4,12,7)
  g.oval(throat,[4.9,4.8,3.1],mid,4)
  leaf(g,stem(.32),v(-45,-8,-3),13,5,.45,mid)
  bud(g,stem(.87),v(-.26,.91,.35),6)
 }
 const point=(t,u,f)=>{
   const a=TAU*u+.24*(t-1)*(.89+.72*(1-f))
   const l=t**2.32,roll=C(5*a+.46)
   const crease=(1+roll)**4/16
   const r=(4.6+34*l*(.27+.73*f))*(.964+.088*roll+.024*C(11*a)-.036*crease)
   return at(a,r,43*t-27+(4.57*roll+.76*C(19*a)-4*crease)*l+12*(1-f)*l)
 }
 g.sheet(47,144,point,0,(t,u)=>gloryDye(t,u,[.71,.63,.81]),1)
 for(let j=0;j<6;j++){
   const a=j*2.4,p=at(a,2.7,4+C(j)*2)
   g.tube([at(a,1,-19),at(a,2,-6),p],.72,0xfff1d5,0,11,5)
   g.oval(p,[1.29,2.17,1.11],0xf0cb86,0)
 }
 g.oval(v(0,-5,-22),[6,6,3],0x403036,0)
}
export function gloryDye(t,u,ink){
 const a=TAU*u+.24*(t-1)*.89
 const edge=.86+.14*bell(t)+.047*S(67*a+t)+.02*C(113*a+t)
 const white=(.5+.5*C(5*a+.46))**(13+37*t)+.076*S(15*a)
 const f=min(1,(.88+.12*C(5*a+.46))*(.39+.93*t))
 const pale=min(1,.72*(1-t)**1.1+.68*white*t+.2*exp(-90*(t-.38)**2))
 return ink.map((c,i)=>edge*f*(c*(1-pale)*1.35+[1.19,1.13,1.15][i]*pale))
}
// The projected path is the path of the attachment point. Rotate all
// three poses and their normals about the real kernel (or leaf base).
export function fly(g,slot,rx,ry){
 const cx=slot===1?29:0,cy=slot===1?-25:-10
 const a=C(rx),b=S(rx),c=C(ry),d=S(ry)
 const names=['position','pose1','pose2','normal','n1','n2']
 if(!g.userData.bind){
   if(!rx&&!ry)return
   g.userData.bind=names.map(key=>g.attributes[key].array.slice())
 }
 for(let i=0;i<names.length;i++){
   const attr=g.attributes[names[i]],from=g.userData.bind[i]
   const ox=i<3?cx:0,oy=i<3?cy:0
   const target=attr.array
   for(let j=0;j<from.length;j+=3){
      const u=from[j]-ox,v=from[j+1]-oy,w=from[j+2],z=c*w-d*u
      target[j]=ox+c*u+d*w
      target[j+1]=oy+a*v-b*z
      target[j+2]=b*v+a*z
   }
   attr.needsUpdate=true
 }
}
function lotus(g,art){
 if(art){
   // A smaller, separate pad remains level on the water.
   g.tube([[-28,-33,-36],[-13,-24,-29],[-1,-12,-23],[0,0,-6]],1.38,mid,0)
   const rear=(t,u)=>{
     const a=TAU*u-.45,r=(17.2+.86*C(a*9)+.47*S(a*13))*t
     return v(-28+r*C(a),-33+.76*r*S(a)+1.41*t*C(5*a),-35+3*t*t+1.04*S(a*6)*t)
   }
   g.sheet(16,73,rear,8,0x679573,0,821)
   for(let i=0;i<12;i++)g.tube([0,.45,.95].map(t=>rear(t,i/12).add(v(0,0,.19))),t=>.29-.21*t,0x9fb491,0,8,4)
 }
 const at=(t,u)=>{
   const a=u*TAU+.76,r=t*42*(1+.034*C(8*a)+.017*S(17*a))
   const edge=t*t*(2.22*C(6*a+.26)+1.18*C(11*a)+1.4*S(3*a))
   return v(r*C(a),r*S(a),edge+7.6*t*t-6+1.21*t*C(a*12))
 }
 g.sheet(37,151,at,8,0x82ba93,1,821)
 for(let i=0;i<16;i++){
   const rib=(t,du=0)=>{
     const bend=.008*C(9*i+.43)+.0048*S(t*5+4*i)+.006*S(i*5.7)*t
     return at(t,i/16+bend+du).add(v(0,0,.26))
   }
   const length=.915+.064*S(i*2.8)
   g.tube(Array.from({length:9},(_,j)=>rib(length*j/8)),t=>.57-.42*t,0xb0bb92,0,20,5,1)
   for(const side of [-1,1]){
     const start=.53+.14*C(6.87*i+1.32*side)
     const span=.282+.094*S(i*1.7+side)
     g.tube([0,.33,.6,1].map(q=>rib(start+span*q,.019*side*q*(1.43-.43*q))),t=>.26-.13*t,0xa7b986,0,7,4,1)
   }
 }
 g.oval(v(0,0,-5.52),[2.1,2.1,.65],0xbec386,0,1,9)
}
function orchid(g,art){
 const root=v(-28,-36,-5)
 for(const [i,x,y,w,k] of [[0,45,7,5.6,22],[1,16,38,4.2,13],[2,24,-14,7.2,10],[3,-39,16,4.5,-8]]){
    if(art||i<3)leaf(g,root,v(x,y,-i*5),w,k,-.26,0x78ac81,1,11*i-22)
 }
}
function wisteria(g,art){
 const line=twig(g,[[-12,41,-12],[-3,29,-10],[4,3,0],[6,-24,2],[2,-44,4]],1.43)
 if(art)leaf(g,line(.06),v(38,32,-16),8.5,3,.21,mid)
 for(let i=0;i<23;i++){
   const h=i/23,side=i%2?-1:1,r=(1-.65*h)*16*(1+.13*S(i*4))
   const p=line(h*.85+.032)
   const tip=p.clone().add(v(side*r*(.93+.44*C(i*1.6)),-r*.47,5+i%4*3))
   const axis=frame(v(side*(.41+.24*S(i*5)),-1,.63))
   g.tube([p,p.clone().lerp(tip,.61).add(v(0,3,-2)),tip],.69,mid)
   for(let j=0;j<4;j++){
     const a=j*1.85-.29*i
     g.sheet(14,10,(t,u,f)=>{
       const s=2*u-1,x=bell(t)**.59*s*.61*r
       return polar(a,r*t*(.19+.47*f),t*r*(1.4-.35*f)+.34*x*s).add(polar(a+P/2,x)).applyQuaternion(axis).add(tip)
     },0,(t,u)=>tinted(j===0?0xe1d4ea:j===1?0xba9fc9:0x9678a9,.79+.31*t+.043*S(13*u)),1,j)
   }
 }
}
export const species=[ginkgo,samara,rue,maple,seal,rubbing,pod,bells,shoot,cone,shield,osmanthus,glory,lotus,orchid,wisteria]
export function build(slot,art){
 const b=new Garden()
 if(slot===18)mapleTwig(b)
 else if(slot===17)samaraTwig(b)
 else species[slot](b,art)
 const g=b.geometry()
 g.userData.dense=slot===6
 g.userData.kind=slot===4?11:slot===0?73:slot===9?74:slot===5?75:slot===11?76:9
 return g
}

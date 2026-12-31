import {V,P,S,C,TAU,polar,seed} from '../../loft.js'
import {leaf,twig} from '../../botany.js'

const trial=+new URLSearchParams(location.search).get('surfaceStudy')
const sat=t=>Math.max(0,Math.min(1,t))
const choose=n=>trial>=1&&trial<=3?trial:n
const tint=(c,k)=>[c>>16&255,c>>8&255,c&255].map(v=>v*k/255)
const plus=(q,...v)=>q.clone().add(V(...v))

// A single jointed culm. The upper and lower branches share the exact
// swaying centreline of the stalk, including when the split is reversed.
function bamboo(b,art,m,collars){
 const nodes=m===1?[-49,3,53]:m===2?[-39,29]:[-51,-15,26,52]
 const rad=m===1?3.85:m===2?2.68:2.15
 function at(y,f){
  const k=(y+68)/136
  return V(.59*S(.071*y)-.58+((2*f-1)*3.35)*S(k*P),y,1.37*C(k*4))
 }
 function skin(start,end,r,c,key=1){
  b.sheet(13,25,(t,v,f)=>{
   const a=TAU*v,y=start+(end-start)*t,d=(typeof r==='number'?r:r(t))*(1.01-y*.00194+.012*C(9*a+2*t))
   return plus(at(y,f),d*C(a),0,d*S(a))
  },0,c,key)
 }
 const rings=[-68,...nodes,68]
 if(!collars)rings.slice(1).forEach((y,i)=>skin(rings[i],y,t=>rad*(1.059-.093*S(P*t)),(t,v)=>tint(0x77a475,1+.062*C(81*v)+.04*C(113*v)+.094*t-.18*t**7)))
 if(collars){for(const y of nodes){
  skin(y-1.31,y+1.43,t=>rad*(1.017+.223*S(P*t)),(t,u)=>tint(0xa6ae70,1.32-.67*t+.1*C(u*14)))
  skin(y-.17,y+.62,rad*1.26,0x51623a)
 }return}
 const leafSet=(y,d,blades)=>{
  const pivot=(f,t)=>plus(at(y,f),d*(1+7*t),1+10*t-2*t*t,1+t*3)
  b.tube(f=>[at(y,f),pivot(f,.32),pivot(f,1)],.83,0x889244,0,9,6,1)
  for(const [i,[tx,ty,width,bend]] of blades.entries()){
   b.sheet(26,11,(t,v,f)=>{
    const e=2*v-1,u=S(t*P),base=pivot(f,1-.33*i)
    const stretch=d*(.5-f),a=.36*stretch
    const x=tx*t+bend*u-a*ty*t,dy=ty*t+3*u+a*tx*t
    const w=width*u**.74*(1-.43*t)*e
    const q=Math.hypot(tx,ty)
    return plus(base,d*(x-w*ty/q),dy+w*tx/q,w*(.53*S(4*t+i)+.13)+3*u+.92*e*e*u)
   },3,[0x468364,0x739650,0x938f49][i],1,i)
  }
 }
 if(art){
   leafSet(nodes.at(-1),1,[[8.7,23,4.7,-1.06],[10,-10,3.3,.7]])
   leafSet(nodes[0],-1,[[9,18,4.1,-.45],[10,-9,3.95,1.1],[3.5,16,3.33,.3]])
 }
}

// A fused, five-lobed corolla folds along five pleats. The very same
// surface forms the furled tip, the white throat and the fluted lip.
function corolla(b,m){
 const star=m===1?.22:m===2?.128:.06
 const at=(t,u,f)=>{
  const a=u*TAU,mid=C(a*5),groove=S(a*5),open=.047+.953*f
  const flare=t**2.95,lip=t**8
  const wave=.02*C(a*8+.19)+.013*C(a*13-2)+.008*S(a*21)
  const shell=(1-.48*star*mid-.25*star*C(a*10+.28)+wave)*(.98+.023*C(a*3))
  const tip=m===1?53:m===2?49:42
  const r=3.25+(8.2+1.97*mid)*S(t*P)**.92+.83*t+
    (tip*shell-4.1)*open*flare+(1-open)*flare*(4.1*mid+1.4*S(a*10+.63))
  const height=(m===1?62:m===2?63:59)*t-open*24*lip+
   (1-open)*t*t*(2.56*mid+2.1*S(a*5+.223))-open*flare*(2.34*mid+1.81*C(a*3+1.49)+.72*C(a*11))
  const spin=.28+(1-open)*1.48*t*t+.22*t+.116*groove*(1-open)*flare
  return polar(a+spin,r,height)
 }
 b.sheet(52,145,at,0,(t,u)=>{
   const k=TAU*u,vein=(.5+.5*C(5*k))**20
   const base=tint(m===1?0xa45da8:m===2?0x8277f0:0x557fc9,1+.019*S(61*k+t)+.024*C(135*k)+.068*C(5*k))
   const weight=.94*sat((.90-t)*3.8)+.65*vein+.035*S(19*k)*t
   return base.map((x,i)=>(x+sat(weight)*([1,.95,1][i]-x))*(1.05+.26*sat((.9-t)*3)))
 },1,-68)
 b.oval(V(0,0,14),[3.9,3.9,3.9],0xffdc9e,0,0,16)
 for(let i=0;i<5;i++){
  const a=TAU*i/5
  const tip=polar(a,3,29+3*C(2*a))
  b.tube([polar(a,1.22,6),polar(a,2.2,18),tip],.72,0xfaf4ca,0,10,6)
  b.oval(tip,[1.07,1.26,1.92],0xffc660,0,0,7,a)
  b.sheet(18,8,(t,v)=>polar(a+(v-.5)*1.39*(1-t*t),3+5.93*t+.43*S(P*v),-4+t*19),3,0x87a65e)
 }
 b.tube([[0,0,-4],[0,0,21],[1,1,34]],.87,0xffe7a4,0,13,7)
 b.oval(V(1,1,34),[1.56,1.44,1.43],0xfff6bd,0,0,9)
}
function vine(b,art){
 const stem=[V(23,-48,-13),V(1,-39,-7),V(-4,-23,-2),V(1,-12,1),V()]
 b.tube(stem,t=>.62+1.57*S(t*P*.79),0x80a252,0,24,7)
 if(!art)return
 b.tube([stem[2],[6,-25,-7],[19,-19,-13],[26,-21,-15]],1.3,0x629555,0,14,7)
 b.sheet(38,24,(t,v,f)=>{
  const u=P*t,x=2*v-1,base=5-13*C(u)+5*C(u*2)+2*C(u*3)+C(u*4)
  const ax=1.7*(22*t+(base-22*t)*Math.abs(x)**1.38),ox=17.4*x*S(u)**2.54
  return V(26+.81*ax+.56*ox,-21-.45*ax+.8*ox-6*t*t+6*f*t, -15+7*S(P*t)+3.45*x*x*C(5.13*t)+.14*ox)
 },3,0x5f9352,1)
 const curl=Array.from({length:44},(_,i)=>{
   const a=i/43*2.7*P+1.42,r=9.4*(1-i/56)
   return V(-22+r*C(a),-29+r*S(a),-8+3*C(a))
 })
 b.tube([stem[2],[-13,-20,-5],[-17,-19,-7],...curl],t=>1.18-.95*t,0x80a256,0,51,5)
}
function glory(rig,art,p,h){
 const m=choose(2),spread=.66+.34*Math.max(p,h*.91)
 const angle=(m===1?-.12:m===2?-.33:-.67)+.29*spread
 const options={x:art?56:67,y:72}
 rig.part('vine',b=>vine(b,art),{...options,values:[0,spread]})
 rig.part('glory',b=>corolla(b,m),{...options,rx:-.63+.451*spread,ry:angle,rz:.26*h+.11*p,values:[0,spread],emphasis:p})
}

// Persimmon. The four locules swell under a thin skin with faint seams.
// The pedicel stays attached when the ripe fruit drops from its abscission.
function fruit(b,m){
 const seedling=seed(694)
 const broad=m===1?31:m===2?39:37,tall=m===1?39:m===2?31:34
 const at=(t,u)=>{
  const a=u*TAU,q=S(P*t),lobes=C(a*4+.13)
  const y=tall*C(P*t)-tall+2.41-3.32*C(P*t)**18+1.19*lobes*q**.53
  const d=broad*q**(m===1?.95:m===2?.7:.86)*(1+(m===1?.08:m===2?.043:.063)*lobes+.018*C(a*2))+1.06*S(a+1)*q
  return V(d*C(a),y,d*S(a)*.92)
 }
 b.sheet(53,116,at,0,(t,u)=>{
  const a=u*TAU,streak=.014*C(142*a)+.016*S(a*23+2*t)+.016*seedling()
  const k=.97+.054*C(4*a)+streak
  return [k*1.09,k*(.65-.389*t+.08*C(4*a+.42)),k*(.159-.071*t+.034*C(a*4))]
 })
 for(let i=0;i<83;i++){
  const p=at(.09+.77*seedling(),seedling())
  const rad=.11+.37*seedling()**2
  b.oval(p,[rad,rad*.68,rad],seedling()>.45?0xf7a456:0xc66928,0,0,3)
 }
}
function stem(b,art,m){
 const top=V(-4,17,-2)
 b.tube([[0,-3,0],[1,5,-1],top],t=>3.32-1.39*t,0x755539,4,19,11)
 b.oval(V(0,1,0),[7.34,2.53,7.13],0x91713a,0,0,9)
 for(let j=0;j<4;j++){
  const a=TAU*j/4+.86,span=m===2?32:28
  b.sheet(31,15,(t,u,f)=>{
    const e=2*u-1,u2=S(P*t),y=-9*t*t+6.87*u2-1.58*e*e*u2+2.97*t**4*S(7.33*t+e*5)+f*8*t*t
    const rip=1+.055*C(t*21+j)+.027*C(t*33+2*j)
    const w=12*e*rip*(.02+u2)**.72
    return V(C(a)*t*span+S(a)*w,y,S(a)*t*span-C(a)*w)
  },3,j%2?0x627034:0x899545,1,j)
 }
 if(art){
  const joint=twig(b,[[-61,28,-23],[-36,25,-10],top,[17,21,-4],[41,33,-11]],3.99,0x7b5a35)
  leaf(b,joint(.69),V(60,1,-9),10,-1.8,.22,0x8a9c49,1,6)
  leaf(b,joint(.315),V(-57,-11,-21),13,3,.03,0xa7863e,1,3)
 }
}
function kaki(rig,art,p,h,seal){
 const m=choose(2),x=68,y=art?49:42
 const a=seal?.22:.067-.191*h
 const f=sat((p-.1)/.9)
 const scale=seal?1.11:art?.968:1.058
 const base={x,y,rz:a,rx:.378-.065*h,ry:-.27,scale}
 rig.part('stem',b=>stem(b,art,m),{...base,values:[0,sat(p*1.7)],emphasis:.24})
 if(p<.999)rig.part('kaki',b=>fruit(b,m),{...base,x:x+13*f,y:y+117*f*f,rz:a+.68*f,emphasis:.955})
}
export function draw(rig,kind,p,h,art){
 if(kind==='bamboo'){
  const pose={values:[0,.5+(.33+.17*h)*p],scale:[1+.057*h,1,1]}
  rig.part(kind,b=>bamboo(b,art,choose(2),false),{...pose,emphasis:.76})
  rig.part('collars',b=>bamboo(b,art,choose(2),true),{...pose,emphasis:.35})
 }
 else if(kind==='glory')glory(rig,art,p,h)
 else kaki(rig,art&&kind!=='seal',p,h,kind==='seal')
}

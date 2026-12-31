import {V,P,S,C,TAU,polar,frame,seed} from '../../loft.js'
import {leaf,twig,bud} from '../../botany.js'
const params=new URLSearchParams(location.search),study=+params.get('cardStudy')
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>sat(x)**2*(3-2*sat(x))
const hue=(c,x)=>[c>>16&255,c>>8&255,c&255].map(n=>n*x/255)
const add=(p,x,y,z)=>p.clone().add(V(x,y,z))

// Nine fleshy tepals, arranged as three whorls. Each has its own growth
// channel. The edge curves around the central ridge as the cup unfurls.
export function magnolia(b,art,v,short=false){
 const axis=short?V(-.13,.37,1).normalize():V(v===1?.08:v===2?-.36:-.20,v===3?.56:.79,.64).normalize(),q=frame(axis)
 const at=(a,r,h)=>polar(a,r,h).applyQuaternion(q)
 const base=v===1?V(-28,-60,-17):V(85,-62,-18)
 const stalk=twig(b,short?[[18,-32,-18],[11,-23,-13],[5,-14,-8],[0,0,0]]:[base,[base.x*.69,-49,-13],[base.x*.4,-34,-9],[10,-16,-7],[0,0,0]],4.83,0xad825d)
 // The woody taper ends inside a fleshy receptacle. Carry it right
 // through the sepal collar to the bases of the tepals and filaments.
 b.tube([stalk(.83),at(0,0,-4),at(0,0,-1),at(0,0,1),at(0,0,7)],
   t=>1.32+1.93*S(P*t)**.72,0x9b8156,4,18,12)
 if(art&&short){
   leaf(b,stalk(.19),V(56,-28,-30),10,2,-.54,0x597c58)
 }else if(art){
   const tip=v===1?V(46,-14,-13):V(-59,-31,-17)
   const fork=twig(b,[stalk(.3),[7,-32,-18],[-16,-30,-16],tip],2.17,0xc4a678)
   const shift=v===1?1:-1
   bud(b,tip,V(.3*shift,.81,.43),6.4,0xffedd3)
   leaf(b,stalk(.57),V(52,-18,-23),11.6,5,-.42,0x548065,1,-4)
   leaf(b,fork(.55),V(-48,-55,-7),9.84,5,.3,0x7a9966,1,4)
 }
 for(let i=0;i<5;i++){
   const a=TAU*i/5
   b.sheet(13,9,(t,u)=>at(a+(u-.5)*1.55,2+5*t*S(t*2.15),-8+9*t-S(P*u)*1.4),4,0x8c7751)
 }
 for(let k=0;k<9;k++){
   const tier=Math.floor(k/3),a=TAU*k/3+tier*.96+.18*S(7*k+.3)+.06
   const len=61-3.47*tier+3.53*C(3.41*k),tilt=(v===1?1.14:v===2?1.277:1.47)-.29*tier+.091*S(2.2*k)
   const closed=.761-.147*tier+.049*C(k*5.64)
   b.sheet(38,24,(s,u,f)=>{
     const t=.5-.5*C(P*s),wave=S(P*t),e=u*2-1
     const spread=closed+(tilt-closed)*f
     const wide=(19.8-1.24*tier)*Math.max(.00001,wave)**.54*(.57+.91*t)
     const slope=spread+(.41-.84*t)*(.69-.39*f)+.195*f*t**5
     const twist=a+.114*t*S(k*2.17)+.034*C(6*t+3*k)
     const fold=wide*(e*e*(.51-.21*f)+.14*e*C(7*t+k)+.029*S(8*e+t+k))-.8*wave
     const tip=t**5*(.83*C(k)+.58*S(e*8)*wave)
     const radius=2.45-.62*tier+len*t*S(slope)+7*wave-fold*C(slope)+.5*tip
     const height=len*t*C(slope)+.69*tier+fold*S(slope)-tip
     const side=wide*e*(.784+.196*f+.073*S(6*t+k))
     return at(twist,radius,height).add(at(twist+P/2,side,0))
   },1,(t,u)=>hue(0xfffcf1,1.05+.365*t+.045*C(u*16+k)),k+1,k)
 }
 const rnd=seed(2514)
 b.oval(at(0,0,13),[3.32,6.81,3.4],0xa39c61,0,0,12,.27)
 for(let i=0;i<78;i++){
   const a=2.399963*i,h=i/78,r=2.81+2.83*S(P*h)+rnd()*.5
   const tip=at(a,r,7+h*16)
   b.tube([at(a,1.9,4+h*15),at(a,r*.96,5+h*16),tip],.38,0xe3c98a,0,4,4)
   b.oval(tip,[.77,1.04,.57],h>.58?0xe3c075:0xb47851,0,0,4,a)
 }
}

// Each fan expands from its own petiole. The radial folds and the forked
// veins use the identical surface parameterisation throughout the movement.
function fan(b,dusk,art,v){
 const sign=dusk?-1:1
 const base=V(sign*10,art?-48:-55,-5)
 function blade(j){
   const rear=j!==0,channel=rear?2:1
   const main=(v===1?.74:v===2?1.03:.94)
   const petiole=f=>{
     const lean=(rear?13:-9)*sign
     return V(lean+(rear?5:-3)*f*sign,(rear?-30:-17)+f*(rear?6:7),rear?-20:7)
   }
   const seam=(t,s,f)=>{
     const a=sign*(rear?.81:-.23)+(rear?.68:main)*s*(.74+.26*f)+sign*(rear?.05:-.11)*(1-f)
     const scallop=.028*S(13*s+3*j)+.009*C(37*s)+.006*S(66*s)
     const split=(dusk?.17:.247)*Math.exp(-17*Math.abs(s+.052))+.044*Math.exp(-31*Math.abs(s-.487))+.067*Math.exp(-38*Math.abs(s+.574))
     const len=(rear?39:(v===3?74:72))*(.87+.13*f)
     const radius=t*len*(.997-.141*s*s-split+scallop)
     const z=(.142*C(5*s+1.24*t)+.047*C(15*s+t)+.024*S(31*s+t*.67)+.008*C(75*s))*t*len
     const curl=(1-f)*t*t*(dusk?-7:10)*s
     return add(petiole(f),radius*S(a)+sign*(rear?0:7)*f*t*t,radius*C(a)-.043*t*len+curl,t*8+z)
   }
   const baseColor=rear?dusk?0xad6b35:0x64895b:dusk?0xf1bb53:0xa5c779
   b.tube(f=>[base,add(base,(rear?-1:-4)*sign,13,2),add(petiole(f),sign*(rear?-4:6),-11,-2),petiole(f)],t=>1.61-.55*t,0xdec178,4,16,7,channel)
   b.sheet(29,112,(t,u,f)=>seam(t,u*2-1,f),3,(t,u)=>hue(baseColor,.78+.29*t+.034*S(156*u)+.039*C(319*u+t)+.036*C(35*u-12*t)),channel,j)
   // The facing leaf's veins divide near the rim.
   for(let i=0;i<16;i++){
     const a=-.934+1.868*i/15
     const line=(start,end,k,w)=>{
       b.tube(f=>Array.from({length:11},(_,ii)=>{
         const t=start+(end-start)*ii/10
         return add(seam(t,a+k*(t-start),f),0,0,.281)
       }),t=>w*(1-.49*t),dusk?0xf1cd7a:0xd4dc9b,0,13,4,channel)
     }
     line(.04,.965,0,.23)
     for(const k of [-1,1])line(.37,.993,.072*k,.147)
   }
 }
 if(art||v===3)blade(1)
 blade(0)
 if(art){
   const tip=add(base,3.7*sign,-6.2,-1)
   b.tube([tip,add(base,1.52*sign,-3.4,-.6),base,add(base,-1.4*sign,6,1)],t=>1.85-.59*t,0xb88b53,4,11,7)
   b.oval(add(base,.2*sign,-1,1),[2.67,4.13,2.36],0xac864b,4,0,8,.44*sign)
 }
}

// A single-flowered camellia, with cupped interleaved petals and a crown
// of individual stamens. The outer whorl releases before the inner petals.
export function tea(b,art,v){
 const q=frame(V(-.21,.29,1)),at=(a,r,h)=>polar(a,r,h).applyQuaternion(q)
 if(art){
   const shoot=twig(b,[[-31,-43,-26],[-23,-39,-22],[-10,-23,-19],[0,0,-2]],2.65,0x935b41)
   leaf(b,shoot(.4),V(62,-47,-26),15.67,-11.32,.43,0x427053,1,-4,.066)
   leaf(b,shoot(.61),V(-53,51,-24),14,14,.18,0x5d824f,1,-2,.065)
   leaf(b,shoot(.69),V(54,60,-24),14,6,-.33,0x719261,1,4,.057)
 }
 const rnd=seed(418)
 const layers=v===1?[7]:v===2?[7,6]:[7,6,5]
 for(let j=0;j<layers.length;j++){
   const count=layers[j],len=55-j*7.42
   for(let k=0;k<count;k++){
     const a=TAU*(k+.12*rnd())/count+j*.445,amp=.12*rnd(),tilt=.38*rnd()-.21
     const length=len*(.9+.171*rnd()),breadth=(24.3-j*1.84)*(.95+.168*rnd())
     b.sheet(31,26,(t,u,f)=>{
       const h=.5-.5*C(P*t),x=u*2-1
       const w=breadth*Math.max(.0001,S(P*h))**.48*(.659+.705*h)*(.53+.47*f)
       const beta=(.44-.123*j)+(1.17-.10*j)*f+amp+.35*(.53-h)*(1-.6*f)
       const rim=.037*S(7*x+k*.72)+.021*C(12*x+j)-.022*Math.exp(-48*x*x)
       const span=length*h*(1+rim*h**4),side=x*w
       const fold=(x*x*.263+tilt*x+.045*S(8*x+h*2+k))*w-3.31*S(P*h)
       const curl=1.54*h**5*(1+.57*S(2*k+x*2))
       const r=4.32+span*S(beta)+3*S(P*h)-fold*C(beta)+curl
       const z=span*C(beta)+fold*S(beta)+2*j-curl
       const turn=a+.173*h+amp+.05*C(k+5*h)
       return at(turn,r,z).add(at(turn+P*.5,side,0))
     },2,(t,u)=>hue(j?0xfc4b58:0xed414c,.831+.305*t-.026*S(24*u+6*t)),1+j,k+j*11)
   }
 }
 b.oval(V(0,0,1),[6.4,6.1,3.4],0xcb8737,4,0,12)
 for(let i=0;i<90;i++){
   const a=2.399963*i,r=Math.sqrt(i/90),height=24+7*rnd()-5.5*r
   const tip=f=>at(a,1.3+r*(10.7+4.61*f),height)
   b.tube(f=>[at(a,r*3,2),at(a,2+r*8,13),tip(f)],.51,0xffdda3,0,6,4,4)
   b.oval(tip,[.85,1.42,.88],rnd()>.5?0xffcd58:0xe4a037,0,4,4,a)
 }
}
export function compose(rig,kind,p,h,art){
 const magn=kind==='magnolia',teaFlower=kind==='tea'
 const v=[1,2,3].includes(study)?study:teaFlower?3:2
 if(magn){
   rig.dense=true
   const stages=[0,...Array.from({length:9},(_,i)=>ease((p-.029*i-.027*S(i*3.1))/.766))]
   rig.part(kind,b=>magnolia(b,art,v),{x:v===1?71:77,y:86,values:stages,rx:.02-.093*h,ry:.12*h,scale:v===3?1.04:1.007})
 }else if(teaFlower){
   const f=ease(p/.84)
   rig.part(kind,b=>tea(b,art,v),{x:80,y:79,values:[0,f,ease((p-.12)/.84),ease((p-.23)/.77),f],rx:-.39+.23*f,ry:-.365+.59*f+.13*h,rz:.095*f,scale:(art?.958-.06*f:.998)+.022*h})
 }else{
   const f=ease(p)
   rig.part(kind,b=>fan(b,kind==='dusk',art,v),{x:76,y:77,values:[0,f,ease((p-.26)/.74)],rz:(kind==='dusk'?-1:1)*(.16-.31*f-.072*h),ry:.19*(1-f)+.15*h,scale:1.01})
 }
}

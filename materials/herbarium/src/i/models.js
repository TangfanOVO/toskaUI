import {V,S,C,P,TAU,polar} from '../loft.js'
import {twig,leaf,bud} from '../botany.js'
import {drop,sat,ease,crozier} from '../g/forms.js'
import {head} from '../h/dates/flowers.js'

// Light passes along the petiole. The bead rolls toward its bent tip.
export function pipette(r,[p,a,h,d],art){
 const flex=.32*p+.25*h+.41*d
 const root={x:12,y:25}
 const end=V(53,-8,2)
 r.part('blade',b=>{
   const mid=leaf(b,V(),end,9.1,5,.28,0x618462,1,-6)
   b.tube(f=>[0,.21,.42,.62,.85,.95].map(t=>mid(t,f).add(V(0,0,.45))),u=>.62-.49*u,0xc3be81,4,17,4,1)
   if(art){
    const stem=twig(b,[[-10,-6,-4],[-5,-1,-2],[0,0,0],[10,6,-1]],.94,0x6b7951)
    leaf(b,stem(.94),V(31,14,-5),3.4,2.4,.73,0x759562)
   }
 },{...root,values:[0,flex]})
 const t=.4+.6*p
 r.part('ink',drop,{x:root.x+t*53,y:14+13*t*t+6*flex*t*t+12*ease((t-.88)/.12),z:12,scale:.79+.55*a-.16*d,values:[0,.1+.27*h+.23*d]})
}

// Three whorls of ruffled silk. The underside rolls inward toward the
// stamens at rest. The turned rim catches the light before the bowl opens.
function whorl(b,j){
 const count=[8,7,5][j],length=[39.5,29.6,19.4][j]
 for(let i=0;i<count;i++){
   const az=TAU*(i+.3*j)/count-.26,tilt=.39+.19*S(4*i+.71)
   b.sheet(33,20,(v,u,f)=>{
     const t=.5-.5*C(P*v),q=2*u-1,fold=1-f
     const r=length*(.083+t*(.94-.41*fold)-.19*fold*t*t)
     const fan=Math.pow(Math.max(0,S(P*t)),.56)*(.65+.49*t)
     const width=length*(.45+.05*j)*fan
     const out=r+1.1*fan*S(5*q+i)+.72*S(13*q+i)*t*t
     const x=width*q+1.8*S(t*P*1.3+i)*fan
     const z=4*j+(7+14*fold+2.5*j)*t+2.1*fan*(q*q-.6)+1.2*fan*S(5*q+i)+tilt*x*.34+1.23*S(i+8*t)*fan-3.1*t**7
     return V(C(az)*out-S(az)*x,S(az)*out+C(az)*x,z)
   },30,(t,u)=>{const k=.75+.25*t+.016*C(59*u+i)+.013*S(81*u);return [k,k,k]},1,i)
 }
}
export function damask(r,pose,art,w,h){
 const [n,heat,press,...rgb]=pose
 const base={x:w*.5,y:h*.59,rx:-.38+.14*heat,ry:.1+.15*press,rz:-.14+.096*n}
 if(art)r.part('calyx',b=>{
   const joint=V(0,0,-6),tip=V(32,-10,-10)
   const stem=twig(b,[[45,-32,-8],[22,-17,-9],joint],1.34)
   twig(b,[stem(.5),[26,-12,-9],tip],.84)
   bud(b,tip,V(.87,.26,.29),6)
   leaf(b,joint,V(-59,-12,-7),9,4,.23,0x608060)
   leaf(b,joint,V(48,27,-6),10,-3,.55,0x456a59)
   b.tube([joint,V(0,0,-3),V()],t=>.91+2.65*t**2,0x608060,4,10,9)
 },base)
 for(let j=0;j<3;j++){
   const opened=sat(.84-.137*j+.27*sat(n-j-.45)+.14*heat-.16*press)
   r.part('layer'+j,b=>whorl(b,j),{...base,values:[0,opened],emphasis:.23+.1*j})
 }
 r.part('pollen',b=>{
   b.oval(V(0,0,10),[6,6,6.7],0xb38745)
   for(let j=0;j<34;j++){
     const t=TAU*j*.382,tip=polar(t,3+4.8*S(j*7)**2,16+2.2*S(j*13))
     b.tube([V(0,0,7),polar(t,3,13),tip],.21,0xd5b16e,4,6,4)
     b.oval(tip,[.61,.97,.61],0xe9b65b,0,0,5,t)
   }
 },base)
 if(r.changed)r.pack()
 const {tint,bone}=r.g.attributes
 if(!r.paper)r.paper=tint.array.slice()
 // The cupping motion does not need to re-upload unchanged colours.
 if(r.lastDye&&rgb.every((v,i)=>v===r.lastDye[i]))return
 r.lastDye=rgb
 const first=r.parts.get('layer0').id
 for(let i=0;i<bone.count;i++){
   const j=bone.array[i]-first
   if(j<0||j>2)continue
   for(let c=0;c<3;c++)tint.array[i*4+c]=r.paper[i*4+c]*(1.18*rgb[3*j+c]/255)
 }
 tint.needsUpdate=true
}
damask.requiresColor=true
export function joint(r,[p,hot],art){
 const root={x:23,y:26,z:1}
 r.part('trail',b=>{
   if(art)twig(b,[[-18,-4,-2],[0,0,0],[14,4,0]],.76)
   leaf(b,V(),V(20,11,0),5.25,.92,.44,0x648763,1,-3)
 },{...root,rz:.23*hot+.45*p,values:[0,p]})
 r.part('turn',b=>leaf(b,V(),V(-16,10,2),4.62,-.92,.1,0x819761,1,-3),{...root,rz:-.42*p-.19*hot,values:[0,p]})
}
export function scroll(r,[p,hot],art){
 const base={x:43-2*p,y:57+2*hot}
 if(art)r.part('underleaf',b=>leaf(b,V(),V(19,14,-5),3.8,-2,.32),{...base,rz:.64})
 r.part('quill',crozier,{...base,rz:-.55+.14*p-.12*hot,scale:1.41-.26*p,values:[0,p],emphasis:.3+.46*p})
}

// The two sides of a leaf fold along one rib and receive the file.
export function skiff(r,[amount,over,down],art,w,h){
 const lift=sat(.08+amount*.55+over*.89-down*.16)
 const x=w/2,y=h*.7+3*amount
 // A lifted leaf with a curved keel. The two sides are a single
 // continuous surface so the ink material draws one midrib.
 const center=t=>V((t-.5)*94,26*(2*t-1)**2+3.8*S(5.4*t+.42)+5.7*t,2*S(t*P))
 const turn={x,y,rx:-1.03+.11*over,rz:.04-.13*over,values:[0,lift]}
 r.part('blade',b=>{
   b.sheet(72,38,(t,u,f)=>{
     const q=2*u-1,p=center(t)
     const blade=Math.pow(S(P*t),.79)*16.5*(1.21-.46*t)
     const twist=.081*C(5.5*t+.12)+.048*S(7*t)
     const a=(.20-.33*f)*(.91+.09*S(4*t))+.012*q*q
     p.z+=blade*q*C(a)
     p.y+=blade*((.6*Math.abs(q)+.4*q*q)*S(a)+twist*q)+.48*S(17*t+q*1.3)*q*q
     p.x+=blade*(.28*q*q+.084*q)
     return p
   },3,(t,u)=>{const v=.86+.16*Math.abs(2*u-1)+.08*S(10*t);return [.37*v,.59*v,.47*v]},1)
 },turn)
 if(art)r.part('tip',b=>b.tube([V(-59,38,2),V(-56,32,1.5),V(-51,28,1),center(.018)],t=>.55+.54*t,0x728958,4,15,6),turn)
 r.part('cargo',b=>head(b,0),{x:x-14*(1-amount),y:y-21-9*(1-amount)+4*down,z:15,
  rx:-.38-.31*amount,rz:-.46*amount+.33*over,values:[0,.18+.76*amount],scale:.001+.93*amount+.51*(1-amount)*over})
}
export const specimen=i=>(r,[lift,held],art,w,h)=>{
 const pivot={x:w*.48,y:h*.53-2*lift}
 if(art)r.part('sprig',b=>{
   const stem=twig(b,[[20,-14,-5],[8,-6,-4],[0,0,-3]],.94)
   b.tube([stem(.94),V(0,0,-2.5),V(0,0,1.55)],t=>.68+1.17*t,0x627d56,4,7,6)
   leaf(b,stem(.63),V(23,6,-6),4,1,-.43,0x5d8056)
 },pivot)
 r.part('flower',b=>head(b,[0,5,10,11][i]),{...pivot,rx:-.35+.23*lift,rz:.12*i+.25*held,scale:.91+.14*lift,values:[0,.5+.26*lift+.21*held],emphasis:.32+.46*held})
}

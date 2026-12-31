import {V,P,TAU,S,C,polar} from '../../loft.js'
import {hoya} from '../../d/choices/plants.js'
import {leaf,flower} from '../../botany.js'
import {windflower,drop,sat,ease,osmanthus} from '../../g/forms.js'
import {state as s} from '../../common.js'
import {Rig} from '../../stage.js'

// A scallop's two valves rotate around one hinge. Their fan ridges, growth
// rings and crenellated lips are sampled on the same polar shell.
function dualMaterial(r,role,base,ink){
 if(r.changed)r.pack()
 if(r.wasInk===s.mono)return
 r.wasInk=s.mono
 const {tint,tissue}=r.g.attributes
 for(let i=0;i<tint.array.length;i+=4){
   if(tint.array[i+3]===role)tissue.array[i+2]=s.mono?ink:base
   else if(tint.array[i+3]===87)tissue.array[i+2]=s.mono?3:22
 }
 tissue.needsUpdate=true
}
function valve(b,side,i,art){
 const ribs=[13,11,14,12][i],sweep=[1.22,1.34,1.17,1.29][i]
 const color=[[1,.87,.76],[.97,.68,.56],[1,.82,.62],[.86,.83,.79]][i]
 const rib=u=>.5+.5*C(TAU*ribs*u+.23*S(u*19))
 const at=(t,u,d=0)=>{
   const w=(2*u-1),a=w*sweep,groove=rib(u)
   const radius=(2+30*t)*(1-.39*w*w+.02*S(6*a+i))+.86*t*groove
   const vault=(5.1+.35*i)*S(t*P)**.85*(1-.86*w*w)
   const surface=(.3+vault+groove*(.1+1.4*t**.73)+.12*S(125*t+2*u))*side
   return V(radius*S(a),radius*C(a)-.76,surface+d)
 }
 const pigment=(t,u)=>{
   const v=.78+.15*t+.124*rib(u)+.049*S(75*t+S(u*20))+.04*S(58*u+i)
   const stripe=art?.07*C(24*t+.8*S(16*u)):0
   return color.map((x,j)=>x*(v+stripe)+(.09-.026*j)*S(5*u+t))
 }
 
 b.sheet(28,10*ribs,(t,u)=>at(t,u),22,pigment,0,side<0?87:86)
 b.sheet(1,10*ribs,(t,u)=>at(1,u,-side*t*.66),22,0xffeacb)
 for(const q of [-1,1])b.sheet(8,10,(t,u)=>{
   const y=t*(4.1-u*1.6),x=q*(1.1+8*u*(1-.11*t))
   return V(x,y-.45,side*(.35+1.15*t+.14*C(19*u)))
 },22,(t,u)=>color.map(x=>x*(.7+.19*S(23*u)+.12*t)))
 if(side===-1)b.tube([[-7,0,.2],[0,0,.5],[7,0,.2]],1.2,0x92654c,0,10,6)
}
export function shell(r,[f,hover,press,i],art,w,h){
 const a=ease(sat(f)),sc=.84+.04*hover-.046*press
 const pose={x:w/2,y:h*(.745-.066*a)+press*1.2,scale:sc,rz:(i-1.45)*.05*(1-a),ry:.21*C(i*4)*(1-a)}
 const lean=-.09-a*.21-hover*.074
 r.part('floor',b=>valve(b,-1,i,art),{...pose,rx:lean,emphasis:.03+.023*a})
 r.part('lid',b=>valve(b,1,i,art),{...pose,rx:lean+.08+2.246*a+.05*hover-.064*press,emphasis:.012+.11*a})
 // The pearl rests inside the bowl when closed, and is revealed by the lid.
 const lift=ease((a-.12)/.83)
 r.part('bridge',b=>b.oval(V(0,-1,1),[7,2.6,2.1],0x99704e,0,0,9),{...pose,z:1})
 const pearl={x:w*.5,y:pose.y-9.8-3.34*lift,z:-3+7*lift,scale:.43+.53*lift,emphasis:.38*lift}
 r.part('pearl',b=>{
   b.oval(V(0,-.52,-1.8),[7.26,7.21,5.85],0x746862,0,0,24)
   b.sheet(24,32,(t,u)=>{
     const d=P*t,a=(u-.5)*TAU
     return V(S(a)*S(d)*6.55,-C(d)*6.55,C(a)*S(d)*6.55)
   },22,(t,u)=>{
      const n=S(P*t)*S(TAU*u)
      return [.953+.06*n,.865+.084*t,.87-.063*n]
   },0,86)
   b.oval(V(-2.19,2.47,5.74),[1.53,1.09,.69],0xfffef8,1,0,12,.41)
 },pearl)
 dualMaterial(r,86,22,1)
}
const green=0x83a06b
function sideValve(b,side,i,art){
 const point=(t,u,f)=>{
   const edge=S(P*t)**.63,curve=S(P*t)*3-.9*t,opening=6.4*f
   const a=side*(.022+(1-u)*P*.975)
   const width=[5.8,5.7,7.1,5.4][i]*edge*(1-.12*C(19*t))
   return V((t-.5)*33+.55*S(a),curve+width*S(a)+side*opening*edge*(.3+.7*u),
     width*C(a)*.82-opening*edge*u)
 }
 b.sheet(39,16,point,27,(t,u)=>[.48+.19*t+.16*u,.61+.17*t+.13*u,.39+.055*C(t*16)+u*.15],1,85)
 b.tube(f=>Array.from({length:16},(_,j)=>point(j/15,1,f)),.48,0xaeb376,0,24,6,1)
 if(art&&side>0){
   const root=point(0,1,0)
   leaf(b,root,V(-5,14,-7),3.8,.8,.5,green)
   leaf(b,root,V(-18,10,-2),2,.23,.2)
 }
}
export function legume(r,[f,h,d,i],art,w,height){
 const open=sat(f+.07*h-.06*d),z=S(P*open)
 const pose={x:w*.5,y:height*.57+1.5*d,rz:.27+(i%2)*.07-.18*open,ry:-.29+.4*open,
    rx:.18*h-.24*d,values:[0,open],scale:1.08+.045*h-.05*d,emphasis:.03+.16*f}
 for(const a of [-1,1])r.part('shell'+a,b=>sideValve(b,a,i,art),pose)
 r.part('beak',b=>b.tube([[15,.5,0],[17,-1,0],[18,-3,-2]],.84,green,3,9,5),pose)
 for(let j=0;j<3;j++){
   const lift=ease((f-.09*j)/.82)
   r.part('pea'+j+(s.mono?'-ink':''),b=>{
      const x=9*(j-1),y=1.8-1.3*(j-1)**2,r=[3.96,4.09,4.25,4][i]
      const a=.27*S(j*17+i+1),at=(u,v,z)=>V(x+u*C(a)-v*S(a),y+u*S(a)+v*C(a),z)
      if(s.mono){
        const edge=.55
        b.sheet(28,7,(t,u)=>{
           const radius=r-edge*.7+edge*C(TAU*u)
           const angle=t*TAU
           const notch=.064*C(3*angle)+.044*C(angle)
           return at(radius*C(angle)*(1+notch),radius*S(angle)*(1-.038*i),edge*S(TAU*u))
        },22,0x58704a)
      }else{
        const pigment=[0xb4c971,0xa2bf64,0xdbc588,0xdcb68c]
        b.oval(at(0,0,0),[r,r*(1-.038*i),3.97],pigment[i],27,0,18,a)
        b.tube([at(-1.47,-1.23,3.45),at(-.93,-1.67,3.46),at(.23,-1.71,3.52)],.31,i<2?0xdbe5a0:0xf3d6b6,22,9,5)
      }
   },{...pose,scale:[pose.scale,(.56+.44*lift)*pose.scale,(.55+.45*lift)*pose.scale],z:.04+lift*4.2,y:pose.y-lift*(1-.6*j)-1.6*z,emphasis:.55*lift})
 }
 dualMaterial(r,85,27,3)
}
export function water(r,[active,dx,dy],art,w,h){
 const pull=sat(Math.hypot(dx,dy)),pressure=.14*active
 r.part('glass',drop,{scale:[1.03+pressure-.1*pull,1.03+pressure,1],values:[0,pull*.46],rz:Math.atan2(dx,dy)})
}
export function lens(r,[hot,down,amount],art){
 const bend=S(P*amount),size=3.75+.15*hot-.18*down
 r.part('water',drop,{scale:[size+.34*bend,size-.25*bend,2.6],rz:.3*hot,values:[0,.033]})
}
export function cradle(r,[hot,d],art){
 const values=[0,hot*.28+d*.72]
 r.part('cup',b=>{
   const joint=V(-41,-28,-5)
   leaf(b,joint,V(41,-8,-5),12,-7,.62,green,1,-4)
   leaf(b,joint,V(-43,13,-8),7,-2,.32,green,1,3)
 },{values})
}
// The portrait is a local avatar image. A fresh orthographic portrait is
// taken for each species, theme and rendition, never from a remote service.
const album=new Map()
// The convex lens is fixed. Share its index map across portraits and
// copy a whole pixel at once instead of allocating a subarray per pixel.
let refraction
function lensMap(){
 const map=new Uint32Array(234*234)
 for(let i=0;i<map.length;i++){
   const u=i%234-117,v=Math.floor(i/234)-117,q=(u*u+v*v)/(117*117)
   const z=.875+.125*q*q
   map[i]=q>1?i:Math.round(117+v*z)*234+Math.round(117+u*z)
 }
 return map
}
export function portrait(i,state){
 const key=i+'-'+state.mono+'-'+state.night
 if(album.has(key))return album.get(key)
 const rig=new Rig(72,72,![0,3,4].includes(i)),canvas=document.createElement('canvas')
 try{
   canvas.width=canvas.height=234
   const ctx=canvas.getContext('2d')
   ctx.scale(3.25,3.25)
   rig.begin()
   rig.part('portrait',b=>{
     if(!i)windflower(b)
     else if(i===3)hoya(b,3)
     else if(i===4)osmanthus(b,2)
     else flower(b,V(),V(.17,.27,1),i===6?26:30,['','lily','cherry','','','plum','moon','rose'][i],0,1,371+i)
   },{x:36,y:36,scale:[1.19,1.03,1.03,2.35,2.24,1.04,1,1.06][i],rx:-.15,rz:.18,values:[0,1,1,1]})
   rig.finish(ctx,state,170)
   const pixels=ctx.getImageData(0,0,234,234),d=new Uint32Array(pixels.data.buffer),src=d.slice()
   // Convex cap. Refraction increases towards the rim, keeping the
   // centre of the flower in focus without stretching the edge.
   refraction??=lensMap()
   for(let i=0;i<d.length;i++)d[i]=src[refraction[i]]
   ctx.putImageData(pixels,0,0)
   const url=canvas.toDataURL()
   album.set(key,url)
   return url
 }finally{rig.dispose()}
}

// Preserve the rig and update the pigment on the same vertices, so a
// continuously changing hue does not create new geometries or materials.
function dye(r,rgb,draft=null,previous=null,progress=1){
 if(r.changed)r.pack()
 const {tint,tissue}=r.g.attributes
 const pigment=[rgb,draft,previous,progress,s.mono].join('|')
 if(r.lastDye===pigment)return
 r.lastDye=pigment
 if(!r.paper||r.paper.length!==tint.array.length)r.paper=tint.array.slice()
 const ink=r.parts.get('ink')?.id
 for(let i=0;i<tint.array.length;i+=4)if(tissue.array[i+2]===0||r.paper[i+3]===99){
   if(r.paper[i+3]===99)tissue.array[i+2]=s.mono?1:0
   const value=r.paper[i]
   const bead=draft&&r.g.attributes.bone.array[i/4]===ink
   const mix=previous?ease((progress-.448-.24*tissue.array[i+1])/.265):1
   for(let j=0;j<3;j++){
     const channel=bead?draft[j]:mix===1?rgb[j]:previous[j]*(1-mix)+rgb[j]*mix
     tint.array[i+j]=(.1+channel/255*1.07)*value
   }
 }
 tint.needsUpdate=tissue.needsUpdate=true
}
export function ink(r,[hot,fill,draftR,draftG,draftB,p,R,G,B,r0,g0,b0],art,w,h){
 const z=ease(p*1.85),impact=ease((p-.475)/.175),k=S(impact*P)
 const halo=ease((p-.535)/.465),ripple=S(P*halo)
 const y=h*.65
 r.part('porcelain',b=>{
   const a=(t,m)=>{
     const q=m*TAU,x=2*t-1
     const R=11.8+14*S(P*.48*t)+.97*t**.83*C(9*q)
     return V(R*C(q),8*x+1.4*t**3*C(9*q),R*S(q))
   }
   b.sheet(18,85,a,22,(t,u)=>{
     const f=.84+.035*C(11*TAU*u)+.027*S(37*u)+.08*t
     return [f*.84,f*.93,f*.87]
   },0,88)
   b.sheet(6,85,(t,u)=>{const v=a(1,u);v.x*=1-t*.15;v.z*=1-t*.15;v.y+=S(t*P)*.92;return v},22,0xeee7d8)
   b.sheet(4,85,(t,u)=>{const v=a(1,u);v.x*=.85;v.z*=.85;v.y-=t*7;return v},22,0x8b897e)
 },{y,rx:.43,scale:.93,emphasis:.03})
 r.part('pool',b=>b.sheet(34,72,(t,u,f)=>{
   const a=TAU*u,w=t*19.7,h=6.5+1.6*t**8+1.35*S(15*t)*f
   return V(C(a)*w,h,S(a)*w)
 },0,(t,u)=>{
   const v=1.07+.085*S(16*t+S(4*TAU*u))+.079*C(t*8+TAU*u)
   return [v,v,v]
 },1),{y,rx:.43,values:[0,ripple],emphasis:.48})
 const size=(1-impact+ease((p-.66)/.34))*(1+hot*.085+fill*.41)
 const beadY=y-32+24*z*(1-ease((p-.65)/.01))+hot*1.4+fill*2.45
 r.part('ink',b=>b.oval(V(),[4,5,4],0xffffff,0,0,18),
   {x:w/2,y:beadY,z:7,scale:[size*(1+.34*k),size*(1-k*.37),size],emphasis:.6})
 r.part('film',drop,{y:beadY,z:9,scale:size*.49,values:[0,.3*S(P*z)+.27*fill]})
 if(art)r.part('bleed',b=>{
   const joint=V(5,-7,-16)
   leaf(b,joint,V(38,13,-10),7,-3,-.25,green)
   leaf(b,joint,V(40,-5,-11),5,1,.4,green)
 },{y:y-1,rx:.09*hot})
 dualMaterial(r,88,22,1)
 dye(r,[R,G,B],[draftR,draftG,draftB],[r0,g0,b0],p)
}
// Individual bowls born around the receptacle. Cup angle follows the value;
// the inner whorl continues turning after the waxy outer petals settle.
function bowl(b,angle,length,span,depth,tilt,i){
 b.sheet(24,30,(t,u,p)=>{
   const x=2*u-1,lobe=Math.pow(S(t*P),.56)
   const a=angle+.135*t*(1-p)+.2*x*t
   const inc=tilt*(.47+.56*p)+.05*C(i)
   const fade=.89+.11*C(i*4)
   const lip=.059*S(x*7+.4*i)+.016*C(22*x+.5*i)-.078*Math.exp(-17*x*x)
   const L=t*length*fade*(1+lip)
   const w=span*x*lobe*(.74+t*.56)
   const roll=x*x*2.3*lobe+1.42*x*S(i*.91+.53*t)+.85*C(7*x+angle*3)*t*t
   const r=1.22+L*S(inc)+2.97*lobe-roll*C(inc)
   const z=depth+L*C(inc)-2.3*lobe+roll*S(inc)+.77*x*t+.068*S(x*62)
   return polar(a,r,z).add(polar(a+P/2,w))
 },0,(t,u)=>{
   const v=.58+.55*S(1.64*t)+.055*S(43*u+3*t+i)+.027*S(93*u+i)+.053*C(141*u+i)
   return [v,v,v]
 },1,99)
}
function center(b){
 b.oval(V(0,0,3.1),[2.8,2.8,2.1],0xb79452,22,0,10)
 for(let i=0;i<19;i++){
   const a=i*TAU/19,height=5.1+2.95*S(i*.83),radius=3.43+.51*C(i*.77)
   const end=polar(a,radius,height)
   b.tube([polar(a,.6,2),polar(a,radius*.5,3),end],.195,0xdba972,22,6,4)
   b.oval(end,[.51,.83,.49],0xf0b254,22,0,6,a)
 }
}
export function silk(r,pose,garden,w,h){
 const [p,hot,d,R,G,B,front,turn=0]=pose,open=sat(.36+p*.53+.11*hot-.14*d)
 const place={x:w/2,y:h*(front?.56:.604)+d*.81,rx:(front?-.36:-.69)-.19*(1-open),
   ry:.12-.12*hot+.17*turn,rz:.08*p+.12*d+.12*turn,scale:front?1.11:1.16,emphasis:.34+.38*p}
 r.part('cup',b=>{
   const count=front?5:4
   for(let i=0;i<count;i++)bowl(b,TAU*i/count+.16,18,front?9.8:12.8,.17*i,front?1.44:1.3,i)
   if(!front)for(let i=0;i<3;i++)bowl(b,TAU*i/3+.78,14.75,9.2,2+.3*i,.91,i+4)
   center(b)
 },{...place,values:[0,open]})
 if(garden)r.part('sepal',b=>{
   const joint=V(0,0,-2)
   b.tube([joint,V(0,0,-.35),V(0,0,1.3)],t=>.94+1.2*t,green,4,7,8)
   leaf(b,joint,V(-24,13,-6),4,1.4,.53,green)
   leaf(b,joint,V(23,-2,-7),4.7,-1,.19,green)
 },place)
 dye(r,[R,G,B])
}

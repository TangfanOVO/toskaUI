import {study} from './inkStudy.js'
// The page, canopy and calendar share the same geometry, light and close-up
// views as the rest of the book. Every bend is computed at three poses.
import {V,S,C,P,TAU,seed,polar} from '../loft.js'
import {twig,plum,bud,leaf} from '../botany.js'
const piS=t=>Math.max(0,S(P*t)),tone=(c,k)=>[c>>16&255,c>>8&255,c&255].map(x=>k*x/255)
const add=(p,x,y,z=0)=>p.clone().add(V(x,y,z))
function leaflet(b,start,delta,width,j,key=1,emerge=false,tissue=3){
 b.sheet(26,9,(t,v,f)=>{
   const p=typeof start==='function'?start(f):start
   const d=typeof delta==='function'?delta(f):delta
   const side=V(-d.y,d.x,0).normalize(),r=emerge?.09+.91*f:1,curve=piS(t),e=2*v-1
   const w=width*e*curve**.73*(1.23-.54*t)*r
   const p0=p.clone().addScaledVector(d,t*r).addScaledVector(side,w*C(j*.36+t*.93)+curve*width*S(j)*r)
   p0.y+=width*r*(.9*curve-(.5+.8*f)*t*t)
   p0.z+=w*S(j*.36+.9*t+.38*f)+r*width*(.18*curve+.32*e*e*curve-.23*t*t)
   return p0
 },tissue,0x849b7d,key,j)
}
function rod(b,start,stop,r,key=1){
 const get=(t,f)=>start(f).lerp(stop(f),t)
 b.tube(f=>[0,.5,1].map(t=>get(t,f)),t=>r*(.85+.12*C(t*22)),(t,v)=>tone(0x82936a,.91+.12*S(100*v)+.12*C(17*t)),0,35,12,key)
 for(const t of [.035,.27,.54,.81,.968])b.oval(f=>get(t,f),[r*.58,r*1.18,r*1.11],0xb2a478,0,key,9)
 return x=>f=>get((x-start(f).x)/(stop(f).x-start(f).x),f)
}
// The outer two internodes carry a spray. All leaf midribs start at
// the bamboo node, outside the reading area even on the second page.
function bambooLeaf(b,base,dx,dy,dz,width,j){
 const side=V(-dy,dx,0).normalize()
 const at=(u,e,f)=>{
   const p=base(f),curve=piS(u)
   const twist=.16+.29*C(2*j+.1)+.69*u+.13*f
   const w=width*curve**.82*(1.41-.89*u)*e
   p.x+=dx*u+S(j+.8)*curve*2.97+f*.9*u
   p.y+=dy*u+(3.4+1.52*S(j))*curve-(1.64+f*(1.68+.6*C(j)))*u*u
   p.z+=dz*u-4.81*curve+.73*e*e*curve+w*S(twist)
   return p.addScaledVector(side,w*C(twist)+1.26*curve*C(1.34*j))
 }
 b.sheet(27,10,(u,v,f)=>at(u,v*2-1,f),3,(u,v)=>tone(j%3?0x71966a:0x9aa579,.73+.26*u+.09*v+.06*S(j)),1,j)
 b.tube(f=>Array.from({length:15},(_,k)=>add(at(k/14,0,f),0,0,.09)),u=>.177-.132*u,0xb4ae85,0,14,4,1)
}
export function scroll(b,art){
 const top=f=>25+13*f,bot=f=>-10-37*f
 const upper=rod(b,f=>V(-91,top(f),1),f=>V(88,top(f)-1,3),2.54)
 const lower=rod(b,f=>V(-91,bot(f),1),f=>V(87,bot(f)-1,2),2.34)
 const spray=(node,dir,tip,leaves,n)=>{
   const near=f=>add(node(f),dir*tip[0]*.47,tip[1]*.27+1.4,1)
   const p=f=>add(node(f),dir*tip[0],tip[1],2)
   b.tube(f=>[node(f),near(f),p(f)],u=>.92-.44*u,0x937e56,4,15,6,1)
   b.oval(f=>near(f),[1.09,1.06,1.33],0xb3ad74,4,1,6)
   for(const [i,[dx,dy,len]] of leaves.entries()){
     bambooLeaf(b,i===2?near:p,dir*dx,dy,5.1*C(i+n),len,i+n)
   }
 }
 const tl=upper(-80),br=lower(79)
 if(!study){
   const tr=upper(74)
   spray(tl,-1,[13,3],[[20,-17,3.12],[9,-24,3.33],[25,-8,3.27],[13,5,2.64]],5)
   spray(tr,1,[9,4],[[17,13,3.27],[24,-11,3.25],[9,-14,3.14],[26,1,2.63]],10)
   if(art){
     spray(tl,-1,[15,1],[[2,-31,3.08],[14,-21,3.1],[-4,-17,3.33]],8)
     spray(tr,1,[15,1],[[26,-10,2.86],[18,-20,3.17],[4,-20,2.36]],15)
   }
   return
 }
 if(study===2){
   spray(tl,1,[21,8],[[26,9,3.47],[22,1,2.8],[3,16,2.28],[7,18,3.06]],5)
   spray(br,-1,[23,-6],[[19,-2,2.75],[28,-11,3.59],[8,-11,2.5],[18,4,2.68]],9)
 }else if(study===3){
   for(const [i,dir] of [-1,1].entries()){
     const p=upper(dir*79)
     spray(p,dir,[11,3],[[20,-17,2.91],[9,-24,3.17],[31,-8,3.78],[16,4,2.14]],i+6)
   }
 }else{
   spray(tl,-1,[10,7],[[21,8,3.68],[19,-9,3.11],[-18,15,2.97],[6,18,2.32]],1)
   spray(br,1,[10,4],[[28,-10,3.16],[17,9,3.53],[12,-14,2.82],[28,1,2.35]],5)
 }
 if(art){
   const tr=upper(75)
   spray(tr,1,[12,3],[[16,11,3.13],[29,-7,3.49],[-3,17,2.53],[15,-14,2.38]],10)
   spray(tl,-1,[13,-1],[[12,-27,3.34],[23,-17,3.18],[10,-20,2.81]],7)
 }
}
export function datePetals(b,art,ink=false){
 if(ink){
   // Dense inner whorls merge at a 13px numeral. Five large split tips
   // leave clear notches and keep a continuous ink bed under two digits.
   for(let j=0;j<5;j++){
    const a=TAU*j/5+1.58+.024*S(j)
    b.sheet(23,16,(t,v,f)=>{
      const u=2*v-1,r=3.9+t*(5.6+7.87*f+.35*S(j))-.99*Math.exp(-u*u*29)*t**3
      const w=7.24*u*(.4+.6*f)*(.55+.52*t)*Math.max(.0001,S(P*t))**.42
      return polar(a+.057*S(t*P),r,1+t*6*(1-f)+.99*u*u+S(j)*.45)
       .add(polar(a+P/2,w,.2*S(v*P)))
    },1,0xfdede7,1,j)
   }
   b.oval(V(0,0,2.68),[8.8,8.37,2.2],0xe5bfac,25,0,20)
   if(art)for(const j of [0,2])leaflet(b,V(0,0,-5),polar(2.11+j*1.26,17,-3),2.9,j)
   return
 }
 if(art){
    for(let i=0;i<5;i++){
      const a=.4+i*1.22
      leaflet(b,V(0,0,-5),polar(a,19,-2),3.6,i)
    }
 }
 // Hollow centre keeps the date readable throughout the bloom.
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const a=i*1.256+.22*S(i*2)+j*.64
   b.sheet(21,14,(t,v,f)=>{
     const p=2*v-1,turn=a+.07*powS(t)+.17*(1-f),cur=piS(t)
     const len=(10.4+1.08*C(i*2.61+j)-j*2.87),radius=4+t*(2.5+(len-2.5)*f)
     const w=p*(6.92-.74*j)*cur**.55*(.62+.54*t)*(.67+.33*f)
     return polar(turn,radius,j*1.73+len*t*(1-f)+p*p*cur*2.09+.78*C(2*i+t*3)*cur-.64*t*t)
       .add(polar(turn+1.57,w,.32*S(v*5+i)))
   },1,(t,v)=>tone(j?0xf6e6dd:0xe0c2be,.91+.07*t+.02*S(29*v+i)),1,i*1.45)
 }
 b.oval(V(0,0,2.7),[7.28,7.03,2.6],0xf1e1cd,ink?25:0,0,21)
}
function powS(t){return S(t*P)*C(3*t)}
export function bower(b,art){
 const stem=twig(b,[[-129,-7,-6],[-104,-2,-3],[-71,-7,-3],[-32,-21,-2],[13,-17,-2],[50,-7,-4],[92,-10,-6],[126,2,-6]],1.67,0x9b815d)
 for(let j=0;j<3;j++){
   const x=(j-1)*86
   const root=stem([.092,.394,.729][j])
   const y=root.y
   const tip=f=>V(x-20-(j===0?5.5:5)*f,y+8+f*11,4+3*f)
   b.tube(f=>[root,add(root,3+2*f,6+6*f,2),tip(f)],1.23,0xb09267,0,17,6,j+1)
   for(let i=0;i<2;i++){
     const len=i?31:17
     leaflet(b,root,f=>V(len*(.58+.42*f),i?-5:6,1),i?3.82:3.07,1+i,j+1,true)
   }
   const from=b.pos[0].length
   plum(b,tip(0),V(-.05,.19,1),17.4,'plum',j+1,.034,81+j)
   for(let h=0;h<3;h++){
     const diff=tip(h*.5).sub(tip(0)),p=b.pos[h]
     for(let k=from;k<p.length;k+=3){p[k]+=diff.x;p[k+1]+=diff.y;p[k+2]+=diff.z}
   }
   b.tube(f=>Array.from({length:25},(_,n)=>{
      const t=n/24
      const lift=1-(1-t)**5
      return add(root,51*t*(.03+.97*f),4*(C(5*t)-1)+.8*S(j)*lift,(2-root.z)*lift)
   }),t=>1.32-.71*t,0xdac79e,0,20,6,j+1)
 }
 if(art){
   for(let i=0;i<8;i++){
     const p=stem((i+.41)/8)
     leaflet(b,p,V(12+i*(-1)**i,i%2?-10:-3,-3),3.7,3+i)
   }
   b.tube([stem(.75),[69,-7,-3],[78,-8,-3],[81,-4,-4],[79,-1,-4],[76,-3,-4]],.64,0xc49a67,0,23,4)
 }
}
export function shoot(b,art,ink=false){
 const tissue=ink?1:3
 const p=V(-32,0,0)
 b.tube(f=>[p,add(p,11,5,0),add(p,14+44*f,6*f-2,0)],t=>1.61-1.39*t,0xc1ad7b,0,20,7,1)
 const q=add(p,11,5,0)
 leaflet(b,q,V(43,-2,3),7.31,1.19,1,true,tissue)
 leaflet(b,q,V(28,13,3),5.76,3.85,1,true,tissue)
 leaflet(b,q,V(26,-7,2),4.25,4.3,1,true,tissue)
 if(art)leaflet(b,q,V(5,10,2),3.04,6,1,true,tissue)
}
export function windSprig(b,art){
 // The stems and attachment points stay still. One flower opens per view.
 const stem=twig(b,study===2?[[-8,-41,-4],[-2,-23,-4],[4,3,0],[-1,19,-4],[3,40,-2]]:
  [[-9,-43,-6],[.7,-23,0],[3,-3,-1],[-4,21,-2],[4,39,-4]],1.63,0x987254)
 for(const [i,u] of [.803,.52,.214].entries()){
   const p=stem(u),k=i===1?1:-1
   const tip=add(p,8*k,4.14+i,2.79)
   b.tube([p,add(p,3*k,3.21,1.9),tip],.94,0xaa8d6d,4,9,5)
   plum(b,tip,V(-k*.19,.26,.96),[12.72,13.68,12.44][i],i===1?'plum':'cherry',i+1,.066,98+i)
   if(art){
     leaflet(b,p,V(k*13,-10,-5),3.66,4+i)
     leaflet(b,p,V(-k*17,8-i*2,-5),4.37,2.3*i)
   }
 }
}
// The stem is the still foreground of the sun's path. Each blade has its
// own insertion, roll and arc. Only the sky changes as the disc travels.
export function shade(b,art){
 const stem=twig(b,[[-57,-21,-2],[-38,-19,0],[-12,-24,0],[13,-21,-3],[38,-18,-1],[54,-4,-4]],1.58,0xada37a)
 const foliage=[
  [.072,-58,0,3.37,-2.7,.25],
  [.148,-16,-11.6,4.63,2.76,-.22],
  [.236,-51,-31,4.61,-4.38,-.26],
  [.392,7,-3,3.93,4.47,.55],
  [.536,22,-30,5.53,4.71,-.06],
  [.72,2,-13,3.69,-4.72,-.55],
  [.836,59,12,5.61,5.72,.36],
  [.912,60,-18,4.2,2.81,.26]
 ]
 if(art)foliage.push(
  [.115,-46,12,4.56,-3.81,-.13],
  [.457,-22,-37,3.62,-3.16,.21],[.692,39,-29,3.87,3.03,.24],[.965,60,1,2.36,1.12,.11]
 )
 foliage.forEach(([u,x,y,w,bend,roll],j)=>{
   const p=stem(u)
   const tip=V(x,y,j<8?2+2.41*C(j*2.7):-6)
   const pet=p.clone().lerp(tip,.112)
   const center=leaf(b,pet,tip,w,bend,roll,[0x81967e,0x819a83,0x7d9176,0x9fa988][j%4])
   b.tube([p,pet,center(.08)],t=>.59-.28*t,0x9aa474,4,6,5)
   b.tube([0,.13,.27,.43,.56,.71,.83,.95].map(t=>add(center(t),0,0,.076)),t=>.22-.18*t,0xa3b28d,3,13,4)
 })
}

// Axisymmetric free surface. First pose is a resting bead, the second is
// a full bead hanging from a pinched neck. The third is a detached drop.
export function rainLens(b){
 b.sheet(56,64,(t,v,f)=>{
   const a=TAU*v,h=f===1?9.85:8+40*f,w=f===1?7.5:5.24+5.78*f
   let r,y
   if(f===1||t>=.5){
      r=w*S(P*t)*(f===1?.96-.19*C(P*t):1)
      y=(f===1?h:w*.97)*C(P*t)+(f===1?6.7*Math.max(0,C(P*t))**6:0)
   }else{
      const u=t*2,p=1-u
      r=2.39*p**3+(1.32-2.35*f)*3*p*p*u+w*(3*p*u*u+u**3)
      y=h*p**3+(3*p*p*u)*h*.34+3*p*u*u*w*.87
   }
   return V(r*C(a)+.25*Math.sin(t*3.2),y,r*S(a))
 },6,0xdeeef9,1)
}

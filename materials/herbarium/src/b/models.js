import {raster} from '../raster.js'
import {study} from './inkStudy.js'
import {scroll,datePetals,bower,shoot,windSprig,shade,rainLens} from './extra.js'
import {V,S,C,P,TAU,polar,seed,path,frame,Garden,print} from '../loft.js'
import {twig,leaf,plum,bud} from '../botany.js'
import {eaveWidth,eaveHeight,seam} from './eave.js'
import {maplePoint} from './maple.js'
const pow=Math.pow,abs=Math.abs,piS=t=>Math.max(.00001,S(P*t)),hue=(c,a=1)=>[c>>16&255,c>>8&255,c&255].map(x=>a*x/255)
const add=(p,x,y,z=0)=>p.clone().add(V(x,y,z))
function blade(b,p,to,width,angle=0,n=1,k=1){
 const d=to.clone().sub(p),side=V(-d.y,d.x,0).normalize()
 b.sheet(28,10,(t,v,f)=>{
   const e=v*2-1,arch=piS(t),twist=angle+.61*C(t*3.1+n)+.18*f
   const w=width*e*pow(arch,.76)*(1.24-.58*t+.04*S(14*t+n))
   return p.clone().addScaledVector(d,t).addScaledVector(side,w*C(twist)+width*arch*S(n)+f*width*t*t)
    .add(V(0,-f*t*t*2.3,w*S(twist)+width*(.6*arch+.25*e*e*arch-.23*t*t)))
 },3,0x87a57d,k,n)
}
function bough(b,pos,d=1){
 const stem=twig(b,[add(pos,-41*d,-17,-7),add(pos,-21*d,-10,-5),pos,add(pos,18*d,2,-6),add(pos,34*d,5,-8)],1.53,0x8c704e)
 for(const [u,x,y,r] of [[.24,32,-16,5.4],[.28,-19,16,5],[.61,43,-13,5],[.66,39,19,6.2]]){
   blade(b,stem(u),add(pos,x*d,y,-8),r,.55,u*15)
 }
 return stem
}
function floweringBough(b,origin,u,base,axis,r,key,opening,seed){
 const joint=bough(b,origin)(u)
 const cup=base.clone().addScaledVector(axis.clone().normalize(),-r*.24)
 b.tube([joint,joint.clone().lerp(cup,.5).add(V(-r*.09,1,0)),cup],t=>r*(.057-.025*t),0x788453,4,16,7)
 plum(b,base,axis,r,'plum',key,opening,seed)
}
function butterfly(b,art){
 if(art){
   floweringBough(b,V(1,-9,-16),.19,V(-27,-15,-10),V(-.42,.52,.75),13,2,.35,929)
 }
 const dark=0x3d4247,light=0xdde5d7
 for(const side of [-1,1]){
  for(const fore of [false,true]){
   const edge=path((fore?[[1,9],[12,21],[25,28],[42,32],[46,29],[44,17],[39,8],[34,1],[16,-6],[3,-3]]:[[1,-3],[25,1],[31,-6],[30,-15],[26,-22],[16,-29],[9,-27],[2,-17],[0,-7]]))
   const root=V(1,fore?6:0,fore?1.7:-.2)
   const at=(t,v,f)=>{
    const point=edge.getPoint(v),z=.9*S(v*P*8.04+t*.92)*t+t*t*(fore?-1:2.8)
    const x=root.x+(point.x-root.x)*t+S(v*TAU*9.5)*.41*t**7
    const y=root.y+(point.y-root.y)*t-.7*C(50*v)*t**8
    const a=(fore?1.32:1.23)-f*(fore?1.19:1.17)+.085*side+.12*S(4*v+t)
    // The lower pair spreads under the forewings. Leave a cleft below
    // the abdomen so each side opens like a gate around the greeting.
    const dx=fore?0:f*f*t*6*pow(piS(v),2)
    const dy=fore?0:f*t*4*pow(piS(v),2)
    return V(side*(C(a)*x-S(a)*z+dx)+.01*side,y+.046*t*side*point.x+dy,root.z+S(a)*x+C(a)*z)
   }
   b.sheet(39,86,at,0,(t,v)=>{
     const n=.87+.09*S(33*t+72*v)+.13*C(20*v-7*t)+.055*C(171*v)*S(94*t)
     const rim=.803+(fore?.044:.086)*S(38*v+1.23)+.023*C(v*33+t)
     const ink=t>rim||t<.11||v<.048||v>.943
     return hue(ink?0x1d2938:fore?0x5997b7:0x467491,n*(.82+.48*t))
   },1,fore?2:1)
   for(let j=1;j<13;j++){
     const end=j/14+.035,rootV=.34+.11*C(j*3)
     b.tube(f=>Array.from({length:11},(_,i)=>{
        const u=i*.1
        return at(u,rootV+(end-rootV)*pow(u,.72),f).add(V(0,0,.19))
     }),t=>.36-.22*t,0x222738,0,12,4,1)
     if(j%2===0||fore&&j<5)b.oval(f=>at(.9,end,f).add(V(0,0,.34)),[.72,.52,.34],light,0,1,5)
   }
   b.tube(f=>Array.from({length:25},(_,i)=>at(.986,i/24,f)),.33,0x899aaa,0,32,4,1)
  }
  b.tube(f=>[[0,11,3],[side*2.5,17,3],[side*(7+f),23,7],[side*9.1,25.5+f,8]],.46,dark,0,13,5,1)
  b.oval(f=>V(side*9.1,25.5+f,8),[.59,1.19,.53],0xceb398,0,1,7,-side*.46)
  for(let i=0;i<3;i++)b.tube([[0,6-i*2,0],[side*(3+i),7-i*3.5,-3],[side*(8+i),5-i*6,-8]],.38,dark,0,8,4)
 }
 b.oval(V(0,4,3),[2.49,5.25,2.6],dark,0,0,17)
 for(let i=0;i<9;i++)b.oval(V(0,-1-i*1.96,2.4-i*.15),[1.93-.11*i,1.94,1.48],i%2?0x3b4c5d:0x495963,0,0,9)
 b.oval(V(0,10,4),[2.1,2.26,2.2],0x3f4851,0,0,12)
}
function magnolia(b,art){
 const o=V(-1,-9,0),axis=V(.13,.68,.74).normalize(),q=frame(axis)
 const at=(a,r,h)=>polar(a,r,h).applyQuaternion(q).add(o)
 if(art){
   const stem=twig(b,[[-43,-52,-18],[-31,-42,-13],[-12,-30,-9],[-3,-21,-4],o],3.35,0x846552)
   const tip=V(-44,-13,-23)
   b.tube([stem(.29),[-42,-30,-18],tip],1.43,0x987451)
   bud(b,tip,V(-.24,.85,.36),6.14,0xf7e7dc)
   // The leaf blade, its midrib and both petioles are on the stem side
   // of the receptacle plane. Their curvature never enters a tepal.
   for(const [j,sgn] of [[0,-1],[1,1]]){
     const start=stem(j?.54:.39),end=j?V(45,-38,-15):V(-50,-20,-12)
     const base=add(start,sgn*7,-1,-2)
     b.tube([start,add(start,sgn*3,-1.3,-.15),base],1.02,0x8c7456)
     const vein=(u,x,f)=>{
       const d=end.clone().sub(base),mid=piS(u)
       const side=V(-d.y,d.x,0).normalize()
       const w=x*mid**.75*(j?9.4:6.73)*(1.18-.32*u)
       const p=base.clone().addScaledVector(d,u).addScaledVector(side,.76*w)
       p.y+=mid*(j?4.4:1.82)-2.2*f*u*u
       p.z+=mid*(4+1.33*x*x)+w*(.58+.15*S(5*u+j))
       const whorl=p.clone().sub(o).dot(axis)
       return p.addScaledVector(axis,-Math.max(0,whorl+9.4))
     }
     b.sheet(34,14,(u,v,f)=>vein(u,v*2-1,f),3,(u,v)=>hue(0x80a078,.86+.18*u+.055*S(v*6+2*u)),1,j)
     b.tube(f=>Array.from({length:16},(_,i)=>add(vein(i/15,0,f),0,0,.22)),t=>.39-.29*t,0xb5b47a,0,18,5,1)
   }
 }else b.tube([[-5,-24,-7],[-2,-18,-3],o],2.2,0xb99d72)
 b.oval(at(0,0,13),[3.44,7.2,3.32],0x9a884d,0,0,18,-.14)
 for(let i=0;i<68;i++){
   const a=i*2.39998,h=i/68,r=3.1+2.3*S(P*h)
   b.tube([at(a,2,5+h*12),at(a,r,8+h*10),at(a,r+.25,10+h*10)],.54,h<.58?0xb46545:0xf7c983,0,6,4)
   b.oval(at(a,r+.25,10+h*10),[.56,.61,.73],h<.55?0xb77e51:0xebae6c,0,0,4)
 }
 const star=study===2,cup=study===3,count=star?5:3
 for(let j=0;j<3;j++)for(let i=0;i<count;i++){
   const k=i+j*count,a=-.38+TAU/count*i+(star?.61:1.04)*j+.092*S(k*4),L=54-2.61*j+2.42*S(k*1.74)
   b.sheet(44,24,(u,v,f)=>{
     const x=2*v-1,t=.5-.5*C(P*u),soft=piS(t)
     const width=((star?11.5:cup?22:study?19.2:20.65)-1.33*j)*soft**(star?.77:.56)*(.55+.81*t)
     const aperture=(cup?1.04-.26*j:star?1.32-.22*j:study?1.255-.296*j:1.18-.267*j)+.091*C(k*2)+.03*S(a+6*t)
     const beta=aperture*(.78+.248*f)+.38*(.37-t)+(.043*x+.063*x*x)*soft**.6+(cup?.02:study?.194:.172)*t**4
     const turn=a+.128*t*S(k*3.53)+.06*t*C(k+t*6)
     const fold=width*(.33*x*x+.061*x*C(k+5*t)+.024*S(8*x+5*t+k))-.92*soft
     const curl=t**6*(1.29*C(k)+.71*S(x*5)*soft**.61)
     const r=(2.4-j*.53)+L*t*S(beta)+4.9*soft-fold*C(beta)+.45*curl
     const h=L*t*C(beta)+j*.23+fold*S(beta)-curl
     const p=at(turn,r,h).add(polar(turn+P/2,width*x*(1+.07*S(10*t+k)),0).applyQuaternion(q))
     return p
   },1,(t,v)=>hue(0xfffcf5,.88+.095*t+.021*C(v*13+k)),1,k)
 }
 for(let i=0;i<4;i++){
   const a=i*1.57
   b.sheet(15,7,(u,v)=>at(a+.92*(v-.5),1+7*P*.4*u,-6+11*u-S(3*u)*abs(v-.5)),4,0x978459)
 }
}
function maple(b,art){
 const center=V(-2,-28,1)
 const scale=36
 const transform=p=>p.sub(maplePoint(7,0,0)).multiplyScalar(scale).multiply(V(-1,-1,1)).add(center)
 const stalk=art?bough(b,V(-1,-28,-14))(.12):V(-35,-45,-17)
 b.tube([stalk,[-14,-41,-9],center],1.05,0xc77b42,0,21,7)
 for(let j=1;j<14;j+=2){
   const pos=(t,x)=>transform(maplePoint(j,x,t))
   b.sheet(29,90,(u,v)=>pos(u,v*2-1),0,(u,v)=>hue(j===7?0xd94b34:0xc34a3b,.69+.32*S(P*u)+.11*C(5*v+2*u+j)+.06*S(v*32+u*9)))
   b.tube(Array.from({length:15},(_,k)=>pos(k/14,0).add(V(0,0,.15))),t=>.42-.32*t,0xf4995f,0,23,5)
   for(const sign of [-1,1])for(let i=0;i<9;i++){
    const v=(i+.4)/10,u=.97-v*.9
    b.tube([pos(u,0),pos((u+1)/2,v*sign*.48),pos(1,v*sign)].map(p=>p.add(V(0,0,.17))),t=>.158-.11*t,0xf48c6a,0,8,4)
   }
 }
}
function lance(b,p,dx,dy,dz,width,j){
  const tilt=.21*S(j),d=V(dx,dy,0),side=V(-dy,dx,0).normalize()
  b.sheet(28,7,(t,v,f)=>{
     const bend=piS(t),e=2*v-1,w=width*(1.31-.81*t)*e*bend**.68
     const a=p.clone().addScaledVector(d,t).addScaledVector(side,w*C(tilt+t*.74+j*.21))
     a.x+=.13*dx*bend+1.5*f*t*t
     a.y+=abs(dx+dy*.28)*.21*bend-(1.7+2.6*f)*t*t
     a.z+=dz*t+w*S(tilt+t+.17*j)+.53*abs(e)*bend-1.31*bend
     return a
  },3,0x768d6b,1,j)
}
function bamboo(b,art){
 const chain=[[-75,-23,-8],[-42,-5,-4],[-7,13,-2],[26,24,0],[68,31,2]]
 const stem=twig(b,chain,1.31)
 for(const [n,u] of [.23,.5,.76].entries()){
   const p=stem(u),q=add(p,17,11+n*.63,2),r=add(p,20,-9,-1)
   b.tube([p,add(p,6,7,1),q],.69,0x8a8368)
   b.tube([p,add(p,11,-2,-2),r],.69,0x8a8368)
   for(const [a,dx,dy] of [[q,20,10],[q,31,-3],[r,24,-31],[r,6,-40],[r,-8,-34]]){
     lance(b,a,dx-n*2,dy+n*2,4*S(n+dy),2.81+.62*C(dx),n*3+dy)
   }
 }
 if(art){
   const p=stem(.31)
   for(let i=0;i<4;i++)lance(b,p,-14+i*10,-26-9*S(i*2),-8,2.53,3-i)
 }
}
function pinecone(b,art,etched=false){
 if(art){
   b.tube([[-52,46,-26],[-23,35,-10],[0,29,0],[27,36,-2],[53,39,-5]],2.3,0xa5855d)
   for(const [x,y,z,d,n,start] of [[-35,40,-17,-1,8,-.56],[-20,34,-9,-1,13,-.28],[17,33,-2,1,12,-.18],[33,37,-4,1,9,-.58]]){
     const p=V(x,y,z)
     for(let i=0;i<n;i++){
       const a=start+.87*i/n+.17*S(2*i+x),len=14+9*C(4*i+y)+6*S(2*i)+5
       const dx=d*len*(.41-a),dy=-len*(.84+.21*a),dz=7*S(i*2.4)
       b.tube(f=>[p,add(p,.44*dx+d*(2+S(i)),.41*dy,.38*dz),add(p,dx-d*f*2,dy-2*f,dz)],t=>.55-.46*t,[0x719077,0x55796a,0x719784][i%3],0,10,5,1)
     }
   }
 }
 b.oval(V(0,1,0),[12,28,12],0x815534,0,0,14)
 for(let i=0;i<58;i++){
   const a=2.4*i+.075*S(i*4),z=28-i*.92,width=11.8*piS((i+5)/67)**.62,h=18+2*C(i*.48)+1.8*S(3*i)
   const at=(t,x,f)=>{
     const radius=(8.8+9.8*t+(8.7*f+.9)*t*t+2.46*S(P*t)+1.57*C(i))*piS((i+9)/76)**.56
     const delta=x*width*piS(t)**.39*(.46+.66*t)
     return V(radius*C(a)+delta*S(a),z-h*t+9*f*t*t+1.65*x*x+2.27*S(t*P),radius*S(a)-delta*C(a))
   }
   b.sheet(14,8,(t,v,f)=>at(t,2*v-1,f),0,(t,v)=>hue(i%3?0xb88667:0xad8364,.32+.81*t-.17*abs(v*2-1)+.11*S(14*v+i)+.1*C(31*v+S(i))),1,etched?i+1:i)
   b.oval(f=>at(.82,0,f),[1.2,1.2,1.18],0xe0bc7c,0,1,6)
 }
}
// The seed turns around the shoulder of its thin, cupped wing. The nut
// stays at one end as the wing rolls out of a scale and catches the air.
function pineSeed(b){
 const vane=(t,v,f)=>{
   const q=2*v-1,arch=piS(t),spread=5.4*arch**.57*(.61+.67*t)
   const roll=.68-.93*f+.25*C(5*t)
   const side=q*spread
   return V(-7+18.6*t-.39*side, -4+11*t+1.63*arch+side*C(roll),-.5+side*S(roll)+arch*(1.3-q*q)+2.8*f*t*t)
 }
 b.sheet(28,14,vane,0,(t,v)=>hue(0xffe9bc,.89+.23*t-.21*abs(v*2-1)+.047*S(61*v+4*t)),1)
 for(const seam of [.08,.29,.51,.75,.96]){
  b.tube(f=>[0,.14,.38,.63,.81,1].map(t=>add(vane(t,seam,f),0,0,.12)),t=>(seam<.1||seam>.9?.31:.22)*(1-.57*t),0xbc9159,0,16,4,1)
 }
 b.oval(V(-7,-4,1.32),[5.28,3.38,2.89],(t,v)=>hue(0xc88b52,.83+.1*C(18*v)-.25*t),0,0,15,.56)
 b.tube([[-11,-6,2],[-8,-4.8,4.15],[-5,-3,4],[-2.5,-1.1,2.2]],.32,0xe8c38f)
}
function star(b,art){
 if(art){
   for(let i=0;i<7;i++)blade(b,V(-7,-38,-17),V(-40+i*10,17*C(i*3.8)-4,-8),2.16,.3,i)
 }
 // A flexible abdomen hangs under the elytra. The two light organs
 // are actual segments, shaded in the same draw as the rest of the beetle.
 b.oval(V(0,4,0),[6.7,10,5.5],0x50483d,0,0,14)
 for(let i=0;i<7;i++){
   const r=6.94-3.22*(i/6)**2
   b.oval(V(0,1-i*2.98,0),[r,i>=4?3.46:2.8,r*.85],i>=4&&i<=5?0xffe5a0:0x665a4a,i>=4&&i<=5?29:0,i>=4&&i<=5?1:0,12)
 }
 b.oval(V(0,15,1),[4.86,4.36,4.6],0x352f27,0,0,12)
 b.oval(V(0,11,2.1),[7.7,6.6,4.54],(t,v)=>hue(abs(C(TAU*v))*piS(t)>.48?0xcf8044:0x513e30,.95+.13*C(11*t)),0,0,18)
 for(const side of [-1,1]){
   b.oval(V(side*3.63,16,2.57),[1.89,2.34,1.81],0x282d33,0,0,10)
   b.tube(f=>[[side*2,17,2],[4*side,22,2],[side*(10+f*3),26+side*2,3],[side*(15+f*3),25+side*2,4]],t=>.76-.38*t,0xc4ac7b,0,13,5,1)
   for(let j=0;j<3;j++){
     const y=8.4-j*4.6
     b.tube(f=>[[4*side,y,0],[side*9,y+2,-1],[side*(13+j),y+9-j*7.4,-3],[side*(15+j+2*f),y+9-j*9+side*1.6,-5]],t=>1.05-.58*t,0xa57d53,0,12,6,1)
   }
   // Rear fan and hard cover rotate about separate shoulders.
   for(let lid=0;lid<2;lid++){
     const at=(t,v,f)=>{
       const a=f*(lid?.69:1.19)+.09*side*f,q=(v-.5)*2
       const w=(lid?3.83:6.46)*piS(t)**.51
       const h=t*(lid?22:31),r=(lid?3.6:1.7)+q*w
       return V(side*(C(a)*r+S(a)*h),8.9+S(a)*r-C(a)*h,(lid?5.7:2.35)+(lid?2.4:1.2)*piS(t)*(1-q*q)+t*t*f*side)
     }
     b.sheet(28,14,at,0,(t,v)=>hue(lid?0x5e5647:0xbdba8c,.72+.16*C(13*v)+.16*S(44*v+3*t)+.25*t),1)
     for(const v of (lid?[0,.93]:[0,.29,.46,.66,.91]))b.tube(f=>[0,.22,.52,.83,.98].map(t=>at(t,v,f).add(V(0,0,.19))),lid?.39:.27,lid?0xc0975f:0xe8d6a2,0,12,4,1)
   }
 }
}
function blossom(b,art){
 const base=V(0,-1,0),axis=V(.17,.26,.96)
 if(art)floweringBough(b,V(0,-18,-20),.46,base,axis,31,1,.013,282)
 else plum(b,base,axis,31,'plum',1,.013,282)
}
function fruit(b,art){
 const joint=V(0,25,-7)
 if(art){
   const branch=bough(b,V(0,13,-18))
   b.tube([branch(.44),V(-4,21,-11),joint],1.25,0x8c704e)
 }
 for(const d of [-1,1]){
   const p=V(d*13,d*4-7,d*11)
   b.tube([joint,V(10*d,12,-3),p],1.2,0x9e8344)
   b.oval(p,[13,14.5,13],(t,v)=>hue(d>0?0xbe6749:0xa14a41,.8+.35*t+.08*C(34*v)*S(7*t)),0,0,23,.09*d)
 }
 blade(b,joint,V(39,12,0),7,.36,2)
}
function spider(b){
 const amber=0xb68a60
 b.oval(V(0,-6.1,3),[6.8,8.4,5.4],(t,v)=>hue(0x97705a,.8+.22*S(26*v+t*3)),0,0,19)
 b.oval(V(0,-6.4,7.84),[1.31,5,.64],0xd9c08a,0,0,10)
 b.oval(V(0,3,3),[4.8,5.5,4.7],0xb28969,0,0,15)
 for(const sign of [-1,1]){
   for(let j=0;j<4;j++){
     const x=(1.86+1.4*S(j)),y=-2.8-2.25*j
     b.oval(V(sign*x,y,7.46),[1.84,.66,.53],0xe2c489,0,0,7,sign*.52)
   }
   for(let i=0;i<4;i++){
     // Alternating tetrapods, raised heel on the forward half-stride.
     const key=(i+(sign<0?1:0))%2+1
     const step=(f)=>5.41*(f-.5)
     const joint=f=>V(sign*(10.1+2.7*C(i*1.7)),10.7-i*6.28+step(f)*.58,7.82)
     const ankle=f=>V(sign*(17.8+2.16*S(i*2.7)),12-i*7.95+step(f),2.33)
     const foot=f=>V(sign*(18.9+2.92*C(i+1)),16.67-i*10.87+step(f),-.51)
     b.tube(f=>[[0,4.54-i*1.7,2.32],joint(f),ankle(f),foot(f)],t=>1.22-.65*t,(t,v)=>hue(amber,.88+.18*C(t*27)),0,17,7,key)
     b.oval(joint,[1.26,1.12,.97],0xf1c886,0,key,6)
     b.oval(ankle,[.87,.86,.77],0x5e4337,0,key,4)
   }
   for(let j=0;j<3;j++)b.oval(V(sign*(1.22+j*1.04),6.3-.83*j,6.52),[.91,.94,.85],0x262222,0,0,7)
   b.tube([[1.3*sign,6,4],[sign*3,8.9,4],[sign*2,10,2]],.9,0x85563a,0,9,6)
 }
}
function rushes(b,art){nest(b,art,true)}
function nest(b,art,rush=false){
 const rnd=seed(rush?218:273)
 if(art){
   const support=rush?twig(b,[[-21,-6,-41],[-15,-15,-34],[2,-16,-29],[21,-14,-32]],1.24,0x808952):bough(b,V(0,-15,-31))
   if(rush)for(let i=0;i<7;i++)lance(b,support(0),27+i*7,16-4*i,-6,2.2,i)
   blade(b,support(.8),V(rush?21:39,rush?19:25,-38),8,.37,1)
   blade(b,support(.31),V(-37,rush?25:18,-39),6,-.19,4)
 }
 // Woven cup. From above the near lip occludes the letter and rear plaits.
 b.sheet(22,74,(u,v,f)=>{
   const a=TAU*v,r=(rush?34:30)*Math.sqrt(u)*(.96+.018*C(5*a))
   const y=(rush?-15:-18)+(rush?21:24)*u**1.45
   return V(r*C(a),y-.29*r*S(a)+1.17*C(6*a)-3.2*f,r*S(a))
 },0,(u,v)=>hue(rush?0x726552:0x5d4130,.39+.31*u+.14*C(v*67+u*19)),1)
 for(let n=0;n<55;n++){
   const level=rnd(),radius=(rush?33:28)*(.33+.64*level),phase=rnd()*TAU
   const span=.81+1.85*rnd()
   const stalk=Array.from({length:12},(_,j)=>{
     const a=phase+j/11*span
     const r=radius+1.34*S(5*a+n)+.9*C(n*.14+2*a)
     return V(r*C(a),-10+15*level**2-.27*r*S(a)+1.1*C(7*a+phase)+.49*S(n+a*12),r*S(a))
   })
   b.tube(f=>stalk.map(p=>add(p,0,-3.2*f,0)),t=>.24+.38*piS(t),rush?0xb69f76:0x967345,0,13,5,1)
 }
 for(let j=0;j<23;j++){
   const a=j*TAU/23
   const along=(t,v,f)=>{
     const theta=a+.57*t+.021*S(5*t+j),r=(rush?38:34)*Math.sqrt(t)*(.87+.022*C(5*theta))+.52*C(t*58)+.6
     const y=(rush?-15:-18)+(rush?24:28)*t**1.7-.29*r*S(theta)-f*3.2
     return V(r*C(theta),y,r*S(theta))
   }
   b.tube(f=>Array.from({length:12},(_,i)=>along((i+1)/12,0,f)),.38+.26*rnd(),j%2?0x957b56:0xb19668,0,14,5,1)
 }
 for(let i=0;i<111;i++){
   const theta=TAU*rnd(),span=1.71+2.48*rnd(),h=(rush?-14:-18)+rnd()*(rush?23:28)
   const radius=(rush?35:31)+2.15*S(i)+h*(rush?.54:.39)
   const ps=Array.from({length:11},(_,j)=>{
     const a=theta+span*j/10,r=radius+1.74*S(3*a+7*i)
     return V(r*C(a),h-.26*r*S(a)+(rush?.88:1.52)*S(a*6.6+i)+.91*C(13*a+i),r*S(a))
   })
   b.tube(f=>ps.map((p,j)=>p.clone().add(V(2.51*f*p.x/32*S(P*j/10),-3.2*f,0))),.23+(rush?.66:.87)*rnd(),(rush?[0xbcaf91,0xa89b81,0xddcbb0,0x877855]:[0xb39169,0x9d8056,0xc8af76,0x87725a])[i%4],0,22,6,1)
 }
}
function breeze(b,art){
 const joint=V(-24,-9,0)
 if(art)b.tube([bough(b,V(-2,-16,-17))(.24),V(-26,-15,-9),joint],1.24,0x718064)
 for(let i=0;i<3;i++)blade(b,joint,V(39-11*i,17-22*i,8*i-8),9.1-i,.6-i*.43,i*.52+1)
}
function vine(b,art){
 const tendril=[[-147,-2,-3],[-118,-11,-2],[-83,-6,0],[-49,-11,2],[-14,-8,1],[16,-2,-2],[53,-8,-5],[92,-9,1],[132,-1,0],[145,8,3]]
 const stem=twig(b,tendril,1.3,0x94735b)
 for(let i=0;i<3;i++){
   const root=stem([.22,.5,.78][i]),q=V((i-1)*100,6,4)
   b.tube([root,q],.84,0x9a7d5d)
   plum(b,q,V(.17,-.23,.99),22,'plum',i+1,.025,37+i)
 }
 if(art){
   for(let i=0;i<6;i++){
     const p=stem(.09+i*.16)
     if(i===1||i===3||i===5)blade(b,p,add(p,-18,-12,-5),4.2,.37,i)
     else blade(b,p,add(p,14,12,-6),4.2,.37,i)
   }
   b.tube([stem(.36),[-29,6,-3],[-31,22,-2],[-48,24,-4],[-49,18,-5],[-43,13,-6],[-37,18,-8]],.88,0x7e8361)
 }
}
function cane(b,art){
 const x=k=>-7+1.1*C(2*k)-.54*k
 const tip=V(x(3.2),58+9,-1)
 b.oval(tip,[3.37,1.59,3.74],0xb8b475,0,0,13,.21)
 b.oval(add(tip,0,.63,1),[2.2,.61,1.87],0x676449,0,0,13,.21)
 for(let i=0;i<4;i++){
  const y=-69+i*34,head=y+25
  const r=3.8-i*.32
  b.tube([[x(i-.8),y,-2],[x(i)-.4*S(i),y+14,-3],[x(i),head,-1],[x(i+.2),y+34,-1]],
   t=>r*(1-.13*S(t*P)+.12*C(7*t)),(t,v)=>hue(i%2?0x819468:0x81966f,.86+.13*C(4*t)+.085*S(134*v)),0,31,16)
  for(let j=0;j<2;j++)b.oval(V(x(i),head+j*1.68,-1),[r+1,.93,r+.56],j?0x8a805e:0xc3bd95,0,0,12,.24*S(i))
  const p=V(x(i)+1,head,2)
  b.tube([p,add(p,6,4),add(p,15,5),add(p,28,8)],t=>1.47-t*1.1,0x9d906c,0,15,7)
  if(art){
    const u=V(x(i),head,-3)
    lance(b,u,-14,-12,-1,2.53,i)
    lance(b,u,-6,-21,-2,2.31,i+3)
    lance(b,add(p,12,4),10,7,0,2.17,4-i)
  }
 }
}
function canopy(b,art){
 const p=V(-9,-13,-8)
 if(art)bough(b,p)
 for(let i=0;i<(art?7:3);i++){
   blade(b,p,add(p,37*S(1.28*i-1.38),27+17*C(.95*i),-8+i),7,.51-i*.17,i)
 }
}
function eave(b,art){
 const range=art?4:3
 for(let j=-range;j<=range;j++){
   const i=j+4,a=seam(j),d=seam(j+1)
   const rise=5.41+1.54*S(i*2.18)-.69*C(i)
   const lip=1.12+.37*S(i*2.64)
   const at=(t,v)=>{
     const q=.5+.5*C(P*v),arch=piS(v),w=a.x*(1-q)+d.x*q
     const chip=i===1||i===6?-.97*Math.exp(-((v-.35)**2)*281)*Math.exp(-27*t):0
     return V(w+t*(1.27*C(i*2)-w*.036),
       (a.y*(1-q)+d.y*q+rise*arch+.43*S(v*17+i*.77)*arch)*(1-.48*t)+8.6*t+6.9*t*t+chip,
       a.z*(1-q)+d.z*q-(23+t*C(2*i))*t-.49*C(7*v+3*i))
   }
   b.sheet(6,37,(t,v)=>at(0,v).add(V(0,-t*(1.3+lip+.43*C(4*v)),.46*S(P*t)-.83*t)),0,(t,v)=>hue(0x73818b,.94-.45*t+.08*S(47*v+i)))
   b.sheet(32,36,at,0,(t,v)=>hue(i%2?0x839ba8:0x98a7ac,.85+.11*C(4*v+i)+.063*S(t*73+C(v*33)+4*i)+.07*C(v*39+t*3)+.13*S(i*1.83)))
   b.tube(Array.from({length:22},(_,k)=>at(0,k/21)),v=>lip+.13*S(11*v+2*i),v=>hue(0xc9d2d3,.84+.12*S(i*2+v*6)),0,24,8)
   b.tube(Array.from({length:20},(_,k)=>at(.63+.11*S(i*3.32),k/19)),.44+.19*S(i*2),0x9fb0ba,0,21,6)
   if(j!==-range){
     b.tube([at(0,1),at(.36,1),at(.73,1),at(1,1)],1.21+.26*S(i*2.32),0x96a6ae,0,21,8)
     b.oval(at(0,1),[1.47,1.63+.56*S(i*4),1.26],0xadbcc3)
   }
 }
 if(art){
   const p=V(37,20,13),q=V(68,24,12)
   b.tube([[14,6,-53],[24,13,-36],[28,16,0],p,[53,22,13],q,[84,20,11]],t=>1.42-.89*t,0x968158)
   b.tube([p,[43,25,12],[53,29,14]],.81,0xa38a67)
   for(const [root,x,y,j] of [[p,-8,-15,1],[p,12,-15,4],[q,12,-29,3],[q,-4,-22,6],[q,19,-13,9],[V(53,29,14),17,-8,3],[V(53,29,14),-8,-21,8]]){
     lance(b,root,x,y,2+j,3.35,j)
   }
 }
}
export const models={scroll,datePetals,bower,shoot,windSprig,shade,rainLens,butterfly,magnolia,maple,bamboo,pinecone,pineSeed,star,blossom,fruit,spider,nest,rushes,breeze,vine,cane,canopy,eave}
export const dims={
 pineSeed:[30,26],
 scroll:[252,145],datePetals:[38,38],bower:[266,96],shoot:[82,36],windSprig:[58,94],shade:[128,90],rainLens:[28,66],
 butterfly:[112,78],magnolia:[123,116],maple:[121,102],bamboo:[162,122],pinecone:[109,103],star:[98,89],blossom:[112,79],fruit:[112,79],spider:[54,51],nest:[110,78],rushes:[110,78],breeze:[109,77],vine:[300,65],cane:[52,144],canopy:[112,79],eave:[eaveWidth,eaveHeight]
}
const cache=new Map()
// A still frame cannot follow an arbitrary drag angle, a reversed stride
// or a half-open flower. In a browser without WebGL, raster the same mesh.
const liveFallback=new WeakMap(),manual=new Set(['magnolia','scroll','spider','windSprig','pineSeed'])
function drawLive(c,g,w,values,night,angle){
 let rig=liveFallback.get(c)
 if(!rig||g.index!==rig.g.index){
   const bone={array:new Uint8Array(g.attributes.position.count)}
   rig={w,g:{index:g.index,attributes:{...g.attributes,bone}},data:new Float32Array(28)}
   for(const k of [0,5,10,15])rig.data[k]=1
   liveFallback.set(c,rig)
 }
 rig.data.set(values,16)
 raster(rig,c,night,angle)
 c.dataset.bDraw='software'
}
export function render(c,id,art,night,values,angle=0,shade=1,mono=false){
 // The engraving shader reserves seed 0 for the branch and needles.
 const etched=mono&&id==='pinecone',shootInk=mono&&id==='shoot',dayInk=mono&&id==='datePetals',key=id+Number(art)+(etched||shootInk||dayInk?'-ink':'')
 if(!cache.has(key)){
  const geo=new Garden()
  if(etched)pinecone(geo,art,true)
  else if(shootInk||dayInk)models[id](geo,art,true)
  else models[id](geo,art)
  const g=geo.geometry()
  g.userData.dense=id==='butterfly'
  g.userData.kind=etched?74:dayInk?8:id==='rainLens'?71:id==='magnolia'?3:id==='blossom'||id==='vine'||id==='bower'||id==='windSprig'||shootInk?4:id==='bamboo'?9:12
  cache.set(key,g)
 }
 const [w,h]=dims[id],f=values[0]
 const g=cache.get(key),poses=[0,f,values[1]??f,values[2]??f]
 if(dayInk&&liveFallback.has(c))return dateSilhouette()
 function dateSilhouette(){
   drawLive(c,g,w,poses,night,angle)
   const ctx=c.getContext('2d')
   ctx.save();ctx.globalCompositeOperation='source-in';ctx.fillStyle=night?'#f6f8fa':'#151c20'
   ctx.fillRect(0,0,c.width,c.height);ctx.restore()
 }
 if(manual.has(id)&&liveFallback.has(c))return drawLive(c,g,w,poses,night,angle)
 try{
   print(g,w,h,c,poses,values[3]||0,values[4]||0,night||id==='magnolia',false,angle,shade,mono?(night?1:-1):0)
   if(manual.has(id))c.dataset.bDraw='webgl'
 }catch(error){
   if(dayInk)return dateSilhouette()
   if(!manual.has(id))throw error
   drawLive(c,g,w,poses,night,angle)
 }
}

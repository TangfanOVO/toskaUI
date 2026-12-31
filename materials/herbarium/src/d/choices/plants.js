import {C,S,P,TAU,polar,V,seed} from '../../loft.js'
import {bud,leaf} from '../../botany.js'
const {min,max,abs,exp}=Math
const sat=t=>min(1,max(0,t))
const curl=t=>max(.00001,S(t*P))
const soft=t=>{t=sat(t);return t*t*(3-2*t)}
const tint=(color,k)=>[color>>16&255,color>>8&255,color&255].map(c=>k*c/255)

// The corolla turns back as it opens. Five smaller waxy lobes of the
// corona stand clear above it. Each flower has a slightly different twist.
export function hoya(b,i){
 // A fused tube closes the five lobes underneath the corona.
 b.sheet(21,40,(t,u,f)=>{
   const a=u*TAU
   return polar(a,(.6+3.99*S(P*t)**.66)*(1-.37*f),-1.6+t*(8.35-6.02*f))
 },1,0xf7dfd1,1)
 b.oval(V(0,0,-1),[2.2,2.2,1.08],0x769267,3)
 for(let j=0;j<5;j++){
   const a=j*TAU/5+.46+.03*S(j*5+i)
   const axis=polar(a,1),lat=polar(a+P*.5,1)
   b.sheet(21,16,(t,u,f)=>{
     const x=2*u-1,open=f*(1+.11*S(i+4.2*j)*(1-f))
     const flare=soft((t-.46)/.54)
     const reach=(1-open)*S(t*P*.93+.16)*4.98+open*t*(12.2+.42*C(j*2+i))
     const d=.58+reach*(1-.075*x*x)
     const w=x*(.21+curl(t)**.98*(3.48+1.14*open))
     const z=(1-open)*t*6.92+(1.73*curl(t)+.81*x*x-2.77*flare)*open
     return axis.clone().multiplyScalar(d).addScaledVector(lat,w+.26*S(t*6+i)*t).add(V(0,0,z))
   },1,(t,u)=>tint(0xffd9d0,.97+.03*C(13*u)+.04*t),1,j)
   b.sheet(15,11,(t,u,f)=>{
     const x=2*u-1,q=polar(a+P/5,.32+t*(.76+5.9*f),1.97+1.6*t+1.47*curl(t))
     q.z+=.51*(1-x*x)*curl(t)+1.46*(1-f)*t
     return q.add(polar(a+.7*P,x*curl(t)**.8*(.44+1.04*f)))
   },0,(t,u)=>tint(t>.45?0xfff7df:0xb95a4c,.91+.11*S(t*P)),1)
 }
 b.oval(f=>V(0,0,4.27+1.58*f),[1.75,1.75,.95],0x9d4946,0,1,9)
 b.oval(f=>V(0,0,4.94+1.66*f),[.81,.81,.73],0xf9c572,0,1,7)
}
function strand(b){
 // A single curved vine, with the three forks at sampled knots. The flower
 // roots meet the stalk in depth as well as in the product view.
 const knots=[V(14,40,-3),V(19,-5,-3),V(14,-52,-3)]
 b.tube([[21,-66,-4],knots[2],[13,-32,-4],knots[1],[17,17,-4],knots[0],[16,49,-2],[21,57,-3]],t=>1.18-.99*t,0x7a8055,4,50,7)
 for(let i=0;i<3;i++){
   const base=knots[i],y=46*(1-i)
   b.tube([base,[23+i%2*3,y-6,-2],[32,y,-2],[40,y,0]],t=>.82-.32*t,0x7e9165,4,18,6)
   if(i===0)leaf(b,base,V(4,58,-3),4.8,1.4,-.27,0x658b69)
   if(i===2)leaf(b,base,V(7,-30,-2),5.2,2,.1,0x517d63)
  }
}

function radios(rig,q,art){
 if(art)rig.part('stalk',strand,{x:0,y:69})
 q.forEach(([on,h,d],i)=>{
   const open=sat(.028+.948*on+.25*h*(1-on)-.168*d)
   const y=23+46*i,angle=.36*i-.19+.18*(1-open)
   rig.part('flower'+i,b=>hoya(b,i),{x:40,y,emphasis:on,rx:(.13+.19*i)*(1-open)+.08*i,ry:(art?1.17:.49)*(1-open)+(i-1)*.13,
     rz:angle,scale:(1.05+.35*open)*(1-.12*d+.052*h),values:[0,soft(open*1.17)]})
 })
}

// Heart-shaped leaflets sleep along the centre seam. The two halves open
// about that same vein. A chevron of paler cells crosses each half.
export function oxalis(b,i){
 const reach=43.2+1.12*C(4*i),width=19.7+.87*S(i*2)
 const leaf=(t,u,f)=>{
   const x=2*u-1,q=abs(x)
   // Each half follows two cubic arcs, tangent where the shoulder
   // rounds over into the lobe. The two tips meet in a soft notch.
   const k=t<.57?t/.57:(t-.57)/.43,j=1-k
   const bez=(a,b,c,d)=>j*j*j*a+3*j*j*k*b+3*j*k*k*c+k*k*k*d
   const tip=t<.57?bez(0,.29,.43,.69):bez(.69,1.09,1.11,.76)
   const shoulder=t<.57?bez(0,.24,1,1):bez(1,1,.22,0)
   const lobe=reach*(.76*t*(1-q)+q*tip)
   const spread=width*x*shoulder
   const a=(1-f)*1.07+.13+.086*S(t*4+i)
   const side=spread*C(a)
   const along=lobe*(.68+.32*f)+1.94
   const z=(1-f)*lobe*.47+abs(spread)*S(a)+1.75*curl(t)*q+.48*S(i*3+t*8)*t*x
   return V(along,side+.014*lobe*S(t*3.4+i),z)
 }
 b.sheet(37,38,leaf,3,(t,u)=>{
   const x=u*2-1
   const streak=exp(-((t-.61+.163*abs(x))**2)*136)*(1-.54*x*x)
   return tint(i===0||i===3?0x628e69:0x467f65,.8+.2*t+streak*.46+.06*S(23*t+i))
 },1,23+i)
 b.tube(f=>Array.from({length:11},(_,n)=>leaf(.985*n/10,.5,f).add(V(0,0,.24))),t=>.4-.27*t,0xa5b985,0,20,5,1)
}
function group(rig,q,art){
 
 if(art)rig.part('spray',b=>{
   b.tube([[0,0,-1],[-2,-18,-2],[5,-34,-1],[1,-52,0]],1.19,0x82926a,0)
   b.tube([[4,-31,-3],[12,-44,-2],[30,-46,0],[39,-40,0]],.72,0x71845a,4)
   bud(b,V(38,-40,0),V(.7,.2,.61),3.34,0xf8e6d9)
 },{x:53,y:53,z:-4,rz:.02})
 rig.part('pulvinus',b=>b.oval(V(),[3.4,3.4,2.74],0xaeb676),{x:53,y:53,z:3})
 q.forEach(([on,h,d],i)=>{
    const open=sat(.035+.965*on+.21*h*(1-on)-.14*d)
    const angle=[.75,.25,1.25,1.75][i]*P
    const side=(i===0||i===3?1:-1)
    rig.part('blade'+i,b=>oxalis(b,i),{
      x:53,y:53,emphasis:on,rz:angle+.031*C(i*6.8)+side*.052*(1-open),
      ry:.062*(1-open),rx:.08*S(i*2)+.12*d,
      scale:1-.08*d,values:[0,open]
    })
 })
}

// Splayed silk-tree sprays. A curved sheet represents a bundle of
// filaments, so that the fans remain readable in a 46px accordion row.
export function spray(b,index){
 const rng=seed(80+index*321)
 const count=7
 for(let j=0;j<count;j++){
   const a=(j/(count-1)-.5)*2.14+.047*(rng()-.5)
   const span=21+2.64*rng()-.63*abs(a)
   const z=.58*rng()-.29,channel=1+abs(j-2)%3
   const p=(t,u,f)=>{
     const x=2*u-1
     const angle=a*(.11+.89*f)+(.055+.17*a)*t
     const spread=3.23*(.95+.05*C(j))
     const deflection=t*(.64+.36*t)
     const w=x*spread*(.14+.95*deflection)*(.31+.69*f)
     const slit=.35+1.73*Math.exp(-68*x*x)+.52*(1+C(16*x+j))
     const len=(span-(1.54*x*x+slit)*t**4)*t*(.53+.47*f)
     const px=len*S(angle)+w*C(angle)+.35*S(a+t*2)*t
     const py=len*C(angle)-w*S(angle)+.6*curl(t)
     return V(px,py,z*len+.89*curl(t)-(.6*C(6.1*x)+x*x)*t)
   }
   b.sheet(21,26,p,1,(t,u)=>tint(0xe69595,1.21-.25*t+.061*C(21*u)),channel,j)
   // A few separated filaments retain the curved fan at icon scale.
   for(const side of [-1,1]){
     const u=side>0?.76:.21,reach=.10+.09*rng()
     const point=(t,f)=>p(t,u,f).add(V(S(a)*t*t*span*reach*f,C(a)*t*t*span*reach*f,.72*t))
     b.tube(f=>Array.from({length:8},(_,n)=>point(n/7,f)),.29,0xe7afa1,1,10,4,channel)
     b.oval(f=>point(1,f),[.61,.74,.52],0xd3a67b,1,channel,5)
   }
 }
}
export function cup(b){
 // Enclose the roots of all three sepals and the silk bundle at the
 // same pivot. Only the sepal lips curl forward from this socket.
 b.oval(V(),[1.81,1.43,1.6],0x70905a,3,0,10)
 for(let j=-1;j<=1;j++){
   const a=.6*j
   b.sheet(15,12,(t,u,f)=>{
     const x=2*u-1,w=x*(2.84-.2*f)*curl(t)**.72
     const angle=a*(.83+.82*f)
     const length=t*(9-2.8*f)
     return V(length*S(angle)+w*C(angle),-1+length*C(angle)-w*S(angle),2.43*curl(t)+.8*t-abs(j))
   },3,0x739163,1,j+1)
 }
}
function pinna(b){
 const count=3,len=23
 const root=t=>V(len*t,9*t+1.66*curl(t),-t)
 b.tube(Array.from({length:11},(_,i)=>root(i/10)),t=>.76-.51*t,0x698265,0,20,5)
 for(let j=0;j<count;j++)for(const side of [-1,1]){
   const v=(j+.34)/count,base=root(v)
   b.sheet(12,8,(t,u,f)=>{
      const x=(u*2-1)*curl(t)**.67*2.24
      const a=.2+side*(.41+.88*f)
      const r=8.12*(1-.26*v)*t
      return base.clone().add(V(C(a)*r-x*S(a),S(a)*r+x*C(a),1.12*curl(t)+1.24*side*t))
   },3,0x517e5c,1,6+j)
 }
}
function accordion(rig,[[v,h,d]],i,art){
 const f=sat(v+.22*h*(1-v)-.18*d)
 const angle=.065*(i-1)+.12+.2*(1-f)
 const baseX=art?29:36,baseY=art?28:27+4*f
 // The flower always rotates about its base, never about the canvas centre.
 if(art)rig.part('stem',b=>b.tube([[0,0,0],[3,-5,-.65],[10,-8,-.2],[17,-12,0]],t=>1.08-.59*t,0x627f55,4,18,5),{x:baseX,y:baseY})
 rig.part('bloom',b=>spray(b,i),{
   emphasis:v,x:baseX,y:baseY,z:-.32,rz:angle,rx:-.16*f,
   scale:.84+.15*f,values:[0,soft(1.21*f),soft(1.21*f-.11),soft(1.21*f-.21)]})
 rig.part('calyx',cup,{x:baseX,y:baseY,rz:angle*.76,emphasis:v,values:[0,f]})
 if(art)rig.part('right',pinna,{x:baseX+10,y:baseY+8,z:-.2,emphasis:v,rz:.24+.047*S(i*2)-.29*f,values:[0,.23+.74*f]})
}
export function draw(rig,kind,q,index,art){
 if(kind===1)radios(rig,q,art)
 else if(kind===2)group(rig,q,art)
 else accordion(rig,q,index,art)
}

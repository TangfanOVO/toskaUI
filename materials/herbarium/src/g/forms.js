import {V,P,TAU,S,C,polar,seed} from '../loft.js'
import {leaf} from '../botany.js'
export const green=0x63805c
export const sat=x=>Math.min(1,Math.max(0,x))
export const ease=x=>sat(x)**2*(3-2*sat(x))
const lobe=t=>Math.max(0,S(t*P))
// Anemone • alternate perianth whorls, folded margins, the ring of
// anthers and the raised receptacle turn at different rates.
export function windflower(b){
 const rng=seed(532)
 for(let i=0;i<3;i++){
   const a=TAU*i/3
   for(const j of [-1,0,1])leaf(b,V(0,0,-1),polar(a+j*.32,12-2*j*j,-6),2,.5,.5*j,green)
 }
 for(let i=0;i<9;i++){
   const inner=i>=5,a=(inner?.59+(i-5)*TAU/4:i*TAU/5)+.095*rng()
   const L=(inner?21:25)*(.95+.1*rng()),twist=.26*rng()-.13
   b.sheet(26,24,(t,u,f)=>{
     t=.5-.49999*C(t*P)
     const q=2*u-1,k=sat(f*1.16-(inner?.16:0))
     const theta=.25+k*(inner?1:1.27)+twist
     const w=q*(.36+t*.45)*L*lobe(t)**.54*(.74+.26*k)
     const lip=(1+.024*S(q*9+a)+.012*C(16*q)-.054*Math.exp(-14*q*q))*L*t
     const r=1+lip*S(theta)+(4.9-2*k)*lobe(t)+.81*q*t
     const z=lip*C(theta)+(inner?1.9:0)+t*t*(.83*S(a+q*7)+.4*C(q*16))+w*(twist+.26*q)+1.4*lobe(t)
     const phi=a+.18*t*(1-k)
     return polar(phi,r,z).add(polar(phi+P/2,w))
   },1,(t,u)=>[.82+.17*t,.725+.251*t+.021*S(87*u),.743+.228*t],1,a)
 }
 b.oval(V(0,0,4),[4,4,3.8],0x383740,0,0,14)
 for(let i=0;i<48;i++){
   const a=i*2.4,r=3.85*Math.sqrt((i+.5)/48)
   b.oval(polar(a,r,4+Math.sqrt(16-r*r)),[.52,.47,.76],i%4?0x4f4851:0x777368,0,0,4,a)
 }
 for(let i=0;i<57;i++){
   const a=TAU*i/57,r=5+rng()*3,h=6+rng()*3
   const tip=f=>polar(a,r*(.67+.33*f),h+2-2*f)
   b.tube(f=>[polar(a,2,1),polar(a-.06,3.9,4),tip(f)],.21,0x806968,0,6,4,2)
   b.oval(tip,[.46,.82,.46],i%4?0x433941:0xb99568,0,2,5,a)
 }
}
// A single continuous fused corolla with a recurve at each of six teeth.
// The local origin stays on the pedicel at all opening angles.
export function bell(b){
 b.oval(V(0,0,0),[3,3,2.7],green,3)
 const body=(t,u,f)=>{
   const a=u*TAU,m=.5+.5*C(6*a),tip=t**6
   const r=1.5+7.86*lobe(t*.89)**.61+tip*((3.1+4*m)*f-2*(1-f))+.6*m*t
   const down=t*19-3*tip*(1-m)-tip*f*(2+3.8*m)
   return V(r*C(a),-down+.28*S(4*a)*t, r*S(a)+down*.21)
 }
 b.sheet(32,84,body,1,(t,u)=>[.81+.18*t,.87+.125*t,.72+.236*t+.015*C(u*12*P)],1)
 b.sheet(4,84,(t,u,f)=>body(1-.046*t,u,f).multiplyScalar(1-.054*t),1,0xfffcf4,1)
 for(let i=0;i<6;i++){
   const a=i*TAU/6,tip=f=>V(3*C(a),-16-f*(1.9+S(i)),3*S(a)+3)
   b.tube(f=>[V(),V(2*C(a),-8,1),tip(f)],.32,0xddb864,0,7,5,1)
   b.oval(tip,[.72,1.56,.74],0xcb8f4b,0,1,6)
 }
}
export function osmanthus(b,i){
 for(let j=0;j<4;j++){
   const a=j*P/2+.045*S(i+j)
   const size=12.8+.41*S(i*4+j)
   b.sheet(27,22,(t,u,f)=>{
     t=.5-.5*C(P*t)
     const q=u*2-1,theta=.35+1.22*f+.124*C(6*i+j),m=lobe(t)
     const shell=polar(a+q*.846+.26*t,5.86*m**.65,11.8*t)
     const lip=t**3*(.48*C(q*7+j)+.21*S(q*13+i))
     const petal=polar(a,1.4+size*t*S(theta)+m*1.31+lip*.48,2+size*t*C(theta)+m*(.9+q*q*2.7)+lip)
       .add(polar(a+P/2,q*(5.32+2.67*t)*m**.56))
     return shell.lerp(petal,f**.72)
   },1,(t,u)=>[1,.67+.26*t+.025*S(62*u),.27+.38*t],1)
 }
 b.oval(V(0,0,.2),[3.4,3.4,2],0xc48e35)
 for(let n=0;n<12;n++)b.oval(polar(n*P/6,2.3,2.22),[.5,.51,.64],0xf1af3b,0,0,5)
 for(let j=0;j<4;j++)b.sheet(9,8,(t,u)=>polar(j*P/2+.73+(u-.5)*lobe(t),5*t,-1.7+t*2),3,green)
 for(const j of [-1,1]){
   b.tube([V(),V(j,0,4),V(j*2,0,6)],.48,0xb58537,0)
   b.oval(V(j*2,0,6),[.97,1.47,.85],0x8c5c25,0)
 }
}
export function drop(b){
 b.sheet(32,44,(t,u,f)=>{
   const a=u*TAU,y=C(P*t),r=9.4*S(t*P)*(1-.14*y-.21*f)*(1+.018*C(a*3))
   return V(r*C(a),y*(9+6*f),r*S(a))
 },6,0xc0e1e3,1)
}
// The fold travels along the surface. The leading edge has its own thickness.
// Both faces curve through depth, so there is no image swap at the midpoint.
export function folio(b,small){
 const at=(t,u,f)=>{
   const q=2*u-1,a=(small?.98:2.68)*(1-f)+(.23+.68*S(f*P))*t+.16*q*t
   const length=(small?30:85)*(1-.13*q*q)
   const w=(small?13:24)*q*lobe(t)**.68
   return V(length*t*C(a),w+3.3*lobe(t)+1.45*t*q*q,length*t*S(a)+w*q*.21+.4*S(t*16)*q)
 }
 b.sheet(38,20,at,3,(t,u)=>[.46+.18*t,.59+.14*t,.42+.14*t+.028*C(46*u)],1)
 for(let i=0;i<7;i++){
   const t=i*.091
   for(const d of i?[-1,1]:[0])b.tube(f=>[0,.25,.5,.75,1].map(k=>at(t+k*(i?.33:.99),.5+.43*d*k**.74,f).add(V(0,0,.18))),i?.17:.51,0xb2bb7b,4,12,4,1)
 }
}

// A crozier grows out of its coil at a constant length. Each pinna is
// attached to the local tangent, including the last leaves inside the curl.
export function crozier(b){
 const paths=[0,.5,1].map(f=>{
   const a=[V()]
   for(let i=1;i<=80;i++){
     const t=(i-.5)/80,theta=.28+1.93*t+6.84*(1-f)*t**1.59
     a.push(a[i-1].clone().add(V(-.61*S(theta),.61*C(theta),.06*S(t*8))))
   }
   return a
 })
 b.tube(f=>paths[2*f].filter((_,j)=>!(j%4)),t=>1.35-.8*t,0x71834d,4,50,7,1)
 for(let j=0;j<10;j++)for(const side of [-1,1]){
   const i=9+7*j+(side>0?2:0),len=11.6*(1-.82*(i/80)**2)
   b.sheet(18,12,(t,u,f)=>{
     const path=paths[2*f],axis=path[i+1].clone().sub(path[i]).normalize()
     const lat=V(-axis.y,axis.x,0),q=2*u-1,w=q*2.35*lobe(t)**.71
     const turn=side*(.29+(.63+.18*S(j))*f)
     return path[i].clone().addScaledVector(axis,len*t*C(turn)-w*S(turn))
       .addScaledVector(lat,len*t*S(turn)+w*C(turn))
       .add(V(0,0,t*(1-f)*4+side*.44*w+1.56*lobe(t)))
   },3,(t,u)=>[.29+.17*t,.44+.16*t+.04*C(j),.25+.045*t],1)
 }
}
export function lance(b){
 const at=(t,u,f)=>{
   const q=u*2-1,w=12*q*lobe(t)**.82
   return V(3.1*S(P*t)+w*C(.32-.94*t),-82*t+.85*q*w,
     6.4*lobe(t)+Math.abs(w)*.62+(.55-.83*t)*w+f*3*t*t)
 }
 b.sheet(48,28,at,3,(t,u)=>[.23+.1*t,.39+.25*t,.26+.1*t],1)
 for(let i=0;i<8;i++)for(const side of i?[-1,1]:[0]){
   b.tube(f=>[0,.25,.5,.75,1].map(k=>at(i*.081+(i?.31:.993)*k,.5+.42*side*k**.78,f).add(V(0,0,.37))),i?.23:.74,0xc0be86,4,16,5,1)
 }
}
// The lower seam winds round the spadix. Bold loosens the rolled
// edges and turns both shoulders out, leaving the peduncle anchored.
export function arum(b){
 b.tube([[0,0,0],[-1.3,9,-.4],[.4,22,0],[0,29,0]],t=>1.95-.4*t,0x68927a,0)
 b.sheet(52,68,(t,u,f)=>{
   const q=2*u-1,flare=t*t,tip=lobe(u)**5
   const curl=lobe(u)**22*t**5
   const a=q*(3.95-.46*t-.335*flare*f)+.44-.72*t
   const rad=(3.83+10.2*t+f*(4.1*t+9.7*flare))*(1+.18*q-.04*C(2*a))
   const lip=flare*(2.37*S(3*a)+2.6*q)+f*t**4*2.7*(tip-1)
   return V(S(a)*rad-(2+2.7*f)*flare*tip-(5+6*f)*curl,23+34*t+(20-2*f)*flare*tip+lip-7*flare*q+5*curl-1.9*flare*q*q,
     -rad*C(a)-1.9*t+flare*(2.3*S(a*2)+7*f*tip)+5.6*curl)
 },1,(t,u)=>[.69+.295*t,.75+.24*t,.51+.45*t+.017*S(78*u)],1)
 b.tube([[.1,29,0],[1.2,46,1.3],[2.5,63,2.1]],t=>2.79-1.19*t,0xe6a348,0,24,12)
 for(let i=0;i<130;i++){
   const t=i/130,r=2.58-1.12*t
   b.oval(V(.35+2.14*t+r*S(2.4*i),33+30*t,.32+1.79*t+r*C(2.4*i)),[.65,.71,.65],0xe9b35a,0,0,5)
 }
}
// A short petiolate leaf. It pivots at the base independently of the
// spathe. Its tip never reaches the text, even during rapid reversal.
export function callaLeaf(b){
 const blade=(t,u,f)=>{
   const m=lobe(t),q=u*2-1,lift=.49-.36*f
   const reach=36*t,arch=7.2*m-(6.7-3*f)*t*t
   const rib=1.14*(1-ease(t*4.7)),w=q*(rib+ease(t*5.3)*m**.65*(10.4-4*t))
   const x=reach-.27*w*q,y=arch+w*(.51+.44*f)
   return V(C(lift)*x-S(lift)*y,S(lift)*x+C(lift)*y,2.8*m+.31*w*q+(.71-.41*f)*w*C(t*4+.32*f))
 }
 b.sheet(44,24,blade,3,(t,u)=>[.27+.16*t,.43+.16*t+.02*S(28*u),.3+.095*t],1)
}
// The opening is an oblique view into the calyx. At full travel the
// three rings stand at different angles. The tips remain inside the card.
export function teaWindow(b,art){
 const rnd=seed(638),roots=[]
 for(let row=0;row<3;row++){
   const outer=2-row,count=9-row,step=TAU/count
   for(let j=0;j<count;j++){
     const a=step*j+.35*row+.048*rnd(),bias=rnd()-.5
     rnd() // Preserve the original sequence for the next petal and stamens.
     const r=45+5*rnd()-row*8,k=a*4.7+j*.631,slant=.55*S(k)+bias
     const surface=(s,u,f)=>{
       // Round the corners before shaping the lip. The same transverse
       // coordinate drives the rim, its tilt and the fold underneath.
       const t=.44*(1-C(P*s))+.12*s,m=lobe(t)
       const q=(u*2-1)*(1-.317*(1-t)**5-.11*t**5)
       const notch=.055*Math.exp(-22*(q-.24*C(k))**2)
       const scallop=.034*S(k+5*q)+.019*C(11*q+k)+.008*S(22*q-2*k)-notch
       const top=1+.05*C(4*k+3*q)-.26*q*q+.076*slant*q+scallop
       const v=t*top*(1+.145*bias+.033*S(4*k))
       const phi=a+(.31+.194*bias)*t+f*(.016-.053*v)
       const width=.42+.58*S(1.92*t)+.066*t**3+.36*f*(1-t)**2
       const theta=phi+step*.722*q*width

       // Grow along the petal's own sloping axis. Roll its free edge in
       // the normal direction, independently from the adjacent whorl.
       const tilt=.296+.168*outer+.087*slant-.11*(row-1)*v
       const edge=10.15*q*(1-.71*(1-t)**3)+m*(.63*S(4*q+k)+1.1*q**4+4.3*(q*q-.33))
       const len=(58+4*outer)*v
       const bend=(11+.9*slant)*v**5*(1-.3*q*q)*(1+.44*S(3*q+k))
       const heel=82+outer*(19+5*v)
       const tuck=(row===2?7.3*v**3:0)+2.92*q*v*v
       const cup=3*q*q*m+1.8*q*q*(1-t)**3-7.9*S(P*v)
       const z=len*C(tilt)-bend-edge*S(tilt)+13*(row-1)
              +.72*S(2*k+4*q)*m+3*S(3*theta+v)+2*v*S(6*q+2*k)
       const flare=.195*(z-18)+1.9*S(3*theta+1.1)+3.14*S(5*theta+v)
                  +v*S(2*theta)-1.7*C(2*theta)
                  +m*(1.86*S(3*theta+t)+1.8*S(7*theta)+.71*C(3*q+k))
       const open=heel+len*S(tilt)+edge*C(tilt)+bend+cup+flare-tuck
       const closed=2+(r*(1+.18*bias)+1)*v+5*m-.1*q
       const layer=13.4*(row-1)-5*q+1.7*q*q+(.42*r+5)*v+3.8*m
       const lift=4*f*(1-f)*14.96*(v-.22)
       const pt=polar(theta,closed*(1-f)+open*f,layer*(1-f)+f*(z+1.61*v*S(3*theta))+lift)
       pt.y*=1-.06*f
       return pt
     }
     const phase=Math.round(a*3.8/P)*P/3.8+.015*S(j+row)
     b.sheet(36,32,surface,2,(t,u)=>{
       const light=.025*S(P*t)
       return [.69+.31*t+light,.296+.39*t+light+.02*S(72*u),.35+.35*t+light]
     },3-row,phase)
     if(row===2)roots.push(surface)
   }
 }
 for(let j=0;j<52;j++){
   const a=j*2.4,r=4+9*rnd(),l=19+6*rnd()
   const index=(Math.round((a-.7)*7/TAU)+7)%7
   const origin=f=>roots[index](0,0,f)
   // Let the 52 filaments fan out before they fold against the seven
   // inner petal heels. Their origins use the very same growth channel.
   const base=origin(0).setZ(0),axis=polar(.37+TAU*index/7,1)
   const tip=(t,f)=>{
     const foot=origin(f)
     // Keep the filament on the front face until its diameter reaches
     // zero. A quadratic stand-off alone can round through the heel.
     foot.z+=2.2*f*(1-f)
     foot.addScaledVector(axis,-f*(.5+2*(1-f)))
     const ray=polar(a+.12*t,1+(r-1)*t*(1+.028*S(j*t)),7+(l+1)*t).sub(base)
     const fan=polar(a+.12*t,1)
     const spread=fan.multiplyScalar(5).addScaledVector(axis,-12).setZ(8)
     return foot.addScaledVector(ray,(1-f)**2).addScaledVector(spread,t*f*(1-f))
   }
   b.sheet(8,5,(t,u,f)=>tip(t,f).addScaledVector(polar(u*TAU,.49-.14*t),(1-f)**2),0,0xf5c270,1)
   b.sheet(6,9,(t,u,f)=>tip(1,f).addScaledVector(polar(u*TAU+a,1.1*S(P*t),1.32*C(P*t)),(1-f)**2),0,0xf3b84f,1)
 }
 if(art)for(const side of [-1,1]){
   b.sheet(29,18,(t,u,f)=>{
     const w=(2*u-1)*(12+side)*lobe(t)**.81
     const arc=f*(1-f)
     const x=((34+9*side)*t+w)*(1-.89*f)+122*f+46*arc
     const y=t*(55+3*side-42*f)+27*f+25*arc
     return V(side*x,y,-27-16*f+6*lobe(t)+.22*w)
   },3,0x557657,3)
 }
}

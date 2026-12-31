import {V,S,C,P,TAU,polar,linear as mix,curve,seed,frame,path} from './loft.js'
const clamp=t=>Math.max(0,Math.min(1,t))
const tint=(h,v)=>[h>>16&255,h>>8&255,h&255].map(x=>v*x/255)
const up=V(0,0,1)
export function leaf(b,root,tip,breadth,bend=9,roll=0,color=0x427660,key=0,sag=0,cut=0){
 const axis=tip.clone().sub(root),lat=V(-axis.y,axis.x,0).normalize(),height=axis.length()
 const at=(t,v,f)=>{
   if(t===0)return root.clone()
   const x=v*2-1,u=S(t*P)
   const seed=tip.x*.51+tip.y*.92,bow=height*(.039+.033*C(seed)), free=t*t
   const arch=bow*(S(P*t)+.51*S(2*P*t+.6)*u)
   const sweep=height*.017*S(5.4*t+seed)*u
   let serr=1-cut*(.5+.5*S(127*t+1.7*x))**2*Math.pow(x,8)
   const w=x*breadth*Math.pow(Math.max(.0001,u),.82)*(1.13-.27*t+.082*x*C(t*6+seed)+.027*S(t*29+seed))*serr
   const twist=roll-.51*C(t*P)+.27*S(5*t+seed)+.38*free*S(t*7+seed)
   const q=root.clone().addScaledVector(axis,t).addScaledVector(lat,bend*u+sweep+w*C(twist))
   q.z+=arch+height*.036*u+w*S(twist)+breadth*u*(.26*(Math.abs(x)-.8*x*x)-.22*x*x)+.6*u*x*S(13*t)
   q.y+=sag*f*t*t+height*.085*u*t*(.56+.44*C(seed))+.4*x*x*S(16*t+seed)
   return q
 }
 b.sheet(66,21,at,3,color,key,bend)
 return (t,f=0)=>at(t,.5,f)
}
export function twig(b,p,r=2,c=0x594336,tip=.06*r){
 const line=path(p),len=line.getLength()
 const a=path(Array.from({length:Math.max(7,Math.ceil(len/12))},(_,i,arr)=>{
   let t=i/(Math.max(7,Math.ceil(len/12))-1)
   return line.getPoint(t).add(V(.61*S(20*t+len),1.53*C(34*t+len)+.81*C(52*t),.75*S(17*t)).multiplyScalar(Math.min(r*.18,1)*S(P*t)))
 }))
 if(r>2.6)for(let j=0;j<Math.round(len/17);j++){
   let t=.08+.85*((j*.618)%1),w=r*(1-t)**.88,pt=a.getPoint(t)
   b.oval(pt,[w*1.22,w*1.14,w*1.1],j%3?c:0x4e3c34,4,0,5,j)
   if(j%2)b.tube([pt,pt.clone().add(V(-2,w,1)),pt.clone().add(V(-3,w*1.29,2))],w*.37,0x574434,4,4,5)
 }
 b.tube(a.points,t=>(tip+(r-tip)*(1-t)**.83)*(.96+.06*S(t*33)+.04*S(t*107)),c,4,Math.max(18,p.length*9),9)
 return t=>a.getPoint(t)
}
export function bud(b,base,dir,r,hue=0xffe0df){
 const q=frame(dir),at=(a,w,h)=>polar(a,w*r,h*r).applyQuaternion(q).add(base)
 for(let i=0;i<5;i++)b.sheet(10,8,(t,v)=>{
   const x=2*v-1,y=P*t*.98+.02
   return at(i*TAU/5+x*(.84+.26*t)+.34*t,S(y)**.69*(.76-.05*x+.04*i),t*(2.15-.26*x*x)-.08*x*x)
 },2,hue)
 for(let i=0;i<5;i++)b.sheet(7,5,(t,v)=>at(i*1.26+v-.5,.16+.84*t,t*(.8+.26*S(v*P))-.14),4,0x6d4031)
}
// Number of petals, length, half-width, inclination from the flower axis.
// Degree values describe the fully open pose. A notched cherry and a round
// plum have separate profiles even where their colour is similar.
const rings={
 moon:[[11,1.14,.085,112],[10,1.03,.119,96],[11,1,.155,83],[10,.92,.185,71],[9,.83,.185,58],[8,.72,.167,45],[7,.59,.153,32]],
 camellia:[[7,1,.467,95],[7,.91,.46,80],[6,.84,.447,66],[6,.75,.43,54],[6,.66,.382,43],[5,.55,.33,33],[4,.435,.281,25],[4,.34,.225,20]],
 rose:[[6,.99,.56,94],[6,.93,.53,78],[6,.84,.48,60],[5,.77,.45,46],[5,.69,.37,34],[5,.62,.302,26],[4,.55,.25,19],[4,.52,.209,14],[3,.48,.17,11],[3,.45,.106,6]],
 plum:[[5,.98,.436,79]],cherry:[[5,1,.42,81]],ink:[[5,1,.447,79]],
 lily:[[8,1,.211,87],[8,.84,.227,64],[7,.71,.207,46],[6,.55,.16,32]]
}
const palette={moon:0xfffdf3,camellia:0xd93248,rose:0xffb4b1,plum:0xfffdf4,cherry:0xffcfdd,ink:0x3d3340,lily:0xffc5d8}
export function flower(b,base,axis,r,name='plum',key=0,open=1,id=234,angle=0){
 const random=seed(id),q=frame(axis),front=V(1,0,0).applyQuaternion(q)
 const pos=(x,y,z)=>V(x*r,y*r,z*r).applyQuaternion(q).add(base)
 const at=(a,w,h)=>polar(a,w*r,h*r).applyQuaternion(q).add(base)
 const moon=name==='moon',rose=name==='rose',tea=name==='camellia',lily=name==='lily',cherry=name==='cherry'
 const tiny=rings[name].length===1
 const spread=f=>key?mix(open,1,f):open
 const baseColor=palette[name],paper=moon||name==='plum'
 const layers=rings[name]
 layers.forEach(([count,L,W,deg],layer)=>{
   const rank=layer/layers.length
   const start=angle+layer*2.4+random()*.36
   for(let i=0;i<count;i++){
     const a=start+TAU*(i+.11*random())/count
     const d=deg+(random()-.5)*(tiny?30:19),len=L*(.88+.2*random()),w=W*(.89+.19*random())
     const tilt=(random()-.5)*.46,k=TAU*random(),skew=.14*(random()-.4)
     const c=moon&&layer<2?(layer===0?0xe9b58a:0xffdfbc):baseColor
     let color=tint(c,(.936+.1*random())*(tea?1.04:1))
     const turns=tiny?.12:rose?.53:tea?.23:.19
     const long=moon||lily
     const n=r>38?23:r>19?17:11,m=r>38?(moon?12:22):r>18?14:9
     b.sheet(n,m,(t,v,f)=>{
       if(!long)t=.5-.49998*C(P*t)
       const x=2*v-1,x2=x*x
       const amount=spread(f)+.14*S(k+1.2)*f*(1-f),e=amount+amount*(1-amount)*(.92-1.75*rank)
       const flare=long?Math.pow(Math.max(.0003,S(P*t)),.76)*(1.25-.5*t):Math.pow(Math.max(.00003,S(P*t)),tiny?.57:.51)*(.83+.48*t)
       const acrossTip=x*flare
       const lip=cherry?.18*Math.exp(-acrossTip*acrossTip*55):tea||rose?.021*S(acrossTip*6+k)+.01*S(11*acrossTip+k):0
       let u=t*(1-lip*t**4+(.029*S(k+acrossTip*7)+.009*S(15*acrossTip+k))*t**4+.067*acrossTip*t*C(k))
       const angle=mix(9-7*rank,d,e)*P/180
       // Long outside sepals sweep backwards. Tea petals cup, a rose rolls
       // back at the lip. The bud closes with the tips inside the equator.
       const fold=S(u*P)*(.106+.09*(1-rank))*(1-e)
       const length=len*u
       let rad=.023+(1-rank)*.058+length*S(angle)+fold
       let h=.025+rank*.15+length*C(angle)
       const bowl=(tea?.142:rose?.194:long?.08:.122)*len
       rad+=bowl*S(P*t)*e
       h-=bowl*S(angle)*S(P*t)*e*(tiny?.45:.84)
       const rim=rose?(.151+.037*S(k+acrossTip*5))*t**7*(1-rank*.79):tea?.051*t**6:0
       h-=rim*S(angle)*e;rad+=rim*C(angle)*e
       const y=x*w*flare*(.57+.43*e)
       const side=y*(tilt+.084*S(7*t+k))+(long?.28:rose?.37:tiny?.26:.21)*w*x2*flare
       const corr=(.013*S(acrossTip*7+k+t*3)+.006*S(acrossTip*14+t*8+k))*t*t+(long?.028*S(7*t+k)*t:.019*S(k+t*4)*t)
       rad-=(side+corr)*C(angle)
       h+=(side+corr)*S(angle)+skew*t
       const phase=a+turns*u+skew*u+.09*S(k+u*4)*u
       const curl=clamp((long?.15:tiny?.28:.42)+.43*(1-e)+(rose?.26:.12)*rank)
       const da=y*curl/Math.max(rad,long?.065:.155)
       const across=(1-curl)*y
       return pos(rad*C(phase+da)-across*S(phase),rad*S(phase+da)+across*C(phase),h)
     },paper?1:2,color,key,k)
   }
 })
 // Small clusters of uneven stamens, oval anthers and a divided stigma.
 const heads=moon?75:tea||rose?0:tiny?(r<13?13:27):42
 if(heads){
   b.oval(pos(0,0,.11),[r*.158,r*.158,r*.128],tiny?0xd89152:0xffca60,0)
   for(let i=0;i<heads;i++){
     const a=i*2.39996+angle,h=Math.sqrt((i+.2)/heads),fuzz=random()
     const z=(tiny?.32:moon?.584:.327)*(1-.32*h)+.102*fuzz
     const g=.05+(tiny?.367:moon?.197:.24)*h
     const tip=f=>at(a,g*(.31+.69*spread(f)),z+.045*(1-spread(f)))
     const th=r*(tiny?.0063:.0042)
     b.tube(f=>[at(a,.035,.078),at(a-.11,g*.52*(.33+.67*spread(f)),z*.67),tip(f)],th,tiny?0xffda9b:0xffefbd,0,4,4,key)
     b.oval(tip,[th*2.85,th*1.83,th*1.61],fuzz>.5?0xffce45:0xd78a19,0,key,4,a)
   }
   if(moon)for(let i=0;i<9;i++)b.tube([pos(0,0,.32),pos(.03,0,.622),at(i*.698,.089,.73)],r*.011,0xffebbc,0,6,4)
 }
 return base
}
export function leafBranch(b,p,tips,r=2,hue=0x365c46){
 const a=twig(b,p,r,0x505039)
 tips.forEach(([t,x,y,z,w,bend=0,roll=0,c=hue])=>leaf(b,a(t),V(x,y,z),w,bend,roll,c,0,0,.075))
 return a
}
export function plum(b,base,dir,r,name,key=0,opening=.05,id=2,theta=0){
 const n=dir.clone().normalize()
 const cup=base.clone().addScaledVector(n,-r*.24)
 b.oval(cup,[r*.22,r*.2,r*.2],0x763d35,4)
 for(let i=0;i<5;i++){
   const a=i*TAU/5,q=frame(n)
   b.sheet(6,5,(t,v)=>polar(a+(v-.5)*1.16,(.09+t*.199)*r,t*r*(.204+.05*S(v*P))).applyQuaternion(q).add(cup),4,0x833e35)
 }
 flower(b,base,dir,r,name,key,key?opening:1,id,theta)
}

import {V,P,TAU,S,C,polar} from '../loft.js'
import {plum,flower,leaf,bud} from '../botany.js'
import {lamina} from '../fan.js'
import {seal} from '../a/grow.js'
import {magnolia,tea} from '../d/cards/models.js'
import {hoya,oxalis,cup,spray} from '../d/choices/plants.js'
import {teaWindow,crozier,lance,arum,callaLeaf,windflower,bell,osmanthus,folio,drop,sat,ease,green} from './forms.js'
const lines=(b,pts,r=.75,c=green)=>b.tube(pts,r,c,4,36,6)
const florets=(b,art)=>{
 if(!art)return
 leaf(b,V(),V(-29,13,-4),6,-1,.49,0x718365)
 leaf(b,V(),V(-21,-10,-6),4,-2,-.3,green)
}
const lengths={'05a':[150,82],'05b':[150,100],'09':[216,56],'09b':[216,56],'09c':[216,56],
 '14':[112,110],'14a':[112,110],'14b':[112,110],'14c':[112,110],'27a':[195,184],'59a':[112,112],'60a':[55,42],'61a':[144,120],'63':[268,174],'63a':[164,123],
 '32a':[54,52],'43a':[54,50],'57a':[206,86],g73:[60,58],g74:[106,106],g75:[90,86],g76:[234,102]}
export const dimensions=id=>lengths[id]||[234,id==='07a'?112:id==='17a'?72:82]
const at=(x,y,f,params={})=>({x,y,values:[0,f,ease((f-.07)/.91),ease((f-.13)/.84)],emphasis:f,...params})
export function draw(r,id,[p,h,d,u,...q],art,i=0){
 const bend=S(P*p),active=sat(p+.104*h*(1-p)-.073*d)
 const part=(...args)=>r.part(...args)
 // The rear foliage meets the base of its flower even when their
 // pivots are at different depths in the rig.
 const sprayAt=(x,y,scale,dx,dy,z)=>{
   if(art)part('sprig',b=>{
     florets(b,true)
     lines(b,[V(),V(dx,-dy,z+8).divideScalar(scale)],1.25)
   },{x,y,z:-8,scale})
 }
 const star=(x,y,f,size,k='star',index=0)=>part(k,b=>plum(b,V(),V(.09,.26,1),size,'plum',1,.02,111+index,index*.9),at(x,y,f,{rz:.32*f-.14,rx:-.52*(1-f),z:6}))
 if(id==='05a'){
   part('rail',b=>{
     // A shallow blade takes the weight of the flower as it crosses.
     const spine=leaf(b,V(-47,-3,-9),V(47,0,-8),7.5,10,-.06,0x66866b)
     b.tube(Array.from({length:15},(_,i)=>spine(i/14).add(V(0,0,.45))),t=>.64-.48*t,0xa8ae78,4,25,6)
     if(art){leaf(b,spine(.21),V(-42,-18,-10),5,1,.4);leaf(b,spine(.7),V(32,20,-10),4,1,-.3)}
   },{x:75,y:46})
   part('anemone',windflower,at(36+p*78,45-10*bend+1.6*d,.15+.85*active,{rx:-.5+.45*p-.1*h,ry:.3*C(P*p),rz:.23-.6*p,scale:(.91+.19*p)*(1-.09*d+.046*h)}))
 }else if(id==='05b'){
   // Compression, free flight, impact and recovery share one reversible path.
   const k=sat((p-.145)/.71),air=4*k*(1-k)
   const load=t=>sat((1-ease(t/.145))*(.49+.26*d)+.55*Math.exp(-((t-.072)**2)/.00115))
   for(const side of [-1,1]){
     const f=load(side>0?p:1-p)
     part('blade'+side,b=>{
       const pos=leaf(b,V(),V(54*side,13,2),9.2,side*3,.32*side,green,1,-19)
       b.tube(f=>[0,.25,.5,.75,1].map(t=>pos(t,f).add(V(0,0,.26))),.58,0xb6b67a,4,18,4,1)
       if(art)leaf(b,V(),V(24*side,-15,-6),4,1,.2)
     },at(75-68*side,75,f,{z:side*2}))
   }
   const press=load(Math.min(p,1-p)),stretch=S(TAU*k)**2
   part('pearl',drop,at(47+56*k,53-36*air+11*press,stretch*.32,{z:17,rz:.57*S(TAU*k),scale:[1.1+.25*press,1.14-.35*press,1.1]}))
 }else if(id.startsWith('09')){
   if(id==='09b'){
     for(const side of [-1,1]){
       const f=ease(p*1.14-(side>0?.14:0))
       part('fold'+side,b=>folio(b,true),at(164,38,.68+.32*f,{
          rz:P/2+side*(.24+.98*f),ry:.31+.39*bend-.19*d,rx:side*(.24+.36*d),
          scale:[1.1,.91,.94],z:side*4
       }))
     }
   }else if(id==='09c'){
     const fall=sat(p/.57),land=ease((p-.53)/.27),splash=S(P*land)
     part('bead',drop,at(172,18+18*fall*fall+2*land-2*h*(1-p),.76*S(P*fall),{
       scale:[1+.66*splash+.32*land,1-.6*splash-.42*land,1+.25*splash],z:5
     }))
     for(const j of [0,1]){
       const wave=ease((p-.49-j*.13)/(.5-j*.09))
       part('ring'+j,b=>b.tube(Array.from({length:45},(_,i)=>polar(i*P/22,19)),.7,0xb4c6c8,6,64,6),{x:172,y:42,rx:1.28,scale:.001+wave*(1.22-j*.24)})
     }
   }else{
     part('coil',crozier,at(190,47,p,{rz:-.18+.36*p+.07*h-.05*d,scale:1.02-.07*d}))
   }
 }else if(id.startsWith('14')){
   const ink=id==='14a',stamp=id==='14c'
   const f=ink?active:stamp?.49+.48*active:active
   part('seal',b=>{
     seal(b,art,ink||id==='14')
     if(id==='14b'){
       const joint=f=>V(-4*f,-1-10*f,2+19*f)
       for(const side of [-1,1]){
         const tip=f=>V(side*(1+(side===1?14:11)*f),4+(side===1?10:-5)*f,4+19*f)
         b.tube(f=>[joint(f),V(side*(1+5*f)-3*f,2-7*f+side*5*f,4+19*f),tip(f)],t=>1.34+.87*S(t*P),0x6a462c,0,20,8,2)
         b.oval(tip,[1.6,1.8,1.4],0xae7844,0,2)
       }
     }
   },at(stamp?45+36*bend-8*p:56,stamp?53+5*bend:54,f,{values:[0,f,ink||stamp?ease((f-.07)/.91):ease((active-.18)/.77)],rz:stamp?-.4+.68*p:.14*p,rx:stamp?-.12-.88*bend:.14*p-.19*d,scale:stamp?.91-.16*p:.95+.11*p-.065*d+.044*h,z:18}))
   if(stamp)part('impression',b=>{
     seal(b,false,true)
     for(let j=0;j<b.color.length;j+=4){
       if(b.data[j+2]!==1)continue
       const x=b.data[j],t=b.data[j+1],e=.7+.31*t+.09*C(x*36+t*4)
       b.color[j]=.91*e;b.color[j+1]=.52*e;b.color[j+2]=.44*e
     }
   },at(90,56,1,{rz:.2,scale:[.327,.327,.16].map(n=>n*Math.max(.001,ease((p-.44)/.28))),z:-23}))
   if(ink)part('pollen',b=>{
     for(let j=0;j<42;j++){
       const a=j*2.4,r=1.46*Math.sqrt(j)
       b.oval(polar(a,r,1.6*C(j)),[1.18,1.39,1],j%4?0x4d3023:0x9c5e28,0,0,6,a)
     }
   },at(56,58,p,{scale:.002+1.16*ease((p-.46)*2),rz:-.39*p,z:24}))
 }else if(id==='27a'||id==='61a'){
   r.dense=true
   const sample=id==='27a',f=.04+.96*active
   
   part('magnolia',b=>magnolia(b,art,2,true),at(sample?97:73,sample?98:68,f,{values:[0,...Array.from({length:9},(_,i)=>ease((f-.026*i)/.78))],scale:(sample?1.04:.86+.055*f)-d*.026,rx:sample?-.07*h:.17-.24*f-.08*h,ry:sample?u*P/180:-.4+.54*f,rz:sample?.02:.12-.27*p}))
 }else if(id==='63'){
   r.dense=true
   const t=ease((p-.11)/.66),move=ease(p/.69)
   // The outer petals respond before the throat parts. One progress
   // value drives the three whorls in either direction, even mid-drag.
   const open=lead=>.05*ease((p+lead)/.42)+.95*ease((p-.351+lead)/.625)
   const throat=open(0),rx=-.31*(1-t)-.065*bend-.164*t
   const ry=.31*(1-move)+.105*move+.042*d
   const scale=.91+.103*t+(.034*h-.042*d)*(1-move)
   // Pivot around the raised throat so the open petals frame the answer.
   const depth=scale*(16+19*throat+5*bend)
   const x=65+69*move-S(ry)*depth,y=87-S(rx)*C(ry)*depth
   part('camellia',b=>teaWindow(b,art),at(x,y,p,{
     values:[0,throat,open(.025),open(.05)],rx,ry,rz:-.19+.25*p+.027*h,scale
   }))
 }else if(id==='63a'){
   r.dense=true
   part('tea',b=>tea(b,art,3),at(82-40*p,60+12*p,1-active,{values:[0,1-.48*p,1-.65*ease(p),1-.76*ease(p-.12),1-active],scale:.84-.28*p,ry:-.25+.67*p,rz:.23-.61*p}))
 }else if(id==='57a'){
   // One leaf per page. The binding is shared, but every leaf has its
   // own curl, stack depth and angle, even on a direct jump across the book.
   for(let j=0;j<8;j++){
     const f=sat(p-j),turn=ease(f),depth=(2*f-1)*j
     part('page'+j,b=>folio(b,false),at(81+5.5*p,44,1-f,{
       ry:.08+turn*.26+.09*h-.08*d,rz:(1-2*f)*(.041*j-.144),
       z:depth+9*S(P*f),scale:.81+.015*j,rx:.24+.12*S(P*f)
     }))
   }
 }else if(id==='59a'){
   part('node',b=>{b.oval(V(),[4,4,3.8],0xc79a61);if(art)lines(b,[[0,0,-2],[1,-28,-5],[-8,-52,-2]],1.2)}, {x:56,y:56,z:4})
   q.forEach((v,j)=>part('leaf'+j,b=>oxalis(b,j),at(56,56,.04+.96*v,{rz:[.75,.25,1.25,1.75][j]*P+.075*C(j+v),rx:.2-.16*v,scale:1+.052*h-.09*d})))
 }else if(id==='60a'){
   r.dense=true
   const f=sat(.2+.8*active+.088*h-.125*d)
   part('silk',b=>spray(b,i),at(26,34,f,{scale:1.04+.1*h-.14*d,rz:-.58+.5*p+.074*h}))
   part('cup',cup,at(26,34,p,{rz:-.58+.5*p}))
   sprayAt(26,34,.56,0,0,0)
 }else if(id==='32a'||id==='43a'){
   star(27,25,id==='32a'?.52+.48*active:.47+.53*active,id==='32a'?24:22)
   if(id==='32a')sprayAt(25,34,.54,2,-9,6)
 }else if(id==='g76'){
   const [weight,lean,line,onB=0,onI=0,onU=0]=q
   // Each key has its own contact response. Only the type itself draws
   // an underline. The leaf unfolds in place with its petiole fixed.
   const bloom=sat(weight+onB*(.10-.18*weight)-.12*d*onB)
   part('spathe',arum,at(42,89,bloom,{
     rx:.29+.165*bloom,ry:-.22+.115*lean,rz:.047-.385*lean+onI*(-.047+.068*lean+.06*d),
     scale:1+(.012*h-.029*d)*(onB+onI),order:'ZXY'
   }))
   part('blade',callaLeaf,at(42,89,line,{rz:.052*onU-.057*lean-.095*d*onU}))
 }else if(id==='g73'){
   part('eye',windflower,at(30,31,.21+.79*active,{scale:1.01,rx:-.25+.22*p,ry:.18*h,rz:.35-.5*p}))
   sprayAt(29,36,.87,1,-5,0)
 }else if(id==='g74'){
   for(let j=0;j<12;j++){
     const a=j*P/6,near=(1+C(u*TAU/60-a))*.5,level=near**18
     part('tick'+j,b=>b.oval(V(),[1.04,j%3?1.85:2.8,1],0x946d47),{
       x:53+(47-1.25*level)*S(a),y:53-(47-1.25*level)*C(a),rz:-a,scale:1+.65*level,emphasis:level
     })
   }
   for(const j of [0,1])part('hand'+j,b=>leaf(b,V(),V(0,j?41:29),j?4.3:6.5,j?-1:2,.31,j?0x366351:0x9ca86b),at(53,53,j?.84:.08,{rz:-TAU*(j?u/60:q[0]/12),z:-19+j*13,rx:.072*d,scale:1+.05*h-.08*d}))
   part('pivot',b=>lines(b,[[0,0,-19],[0,0,6]],1.1),{x:53,y:53})
   star(53,53,.81+.19*h-.13*d,art?10:8)
 }else if(id==='g75'){
   part('pivot',b=>lines(b,[[0,0,0],[0,0,6]],1.1),{x:45,y:43})
   part('wind',b=>{leaf(b,V(),V(0,34,2),8,2,.15,green,1,-5);if(art)leaf(b,V(),V(-10,-23,2),4,1,-.41)},at(45,43,u,{rz:-p*P/180+.22*S(P*(q[0]||0)),scale:.85+.25*u+.07*h+.11*(q[0]||0)-.12*d,rx:.23*u-.24*d}))
   star(45,43,.28+.28*u+.43*(q[0]||0),10)
 }else choices(r,id,p,h,d,q,art,star)
}
function choices(r,id,p,h,d,q,art,star){
 const W=r.w,cx=W/2,n=q.length,dx=W/n,X=j=>(j+.5)*dx
 const part=(...args)=>r.part(...args)
 const raceme=()=>{
   // Hangers pivot on the sampled stem, not on estimated screen points.
   const nodes=[V(X(0)-cx,0,-1),V(X(1)-cx,7,-2),V(X(2)-cx,-2,-2)]
   part('branch',b=>{
     const left=V(-88,-3,-3),right=V(31,4,-2),tip=V(96,-10,-2)
     b.tube([[-108,-17,-4],left,nodes[0],[-48,5,-3],nodes[1],right,nodes[2],tip],
        t=>1.63-1.19*t,0x67815d,4,56,9)
     leaf(b,left,V(-75,11,-6),5.1,-1,-.32,green)
     leaf(b,right,V(58,10,-5),4.3,1,.3,green)
     bud(b,tip,V(.45,-.78,.28),4.3,0xf9efdf)
   },{x:cx,y:19})
   return nodes
 }
 if(id==='07a'){
   const x=46+p*71
   part('rose',b=>flower(b,V(),V(.08,.51,1),39,'rose',1,.025,23),at(x,56,sat(.03+p*.49+.045*h-.06*d),{ry:.38*(1-p),rz:.38-.24*p}))
 }else if(id==='08a'){
   const pad=b=>b.sheet(22,52,(t,v,f)=>{
     const a=.21+v*5.87,len=(16+.65*C(9*a))*t
     return polar(a,len,1.46*t*t+.48*t*S(8*a)+f*1.5*C(2*a))
   },3,0x5c8060,1)
   const blossom=b=>flower(b,V(),V(0,.09,1),16,'lily',1,.08,17)
   for(let j=0;j<5;j++){
     const dist=Math.abs(p-j),gap=ease(dist/.96)
     part('rest'+j,pad,at(X(j),46+6*(1-gap),0,{rz:j*1.76,rx:-.58,scale:.45+.55*gap,z:-5}))
   }
   const glide=sat(2*(1-q.reduce((n,k)=>n+k*k,0)))
   const y=46-13*glide,tilt=-.58+.04*h-.081*d
   part('platform',pad,at(X(p),y,1,{rz:.19*p,rx:tilt,scale:1.27,z:2}))
   part('lily',blossom,at(X(p),y-2,.98-.32*glide-.09*d,{rz:.19*p,rx:tilt+.09,z:5}))
 }else if(id==='18a'){
   const theta=Math.atan2((p-1)*76,42)
   part('needle',lance,at(cx,23,1,{scale:[1,Math.hypot((p-1)*76,42)/82,1],rz:theta,rx:.13*d,z:-13}))
   part('pivot',b=>lines(b,[[0,0,-13],[0,0,6]],1.2),{x:cx,y:23})
   star(cx,23,1-.28*S(P*p)**2-.15*d,14)
 }else if(id==='62a'){
   q.forEach((v,j)=>part('fan'+j,lamina,at(X(j),60,v,{rz:(j?1:-1)*(.87-.7*v),scale:1.37+.37*v,ry:.52-.43*v,rx:-.27*d})))
 }else{
   const ring=id==='17a',y=ring?19:44
   const nodes=ring&&art?raceme():null
   q.forEach((v,j)=>{
     const x=X(j),f=sat(.08+.92*v+.05*h-.05*d)
     if(id==='04a')star(x,y-2,f,23,'meihua'+j,j)
     if(id==='58a')part('hoya'+j,b=>hoya(b,j),at(x,y,f,{scale:1.41+.65*v,rz:.34*j+.46*v,rx:.57*(1-f)}))
     if(id==='21a')part('flower'+j,b=>osmanthus(b,j),at(x,y,f,{scale:1.37+.17*v+.07*h-.13*d,rz:.37*j+.46*v+.32,ry:(1-f)*.37}))
     if(ring){
       // Hang each flower from its own curved pedicel. The attachment
       // stays on the spray when a single bell is struck and released.
       const top=nodes?y-nodes[j].y:y+[0,-7,2][j],z=nodes?nodes[j].z:0,reach=[21,23,19][j]
       const theta=.11*C(j*2)+S(P*v)*.57
       part('hanger'+j,b=>{
         lines(b,[[0,0,0],[-5,-6,1],[-5,-reach*.71,1],[0,-reach,1]],1.16)
         if(!art)leaf(b,V(),V(13,6,-2),3.14,1,.21,green)
       },{x,y:top,z,rz:theta})
       part('bell'+j,b=>bell(b),at(x+reach*S(theta),top+reach*C(theta),f,{z:z+1,rz:.81*theta,scale:1.2+.56*v,rx:-.23-.67*v}))
     }
   })
 }
}

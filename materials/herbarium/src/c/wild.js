import {sparrow} from './wildSparrow.js'
import {V,P,C,S,TAU} from '../loft.js'
import {ease,sat} from './ink.js'
import {ponds,petalStudy} from './connections.js'
import {wire,blade,mix,blossom,floretSpray,clock,flier,pad} from './wildForms.js'
import {insect} from './wildFly.js'
const debug=new URLSearchParams(typeof location==='undefined'?'':location.search)
const trial=debug.has('rigTest')&&['0','1','2'].includes(debug.get('wildStudy'))
const variant=trial?Number(debug.get('wildStudy')):2
const partPose=(flight,t,h)=>[0,.31+.22*h+flight*(.15+.36*S(33*t)),.41+.17*h+flight*(.09+.44*S(33*t+.82)),flight]
function pollination(stage,s){
 const {z,h,d,t,busy,art,mono}=s
 const finish=mono?'ink':'paint'
 for(let k=0;k<2;k++){
  const load=k?z:1-z
  const x=k?218:30,y=50+2.4*load
  if(art)stage.part('stalk'+k,b=>{
    floretSpray(b,k?1:-1,k)
    wire(b,f=>[[0,0,0],[0,.44-f,2],[0,1-2.4*f,5]],1.06,0x81925b,4,7,6,1)
  },{x,y:51,z:-5,rz:(k?1:-1)*.045,values:[0,load]})
  stage.part('blossom'+k+finish,b=>blossom(b,k,trial?variant:1,mono),{x,y,z:0,rx:-.41+.16*k+.07*h,ry:(k?-.28:.26),rz:.58*k-.1+.085*d,scale:.95+.17*load,values:[0,.39+.56*load]})
 }
 const flight=sat(2*S(P*z))
 const x=45+155*z,y=36.61-9.46*S(z*P)+1.3*busy*S(t*8)+2*d
 stage.part('bee'+finish,b=>insect(b,true,mono),{x,y,z:11.63+7.71*flight,ry:(1-ease(z*5))*P+.107,rx:-.19,rz:.22*(1-2*z)+.07*h-.12*d,scale:1.02,values:partPose(flight,t,h)})

}
function dandelion(stage,s){
 stage.dense=true
 const {h,d,z,art,w,info={}}=s
 const study=petalStudy,k=study-1
 const tilt=.046*h-.089*d+.071*S(z*P)
 const x0=34+2.05*h+2.15*d,y0=43
 stage.part('scape',b=>wire(b,f=>[[8,-53,-1],[13,-32,-1],[18+3*f,-16,1],[34+5*f,0,0]],t=>(.47+.91*ease(t*5))*(1-.41*t),0x738451,0,18,8,1),{x:0,y:y0,values:[0,h*.41+.43*d]})
 stage.part('parachutes'+Number(art),b=>clock(b,trial?variant:2,art),{x:x0,y:y0,z:0,rx:.1+.09*z,ry:.15*h-.11*d,rz:tilt})
 // The achene sits on the receptacle. Only its one local joint ever
 // leaves the seed head. The negative end is the nib, not its centre.
 const open=S(P*z),writing=S(P*w)*z**4
 const stem=[-.24,-1.19,-.57][k]
 const slant=stem+.101*writing
 const angle=mix(-.9+tilt,slant,z)+[.11,-.47,-.27][k]*open
 const scale=mix(.852,[.83,.92,.865][k],z)
 const origin=-.905+tilt
 const rootX=x0-3.87*S(origin),rootY=y0-3.87*C(origin)
 // Reach the last column before dropping into the current line.
 const x=mix(rootX,info.x,k===2?1-(1-z)**2.05:z)+[0,9,0][k]*open
 const y=mix(rootY,info.y,k===2?z**3:z)-[5,15,-1.96][k]*open
 if(y>124)return
 stage.part('seed',flier,{
   x:x-1.25*scale*S(angle-.11),y:y-1.25*scale*C(angle-.11),z:1.24+8*z+6*open,
   rz:angle,ry:-.31*open+.13*writing,scale
 })
}
function dragonfly(c,stage,s){
 const {z,t,w,h,d,busy,yaw,art,aux,info={}}=s
 const u=2*sat(z),idx=Math.min(1,Math.floor(u)),a=u-idx
 const ring=(key,x,y,r,opacity)=>{
  if(opacity<.04)return
  stage.part(key,b=>{
    for(let i=0;i<2;i++){
      const start=.09+i*P
      const arc=Array.from({length:23},(_,j)=>V(26*C(start+2.92*j/22),26*S(start+2.92*j/22),0))
      wire(b,arc,t=>.67*S(P*t)**.6+.08,0x879aa1,9,33,4)
    }
  },{x,y,z:-7,rx:-1.28,scale:[r/26,r/26,opacity*.71]})
 }
 if(art){
  stage.part('reeds',b=>{
    for(let i=0;i<4;i++)blade(b,i*1.34,0,0,2+4.16*i,21-i*.7,-i*2,1.6,0x93a875,1+2.31*C(2*i))
  },{x:6,y:65,z:-15,rz:-.056*h})
  for(let i=0;i<2;i++)stage.part('backwater'+i,b=>pad(b,1),{x:178+i*19,y:42-i*6,z:-27,rx:-1.19,rz:.77+i,scale:.56-.19*i})
 }
 for(let i=0;i<3;i++){
  const [x,y]=ponds[i],selected=ease(1-Math.abs(u-i)),r=19.6+4.6*selected+(info.over===i?1.12:0)
  const tilt=[-.3,.67,.22][i]
  const bob=selected*(1.1+.8*d)
  ring("ring"+i,x,y+2.2+bob,1.34*r,.54)
  stage.part('lily'+i,b=>pad(b,i),{x,y:y+bob,z:-6,rx:-1.14+.117*selected,rz:tilt,scale:r/20})
  if(art)stage.part('calf'+i,b=>pad(b,0),{x:x+(i%2?-1:1)*19,y:y-8,z:-14,rx:-1.13,rz:-tilt-.68,scale:.47})
 }
 const flight=info.dragging?.57:busy?ease(w/.23)*(1-ease((w-.69)/.31)):0
 const x=mix(ponds[idx][0],ponds[idx+1][0],a)
 const y=mix(ponds[idx][1],ponds[idx+1][1],ease(a))
 const facing=C(P*yaw),dip=busy?1.36*S(P*sat((w-.87)/.13)):0
 const lift=flight*(y-56.16+1.46*S(2*P*z))-dip
 const stroke=32*t,up=.41+.062*h
 const beat=(delay,amp)=>up+flight*(.071+amp*S(stroke+delay))
 const pose=[0,beat(0,.429),beat(1.87,.397),flight,beat(.14,.427),beat(2.02,.403)]
 stage.part('odona',b=>insect(b,false),{
   x:x+6*facing,y:y-11-lift+.84*d,z:12.4+lift*.95,ry:yaw*(P+.14)-.07,
   rz:facing*(-.142-.084*flight+.09*h-.103*d)+.83*S(yaw*P),rx:.045+.053*S(w*TAU)*flight,scale:.99,values:pose
 })
 if(aux)ring("latest",216,57,14+28*w,1-w*w)
}
export function wild(c,n,s,stage){
 if(n===10)return pollination(stage,s)
 if(n===12)return dandelion(stage,s)
 if(n===13)return dragonfly(c,stage,s)
 if(n===14)return sparrow(stage,s,variant)
 return false
}

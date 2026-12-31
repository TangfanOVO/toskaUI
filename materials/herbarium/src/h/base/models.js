import {Euler} from 'three'
import {V,P,S,C,seed,Garden,path} from '../../loft.js'
import {plum,twig,bud,leaf} from '../../botany.js'
import {drop} from '../../g/forms.js'
import {flier} from '../../c/wildForms.js'
import {rose,moon} from '../../flowers.js'

import {head} from '../dates/flowers.js'
import {specimens} from './data.js'
export {specimens}

// A small compound blade with lateral veins attached to its midrib.
function blade(b,color=0x57775c){
 const line=leaf(b,V(-18,-10,0),V(20,8,1),8.5,2,-.23,color,1,4,.045)
 b.tube(k=>[0,.15,.36,.5,.7,.94].map(t=>line(t,k).add(V(0,0,.22))),t=>.52*(1-t)+.16,0xd0c492,4,30,5,1)
 for(let i=0;i<5;i++)for(let d of [-1,1]){
  const t=.16+i*.115
  b.tube(f=>[line(t,f),line(t+.08,f).add(V(-1.1*d,2.6*d,.35)),line(t+.18,f).add(V(-2.1*d,4.35*d,.5))],.11,0x9caa65,4,8,4,1)
 }
}
export function rush(r,[p,d,h],art){
 const axis=(t,b=0)=>V(4*S(P*t*1.8)-2*b*S(P*t),65-130*t,S(2.1*P*t))
 r.part('grass',b=>{
  b.tube(f=>Array.from({length:23},(_,i)=>axis(i/22,f)),t=>.44+1.18*S(t*P),0x829374,4,50,7,1)
 },{values:[0,d]})
 if(art)for(const t of [.21,.86]){
  const side=t<.5?-1:1,root=axis(t)
  r.part('side'+side,b=>leaf(b,root,V(18*side,side===-1?57:-24,-5),3.5,3*side,.29*side,0x5e8265,1,-3),
   {x:r.w/2+axis(t,d).x-root.x,values:[0,d]})
 }
 const pt=axis(.07+.86*p,d)
 r.part('cradle',b=>blade(b),{x:20+pt.x,y:77-pt.y,z:4,rz:-.32+.44*S(2*p*P),scale:.67,values:[0,1-d]})
 r.part('water',drop,{x:20+pt.x,y:68-pt.y,z:13,scale:.9+.12*h,values:[0,.14+.38*d]})
}
const extra=[3,5,6,10,11]
const scales=[1.04,1.04,.68,.58,2.03,1.87,2.02,2.15,2.12]
// The two full-size specimens are sampled at their projected petal size
// in the 280px rail. The detail viewer keeps the exhibition mesh. Geometry,
// whorls, stamens and all three growth poses use the same source surfaces.
function railFlower(b,large){
 if(large)return b
 const bed=Object.create(b)
 bed.sheet=(rows,cols,...args)=>b.sheet(Math.min(rows,16),Math.min(cols,18),...args)
 return bed
}
// Prepare the next two flowers a sheet at a time while the rail is visible.
// A fast drag consumes the same queue immediately. No second mesh or placeholder.
const nursery=new WeakMap()
gallery.prepare=(rig,art,large)=>{
 const jobs=new Map()
 nursery.set(rig,jobs)
 let timer
 function advance(){
  const until=performance.now()+4
  for(const [i,form] of [[2,rose],[3,moon]]){
   if(rig.parts.has('petals'+i))continue
   if(!jobs.has(i)){
    const bed=new Garden(),todo=[],plan=Object.create(bed)
    plan.sheet=(...args)=>todo.push(args)
    form(railFlower(plan,large),art)
    jobs.set(i,{bed,todo})
   }
   const {bed,todo}=jobs.get(i)
   while(todo.length){
    if(performance.now()>=until){timer=setTimeout(advance,8);return}
    bed.sheet(...todo.shift())
   }
  }
 }
 timer=setTimeout(advance,60)
 return ()=>{clearTimeout(timer);jobs.clear();nursery.delete(rig)}
}
function fromNursery(r,b,i,art,large){
 const jobs=nursery.get(r),job=jobs?.get(i)
 if(!job)return (i===2?rose:moon)(railFlower(b,large),art)
 for(const args of job.todo)job.bed.sheet(...args)
 Object.assign(b,job.bed)
 jobs.delete(i)
}
export function gallery(r,[offset,down],art,w,h,large){
 const count=specimens.length
 for(let i=0;i<count;i++){
  const d=i-offset-count*Math.round((i-offset)/count),t=Math.min(1,Math.abs(d)),opening=1-.55*t-.07*down
  if(t===1&&Math.abs(d)>1.66)continue
  const x=w*.5+119*d,y=h*.49+14*t
  const transform={x,y,emphasis:opening,z:-58*t,ry:-d*.87,rz:.2*d,rx:-.12*t-.12*down,scale:scales[i]*(1-.43*t)}
  if(i>=4){
    const phase=i*2.39-.16*opening
    const flower={...transform,rz:phase+transform.rz,rx:transform.rx-.24+.07*S(i),ry:transform.ry+.15*C(i)}
    if(art)r.part('bed'+i,b=>{
      const base=i===5?V(0,0,-6.8):V(-2,-3,-5)
      b.tube([base,V(0,0,-2),V(0,0,i===8?1.75:0)],t=>1.12+.83*t*t,0x6d885c,4,7,6)
      if(i===5){
        b.sheet(11,36,(u,v)=>V(25*u*C(.4+5.86*v),11*u*S(.4+5.86*v),2*u*u+1.14*S(31*v)*u-6.8),3,0x597561)
      }else{
        leaf(b,base,V(-25,15-2*(i-4),-10),i===8?3.1:6.5,-3,-.25,0x476553,1,-5)
        leaf(b,base,V(23,-16,-9),i===8?2.8:6.1,5,.47,0x618069,1,4)
      }
    },{...transform,values:[0,opening]})
    r.part('petals'+i,b=>head(railFlower(b,large),extra[i-4]),{...flower,values:[0,opening]})
    continue
  }
  if(art&&i<2)r.part('stem'+i,b=>{
   const stem=twig(b,[[-63,-33,-13],[-44,-21,-9],[-14,-14,-7],[0,0,-3]],2.4)
   leaf(b,stem(.39),V(-54,14,-14),7.2,-5,-.31)
   bud(b,stem(.43),V(-.91,-.14,.7),5.3)
  },transform)
  r.part('petals'+i,b=>{
   if(i>=2)fromNursery(r,b,i,art,large)
   else plum(b,V(),V(i?.23:-.14,.26,1),48,i?'cherry':'plum',1,.22,807+i,i*.66)
  },{...transform,values:[0,opening,opening,opening,opening]})
 }
}
export function whisper(r,[focus,accept,highlight],art){
 const stem=(b)=>{
  const axis=path([[0,-21,0],[-4,-8,-2],[-3,1,-1],[0,6,0]])
  b.tube(axis.points,t=>.93-.54*t,0x677a54)
  leaf(b,axis.getPoint(.28),V(18,1,-6),4.7,1,-.4,0x597456,1,4)
  if(art)leaf(b,axis.getPoint(.17),V(-21,3,-4),4,1,.36,0x749064,1,6)
 }
 r.part('shoot',stem,{values:[0,focus]})
 const k=.13+.42*focus+.16*highlight+.29*accept
 r.part('flower',b=>plum(b,V(),V(.18,.28,1),15,'cherry',1,.05,435),{x:24,y:19,values:[0,k],rx:-.86+.9*k,ry:.34-.34*k,rz:.18*highlight})
}
export function unfurl(r,[f,error,pressure],art){
 const bend=error*.44+pressure*.14
 // Both leaf pivots belong to the lengthening stem, including the lower node.
 const node=(side,f)=>side>0?V(0,-4.7+6*f,.34):V(-.66,-7.6+6*f,-.32)
 r.part('stem',b=>{
  b.tube(f=>[[1,-26,0],[-3,-17,0],[-1,-10+3*f,0],node(-1,f),node(1,f)],t=>1.3-.6*t,0x638558,4,24,8,1)
  b.oval(f=>node(1,f),[.78,.78,.78],0x638558,4,1,6)
  if(art)leaf(b,V(-3,-17,-.1),V(19,-12,-4),4.4,4,.21,0x627a54,1,5)
 },{values:[0,f]})
 for(const side of [-1,1]){
  const size=side>0?1:.79,root=node(side,f)
  r.part('leaf'+side,b=>{
   const line=leaf(b,V(),V(0,27,2),8,-2,.15,side===1?0x78a25f:0x598353,1,-2.4,.025)
   b.tube(k=>[0,.25,.5,.8,.96].map(t=>line(t,k).add(V(0,0,.13))),.21,0xc5c27a,4,20,4,1)
  },{x:r.w/2+root.x,y:r.h/2-root.y,z:root.z,rz:-side*(.32+f*(.95+.12*side)+bend),ry:side*(.64-.57*f),rx:.16*side,scale:size*(.78+.22*f),values:[0,f]})
 }
}
export function seedMail(r,[p,fail,press],art){
 const t=Math.max(0,Math.min(1,p))
 r.part('pod',b=>blade(b,0x537963),{x:26,y:36,scale:[1.17,.67,.91],values:[0,1-t],rz:-.21+.12*press,ry:.07-.24*t})
 for(let i=0;i<(art?3:2);i++){
  const q=t**(i+1)
  r.part('seed'+i,flier,{x:13+i*8+(i===0?25:3)*q,y:33-8*q+i*1.5+fail*3+press*3,rx:.05,ry:.18*i,rz:.28-i*.48-.72*q+.4*fail,scale:i===0?1.02:.81})
 }
}
export function ear(r,[focus,press,has],art){
 const rz=.07-.32*focus-.12*press,rx=.13+.38*focus
 if(art){
  // Follow the main leaf's moving petiole without rotating the second blade in lockstep.
  const base=V(-18,-10,0).applyEuler(new Euler(rx,0,rz))
  r.part('under',b=>leaf(b,V(),V(22,27,-7),5,-4,.41,0x56735d,1,-8),
    {x:r.w/2+base.x,y:r.h/2-base.y,z:base.z,values:[0,focus]})
 }
 r.part('leaf',b=>blade(b),{rz,rx,values:[0,focus]})
 r.part('tip',drop,{x:19+17*focus,y:19+2*focus-2*has,z:8,scale:.43+.17*has+.1*press,values:[0,.17*press]})
}
export function plumView(r,[f,h,px,py],art,w,height){
 const k=1.12+.21*f,x=w/2+(px-.5)*-42,y=height/2+(py-.5)*-42
 r.part('winter',b=>{
  const a=twig(b,[[129,-67,-8],[64,-47,-7],[26,-11,-6],[-9,1,-7],[-61,14,-9],[-113,38,-10]],5.4)
  const c=twig(b,[a(.39),[16,14,-7],[-11,49,-8],[-29,68,-4]],2.2)
  function at(point,axis,rad,name,id){
   // Lift the corolla off the woody axis. The pedicel terminates
   // inside the calyx even when the view tilts in either direction.
   const n=axis.clone().normalize()
   const tip=point.clone().addScaledVector(n,rad*.44).add(V(0,id===152?5:0,rad*.57))
   const cup=tip.clone().addScaledVector(n,-.21*rad)
   b.tube([point,point.clone().lerp(cup,.55).add(V(-1,.7,0)),cup],t=>rad*(.065-.032*t),0x855649,4,10,7)
   plum(b,tip,axis,rad,name,1,.44,id,id*.1)
  }
  at(a(.6),V(-.29,.25,1),31,'plum',147)
  at(a(.365),V(.46,.22,1),19,'cherry',152)
  at(c(.66),V(.6,.1,.93),17,'plum',234)
  at(a(.825),V(-.23,.44,.97),14,'cherry',105)
  for(const [t,axis] of [[.21,V(.18,-.81,.57)],[.752,V(.32,.95,.44)],[.93,V(.18,-.5,.68)]]){
    const root=a(t),base=root.clone().addScaledVector(axis,6)
    b.tube([root,root.clone().lerp(base,.46),base],.7,0x74453d,4,6,6)
    bud(b,base,axis,4.2)
  }
  if(art){
   leaf(b,a(.27),V(88,12,-7),9,4,-.39)
   leaf(b,a(.31),V(26,-71,-4),10,-3,.37)
   leaf(b,c(.53),V(-42,55,-9),6,3,.5)
  }
 },{x,y,values:[0,.71+.24*h+.05*f],scale:k,rx:-.08+.2*(py-.5),ry:.24*(px-.5)})
}
// Bilateral vanes are grown around one convex, tapered rachis.
// Short notches and staggered barb tips break up the outline.
export function plume(r,[p,hot],art){
 r.part('flight',b=>{
  const line=t=>V(96*t-48,6*S(P*t)-4,2*t)
  b.tube(Array.from({length:25},(_,i)=>line(i/24)),t=>.87-.75*t,0xbba580,4,36,8)
  for(const side of [-1,1]){
   const rnd=seed(381+side)
   const barb=(t,u,f)=>{
    const width=(side===1?12:9)*Math.max(0,S(P*t**.77))**.54
    const split=1-.45*Math.exp(-((t-(side===1?.58:.45))**2)/.00014)-.39*Math.exp(-((t-.16)**2)/.00021)
    const d=side*u*width*split
    return line(.16+t*.831).add(V((1-t)*u*(17+17*t),d*(1-.35*f),S(u*P)+d*(.08-.21*t+.34*f)))
   }
   for(let i=0;i<96;i++){
    const t=(i+.55)/96,l=(.95+.083*rnd())*(i<14?.64+rnd()*.42:1)
    const c=i<21?[.8,.73,.62]:side===1?[.42,.58,.61]:[.32,.41,.48]
    const intensity=.95+.17*rnd()
    b.sheet(13,4,(u,v,f)=>barb(t+(v-.5)*(.011-.003*u),l*u,f),3,(u,v)=>c.map(a=>a*intensity*(.65+.35*S(P*v)+.33*u)),1)
   }
  }
 },{rz:p*P*.5-.08+.17*hot,rx:.1+.48*hot,ry:1.04*S(p*P),values:[0,S(P*p)],scale:art?1.06:1})
}

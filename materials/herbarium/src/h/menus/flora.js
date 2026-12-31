import {state as s} from '../../common.js'
import {V,S,C,P,path} from '../../loft.js'
import {leaf,twig,flower,plum} from '../../botany.js'
import {clock,flier,pad} from '../../c/wildForms.js'
import {magnolia} from '../../d/cards/models.js'
import {drop,sat,ease} from '../../g/forms.js'
const aux=(r,x,y,z,scale)=>r.part('axil',b=>{
 // Bridge the rear leaf node to the corolla, without bringing the blades forward.
 b.tube([[0,0,0],[1,3,9],[4,8,20]],t=>.82+.53*t,0x648052,4,14,6)
 leaf(b,V(),V(-26,10,3),6.5,-4,.4,0x527456)
 leaf(b,V(),V(-14,-12,0),4,1,.2,0x799257)
},{x,y,z,scale})
export function dandelion(r,[p,h,d,c],art,w,hgt){
 r.dense=true
 const x=w*.45,y=hgt*.5
 if(art)r.part('base',b=>{
   const fork=V(-9.45,-27,-5.5)
   b.tube([[0,0,-2.6],[-8,-17,-6],fork,[-10,-38,-5]],1.1,0x75814e)
   leaf(b,fork,V(-30,-9,0),4.7,-1,.45,0x718458,0,0,.3)
 },{x,y})
 const a=1.07+.055*h-.12*d-.065*p
 r.part('head'+s.mono+art,b=>clock(b,s.mono?0:2,art),{x,y,rz:-.18*p+.11*h,ry:.38*p,scale:a,emphasis:(s.night?.49:.26)+.19*h})
 // A few loose parachutes lean out ahead of the gust. Their seed
 // attachment points stay on the head until each stalk releases.
 for(let i=0;i<3;i++){
   const t=ease((p-.095*i)/.81),bend=S(P*t),ax=.18+.48*i
   const wind=5+13*h+8*i
   r.part('plume'+i,flier,{x:x+17*C(ax)+wind*t+4*bend,
     y:y-17*S(ax)+(i-1.35)*13*t-6*bend,rz:-1.43+ax-.51*bend+.32*t,
     ry:.28*i-.25*bend,scale:(.69+.2*bend)*(1-.997*ease((t-.68)/.32)),z:9+3*i})
 }
}
export function seed(r,[p,t,d]){
 r.part('flier',flier,{x:15-3*p,y:30-2*p,rz:-.34-.28*p+.08*t,rx:.28+.33*p,z:1,scale:1+.22*p-.14*d,emphasis:p})
}
// Pea-flower raceme. Each floret has one reflexed banner, two wings
// and a keel, all meeting at the same green pedicel. Lower tiers stay in bud.
function pea(b,i){
 const hue=i%3===0?0xbea9db:i%3===1?0xb8a4d1:0xaa95c7
 const mix=(col,t)=>[col>>16&255,col>>8&255,col&255].map(v=>t*v/255)
 b.tube([[0,0,0],[.55,-1,1],[1.2,-2.4,2.6]],.43,0x829361,4,8,5)
 b.oval(V(1,-2.25,2.4),[.97,1.34,.86],0x81768a,4,0,6,.35)
 for(let j=0;j<4;j++)b.sheet(12,10,(s,u,f)=>{
   const t=.5-.5*C(P*s),x=2*u-1,curl=S(P*t),a=j===0?1:j<3?.8:.72
   const spread=(.72+.28*f),flare=Math.pow(Math.max(.001,curl),.57)*(.71+.53*t)
   const w=x*flare*(j===0?4.58:j<3?1.55:1.23)*(j===0?spread:1)
   const y=-2.35-5.1*t*a
   if(j===0)return V(1+w,y+spread*(.78*x*x+2.8*t**3)+.2*S(3*x)*t,2.6+1.9*t+.9*curl-1.5*x*x*curl-.35*S(x*5)*t)
   const side=j===3?0:j===1?1:-1
   return V(1+w+side*(1.25+.52*f)*curl,y+side*.34*t,2.9+2.81*t+1.6*curl-.92*x*x*curl+.35*side*w)
 },2,(t,u)=>mix(j===3?0xe4d6eb:j===0?hue:0xa48abf,.74+.26*t+.045*C(u*16+i)),1,i+j)
 b.oval(V(1,-4.2,5),[.48,.65,.25],0xe3c786,0)
}
// Sample the same spline for the pedicels and their supporting stem.
const stems=[44,37,95].map(len=>path([0,.25,.5,.75,1].map(t=>V(S(t*6+.7)*2*t+7*t,-t*len,-1.4*t))))
function cluster(r,k,x,y,stem,scale,f,hover,highlight,total){
 r.part('stalk'+k,b=>b.tube(stem.points,t=>.84-.56*t,0x6f805a,4,28,6),{x,y,scale})
 for(let i=0;i<total;i++){
   const t=(i+.15)/total,angle=i*2.4+.18*k,pt=stem.getPoint(t),u=ease((f-.19*t)/.8)
   const active=highlight===null?0:Math.exp(-(((t-highlight)/.23)**2))*u
   const small=1.97*(1-.7*t**2.2)
   r.part(k+'flower'+i,b=>pea(b,i),{x:x+pt.x*scale,y:y-pt.y*scale,z:pt.z*scale,scale:scale*small*(.89+.16*u+.13*active),values:[0,.46+.32*u+.22*active],rz:.2+C(angle)*(.89-.54*t)+.21*S(angle*3+hover)*u,ry:.24+S(angle)*1.44,rx:-.04+.3*S(angle)-.11*hover,emphasis:.42+.56*active})
 }
}
export function wist(r,[p,h,d],art,w){
 r.dense=true
 const center=w*.46
 r.part('hook',b=>{
   const rod=twig(b,[[-14,-8,-1],[-5,-2,-1],[2,0,-1],[19,-3,-2]],1.03,0x748151)
   b.tube([rod(.58),[-.4,.38,3],[0,-1,7.4]],.87,0x748151,4,9,6)
   leaf(b,rod(.29),V(-24,-16,-1),4,-1,.2,0x68865d)
   leaf(b,rod(.62),V(25,-14,-3),5,-1,.2,0x5d8055)
   if(art){
     b.tube([rod(.04),[-14.7,-7.3,2],[-14,-8,7.2]],.7,0x748151,4,9,6)
     leaf(b,rod(.49),V(-21,-20,-4),5,-.7,.3,0x728954)
     leaf(b,rod(.23),V(-27,-6,-1),4,-2,-.21,0x537f5e)
   }
 },{x:center,y:13,z:-7})
 cluster(r,0,center,14,stems[0],1+.13*p+.057*h-.095*d,p,h,null,23)
 if(art)cluster(r,1,center-14,21,stems[1],.64+.065*p,p,h,null,15)
}
export function vine(r,[p,row],art){
 r.dense=true
 cluster(r,0,18,12,stems[2],1,p,p,(row+.5)/3,36)
}
// The two blades share the node above the current heading. The
// larger blade tips down first and the smaller blade follows it.
export function bamboo(r,[p,h,d,i,lag=0],art){
 const x=38+76*i,y=40-3*S(P*i)
 const bend=S(P*i)*.16+.08*h
 if(art)r.part('node',b=>{
   const base=twig(b,[[0,0,0],[-4,7,-2],[-12,12,-1],[-23,16,-2]],.95,0x748656)
   leaf(b,base(.54),V(-30,32,0),2.8,2,.44,0x7f8f58)
   leaf(b,base(.71),V(-31,7,0),2.3,-2,.55,0x607644)
 },{x,y,z:3,rz:bend})
 for(const side of [-1,1]){
   const open=side===1?p:lag
   r.part('reed'+side,b=>{
     const blade=leaf(b,V(),V(side===1?32:-17,side===1?16:23,1),side===1?5.71:4.3,side*4,.32*side,side===1?0x60804a:0x71885a,1,-3.3)
     b.tube(f=>[0,.18,.4,.68,.84].map(t=>blade(t,f).add(V(0,0,.37))),t=>.31-.22*t,0xb0b375,4,18,4,1)
   },{x,y,z:3,rz:bend+side*(-.25+.62*open-.14*d),ry:side*(.54-.36*open),rx:.18+.22*d,
     values:[0,open],scale:1-.07*d,emphasis:.16+.46*open})
 }
}
function grove(b){
 const stem=[[0,0,-2],[2,10,-1],[6,16,0],[12,21,1]]
 const base=twig(b,stem,1.07,0x64804f)
 const six=[[.24,-20,16,2,3.8,-3,.46],[.41,-7,27,2,2.9,2,-.4],[.61,27,4,1,3,-3,.22],[.73,6,33,-1,2.84,-2,-.22],[.79,26,25,1,3.2,2,.36]]
 for(const [t,x,y,z,w,bend,roll] of six)leaf(b,base(t),V(x,y,z),w,bend,roll,0x5c8051,1,-4)
 leaf(b,base(.37),V(-23,2,1),2.3,-1.4,.55,0x78915f)
}
export function pathview(r,[primary,stop,hot],art,w,h){
 const x=w*.49,y=h*.54
 // Only the flowering scenes use broad leaves. Withdraw them with
 // their flower, so the independent bamboo stem never inherits them.
 const foliage=sat(2-primary)
 if(art)aux(r,x+S(stop*P)*6-4*foliage,y+8*foliage,-20,foliage)
 const draw=(k,b)=>{const f=Math.max(0,1-Math.abs(primary-k))
   if(!f)return
   r.part('scene'+k,b,{x:x+S(stop*P)*6,y:y+3*(1-f),rz:.42*(stop-.5)+.17*hot,ry:.34*(stop-.5),scale:f*(1+.07*hot),values:[0,.7+.29*stop],emphasis:.7+.28*hot})
 }
 draw(0,b=>flower(b,V(),V(.12,.41,1).normalize(),26,'lily',1,.36))
 draw(1,b=>plum(b,V(),V(.08,.19,1).normalize(),25,'cherry',1,.28))
 draw(2,grove)
}
export function magnify(r,[p,h,d],art,w,hgt){
 r.dense=true
 const t=sat(.24+.63*p+.14*h-.18*d)
 r.part('magnolia',b=>magnolia(b,art,3,true),{x:w*.51,y:hgt*.55,scale:.61+.08*p+.05*h-.056*d,rz:-.23+.31*p,rx:-.18+.23*p,values:[0,...Array.from({length:9},(_,i)=>ease((t-i*.017)*1.16))],emphasis:.58+.31*p})
}
export function lilies(r,[p,h,d,lift,time=0],art,w,hgt){
 const x=w/2,y=hgt*.65,tilt=.78-.41*p,open=p+.11*h-.08*d
 const py=y+6-3*p-3*lift
 r.part('pad',b=>pad(b,1),{x:x-7,y:py,z:-7,scale:1.58+.17*h-.13*d,rx:-.98-.15*p,rz:.5})
 if(art)r.part('back',b=>pad(b,2),{x:x+21,y:py-6,z:-15,scale:1.18,rx:-1.08,rz:-1.66})
 r.part('flower',b=>flower(b,V(),V(0,0,1),27,'lily',1,.05),{x:x+4,y:y-1-6*p-4*lift,scale:.86+.21*p+.05*lift,rx:-tilt-.26,ry:.12,rz:.17*p-.19*time,z:2.5,values:[0,sat(open)],emphasis:sat(open)})
 r.part('drop',drop,{x:x-25,y:py+2,scale:.37,z:.4,values:[0,h*.2]})
}

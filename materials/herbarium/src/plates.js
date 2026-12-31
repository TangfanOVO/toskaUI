import {blade,lens,pad,nymphaea,rachis} from './linked.js'
import {fern,trio} from './herbs.js'
import {switchFlower,petiole} from './switch-flower.js'
import {lily} from './lily.js'
import {moon,rose,tea,rosebud,inflorescence} from './flowers.js'
import {Garden,V,S,C,P,TAU,polar,path,frame,seed} from './loft.js'
import {leaf,twig,bud,flower,plum,leafBranch} from './botany.js'
function cover(b){
 const a=twig(b,[[378,95,-30],[312,71,-17],[282,43,-10],[220,15,-9],[173,10,-4],[104,-20,2],[62,-51,4],[-14,-72,8],[-61,-69,15],[-120,-74,16],[-170,-55,17]],9.2,0x3c3030)
 const c=twig(b,[a(.34),[132,47,-19],[84,71,-13],[33,72,-10],[-14,89,-21],[-72,92,-12]],4.6)
 const d=twig(b,[a(.57),[14,-17,8],[-25,9,9],[-73,12,10],[-123,38,14],[-163,43,10],[-218,60,9]],4.7)
 const e=twig(b,[a(.75),[-70,-36,12],[-123,-33,9],[-159,-3,10],[-211,6,9],[-246,22,2],[-291,30,-5]],3)
 const h=twig(b,[a(.22),[232,-24,2],[173,-67,-3],[115,-82,8],[81,-83,12]],4.3)
 const j=twig(b,[c(.43),[82,95,-8],[45,113,-4]],1.67)
 const k=twig(b,[d(.51),[-99,55,-12],[-141,76,-11]],1.9)
 const g=twig(b,[e(.62),[-207,-19,5],[-256,-24,6],[-271,-15,1]],1.7)
 let i=0
 const blossom=(base,x,y,z,dx,dy,dz,r,pink=false,index=0)=>{
   const v=V(dx,dy,dz).normalize(),p=V(x,y,z)
   b.tube([base,base.clone().lerp(p,.52).add(V(1,4,-2)),p.clone().addScaledVector(v,-r*.13)],r*.048,0x82534d,4,8,6)
   // Open from the parent branch toward the smallest tips.
   const wave=x>120?1:x>30?2:x>-90?3:x>-175?4:5
   plum(b,p,v,r,pink?'cherry':'plum',wave,index?.16:.27,++i*731,i*2.3)
 }
 blossom(a(.33),182,25,22,-.22,.41,1,39,false,1)
 blossom(a(.33),137,1,18,-.82,-.55,.53,25,true)
 blossom(c(.48),61,66,11,-.45,.38,.82,29,true)
 blossom(c(.49),99,56,2,.34,-.12,.78,16)
 blossom(c(.84),-28,88,-4,-.26,.6,.3,15)
 blossom(h(.47),182,-56,4,-.34,-.38,1,21)
 blossom(h(.66),144,-65,16,-.66,-.6,.52,18,true)
 blossom(a(.6),41,-38,31,-.48,.12,.82,41,false,1)
 blossom(a(.625),1,-66,20,-.22,-.4,.81,23,true)
 blossom(d(.255),-24,5,22,-.74,.35,.54,20)
 blossom(d(.54),-118,37,29,.29,.16,1,32,true,1)
 blossom(k(.5),-124,62,-10,-.66,.38,.42,18)
 blossom(d(.87),-184,51,9,-.56,.65,.43,14)
 blossom(e(.33),-112,-39,20,-.3,-.37,.68,24)
 blossom(e(.59),-188,3,30,-.4,.2,1,22,false,1)
 blossom(g(.64),-241,-18,4,-.6,-.48,1,10,true)
 blossom(e(.9),-263,28,4,-.58,.66,.65,9)
 blossom(a(.94),-146,-67,18,-.79,-.18,1,10,true)
 blossom(d(.51),-83,51,16,.47,.32,.78,16,true)
 blossom(d(.51),-111,11,12,.41,-.59,.45,13,true)
 blossom(a(.345),197,-4,26,.82,-.5,.39,15)
 blossom(a(.47),101,-13,21,-.2,.54,.79,16)
 blossom(a(.47),113,-34,11,.33,-.52,.19,10)
 blossom(e(.6),-205,-8,7,-.9,-.22,.57,11)
 blossom(c(.42),42,45,8,-.76,-.4,.19,13,true)
 blossom(a(.71),-39,-57,12,.09,.71,.23,13)
 const tips=[[d,.52,-17,37],[c,.4,21,-31],[e,.37,-12,24],[a,.29,-18,-51],[a,.62,-7,-21],[a,.38,-22,-35],[a,.39,-35,1],[d,.72,-14,15],[c,.56,-34,-17],[c,.32,-8,-24],[e,.59,-23,34],[h,.6,20,-26],[a,.62,45,1],[a,.64,-15,22],[a,.21,48,-63],[a,.24,107,-4]]
 tips.forEach(([l,t,x,y],n)=>leaf(b,l(t),l(t).add(V(x,y,3)),Math.hypot(x,y)*.2,x*.15,n%2?.6:-.29,n%2?0x768645:0x567450,0,0,.12))
 for(const [line,t,x,y,s] of [[c,.97,-7,6,5],[k,.98,-4,2,6],[d,.66,-8,-6,7],[d,.94,4,8,5],[g,1,-3,5,4],[e,.68,-3,5,4],[a,.57,6,7,7],[a,.68,-3,3,6],[a,.88,-5,-6,5],[h,.87,3,-5,6],[c,.73,-2,3,6],[a,.12,-8,8,8],[d,.41,1,4,6],[j,.41,3,7,5]]){
   const p=line(t),q=p.clone().add(V(x,y,2))
   b.tube([p,q],1.1)
   bud(b,q,V(x,y,4),s,0xffb1ad)
 }
}
function dew(b){
 // A pinned underside and a neck that gathers when the droplet accelerates.
 b.sheet(42,56,(u,v,f)=>{
    const a=TAU*v,q=P*u,y=C(q)
    const r=22*S(q)*(1-.043*y-.228*f*Math.pow(Math.max(0,y),2.7))*(1+.018*S(3*a+1.4)*S(q))
    return V(r*C(a),y*(18.6+3.55*f)+2.25*f*y**10-1.8*S(q)*S(q)+.72*C(a)*S(q),r*S(a))
 },6,0xebffff,1)
}
function sedge(b){
 const a=leaf(b,V(-140,-32,-12),V(4,-9,7),12,18,-.44,0x438065,1,-16,.035)
 for(const [t,r] of [[.48,2.4],[.75,1.7]])b.oval(f=>a(t,f).add(V(0,r*.69,r*.66)),[r,.8*r,r],0xb3dddd,6,1,12)
}
function runner(b){
 const l=twig(b,[[-132,9,-11],[-92,-9,-5],[-66,-14,-9],[-24,-8,-11],[64,-14,-9],[108,-10,-7],[148,10,-4]],1.86)
 leaf(b,l(.21),V(-145,37,2),13,12,-.32)
 leaf(b,l(.13),V(-133,-30,-9),12,-7,.54)
 leaf(b,l(.79),V(143,32,-6),11,11,.27)
 leaf(b,l(.84),V(130,-32,-8),11,3,.38)
}
function sprout(b){
 const l=twig(b,[[-96,-15,-5],[-81,-12,-5],[-67,-4,-4],[-56,1,-4],[-39,0,-3]],1.76)
 leaf(b,l(.11),V(-120,11,2),7,5.5,-.24,0x487267)
 leaf(b,l(.43),V(-83,-33,1),6.3,3,.29,0x628867)
 const q=V(-84,15,1)
 b.tube([l(.56),V(-74,6,0),q],1.12,0x644537,4,9)
 bud(b,q,V(-.52,.8,.15),5.79,0xffd6da)
}
// Coordinates shared with the range's hit geometry. The upper margin is
// the meniscus contact line, 0..100% maps to x -125..125.
export function bankHeight(t){return 15-16*S(t*P)+6*t-1.7*S(t*P*2)}
function rush(b){
 const curve=(u,v)=>{
   const t=u*1.14-.07
   const wave=S(u*P),width=25*wave**.67*(1.19-.34*u)
   const roll=.32*C(t*4)-.13*S(t*9)
   return V(t*250-125,-bankHeight(t)-v*width*(.97+.075*C(t*19+v))+3*wave*S(v*P)*C(t*4.6),
    roll*v*width+wave*(S(v*P)*-5+1.02*S(15*t+17*v)+.41*C(60*t+22*v)))
 }
 b.sheet(142,30,(u,v)=>curve(u,v),3,0x437968,0)
 b.tube(()=>[0,.14,.29,.44,.57,.7,.87,1].map(u=>curve(u,.48).add(V(0,0,.58))),t=>.16+.66*(1-t),0x839c74,3,60,7,0)
 const foot=curve(.004,.47)
 leaf(b,foot,V(-77,-40,-6),8,6,-.61)
 leaf(b,foot,V(-122,25,-9),7.6,10,.4)
 leaf(b,foot,V(-104,8,-6),4.3,7,-.47)
 for(const [u,v,r] of [[.22,.75,2.36],[.254,.74,1.34],[.7,.6,1.65]])b.oval(curve(u,v).add(V(0,0,2)),[r,.84*r,r],0xc5dddd,6,0,12)
}
function camellia(b,branched=false){
 if(branched){
 const branch=leafBranch(b,[[197,-81,-19],[120,-56,-22],[73,-30,-14],[37,-19,-10],[15,-6,-10]],[
 [.26,50,-87,13,19,6,.54],[.43,142,64,-20,25,-19,-.42,0x23574a],[.73,102,78,-26,21,7,.39],[.79,-38,-87,-6,23,7,.5],[.36,171,-14,-15,17,-8,.27]
 ],4)
 b.tube([branch(.84),branch(1),V(12,0,0)],t=>1.35+2.4*t,0x516646,4)
 b.tube([branch(.316),[109,-17,-2],[123,5,-4]],2.8,0x464e30)
 bud(b,V(123,5,-4),V(.45,.91,.11),14,0xf8f5ef)
 }
 tea(b,V(12,0,0),V(-.42,.31,1),79)
}
function pond(b,branched=false){
 if(branched)for(const [x,y,r,phi] of [[44,-22,38,1.93],[-44,-29,35,-.25]]){
   b.sheet(19,68,(t,v)=>{
     const a=phi+v*5.76,s=t*r*(1+.025*C(6*a)-.041*S(a*3)+.018*C(27*a))
     return V(x+s*C(a),y+.54*s*S(a),-46+3*t*(1+.29*C(9*a)))
   },8,0x57765e)
 }
 lily(b)
}
export const sizes={
 raceme:[300,120],racemeTwig:[300,120],pad:[50,47],padTwig:[50,47],crown:[62,62],crownTwig:[62,62],
 fernSeam:[280,64],fernSeamTwig:[280,64],fernTop:[280,64],fernTopTwig:[280,64],fernBase:[280,64],fernBaseTwig:[280,64],
 cover:[680,232],moon:[191,182],moonTwig:[360,194],
 trail:[148,50],trailB:[148,50],trailC:[148,50],jewel:[56,56],jewelB:[56,56],jewelC:[56,56],dew:[56,56],sedge:[300,98],camellia:[188,188],camelliaTwig:[360,194],
 trio:[360,104],trioTwig:[360,104],rail:[50,50],runner:[300,98],sprout:[300,98],rush:[300,98],
 rosebud:[163,156],rosebudTwig:[293,204],rose:[163,156],roseTwig:[293,204],pond:[154,118],pondTwig:[172,118],fern:[330,174],fernTwig:[330,195]
}
const make={cover,moon,dew,camellia,trio,rail:switchFlower,sedge,rose,pond,fern,runner,rosebud,sprout,rush,trail:petiole,trailB:b=>blade(b,2),trailC:b=>blade(b,3),jewel:b=>lens(b),jewelB:b=>lens(b,2),jewelC:b=>lens(b,3),
raceme:inflorescence,pad,crown:nymphaea,fernSeam:rachis,fernTop:(b,a)=>rachis(b,a,1),fernBase:(b,a)=>rachis(b,a,-1)}
export function model(name){
 const id=name.replace('Twig',''),b=new Garden()
 make[id](b,id!==name)
 const g=b.geometry()
 g.userData.kind=id.startsWith('trail')?70:id.startsWith('jewel')?71:id==='raceme'?7:id==='pad'?72:id==='crown'?8:id.startsWith('fern')?9:Object.keys(make).indexOf(id)
 return g
}

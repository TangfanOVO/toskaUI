import {V,C,S,P,TAU,polar,seed,path} from '../loft.js'
import {flower} from '../botany.js'
import {nodes} from './connections.js'

// All stems, florets, seed coats and lamellae use local 3D coordinates.
// Each part preserves its attachment during articulation and redraws.
const {min,max,abs}=Math
const sat=t=>min(1,max(0,t))
const smooth=t=>sat(t)**2*(3-2*sat(t))
const cup=t=>max(0,S(P*t))
const p=(x=0,y=0,z=0)=>V(x,-y,z)
const jade=0x70a787,fresh=0x9fbc69,stem=0x8ca070,honey=0xe5ad64
const dye=(h,g)=>[h>>16&255,h>>8&255,h&255].map(v=>v*g/255)
const pipe=(b,arr,r,color=stem,k=0,key=0,steps=0)=>{
 const list=pts=>pts.map(a=>Array.isArray(a)?p(...a):a)
 b.tube(typeof arr==='function'?f=>list(arr(f)):list(arr),r,color,k,steps||max(9,arr.length*5),7,key)
}
const place=(g,id,x,y,fn,opt)=>g.part(id,fn,{x,y,...opt})
const dew=(g,id,x,y,scale,z=10)=>place(g,id,x,y,b=>{
 b.sheet(24,36,(t,u)=>{
   const h=P*t,a=TAU*u,r=S(h)*(1-.15*C(h))
   return V(r*C(a),r*S(a)*.94,C(h)*.85)
 },6,0xc8e2e6)
},{scale,z})
// Slightly different laminae grow from the same basal vein. Width, twist
// and curling edge vary independently. Vein ridges follow the actual sheet.
function blade(b,base,tip,w,curve=1,col=jade,key=0,small=false,style=0){
 const v=tip.clone().sub(base),n=V(-v.y,v.x,0).normalize(),l=v.length(),a=l+curve
 const at=(t,x,f)=>{
   const fold=key?1-f:0,roll=(.23+.32*S(a)+.44*t)+fold*.92
   const lobes=style===1?1+.18*C(8*P*t+.45*x):1
   const width=w*x*cup(t)**(style===2?.51:.73)*(1.19-.29*t)*lobes*(1+.041*S(58*t+.91*x)*abs(x)**4)
   const y=width*C(roll)+curve*cup(t)+.06*w*S(t*8)*x*x
   const z=width*S(roll)+abs(width)*(.25+.08*C(t*7))+.55*w*cup(t)-.12*w*C(21*t)*x*x*cup(t)
   return base.clone().addScaledVector(v,t*(1-.23*fold)).addScaledVector(n,y).add(V(0,0,z+.29*l*fold*t*t))
 }
 b.sheet(small?10:27,small?5:12,(t,u,f)=>at(t,2*u-1,f),3,col,key,a)
 if(!small){
   pipe(b,f=>[.01,.25,.43,.6,.84,.99].map(t=>at(t,0,f).add(V(0,0,.22))),t=>.46-.39*t,0xb9c790,0,key,16)
   if(l>=21)for(let i=0;i<5;i++)for(let side of [-1,1]){
     const start=.09+i*.129+.022*side
     pipe(b,f=>[0,.48,.93].map(k=>at(start+.19*k,k*side,f).add(V(0,0,.16))),t=>.2-.15*t,0x9daf76,0,key,6)
   }
 }
}
const sprout=(b,x,y,dx,dy,w,curve,color,key,small,shape,z=0)=>blade(b,p(x,y,z),p(x+dx,y+dy,z+1.7),w,curve,color,key,small,shape)
function almond(b,r,clr=honey){
 b.sheet(21,22,(t,u)=>{
    const a=u*TAU,d=r*cup(t)**.73*(1+.13*(.5-t))*(1+.042*C(9*a+.4*t))
    return V(C(a)*d+.24*r*cup(t),r*(2.61*t-1.25),d*S(a)*.79)
 },0,(t,u)=>dye(clr,.91+.14*t+.063*S(54*u)))
}
function embryo(b){
 for(const k of [-1,1])b.sheet(15,12,(t,u,f)=>{
  const d=(u-.5)*P,r=4.2*cup(t)**.69
  return V(7*(2*t-1),1.49*S(d)*r*.5-.54*k*t,r*C(d)*k).applyAxisAngle(V(0,0,1),.12+.34*k*f)
 },0,(t,u)=>dye(k>0?0xbd8351:0xe8be76,.73+.12*S(19*u)+.26*t),1)
 pipe(b,[[-2,1],[.4,3,1],[4,3,1]],t=>.94-.72*t,0xe1ceaa)
}
function typing(g,{z,h,d,art}){
 const x=218+9*z,lean=.145*h-.16*d
 place(g,'runner',4,57,b=>pipe(b,[[0,0],[41,-1,1],[86,1],[142,-1.1,1],[186,0],[220,0]],.76,0x779d8a),{scale:[(x-3)/220,1,1],z:-2})
 place(g,'seed',x,57,embryo,{values:[0,z],z:4,ry:-.22-.35*z})
 const len=19+16*z-1.8*d
 place(g,'neck',x,57,b=>{
   pipe(b,[[1,0,-2],[0,0],[0,0,3.8]],1.01,0x9bb566)
   pipe(b,[[0,0],[-4,-13,-1],[-4,-24,1],[0,-34,0]],t=>1.45-.65*t,0x9bb566)
 },{scale:[1,len/34,1]})
 place(g,'seedling',x,57-len,b=>{
  sprout(b,0,0,-25,-14,7.6,-5.4,jade,1,false,2)
  sprout(b,0,0,27,-10,8.3,6.1,fresh,1,false,2)
  sprout(b,0,0,1,-14,3,1.72,fresh,1)
 },{values:[0,z],rz:lean-.14+.18*z,ry:.13+.41*(1-z),scale:.79+.21*z})
 if(art){
  place(g,'young',x-4,57-len*13/34,b=>sprout(b,0,0,-19,-8,4,-2,jade),{z:-1,scale:.25+.75*z,ry:-.29})
  place(g,'grass',x-38,57,b=>{
   for(let i=0;i<7;i++)sprout(b,i*6,0,5*C(i),-5.31-2.04*C(7*i),1.65,1.31*S(i),i%2?jade:fresh,0,true)
  },{z:-2})
 }
}
function quote(g,{z,h,d,art}){
 place(g,'stem',3,61,b=>{
   pipe(b,[[0,0],[11,-6,-1],[20,-24],[17,-41],[12,-53]],t=>1.76-t,stem)
   sprout(b,14,-10,-14,-20,5,-2.35,jade)
   sprout(b,19,-30,12,-22,5.7,4.5,fresh,1)
 },{values:[0,.52+.48*h]})
 if(art){
   // Roll each frond from its own insertion, not the foot of the stem.
   place(g,'frond0',20,20,b=>sprout(b,0,0,-14,-14,4.7,-1.8,jade),{rx:h*.32})
   place(g,'frond1',14,55,b=>sprout(b,0,0,21,-11,4.3,3.8,fresh),{z:-1,rx:h*.32})
   place(g,'frond2',15,8,b=>sprout(b,0,0,13,-3,3,1.2,jade),{rx:h*.32})
 }
 const turn=.21*(1-z)
 place(g,'curl',23,37,b=>{
   pipe(b,[[0,0],[2,-12,1],[10,-19,2],[22,-20,3],[30,-14,1],[29,-5,2],[24,-4,4],[21,-8,5],[24,-10,5],[29,-7,4]],t=>1.17-.55*t,0x98ae78)
 },{ry:turn})
 const reach=smooth(z*1.18),rise=.84+.16*reach
 const x=23+29*C(turn)+4*S(turn),depth=4*C(turn)-29*S(turn)
 if(reach>.001)place(g,'tendril',x,30,b=>pipe(b,[[0,0],[16,4],[48,6,2],[84,4,-1],[120,5],[151,3,-1]],t=>.96-.38*t,0xa5ba85),{scale:[reach,rise,1],z:depth})
 if(z>.15)place(g,'small-leaf',x+16*reach,30+4*rise,b=>sprout(b,0,0,15,6.5,3.1,-2.4,fresh),{scale:smooth((z-.15)*3.5),rz:d*.17,z:depth})
 if(art&&z>.71)place(g,'tail',x+120*reach,30+5*rise,b=>sprout(b,0,0,19,6.7,3.77,-1.2,jade),{scale:smooth((z-.71)*5),z:depth})
 if(z>.75)place(g,'tip',x+151*reach,30+3*rise,b=>pipe(b,[[0,0],[7,-1,1],[10,-6,1],[6,-10,2],[1,-9,1],[2,-6]],t=>.68-.42*t,0xb3ba77),{scale:smooth((z-.75)*4),rz:.18*d,z:depth-1})
}
function fern(g,{z,h,d,t,busy,art}){
 const oscillate=busy?S(t*4)*.13:0
 if(art)place(g,'companion',36,84,b=>{
   const trunk=t=>[-21*S(t*1.49),-40*t]
   pipe(b,Array.from({length:11},(_,i)=>trunk(i/10)),1.06,0x809b6e)
   for(let i=1;i<11;i++){
     const u=i/11
     for(let k of [-1,1])sprout(b,...trunk(u),(-3.8+k*9.2)*cup(u)**.61,-7.8+k*4.4,1.96,-1.66*k,jade,0,true,1)
   }
   sprout(b,0,0,31,-7,5.47,5,jade)
 },{z:-8,rz:.12*h})
 let x=34,y=84
 const count=22,step=3.29
 for(let j=0;j<count;j++){
   const u=(j+.5)/count,coil=sat((u-.335)/.665)
   const a=-1.37+.08*u-.24*S(5.82*u)+u*(.08*h-.12*d+oscillate)+(1-z)*9.24*coil**2.5
   const reveal=smooth((z-u*.71+.03)*3.36)
   place(g,'stem'+j,x,y,b=>{
     pipe(b,[[-.17,0],[step*.5,.05],[step+.17,0]],1.69-.72*u,0xb8ca7c,0,0,4)
     if(j>1)for(let side of [-1,1]){
       const width=17*cup(u)**.71*(1+.115*S(j*2.82+side))
       const size=2.1+10.2*(1-smooth((u-.21)*3))
       b.sheet(15,8,(t,v,f)=>{
          const k=2*v-1,l=size+(width-size)*f
          const d=.78+(.54-.23*u)*f
          const across=l*k*cup(t)**.65*(.135+.024*C(8*P*t))
          const h=l*t
          return V(1.4+h*C(d)+2.6*cup(t)*f+across*S(d),side*(h*S(d)-across*C(d)),.28*l*cup(t)+abs(across)*.45+.33*side)
       },3,side===1?0x9bb855:jade,1,u)
     }
   },{rz:-a,values:[0,reveal],z:.22*j})
   x+=step*C(a);y+=step*S(a)
 }
 place(g,'crown',x,y,b=>b.oval(V(),[1.6,1.8,1.6],0xd1d691),{z:4})
}
function transfer(g,{z,h,d,art}){
 const at=u=>[9+237*u,33+4*S(6.6*u)-7*u]
 place(g,'path',0,0,b=>pipe(b,Array.from({length:17},(_,i)=>at(i/16)),.66,0x718c78))
 place(g,'root',...at(0),b=>{
   sprout(b,0,0,5,-25,5.3,3.5,jade,1)
   sprout(b,0,0,15,-9,4.61,2.72,fresh,1)
 },{rz:.09*h,values:[0,.64+.36*h]})
 if(art)place(g,'young',...at(0),b=>{
   sprout(b,0,0,-3,-21,3,-1.4,jade)
   sprout(b,0,0,18,12,3.6,-2.9,fresh)
 })
 for(let j=0;j<10;j++){
   const f=sat(z*10-j),u=(j+1)/10
   if(f>.003){
     const [x,y]=at(u-.1),[x1,y1]=at(u-.1+f*.1)
     place(g,'vine'+j,x,y,b=>pipe(b,[[0,0],[24,0]],1.18,0xa7bf8b,0,0,5),{rz:Math.atan2(y-y1,x1-x),scale:[Math.hypot(x1-x,y1-y)/24,1,1]})
   }
   const q=smooth((z-u+.003)*14)
   if(q>.001&&j<9){
    const [dx,dy,w,bend]=[
     [-14,-13,5.3,-3.4],[-2,13,4.1,-2.5],[11,-23,7.35,4.4],
     [17,9,4.13,-3.4],[-7,-13,4.3,2.13],[-9,-19,6.68,-4.6],
     [9,12,4.65,-2.76],[6,-17,6.2,2.45],[12,-9,4.1,2.3]
    ][j]
    place(g,'leaf'+j,...at(u),b=>sprout(b,0,0,dx,dy,w,bend,j%2?fresh:jade,1),{scale:.07+.93*q,values:[0,q],rz:d*.09,rx:.26*S(7.5*j)})
    if(art&&j%3!==0)place(g,'side'+j,...at(u),b=>{
      const a=j%2?-1:1
      sprout(b,0,0,a*(11+5*C(j)),dy<0?8:-9,3.77,3*S(j),jade)
    },{scale:q,ry:.44*C(2*j)})
   }
 }
 const final=smooth((z-.923)*16)
 place(g,'tip',...at(z),b=>flower(b,V(),V(.51,.36,1),11.4,'plum',1,.04,682),{values:[0,final],ry:.46*(1-final),rz:.39*final,scale:.77+.23*final})
}


export function herbs(c,n,s,stage){
 const fn=[typing,quote,fern,transfer,null,records,pair,moss,hyphae,draft][n]
 if(!fn)return false
 fn(stage,s)
}
// Axillary growth roughens each branch without altering its touch anchors.
function branch(b,points,width,phase){
 const bark=(t,v)=>{
  const g=.98+.16*S(t*47+phase)+.17*C(18*v+7*t)+.11*S(26*v+35*t)+.13*C(137*t+phase)
  return dye(0x99806b,g)
 }
 const radius=t=>width*(1-.61*t+.054*S(t*51+phase)+.073*C(18*t))
 pipe(b,points,radius,bark,0,0,points.length*7)
 const rnd=seed(109+phase)
 for(let i=1;i<points.length-1;i++){
   const [x,y,z=0]=points[i],r=radius(i/(points.length-1))
   if(i%2===0)b.oval(p(x,y,z),[1.42*r,1.22*r,r],0x957861,4,0,6,.17*S(i))
   const s=i%2?1:-1
   b.oval(p(x+s*.44*r,y-s*.57*r,z+.91*r),[.98*r,.16*r,.2*r],i%3?0xbe9a72:0x685346,0,0,4,rnd()*.4)
   if(i%4===1){
    const tip=[x+3.7*s,y-3+rnd()*1.7,z+.97*r]
    pipe(b,[[x,y,z],[x+1.4*s,y-1,z+.6*r],tip],t=>r*(.69-.54*t),0x8b6d57)
    b.oval(p(...tip),[.55,1.02,.69],0xd0b277,0,0,5,s*.74)
   }
 }
}
function records(g,{z,h,d,art,info={}}){
 place(g,'twig',0,0,b=>{
  branch(b,[[2,70,-3],[14,65,-1],nodes[0],[47,52,-2],[56,52,-3],[71,45,-3],nodes[1],[117,44,-2],[132,49,-4],[145,49,-2],nodes[2],[182,39,-1],[190,40,-3],[203,34,-2],nodes[3],[241,22,-1],[254,20,-1]],1.81,2)
  for(let [x,y] of nodes){
   b.oval(p(x,y),[1.95,1.98,1.67],0xb49167,4)
   pipe(b,[[x,y],[x-1.6,y-4,1],[x,y-9,1]],.82,stem)
  }
 })
 for(let [i,[x,y]] of nodes.entries()){
  const complete=smooth(z-i),current=1-sat(abs(i-z)),over=i===info.over
  const turn=i%2?1:-1
  const action=over?.18*h-.17*d:0
  place(g,'shoot'+i,x,y,b=>{
    sprout(b,0,0,turn*24,-20,7.23,4.1*turn,i%2?jade:fresh,1)
    sprout(b,0,0,-turn*13,-15,4.69,-3.1*turn,fresh,1)
  },{scale:.35+.61*complete+.31*current,rz:action+.24*S(i),values:[0,complete]})
  if(art)place(g,'spray'+i,x,y,b=>sprout(b,0,0,-turn*24,-8,4.3,-turn*4.4,jade),{scale:.4+.42*complete+.31*current})
  if(i===3||complete<.999){
   place(g,'flower'+i,x,y-9,b=>flower(b,V(),V(.17*turn,.61,.81),17.46,'cherry',1,.025,442+i),{emphasis:i===3?max(current,complete):current,scale:i===3?.53+.47*max(complete,current*.61):(.54+.33*current)*(1-complete),values:[0,i===3?complete:.29*current],z:1,rx:action+.39*complete})
  }
  if(i===3&&art&&complete>.06)place(g,'white',x,y,b=>{
    pipe(b,[[0,0],[6,-3,2],[13,-6,5]],.73,stem)
    flower(b,p(13,-6,5),V(-.18,.19,1),9,'plum',1,.08,635)
   },{scale:complete,values:[0,complete]})
  if(i===2&&current>.02)dew(g,'pearl',x+15,y-6,(6.87+h)*current)
 }
}
function pair(g,{z,art,info={},h,d,w}){
 for(let i=0;i<2;i++){
   const k=i?1:-1,done=info.pair?.[i],x=122+81*k
   const weight=i?z:1-z,angle=.06+.24*weight
   const advance=info.last===i?smooth(w*1.36):1
   const over=info.over===i
   const grow=done?advance:1-advance
   place(g,'arm'+i,122,49,b=>{
     branch(b,[[0,0],[10*k,-8,1],[21*k,-11+k*2,2],[29*k,-13+k,2],[41*k,-19,3],[56*k,-19+2*k,1],[64*k,-22,1],[73*k,-21-k,2],[81*k,-24,1]],1.59,5+2*i)
     pipe(b,[[81*k,-24,1],[80*k,-25,5],[81*k,-28,12]],.89,stem)
     pipe(b,[[29*k,-13+k,2],[30*k,-15,4],[31*k,-19,11]],.79,0x887545)
     sprout(b,30*k,-15,-k*6,-3,1.99,1.66,fresh,0,false,0,4)
     sprout(b,81*k,-24,k*24,-6,5.13,4*k,jade,0,false,0,1)
     sprout(b,64*k,-22,-14*k,13,5.47,-1*k,jade,0,false,0,1)
   },{rx:angle})
   if(art)place(g,'armleaf'+i,122+41*k,49-19*C(angle)+3*S(angle),b=>{
     sprout(b,0,0,18*k,-20,5,4.9*k,fresh)
     sprout(b,0,0,16*k,11,4.61,-3*k,jade)
   },{z:19*S(angle)+3*C(angle),ry:.29-.46*weight})
   place(g,'petal'+i,x,49-28*C(angle)+12*S(angle),b=>flower(b,V(),V(-.19*k,.14,1),16.47,i?'cherry':'plum',1,.04,940+i),{z:28*S(angle)+12*C(angle),emphasis:grow,values:[0,.04+.96*grow+.16*(1-grow)*Number(over)],scale:.69+.31*grow+.08*Number(over),rz:k*(.2+.19*Number(over)-.21*d*Number(over))})
 }
 const q=S(z*P),pos=91+62*z
 place(g,'grain',pos,24-8*q,b=>{
    almond(b,6.01)
    pipe(b,[[1,-1,4.08],[1,-5,2],[2,-9]],.55,0xe2d4a9)
    sprout(b,2,-7,5,-3,1.37,1.23,fresh,0,true)
 },{rz:.51-1.15*z+.41*q,ry:.28+q*2,z:14,scale:1+.21*q})
}
function mats(b){
 const rand=seed(327)
 pipe(b,[[0,0],[18,.95],[42,-.27],[72,.24],[103,.09],[139,.67]],.67,0x799665)
 for(let i=0;i<62;i++){
   const x=i*2.19+rand(),y=.52*C(i)+rand()-.5
   const side=i%2?1:-1
   b.oval(p(x,y,1),[1.34+rand(),.82+rand()*.87,1.2],i%3?0x759152:0x8dbe82,0,0,4,i)
   if(i%3===1)sprout(b,x,y,2.09+rand()*.72,side*(2.4+rand()),1.41,side*.46,jade,0,true)
 }
}
function moss(g,{z,art,aux,info={},h}){
 const x=y=>13+2.2*S(y/17)
 place(g,'stalk',0,0,b=>pipe(b,Array.from({length:14},(_,i)=>[x(5+6.8*i),5+6.8*i]),1.04,0x879560))
 for(let j=0;j<10;j++){
   const y=12+8*j,q=Number(j<=info.furthest)
   place(g,'stem'+j,x(y),y,b=>{
    for(let k of [-1,1])sprout(b,0,0,k*(9+1.2*S(j)),-5.96+1.35*C(j+k),3.46,1.13*k,k===1?fresh:jade,1,true)
   },{z:.22,scale:.83+.32*q,values:[0,.44+.56*q],rz:.17*C(j)+.08*h})
 }
 for(let j=0;j<4;j++){
   const i=Math.floor(aux)+j,y=(i-aux)*32+29
   if(i>9||y<3||y>96)continue
   const f=1-sat(abs(z-i)),active=f>.03,mark=info.over===i
   if(i!==info.mark)continue
   const width=26+((info.lengths?.[i]||7)*16+5)*(.65+.35*smooth(f))
   place(g,'trail'+j,x(y-3),y,mats,{scale:[width/139,.88,.7],z:1.4})
   if(active||mark)place(g,'capsule'+j,25,y-1,b=>{
    pipe(b,[[0,0],[-2,-6],[2,-13]],.79,0xb39355)
    b.oval(p(3,-14,1),[2.59,4.4,2.42],honey,0,0,9,-.59)
    b.oval(p(4,-16,1),[2.3,2.1,2.23],0xe8c781)
   },{z:1.4,scale:active?.62+.38*f:.66})
   if(art)place(g,'fiber'+j,19,y,b=>{
     pipe(b,[[0,0],[1,-9],[0,-18]],.46,0xb3af57)
     b.oval(p(0,-17),[1.41,2.94,1.51],0x9fb96c,0,0,5,.2)
   },{scale:.55+.45*f,z:1.4})
 }
 const y=12+aux*8
 dew(g,'water',x(y),y,7.63+h)
}


function cap(b){
 const r=13.46
 const height=16.2
 const curve=t=>V(1.6*S(5.8*t-.03)*t,height*t,.6*S(t*P))
 b.tube(Array.from({length:10},(_,i)=>curve(i/9)),t=>2.05-.67*cup(t)+.48*t,0xede1ba,0,21,11)
 const top=curve(1)
 const hood=(u,a,f)=>{
  const edge=1.87*S(3*a-.12)+.58*S(8*a+.16)+.25*C(16*a)
  const radius=(.69+.31*f)*r*S(u*1.51)*(1+.022*C(a*8)+.061*S(a*3))
  // A fluted margin lifts independently of the small central umbo.
  const y=2.8+(1-u**1.7)*(9.7-4.2*f)+1.1*(1-u)**5+u*u*(edge-.55*C(3*a)-3*(1-f))+u**8*(2*f-1.67)
  return top.clone().add(V(radius*C(a),y,radius*S(a)))
 }
 b.sheet(28,86,(u,v,f)=>hood(u,v*TAU,f),0,(t,u)=>dye(0xcb946b,.76+.21*t+.16*(1-t)**3+.29*t**8+.092*S(u*188.49+t)+.047*S(u*471.24+t)),1)
 b.sheet(5,86,(t,u,f)=>hood(1-.014*S(P*t),u*TAU,f).add(V(.17*C(u*TAU)*cup(t),-.84*t,.17*S(u*TAU)*cup(t))),0,(t,u)=>dye(0xfde8c5,1.06-.18*t+.064*C(40*P*u)),1)
 b.sheet(12,68,(t,u,f)=>{
   const a=u*TAU
   return top.clone().lerp(hood(1,a,f),t).add(V(0,-.64*t-.85*cup(t),0))
 },0,0x885540,1)
 for(let j=0;j<26;j++){
   const angle=j*TAU/26
   b.sheet(14,6,(t,u,f)=>{
     const a=angle+.146*(u-.5)+.039*cup(t)
     const v=.113+.864*t
     const pt=top.clone().lerp(hood(1,a,f),v)
     pt.y-=.63*v+cup(v)*(.84+(2.65+.65*C(j*4))*cup(u)**.62)
     return pt
   },0,(t,u)=>dye(0xffe8c2,.52+.79*cup(u)*(.8+.2*t)),1)
 }
 const rand=seed(848)
 for(let j=0;j<38;j++){
   const u=.34+.59*rand(),a=TAU*rand(),r=.19+.23*rand()
   b.oval(f=>hood(u,a,f),[r,r*.78,r],j%3===0?0x876049:0xcba37f,0,1,4)
 }
}
// Sample the live rootlet at each result, including a fractional scroll.
const mycelium=[[0,0],[-7,11],[-8,24],[-5,42],[-8,56],[-9,74],[-6,90]]
const hypha=path(mycelium)
function forkAt(y){
 let lo=0,hi=1
 for(let k=0;k<10;k++){
   const t=(lo+hi)/2
   if(hypha.getPoint(t).y<y)lo=t
   else hi=t
 }
 return 18+hypha.getPoint((lo+hi)/2).x
}
// All mycelium stays in the margin. Matching letters are marked in the DOM.
function hyphae(g,{z,h,d,art,aux,w,caps,info={}}){
 const rows=info.rows||[],count=min(3,rows.length),query=info.query>0,none=!count
 const active=smooth(z),grow=smooth(z-1),chosen=smooth(z-2),wilt=smooth(-z)
 const rise=active*.43+grow*.57,scan=query&&info.selected<0?cup(w):0
 const open=sat(.031+.47*active+.5*grow-.17*chosen-.095*scan)
 const capSize=.82+.29*rise+.077*active-.065*chosen-.073*wilt
 place(g,'mushroom',25,35,cap,{
   rx:.16-.57*active-.14*grow+.11*d,rz:.36-.48*active-.086*scan+.61*wilt,
   scale:capSize,z:3,values:[0,open]
 })
 if(art)place(g,'sibling',26,35,cap,{rx:.13,rz:-.54+.11*rise,scale:.51+.18*rise,z:6,values:[0,.15+.79*rise]})
 place(g,'root',6,34,b=>{
   pipe(b,[[0,0],[31,1.6,-2],[119,-.69,0],[189,.7,1],[238,0]],.62,0xb49d71)
   // Branch from the real mycelium up to both caps, including their depth.
   pipe(b,[[12,0,-2],[13,.9,-1],[19,1,3]],.91,0xb49d71)
   if(art)pipe(b,[[19,1,3],[20,1,6]],.86,0xb49d71)
   for(let k=0;k<7;k++)pipe(b,[[16+S(k)*4,0,-1],[11+1.53*k,4],[5+3*k,6.1+2*C(k)]],.39,0xc1a474)
 })
 if(none){
   place(g,'wilt',23,34,b=>{
     pipe(b,[[0,0],[-9,9],[-12,26],[-4,38],[6,37],[8,30],[3,30]],t=>1.21-.54*t,0xc8935d)
     pipe(b,[[-12,26],[-15,34],[-13,39]],.59,0xb69d66)
   },{scale:.61+.39*wilt})
   return
 }
 const settled=!query||info.selected>=0
 const rootEnd=30+32*(count-1)
 place(g,'rootlets',18,34,b=>pipe(b,mycelium,t=>1.05-.47*t,0xb8996c),{scale:[1,rootEnd/90,1],z:-2})
 for(let j=0;j<4;j++){
   const i=Math.floor(aux)+j,q=rows[i],y=56+(i-aux)*32
   if(!q||y<43||y>132)continue
   const pulse=settled?1:smooth(w*1.91+.16-.166*j)
   const lift=caps?.[q.id]??Number(q.hit)
   const growth=(.31+.69*pulse)
   const bend=.11*S(q.id*3.41+.9)-.055
   const size=(.31+.13*grow+.012*C(q.id*3.6)+lift*(.5-.09*grow))*growth
   // The short fork holds the stem even under the largest cap. The margin
   // ends at x=39. The first glyph stays clear at maximum tilt.
   const from=min(y+3,34+rootEnd),x=forkAt((from-34)*90/rootEnd)
   place(g,'fork'+j,x,from,b=>{
     pipe(b,[[0,0],[4,3.4,2.6],[8,4,4.2],[11,4,5],[16,2.8,4.8]],t=>.79-.64*t,0xba9362)
     pipe(b,[[8,4,4.2],[9,6,4],[13,7.2,4]],t=>.6-.46*t,0xc69c69)
   },{z:-2,scale:[(21-x)/11,(y+7-from)/4,1]})
   place(g,'bud'+j,21,y+7,cap,{scale:size,emphasis:q.hit?lift:0,z:3,rx:.21-.69*lift,rz:bend-.14*lift,values:[0,.09+.18*grow+.73*lift]})
 }
}
function fragrans(b){
 const count=4
 for(let k=0;k<count;k++){
   const dir=k*TAU/count+.12
   b.sheet(25,17,(t,u,f)=>{
      const x=2*u-1,w=x*cup(t)**.53*(.28+.22*f)
      const angle=.17+1.08*f+.07*S(k+t)
      const r=.13+.78*t*S(angle)+(.214-.104*f)*cup(t)
      const h=.89*t*C(angle)+.44*w*x+.11*S(6*t)+.026*S(k+u*12)*t*t
      return polar(dir,r,h).add(polar(dir+P/2,w))
   },0,(t,u)=>dye(0xffcf7c,.8+.26*t+.041*S(26*u)),1,k)
 }
 b.oval(V(0,0,.12),[.34,.32,.27],0xce9040)
 for(let k=0;k<4;k++){
  const base=polar(k*1.57,.19,.27)
  b.oval(base,[.077,.094,.17],0xf8d286)
 }
}
function draft(g,{z,h,d,art}){
 const q=smooth(z/.56),alertness=h*(1-q)
 place(g,'stem',0,0,b=>{
   pipe(b,[[25,21,0],[34,28,-2],[42,41,-2],[48,54,1],[54,65]],t=>1.18-.61*t,0x8c9b66)
   pipe(b,[[25,21,0],[25,21,3]],.94,0x8c9b66)
   sprout(b,44,46,13,-16,4.6,2.8,jade,1,false,0,-.96)
   sprout(b,53.6,64,-17,-5,3.74,-1.8,jade,1)
 },{values:[0,q]})
 if(!art)place(g,'leaf',25,21,b=>{
  sprout(b,0,0,27,-6,5.9,3.85,jade)
  sprout(b,0,0,-12,14,3.7,-1.43,fresh)
 },{rz:.14*alertness})
 if(art){
  place(g,'leaves',0,0,b=>{
    pipe(b,[[4,4],[14,14],[24,20],[39,31]],1.75,0xa4885e,4)
    sprout(b,14,14,35,-4,7.41,4,jade)
    sprout(b,18,16,-8,31,5.75,-5,jade)
    sprout(b,24,20,-1,19,4,3,fresh)
    pipe(b,[[24,20],[25,21,6]],1.14,stem)
    for(let j=0;j<5;j++){
      const a=j*2.4
      pipe(b,[[25,21,6],[25+4*C(a),21+3*S(a),6.7],[25+9*C(a),21+8*S(a),6+j*.57]],.56,stem)
    }
  },{z:-6})
  for(let j=0;j<5;j++){
    const a=j*2.4
    place(g,'cluster'+j,25+9*C(a),21+8*S(a),fragrans,{scale:6+j*.53,rz:a,rx:.54*C(a),z:j*.57,values:[0,.69+.24*alertness]})
  }
 }
 // The floret settles under the first character, at the middle leaf.
 const t=z,u=1-t,arc=cup(t)
 const bez=(a,b,c,d)=>a*u*u*u+3*b*u*u*t+3*c*u*t*t+d*t*t*t
 const x=bez(25,34,61,75)+4.1*S(2*P*t)*arc
 const y=bez(21,37,43,46)-2*arc
 const size=(art?10.6:12.4)*(1-.17*q)
 place(g,'falling',x,y,fragrans,{z:3+8*arc+6*t,emphasis:.43+.54*q,scale:size,rz:-.12+.87*t+.19*S(2.3*P*t)*arc+.04*h*(1-t),ry:.69*arc,rx:arc*.45-.24+.07*d*(1-t),values:[0,.59+.41*q]})
}

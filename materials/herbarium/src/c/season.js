import {V,S,C,P,TAU,linear,seed} from '../loft.js'
import {leaf,twig,bud,plum} from '../botany.js'
import {years} from './connections.js'
import {sat,ease} from './ink.js'
const study=typeof location==='undefined'?1:Number(new URLSearchParams(location.search).get('season'))||1
const tint=(c,k)=>[c>>16&255,c>>8&255,c&255].map(x=>k*x/255)
const add=(v,x,y,z=0)=>v.clone().add(V(x,y,z))
const pi=t=>Math.max(0,S(P*t))

// A blade and every one of its veins are sampled from the same surface.
// Keep the base pinned while the distal third takes the weight of the water.
function shape(len,rise,arch,width,flex,k=1){
 return (t,v,f)=>{
   const x=v*2-1,s=pi(t),edge=1-.038*x**6*(.5+.5*C(155*t+3*x))**2
   const w=width*x*s**.78*(1.27-.59*t+.062*C(13*t+k))*edge
   const twist=.47*S(6*t+.49*k)+.61*t*t+.37*f*S(4*t)-.28
   const sag=flex*(f-.22)*t*t
   return V(len*t+.185*w*S(t*P*2+k),rise*t+arch*4*t*(1-t)-sag+w*C(twist)+.096*width*s*C(11*t+k),
     .053*len*s+w*S(twist)+s*width*(.47*x*x-.15*Math.abs(x)+.16*x*S(17*t+k))+.1*width*t*t*S(k+2.8*t))
 }
}
function sculptBlade(b,at,hue,layers=12){
 b.sheet(72,18,at,3,(t,v)=>tint(hue,.92+.1*C(3.4*t+v)+.062*S(9*t+3*v)),1,4)
 const rib=(a,j,r,lo,hi)=>{
    const points=f=>Array.from({length:j+1},(_,u)=>a(u/j,f))
    b.tube(points,t=>r*(1-.72*t), (t,v)=>tint(t>.67?hi:lo,1+.12*C(15*v)),0,j,5,1)
 }
 rib((t,f)=>add(at(t,.5,f),0,0,.19),32,layers>10?.41:.27,0xb7b580,0x91a47c)
 for(const side of [-1,1]){
   for(let i=0;i<layers;i++){
     const root=(i+.75+.28*side)/(layers+2),tip=Math.min(.98,root+.15+.042*S(i+side))
     rib((u,f)=>add(at(linear(root,tip,u**.89),.5+.48*side*u**1.56,f),0,0,.105),8,layers>10?.152:.118,0x95ac89,0x759879)
   }
   // A curled, dark selvage catches a thin line of transmitted light.
   b.sheet(64,3,(t,v,f)=>{
     const p=at(t,.5+side*(.5-.012*v),f)
     p.z-=v*pi(t)*.61
     return p
   },3,hue,1,3)
 }
}
function water(b){
 b.sheet(36,44,(t,v,f)=>{
   const theta=v*TAU,z=C(t*P),top=Math.max(0,z),bottom=Math.max(0,-z)
   const width=10*pi(t)*(1-.086*z-.27*top**2*f+.039*C(theta*3+.54)*pi(t))
   return V(width*C(theta)+.74*top*top,10*z+2.25*bottom**3*(1-f)+2.98*top**2*f,width*S(theta))
 },6,0xe5f4ff,1)
}
function drop(stage,key,x,y,z,r,stretch=1,f=0,lean=0,width=1){
 if(r<.09)return
 stage.part(key,water,{x,y,z,scale:[r*.1*width,r*.1*stretch,r*.1],rz:lean,values:[0,f,.23]})
}
function pad(b){
 b.sheet(19,68,(t,v)=>{
   const a=v*5.75+.36,k=t*(1+.039*S(9*a)+.013*S(32*a))
   return V(14*k*C(a),8*k*S(a),2.5*t*t*S(3*a)-.8*pi(t))
 },8,0x44837d)
}
function ellipse(c,x,y,w,h,color,alpha=.7,fill=false){
 if(w<=0||h<=0||alpha<.005)return
 c.save()
 c.beginPath();c.ellipse(x,y,w,h,-.036,0,TAU);c.globalAlpha=sat(alpha)
 if(fill){c.fillStyle=color;c.fill()}
 else{c.strokeStyle=color;c.lineWidth=.84;c.stroke()}
 c.restore()
}
const fullBlade=shape(195,8,8.4,12.1,10,3)
const curledBlade=shape(195,5,6.15,17.1,12,7)
function retry(c,{z,h,d,art,aux,night,mono},stage){
 const hold=1-ease(z*2.6),bend=hold*(d*6-h*1.38)+6.54*S(z*P),f=sat(.22+bend*.1)
 const x0=8,y0=64
 const at=study===2?curledBlade:fullBlade
 stage.part('retry-lance',b=>sculptBlade(b,at,0x669e78,16),{x:x0,y:y0,z:-3,values:[0,f]})
 if(art){
   stage.part('retry-sprout',b=>{
      const stem=twig(b,[[0,0,-3],[14,7,-2],[28,10,-2],[50,6,-8]],1.32,0x8b825d)
      leaf(b,stem(.17),V(27,24,-2),4.15,1.6,.3,0x709261)
      leaf(b,stem(.28),V(49,-5,-4),5.8,-2,.02,0x527b58)
      leaf(b,stem(.43),V(36,-5,-3),3.53,-1.6,.68,0x669e76)
   },{x:4,y:68,z:-5})
   stage.part('retry-pad',pad,{x:232,y:86,z:-4,rz:.27,rx:.56,scale:1.03})
 }
 const u=.864+.094*ease(z*2),q=at(u,.52,f)
 const px=x0+q.x,py=y0-q.y
 const p=sat((z-.43)/.57),impact=sat((z-.815)/.185)
 // Let gravity take the bead past the action label before it moves
 // right to the pool. Dropping through that label makes its status illegible.
 const fall=sat(p/.72),x=linear(px,215,fall**2.8),y=linear(py-8,88,fall*fall)
 const wet=1-ease(impact*3.4),r=12.5*wet*(1-.16*d)
 const color=mono?(night?'#c4c4c4':'#494949'):night?'#98bac5':'#507783',ripple=ease(impact)
 ellipse(c,215,89,25+5*ripple,3.9+1.3*ripple,color)
 ellipse(c,211+4*ripple,89,14+5*ripple,1.91+.85*ripple,color,.63)
 if(impact>0&&impact<1){
   ellipse(c,215,89,3+35*ripple,.72+6.3*ripple,color,.91*(1-ripple))
   for(let i=0;i<3;i++){
     const dx=[-15,9,16][i],fly=pi(impact)
     drop(stage,'splash'+i,215+dx*impact,88-(i===1?8.1:5.7)*fly,7,(1.63+.18*i)*fly,1.13)
   }
 }
 if(aux===3)ellipse(c,215,83,18,1.78,color,.49)
 if(art){
   const atRest=at(.33,.81,f)
   drop(stage,'retry-secondary',x0+atRest.x,y0-atRest.y-1.7,11,2.35*(1-ease(2*p)))
 }
 if(study===3){
   const k=1-ease(z*3)
   drop(stage,'retry-b',x-41*k,y+1.72*k,8,r*.69*k,1,.06)
   drop(stage,'retry-c',x-19*k,y-.5*k,9,r*.48*k,1,.06)
 }
 // Condensation remains on the rolled end after a failed attempt.
 if(aux===0&&impact>0){
   const spot=at(.864,.52,f)
   drop(stage,'condensation',x0+spot.x,y0-spot.y-6.9,11,9.3*ease(impact),.9)
 }
 drop(stage,'retry-water',x,y,11,r,.91-.13*d+.24*S(P*p),.63*S(P*p),-.17*S(P*p))

}

// Pair the hanging strands in their own local basis so that the droplet
// and each cut end have exactly the same position throughout a reconnect.
const leftBlade=shape(63,9,12.2,11.31,6,3),rightBlade=shape(59,16,8.9,11.75,6,8)
const testRain=new URLSearchParams(typeof location==='undefined'?'':location.search)
const rainStudy=testRain.has('rigTest')&&[1,2].includes(+testRain.get('rainStudy'))?+testRain.get('rainStudy'):3
const pear=rainStudy===3?.143:rainStudy===2?.046:0
// The same parabola drives the joints and the positions used for trimming.
// A quadratic is reproduced exactly by the rig's three stored poses.
function spanPoint(q,k){
 return V(126*q,-4*k*q*(1-q),-.46*S(TAU*q))
}
function strand(b,side){
 b.sheet(49,16,(t,v,f)=>{
   const q=t*.5*f,p=spanPoint(side?1-q:q,14)
   const a=TAU*v,r=.685+.21*C(t*TAU)+.09*S(11*t)
   return add(p,0,r*C(a),r*S(a))
 },6,0xdaf0ff,1)
}
// A pendant surface of revolution, widest below the equator. Parameterize
// front-to-back to avoid showing the back of the lens through its front.
function lens(b,night,mono,small){
 const rows=small?17:58,cols=small?25:84
 const shape=(t,v)=>{
   const a=TAU*v,x=pi(t)*C(a),y=pi(t)*S(a),z=C(t*P),r=1-pear*y
   return V(10*x*r,10*y,10*z*r)
 }
 if(mono||rainStudy===1){
   b.sheet(rows,cols,shape,6,0xe5f4ff)
   return
 }
 // Tint the existing translucent membrane using the optical normal. The
 // reflected window and caustic are confined to the surface of this lens.
 const start=b.data.length
 const radiance=(t,v)=>{
   const phi=v*TAU,x=pi(t)*C(phi),y=pi(t)*S(phi),z=C(t*P)
   const Y=y+pear*(1-y*y)
   const rim=1-ease(z/.47)
   const light=ease((.19-Y+.34*x+.043*C(5*x))/.74)
   const soft=ease((-.06-Y-.29*x)/.71)*.14
   const scatter=night?.18+.66*light:.38+.38*light
   const edge=night?.28+.27*light:-.34
   const bright=Math.exp(-((z-.483+.075*x)**2)*68)*ease((x+.25)/.72)*ease(-Y*1.8)
   const u=x+.412,w=Y-.523
   const glint=Math.exp(-((u-.67*w)**2*310+(w+.67*u)**2*49))
   const second=Math.exp(-((x+.24)**2+(Y-.62)**2)*585)
   const high=(night?2.42:1.85)*glint+1.87*second+.76*bright
   const c=scatter+soft+rim*edge+high
   return [c-.12,c+.034,c+.092]
 }
 b.sheet(rows,cols,shape,9,radiance)
 // Set a common phase at the longitude seam, so the two ends of every
 // latitude have identical tint and alpha under grazing light.
 for(let j=start;j<b.data.length;j+=4)b.data[j]=.5
}
function rain(stage,key,x,y,size,height,night,mono,z=13){
 if(size<.08||height<.08)return
 const small=key.includes('mist')||key.includes('splash')
 const cache=key+(mono?'-plain':night?'-night':'-day')
 stage.part(cache,b=>lens(b,night,mono,small),{x,y,z,scale:[size/10,height/10,size/10]})
}
// Clip at the wet shoulder, leaving a subpixel overlap with the skin.
// No segment continues behind the body, even during drag or coalescence.
function lip(point,side,limit,bodies){
 const inside=q=>{
   const [x,y]=point(side?1-q:q)
   return bodies.some(([bx,by,r,h])=>{
     if(r<.2||h<.2)return false
     const dy=(by-y)/h
     return Math.abs(dy)<1&&((bx-x)/(r*(1-pear*dy)))**2+dy*dy<.938
   })
 }
 if(!inside(limit))return limit
 let lo=0,hi=limit
 for(let j=0;j<10;j++){
   const mid=.5*(lo+hi)
   if(inside(mid))hi=mid
   else lo=mid
 }
 return hi
}
function bridge(c,{z,h,d,t,busy,w,info={},art,night,mono},stage){
 const fall=info.detached&&!info.linked&&!info.dragging&&!busy&&w<1
 const strain=info.dragging&&info.linked?1-z:0
 const u=info.linked&&info.dragging?1:sat(z),f=sat(.37+.3*d+.24*S(P*u)-.23*h)
 const bases=[10,248],L=leftBlade(1,.5,f),R=rightBlade(1,.5,f)
 const extend=1-.089*(1-u)
 const x0=bases[0]+L.x*extend,x1=bases[1]-R.x*extend,y0=60-L.y,y1=60-R.y
 const span=Math.hypot(x1-x0,y1-y0),angle=Math.atan2(y0-y1,x1-x0)
 const sag=10.7+strain*10+1.94*d+(busy?.91*S(t*5):0)+2.12*S(u*P),r=10.55+1.23*h
 const point=q=>{
   const p=spanPoint(q,sag),x=p.x*span/126
   return [x0+x*C(angle)-p.y*S(angle),y0-x*S(angle)-p.y*C(angle)]
 }
 const [cx,cy]=point(.5)
 const offset=rainStudy===1?2.4:rainStudy===2?3.6:6.6
 const contact=fall?0:ease((u-.855)/.145),swell=pi(contact)
 const k=.093+.407*u,cut=fall?Math.min(k,.5-.365*ease(w/.61)):k
 const bodies=[0,1].map(side=>{
   const [x,y]=point(side?1-cut:cut)
   const grow=fall?ease((w-.112)/.392):1
   const radius=(4.48+1.09*ease((u-.53)/.345))*grow
   const merge=side?0:contact
   const size=linear(radius,r,merge)*(side?1-ease(contact*1.36):1)
   const depth=linear(.685*radius,offset,merge)
   return [linear(x,cx,merge),linear(y,cy,merge)+depth,
     size*(1+.21*swell),size*(1.115-.17*swell+.26*strain)]
 })
 const free=sat((w-.12)/.49),spread=sat((w-.61)/.39),hit=ease(spread*3.31)
 if(fall){
   const scale=1-hit,stretch=1.115+.209*pi(free)-.48*hit
   const y=linear(cy+offset,92-r*stretch*scale,free*free)
   bodies.push([cx,y,r*scale*(1-.109*pi(free)+.36*hit),r*stretch*scale])
 }
 for(let j=0;j<bodies.length;j++)rain(stage,'bridge-body-'+j,...bodies[j],night,mono,j===2?16:14-j)
 for(const side of [0,1]){
   const sign=side?-1:1
   stage.part('bridge-leaf-'+side,b=>sculptBlade(b,side?rightBlade:leftBlade,side?0x90a262:0x5b9070,8),
     {x:bases[side],y:60,z:-2,scale:[sign*extend,1,1],values:[0,f]})
   if(art)stage.part('bridge-sprig-'+side,b=>{
     const stem=twig(b,[[0,0,4],[4,4,-2],[9,14,-2],[14,26,-5]],1.03,0x819165)
     leaf(b,stem(.04),V(36,-7,1),6.4,-6,.53,0x6d8650)
     leaf(b,stem(.3),V(7,29,-3),5.8,2.1,.81,0x568269)
     leaf(b,stem(.11),V(27,-13,-3),3.63,-1.3,.22,0x437662)
   },{x:bases[side],y:60,z:-6,scale:[sign,1,1]})
   const origin=point(side)
   stage.part('bridge-neck-'+side,b=>b.oval(V(),[1.68,1.31,1.4],0x9fcbcb,6,0,12),{x:origin[0],y:origin[1],z:2})
   const reach=lip(point,side,cut,bodies)
   stage.part('bridge-strand-'+side,b=>strand(b,side),{x:x0,y:y0,z:3,rz:angle,scale:[span/126,sag/14,1],values:[0,2*reach]})
   // Condensation follows the actual thread all the way to the neck.
   for(let j=0;j<3;j++){
     const travel=ease((u-.14-.083*j)/.67)
     const q=reach*linear(.17+.21*j,1,travel)
     const [sx,sy]=point(side?1-q:q)
     const size=fall?1.6*pi(ease(w/.43)):(1.51+.39*j)*pi(travel)
     rain(stage,'bridge-mist-'+side+'-'+j,sx,sy+.33*size,size,size*1.14,night,mono,9)
   }
 }
 if(fall&&spread>0){
   const ink=night?'#adccd0':'#477980'
   for(let j=0;j<2;j++)ellipse(c,cx,92,(4+28*ease(spread))*(1-.4*j),1+(4.5-j)*ease(spread),ink,(1-spread)*.87)
   for(let j=0;j<3;j++){
     const size=(1.72+.21*j)*pi(spread)
     rain(stage,'bridge-splash'+j,cx+[-21,11,18][j]*spread,91-9*pi(spread),size,size*1.12,night,mono,12)
   }
 }
}
function skin(b,at,L,width,shade=0x96715d){
 // Ring normals follow the changing tangent rather than the screen plane.
 const q=(t,v,extra=0)=>{
   const p=at(t),u=at(Math.min(1,t+.003)).sub(at(Math.max(0,t-.003))).normalize()
   const side=V(-u.y,u.x,0).normalize(),f=TAU*v
   const r=width(t)*(1+.048*S(15*f+t*5)+.067*C(17*t)+.039*S(54*t+3*f))+extra
   return p.addScaledVector(side,r*C(f)).addScaledVector(u.clone().cross(side),r*S(f))
 }
 b.sheet(L,18,q,4,(t,v)=>tint(shade,.91+.061*S(48*t+4*v)+.086*C(18*v+11*t)))
 const rnd=seed(L)
 for(let i=0;i<Math.floor(L*.29);i++){
   const m=.01+.886*rnd(),angle=.067+.43*rnd(),len=.009+.028*rnd()
   b.tube([q(m,angle,.015),q(m+len*.32,angle+.022,.03),q(m+len,angle+.017,.01)],.11+.12*rnd(),rnd()>.5?0xb99c81:0x513e35,4,4,4)
 }
}
function atYear(x){
 const p=Math.max(0,Math.min(3,(x-24)/70)),i=Math.min(2,Math.floor(p)),t=p-i
 if(x<24)return 55+13*ease(1-(x-3)/21)
 if(x>234)return 43-7*ease((x-234)/22)
 return linear(years[i][1],years[i+1][1],ease(t))-[8.55,1.64,1.29][i]*S(P*t)
}
function yearly(b){
 const at=x=>V(x,-atYear(x),.97*S(x*.04))
 skin(b,t=>at(3+t*252),121,t=>2.59-1.39*t,0xaf9173)
 for(const [i,[x]] of years.entries()){
   const p=at(x)
   b.oval(p,[3.3-.3*i,2.53-.17*i,2.26-.12*i],0x9e7957,4,0,11,.27*i)
   b.tube([p,add(p,-3,1,1),add(p,-4,3,.2)],.57,0x8f7356,4,6,5)
 }
}
function drupe(b){
 // A plum's suture and dimple deform the whole skin. The light and dark
 // lenticels sit on this same irregular surface.
 const at=(t,v,off=0)=>{
   const a=TAU*v,h=C(t*P),k=pi(t)
   const seam=1-.11*Math.exp(-((S(a-1.58-.18*h-.12*k)*8)**2))
   const r=k*(11.6-1.2*h+.41*C(a*3-.51)+.19*S(a*5))*seam
   return V((r+off)*C(a)+.89*h,13*h-1.36*h**9-.54*C(a*2)*k*k,(r+off)*S(a))
 }
 b.sheet(44,53,at,0,(t,v)=>tint(t<.1?0x879146:0xa8b656,.97+.098*S(14*v+7*t)+.017*C(126*t+90*v)))
 b.tube(Array.from({length:19},(_,i)=>at(.06+i*.049,.254+.028*C(P*i/18)+.021*S(P*i/18),.08)),.181,0xa2a265,0,22,4)
 const rnd=seed(715)
 for(let j=0;j<47;j++){
   const a=at(.12+rnd()*.8,rnd()*.5,.04)
   b.oval(a,[.17,.23,.22],j%3?0xc9c989:0x6e8052,0,0,3)
 }
 b.tube([[0,11,0],[1,13.1,1],[-2.4,18.2,1],[-6,18,0]],1.04,0x746043,4,10,6)
}
function history(c,{z,h,d,art,info={}},stage){
 const p=Math.max(0,Math.min(3,z)),spring=ease(p),summer=ease(p-1),fall=ease(p-2)
 stage.part('history-wood',yearly,{x:0,y:0,z:0})
 for(const [i,[x,y]] of years.entries()){
    const hot=Number(info.over===i),u=ease(1-Math.abs(p-i)),near=u+.19*hot
    const s=.68+.33*near,angle=.18*(i%2?-1:1)+.08*h-.14*d
    const length=(i===2?14:i===1?10.8:11.5)+(i===1?6.2:8.2)*near
    const px=x-length*S(angle),py=y-length*C(angle),w=S(x*.04)
    stage.part('history-stalk-'+i,b=>{
      b.tube([[0,0,0],[-1.35,6,1],[.52,12,.77],[0,18,1]],t=>1.25-.32*t,0xbc976d,4,13,7)
      if(i===0)leaf(b,V(0,13,0),V(-10,19,-1),2.68,.26,.6,0x4b705b)
      if(i===3)leaf(b,V(-1,7,.71),V(-24,20,-4),5.2,-2.9,.87,0x679262)
    },{x,y,z:w,rz:angle,scale:[1,length/18,1]})
    if(i===0)stage.part('history-bud',b=>bud(b,V(),V(-.21,.89,.61),7.39,0xf7c7ce),{x:px,y:py,z:w+1,rz:angle+.21*u,scale:s,emphasis:u})
    if(i===1)stage.part('history-shoot',b=>{
       leaf(b,V(),V(32,13,-2),7.6,3.74,.28,0x6d9861,1,3,.091)
       leaf(b,V(),V(-25,7,2),6.26,-3.71,-.27,0x75995a,1,2,.093)
       leaf(b,V(),V(3,18,-4),4.06,1.18,-.22,0x9bb568,1,-3,.08)
       b.tube([[0,-3,0],[2,0,1],[1,4,1]],1,0x82924a)
    },{x:px,y:py,z:w+1,rz:angle,rx:.73-.51*u,scale:.967*s,emphasis:u,values:[0,u]})
    if(i===2)stage.part('history-flower',b=>plum(b,V(),V(.13,.28,.86),20.5,'cherry',1,.35,983),{x:px,y:py,z:w+2,rz:.28*u,scale:s,emphasis:u,values:[0,.44+.56*u]})
    if(i===3){
       stage.part('history-fruit',drupe,{x:px+6*s,y:py+18*s,z:8,ry:-.14+.29*u,scale:s,emphasis:u})
       stage.part('history-loop',b=>b.tube([[0,0,0],[1,1.4,3],[1.08,1.05,6],[0,0,8]],.85,0x977449,4,12,5),{x:px,y:py,z:w})
    }
    if(art)stage.part('history-leaves-'+i,b=>{
       leaf(b,V(),V(19,10,1),5.4,-1.82,.73,0x558365,1,3,.086)
       leaf(b,V(),V(-17,4,-3),4.46,-1.68,-.07,0x668a65,1,2,.06)
    },{x,y,z:w-.96,scale:.62+.41*spring,rz:.32*i-.43,values:[0,spring]})
    if(study===2)stage.part('history-pair-'+i,b=>{
       twig(b,[[0,0,0],[-4,4,0],[-13,6,0]],1.13)
       plum(b,V(-13,6,0),V(.22,.44,1),7.23,'plum',1,.23,706+i)
    },{x,y,z:2,rz:.42*near,values:[0,u]})
 }
 if(art||study===3)for(const [i,x] of [55,127,196].entries()){
   const y=atYear(x),r=.16+.86*spring,bloom=ease(summer*1.32-.13*i),fr=ease(fall*1.28-.124*i)
   stage.part('history-aux-'+i,b=>{
      b.tube([[0,0,0],[3,5,0],[10,10,0]],t=>1.06-.41*t,0xb0987c,4,12,6)
      leaf(b,V(3,5,0),V(0,24,-1),4.1,.88,.44,0x6c8d5a)
   },{x,y,z:.5,scale:r})
   const loc={x:x+10*r,y:y-10*r,z:2}
   if(fr<.997)stage.part('history-aux-flower-'+i,b=>plum(b,V(),V(.14,.63,.8),8.6,i===1?'plum':'cherry',1,.09,32+i),{...loc,scale:(.6+.4*r)*(1-fr),values:[0,bloom]})
   if(fr>.002)stage.part('history-aux-fruit-'+i,drupe,{...loc,x:loc.x+3*fr,y:loc.y+9*fr,z:5,scale:.47*fr})
 }
 const x=24+70*p,y=atYear(x),dy=68-y,rz=.16*S(P*p)
 if(study===2){
    // The second reading treats every version as a separate node: only the
    // nearest one suspends a fruit, the others stay as dormant spurs.
    for(const [i,[tx,ty]] of years.entries()){
       const f=ease(1-Math.abs(p-i))
       stage.part('history-ball-'+i,b=>{
          b.tube([[0,0,0],[1,-17,0]],.72,0xb0a173)
          b.oval(V(1,-21,0),[5.4,5.7,5.3],0xd8ac68,0,0,13)
       },{x:tx,y:ty,z:2,scale:.16+.84*f})
    }
    return
 }
 if(study===3){
    drop(stage,'history-travel',x,y+2,15,9,1,.06)
    return
 }
 stage.part('history-pendant',b=>{
    b.tube([[0,0,0],[-1,-6,1],[0,-12,1],[0,-18,2]],.83,0x99825c,4,16,6)
 },{x,y,z:1,scale:[1,dy/18,1]})
 stage.part('history-amber',b=>{
    b.sheet(22,28,(t,v)=>{
       const k=5.68*pi(t)**.82*(.74+.37*t+.035*S(v*18.84)),a=TAU*v
       return V(k*C(a),-11.9*t,k*S(a))
    },0,(t,v)=>tint(0xf8be6d,.84+.19*t+.14*C(v*18.84)))
    b.tube([[0,-.34,0],[-.86,-4,4.82],[0,-7.3,5.55],[.57,-11.33,1.79]],.17,0xa36a3b,4,17,5)
    leaf(b,V(),V(-10,-6,-2),2.2,-1,.37,0x728d60)
 },{x,y:68,z:3,rz,scale:1+.075*h})
}
// Every page retains the same branch. Only the two affected buds change.
const plumAxis=u=>V(-3-14*u-5.3*S(TAU*1.32*u)+1.43*S(TAU*3*u),108*u,1.54*S(11*u))
const spur=(i,u)=>{
 const root=plumAxis([.785,.434,.14][i])
 return add(root,-[15,20,12][i]*u,[10,9,10][i]*(u+.18*S(TAU*u)),1.31*u+1.3*S(P*u))
}
function pageBranch(b){
 skin(b,u=>plumAxis(u*.851),94,u=>2.58-1.47*u,0x86604b)
 for(let i=0;i<3;i++){
   const root=spur(i,0)
   skin(b,u=>spur(i,u),17,t=>1.41-.64*t,0x947259)
   b.oval(root,[2.21,2.45,2.19],0x95674d,4,0,10,.16*i)
   const node=spur(i,.4)
   b.tube([node,add(node,-2,-1,.5),add(node,-3,-3,1)],.72,0x885937,4,8,5)
   b.oval(add(node,-3,-3,1),[1.61,2.11,1.46],0xa2664d,4,0,7,-.48)
 }
}
function page(c,state,stage){
 const {info:{page,next,turn},art}=state
 const open=[0,1,2].map(i=>i===page?1-ease((turn-.07)/.60):i===next?ease((turn-.33)/.60):0)
 const world=p=>({x:246+p.x,y:112-p.y,z:p.z})
 stage.part('page-axis',pageBranch,world(V()))
 for(let i=0;i<3;i++){
   const q=open[i],pos=world(spur(i,1))
   // The sepal cups the spur at the same depth throughout the turn.
   if(art)stage.part('page-aux-'+i,b=>{
     const stem=twig(b,[[0,0,0],[4,-3,-1],[7,-4-i,-.3]],.84,0x886848)
     leaf(b,stem(.12),V(8,12-i,-3),3.23,1,.41,0x75925d)
     bud(b,V(7,-4-i,0),V(.54,.53,.66),3.23,0xffbdc1)
   },world(spur(i,.08)))
   const hatch=ease((q-.026)/.49),angle=.34*i+.24*q
   if(hatch<.99)stage.part('page-bud-'+i,b=>bud(b,V(),V(-.37,.45,.75),5.96,0xffc6cd),{
      ...pos,emphasis:q,rz:angle,scale:1.03-.88*hatch
   })
   stage.part('page-blossom-'+i,b=>plum(b,V(),V(.04,.25,.96),14.1,'plum',1,.049,523+i),{
     ...pos,emphasis:q,rx:-.46*(1-q),ry:-.23+.17*q,rz:.75*i+angle,scale:(.86+.16*q)*(.14+.86*hatch),values:[0,.05+.95*q]
   })
 }
}
const stages={4:retry,11:bridge,15:history,16:page}
export function season(c,n,state,stage){
 return stages[n](c,state,stage)
}

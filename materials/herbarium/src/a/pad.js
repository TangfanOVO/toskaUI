import {raster} from '../raster.js'

const {hypot,sin,cos,exp,max,min}=Math
// A short underdamped response lets the load reverse before the leaf settles.
// Reset both position and speed for reduced motion and first visibility.
export function rock(dt,i,goal,pos,speed,still){
 const a=pos[i]-goal,u=speed[i]
 if(still||Math.abs(a)+.025*Math.abs(u)<.001){
   pos[i]=goal;speed[i]=0;return false
 }
 const d=i?11:18,w=i?14:21
 const t=exp(-d*dt),c=cos(w*dt),s=sin(w*dt)/w
 pos[i]=goal+(a*c+(u+d*a)*s)*t
 speed[i]=(u*c-(u*d+(w*w+d*d)*a)*s)*t
 return true
}
// A single pressure field and projection for the blade, ribs and drop.
// The stalk is the origin. A little perspective makes a sinking rim recede.
export function padTilt(g,c,pos,goal){
 const {position,normal,tissue}=g.attributes
 const base=g.userData.basePad??=position.array.slice()
 // Keep the centre of the contact patch above the live projected rim,
 // including the first frames of a complete reversal.
 const outer=g.userData.padRim??=[]
 if(!outer.length)for(let i=0;i<tissue.count;i++){
   if(tissue.getW(i)===1&&tissue.getZ(i)===8&&tissue.getY(i)===1)outer.push(i)
 }
 const [p,x,y]=pos
 const length=hypot(x,y),ux=x/(length||1),uy=y/(length||1)
 const load=min(1.094,length*(1.35-.35*length)),grip=max(0,p)
 const turn=load*(.037+.004*grip)
 const co=cos(turn),si=sin(turn)
 const phi=.248,cp=cos(phi),sp=sin(phi)
 const latitude=min(1,load)*31
 let X,Y,Z
 function surface(u,v,w){
   const a=u*ux+v*uy,b=-u*uy+v*ux
   const distance=u*u+v*v,d=a/42
   const radius=(a-latitude)**2*.0049+b*b*.0055
   const pocket=(1-exp(-distance*.0068))*exp(-radius)
   const rim=max(0,d)**2
   const curl=6.5*max(-d,0)**2-3.6*rim
   const shoulder=2.7*rim*sin(b*.186+.4)*exp(-b*b*.0016)
   const height=w+load*(curl+shoulder-8.6*pocket)-1.42*pocket*grip
   const forward=a-load*2.6*rim*exp(-b*b*.0013)
   const delta=co*forward+si*height-a
   const z=co*height-si*forward
   const yp=v+uy*delta
   Z=z*cp-yp*sp
   const perspective=1/(1-Z/236)
   X=(u+ux*delta)*perspective
   Y=(yp*cp+z*sp)*perspective
 }
 for(let i=0;i<tissue.count;i++){
   if(tissue.getW(i)!==1)continue
   const k=3*i
   surface(base[k],base[k+1],base[k+2]+6)
   position.setXYZ(i,X,Y,Z-6)
 }
 position.needsUpdate=true
 g.computeVertexNormals()
 normal.needsUpdate=true
 const [,tx,ty]=goal
 const r=hypot(tx,ty)
 const angle=Math.atan2(ty,tx)
 const radius=30.2
 const t=r*radius/(42*(1+.034*cos(8*angle)+.017*sin(17*angle)))
 const lip=2.22*cos(6*angle+.26)+1.18*cos(11*angle)+1.4*sin(3*angle)
 surface(tx*radius,ty*radius,(lip+7.6)*t*t+1.21*t*cos(angle*12))
 const patch=8.46*(1+.07*grip)
 const safe=k=>outer.every(i=>(position.getX(i)-X*k)**2+(position.getY(i)-Y*k)**2>=patch*patch)
 if(!safe(1)){
   let lo=0,hi=1
   for(let i=0;i<9;i++){
     const k=(hi+lo)*.5
     if(safe(k))lo=k
     else hi=k
   }
   X*=lo;Y*=lo
 }
 const mark=tx+','+ty
 if(c.parentElement.dataset.load!==mark)c.parentElement.dataset.load=mark
 c.parentElement.style.setProperty('--bead-x',(50+X)+'%')
 c.parentElement.style.setProperty('--bead-y',(50-Y)+'%')
}
export function padFallback(g,c,night,mono){
 let rig=g.userData.disk
 if(!rig){
   const data=new Float32Array(28)
   data[0]=data[5]=data[10]=data[15]=1
   const attrs={...g.attributes,bone:{array:new Float32Array(g.attributes.position.count)}}
   rig=g.userData.disk={w:100,g:{attributes:attrs,index:g.index},data}
 }
 raster(rig,c,night,0)
 const {depth,image,w}=rig.raster,p=image.data
 for(let i=w;i<depth.length-w;i++){
   const k=i*4
   if(!p[k+3])continue
   const vein=p[k]>.79*p[k+1]
   if(mono){
     const edge=depth[i]-min(depth[i-1],depth[i+1],depth[i-w],depth[i+w])>2.3
     const shade=edge?.86:vein?.36:.04
     const a=night?shade:1-shade
     p[k]=10+236*a;p[k+1]=15+231*a;p[k+2]=21+225*a
   }else if(night){
     p[k]*=.74;p[k+1]*=.68;p[k+2]*=.7
   }else if(!vein){
     p[k]*=.87;p[k+1]*=.80;p[k+2]*=.94
   }
 }
 c.getContext('2d').putImageData(image,0,0)
 c.dataset.mode='software';c.dataset.finish=mono?'ink':'natural';c.dataset.ready='yes'
}

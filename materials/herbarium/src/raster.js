import {graphite,contours} from './illustration.js'
// Offline compatibility renderer. WebGL may be disabled in embedded browsers.
// Keep the live joint poses, growth, depth test and lighting of the mesh.
// Use vertex colours instead of screen-space contact shadows and refraction.
const mix=(a,b,c,t)=>a+(c-a)*t+4*t*(1-t)*(b-(a+c)*.5)
export function raster(rig,canvas,night,angle,mono=false){
 const g=rig.g,attrs=g.attributes,index=g.index.array
 const {width:w,height:h}=canvas,ctx=canvas.getContext('2d')
 const style=mono?g.userData.kind:0
 const count=attrs.position.count
 let mem=rig.raster
 if(!mem||mem.n<count||mem.w!==w||mem.h!==h){
    mem=rig.raster={n:count,w,h,verts:new Float32Array(count*7),depth:new Float32Array(w*h),image:ctx.createImageData(w,h)}
 }
 const {verts:v,depth,image}=mem,pixels=image.data
 pixels.fill(0);depth.fill(-1000)
 const position=attrs.position.array,half=attrs.pose1.array,end=attrs.pose2.array
 const n=attrs.normal.array,n1=attrs.n1.array,n2=attrs.n2.array,kind=attrs.tissue.array
 const color=attrs.tint.array,joints=rig.data,bones=attrs.bone.array
 const c=Math.cos(angle),s=Math.sin(angle),size=w/rig.w
 for(let i=0,j=0,k=0,o=0;i<count;i++,j+=3,k+=4,o+=7){
   const b=bones[i]*28
   if(joints[b+15]===0){v[o+2]=-2000;continue}
   const t=joints[b+16+kind[k+3]],type=kind[k+2]
   const x=mix(position[j],half[j],end[j],t),y=mix(position[j+1],half[j+1],end[j+1],t),z=mix(position[j+2],half[j+2],end[j+2],t)
   const px=joints[b]*x+joints[b+4]*y+joints[b+8]*z+joints[b+12]
   const py=joints[b+1]*x+joints[b+5]*y+joints[b+9]*z+joints[b+13]
   const pz=joints[b+2]*x+joints[b+6]*y+joints[b+10]*z+joints[b+14]
   v[o]=(c*px+s*pz)*size+w*.5
   v[o+1]=h*.5-py*size
   v[o+2]=-s*px+c*pz
   const a=mix(n[j],n1[j],n2[j],t),d=mix(n[j+1],n1[j+1],n2[j+1],t),e=mix(n[j+2],n1[j+2],n2[j+2],t)
   const nx=joints[b]*a+joints[b+4]*d+joints[b+8]*e
   const ny=joints[b+1]*a+joints[b+5]*d+joints[b+9]*e
   const nz=joints[b+2]*a+joints[b+6]*d+joints[b+10]*e
   const len=(nz<0?-1:1)/Math.sqrt(nx*nx+ny*ny+nz*nz+.000001)
   const light=(.46*nx+.74*ny+.5*nz)*len
   const face=nz*len
   let factor=.54+.34*Math.max(0,light)+.16*face
   let bias=0
   if(type===3||type===8){
     const margin=Math.abs(kind[k]-.5)
     factor*=.87+.21*kind[k+1]
     bias=margin<.024?31:margin>.486?13:0
   }
   if(type===1||type===2)factor*=.72+.48*kind[k+1]
   if(type===21||type===27||type===25)factor+=.09
   if(type===28)factor*=night?1.6:.73
   if(type===6){
      const glare=Math.max(0,(nx*.31+ny*.54+nz*.77)*len)
      bias=14+194*(1-face)**2+298*glare**24+133*Math.max(0,-ny*len)**4
      factor=.22
   }
   v[o+3]=factor*255*color[k]+bias
   v[o+4]=factor*255*color[k+1]+bias
   v[o+5]=factor*255*color[k+2]+bias
   if(type===25){
     const falloff=185+61*face
     v[o+3]=v[o+3]*t+falloff*(1-t)
     v[o+4]=v[o+4]*t+falloff*.796*(1-t)
     v[o+5]=v[o+5]*t+falloff*.48*(1-t)
   }
   if(night&&(type===3||type===8)){
     v[o+3]*=.59;v[o+4]*=.84;v[o+5]=v[o+5]*.93+.18*v[o+4]
   }
   if(mono&&type===6)v[o+3]=v[o+5]=v[o+4]
   if(style>=109&&type!==6){
     const ink=graphite(style,type,kind[k],kind[k+1],color[k+3],-1-joints[b+27],light,face,night)
     v[o+3]=v[o+4]=v[o+5]=night?15+232*ink:247-222*ink
   }else if(mono&&type!==6&&joints[b+27]<=-1){
     const rim=Math.max(0,1-2.1*face),sel=-1-joints[b+27]
     let ink=.19+.63*rim+(.78-1.04*rim)*sel
     const value=night?8+205*ink:338-324*ink
     v[o+3]=v[o+4]=v[o+5]=value
   }
   v[o+6]=type===9?.53:type===6?.34+.59*(1-face)**2:1
 }
 for(let i=0;i<index.length;i+=3){
    const a=index[i]*7,b=index[i+1]*7,d=index[i+2]*7
    if(v[a+2]===-2000)continue
    const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],dx=v[d],dy=v[d+1]
    const l=Math.max(0,Math.floor(Math.min(ax,bx,dx))),r=Math.min(w-1,Math.ceil(Math.max(ax,bx,dx)))
    const top=Math.max(0,Math.floor(Math.min(ay,by,dy))),bottom=Math.min(h-1,Math.ceil(Math.max(ay,by,dy)))
    const ab=bx-ax,ac=dx-ax,db=by-ay,dc=dy-ay,den=ab*dc-ac*db
    if(Math.abs(den)<.00001)continue
    const inv=1/den
    for(let y=top;y<=bottom;y++)for(let x=l;x<=r;x++){
      const u=((x+.5-ax)*dc-(y+.5-ay)*ac)*inv
      if(u<0||u>1)continue
      const k=((y+.5-ay)*ab-(x+.5-ax)*db)*inv
      const f=1-u-k
      if(k<0||f<0)continue
      const z=v[a+2]*f+v[b+2]*u+v[d+2]*k,ix=y*w+x
      if(depth[ix]>z)continue
      depth[ix]=z
      const idx=ix*4,alpha=v[a+6],under=(1-alpha)*pixels[idx+3]/255
      for(let j=0;j<3;j++)pixels[idx+j]=((v[a+j+3]*f+v[b+j+3]*u+v[d+j+3]*k)*alpha+under*pixels[idx+j])/(alpha+under)
      pixels[idx+3]=(alpha+under)*255
    }
 }
 if(style>=109)contours(depth,pixels,w,size,style,night)
 ctx.putImageData(image,0,0)
}

import {raster} from './raster.js'
import {Garden,print} from './loft.js'
import {DataTexture,RGBAFormat,FloatType,Float32BufferAttribute,Matrix4,Euler} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const debug=new URLSearchParams(location.search)
const angle=Number(debug.get('modelAngle'))||0,depth=debug.has('noShade')?0:1
let software=false
const capacity=128,stride=28
// One skeleton per specimen. Bind geometry once and send just a small table of
// local-to-world transforms + bud/open channels for each moving articulation.
export class Rig{
 constructor(w,h,rigid=false){
  this.rigid=rigid
  this.w=w;this.h=h
  this.data=new Float32Array(capacity*stride)
  this.joints=new DataTexture(this.data,stride/4,capacity,RGBAFormat,FloatType)
  this.parts=new Map()
  this.pending=[]
  this.matrix=new Matrix4()
  this.euler=new Euler()
  this.buffer=document.createElement('canvas')
 }
 begin(){
  this.data.fill(0)
  this.active=0
 }
 part(key,build,{x=this.w/2,y=this.h/2,z=0,rx=0,ry=0,rz=0,scale=1,values=[],emphasis=null,order='XYZ'}={}){
  if(!scale)return
  let joint=this.parts.get(key)
  if(!joint){
   const id=this.parts.size
   if(id>=capacity)throw Error('Too many articulations: '+id)
   const b=new Garden(this.rigid)
   build(b)
   if(!b.indices.length)return
   const g=b.geometry()
   g.setAttribute('bone',new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(id),1))
   this.pending.push(g)
   joint={id}
   this.parts.set(key,joint)
   this.changed=true
  }
  const base=joint.id*stride
  const m=this.matrix.makeRotationFromEuler(this.euler.set(rx,ry,rz,order))
  const [sx,sy,sz]=Array.isArray(scale)?scale:[scale,scale,scale]
  m.scale({x:sx,y:sy??sx,z:sz??sx})
  m.setPosition(x-this.w/2,this.h/2-y,z)
  m.toArray(this.data,base)
  this.data.set(values,base+16)
  // Selectable joints use the last free channel. Negative values keep
  // unmarked joints distinct from an outlined choice with emphasis 0.
  if(emphasis!=null){
    if(values.length>11)throw Error('Joint has no free ink channel')
    this.data[base+27]=-1-Math.min(1,Math.max(0,emphasis))
  }
  this.active++
 }
 pack(){
  if(this.changed){
   // Only retain the packed geometry. Joints keep their table offsets.
   if(this.g){
     if(this.rigid)for(const key of ['pose1','pose2','n1','n2'])this.g.deleteAttribute(key)
     this.pending.unshift(this.g)
   }
   const packed=this.pending.length===1?this.pending[0]:mergeGeometries(this.pending)
   this.g?.dispose()
   this.g=packed
   // Rigid ridges move only via the joint table. Alias the two extra poses
   // after packing to avoid creating, merging and uploading identical arrays.
   if(this.rigid)for(let j=1;j<=2;j++){
     packed.setAttribute('pose'+j,packed.attributes.position)
     packed.setAttribute('n'+j,packed.attributes.normal)
   }
   this.pending.length=0
   // Opaque petals and legs under the wings must be present before glazing.
   const idx=this.g.index.array,mat=this.g.attributes.tissue.array
   let first=-1,base=0
   for(let i=0;i<idx.length;i+=3){
    const k=mat[4*idx[i]+2]
    if(k===9||k===6){first=i;break}
   }
   if(first>=0){
    const glass=new idx.constructor(idx.length-first)
    let insert=first
    for(let i=first;i<idx.length;i+=3){
     const k=mat[4*idx[i]+2]
     if(k===9||k===6){glass[base++]=idx[i];glass[base++]=idx[i+1];glass[base++]=idx[i+2]}
     else {idx[insert++]=idx[i];idx[insert++]=idx[i+1];idx[insert++]=idx[i+2]}
    }
    idx.set(glass.subarray(0,base),insert)
   }
   this.g.userData.kind=9
   this.g.userData.joints=this.joints
   this.g.userData.dense=this.dense&&first<0
   this.changed=false
  }
 }
 finish(ctx,s,illustration=0,shadowStrength=1){
  if(!this.active)return
  if(this.changed)this.pack()
  this.g.userData.kind=s.mono&&illustration?illustration:9
  if(ctx.canvas.dataset.faces!==String(this.g.index.count/3))ctx.canvas.dataset.faces=this.g.index.count/3
  this.joints.needsUpdate=true
  const b=this.buffer
  if(b.width!==ctx.canvas.width||b.height!==ctx.canvas.height){
   b.width=ctx.canvas.width;b.height=ctx.canvas.height
  }
  if(!software){
    try{print(this.g,this.w,this.h,b,[],0,0,s.night,false,angle,depth*shadowStrength,s.mono?(s.night?1:-1):0)}
    catch(error){
     if(debug.has('rigTest'))throw error
     software=true
    }
  }
  if(software)raster(this,b,s.night,angle,s.mono)
  ctx.canvas.dataset.mode=software?'software':'webgl'
  ctx.canvas.dataset.finish=software?'software':b.dataset.finish 
  ctx.drawImage(b,0,0,this.w,this.h)
  ctx.canvas.dataset.parts=this.active
 }
 dispose(){
  this.g?.dispose();this.joints.dispose()
  this.parts.clear()
  this.pending.length=0;this.raster=null
  this.g=null
  this.buffer.width=this.buffer.height=1
 }
}

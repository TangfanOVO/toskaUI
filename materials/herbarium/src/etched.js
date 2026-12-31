// CPU-only counterpart to the shader's edge pass. The z-buffer follows the
// posed surfaces. A filament or leaf stem may be only a single pixel wide.
export function etched(ctx,rig,night){
 const {image,depth,w,h}=rig.raster,pixels=image.data
 const size=Math.max(1,Math.round(.7*w/rig.w))
 const paper=night?15:248,ink=night?244:26
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,z=depth[i],k=i*4
   if(z<=-1000)continue
   const near=x<size||x>=w-size||y<size||y>=h-size?-1000:Math.min(depth[i-size],depth[i+size],depth[i-size*w],depth[i+size*w])
   // Marked joints encode the selection ink in the grey channel. Stems
   // and veins are unmarked so leave their centres at paper weight.
   const marked=pixels[k]===pixels[k+1]&&pixels[k]===pixels[k+2]
   const tone=night?(pixels[k]-8)/205:(338-pixels[k])/324
   const body=marked?Math.min(.97,Math.max(.038,1.24*(tone-.245))):.13
   const t=near<=-1000?.92:z-near>1.85?.78-.47*body:body
   pixels[k]=pixels[k+1]=pixels[k+2]=paper+(ink-paper)*t
 }
 ctx.putImageData(image,0,0)
}

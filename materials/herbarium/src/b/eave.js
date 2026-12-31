// A tile shares both its front corners with its neighbours. The droplets
// use the same mortise positions as the mesh, also on the narrow roof.
export const eaveWidth=184,eaveHeight=74
export function seam(j){
 const i=j+4
 return {x:j*19-9.5+.72*Math.cos(i*3)+.49*Math.sin(1.27*i),
   y:-7+3.41*Math.sin(i*.94)+2.31*Math.cos(i*2.47)-.76*j,
   z:-16+2*Math.sin(i*1.98)}
}
export function runnel(j){
 const {x,y}=seam(j)
 return [eaveWidth*.5+x,eaveHeight*.5-y+.29]
}

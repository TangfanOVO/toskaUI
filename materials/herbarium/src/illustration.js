// Coverage follows the surface (u across the lamina, t from base to rim).
// Selection accents the anatomy without erasing the spaces between petals.
export const botanicalInk=`
 #ifdef ARTICULATED
 if(species>=109. && !glass){
   float bloom=clamp(selectionInk,0.,1.);
   float dim=1.-smoothstep(-.25,.67,key);
   float turn=1.-smoothstep(.08,.74,N.z);
   float corner=max(.67*shadow,turn);
   float edge=max(lip,smoothstep(.77,1.,x)*.76);
   if(species==168. && ink.w==-68.){
     float fold=cos(31.41593*data.x);
     float pleat=smoothstep(.961,.998,fold)*(1.-smoothstep(.69,.978,t));
     float throat=1.-smoothstep(.31,.79,t);
     float flute=smoothstep(.73,.91,t)*(1.-smoothstep(.955,1.,t));
     weight=.019+.058*dim+.132*corner+.21*throat+.421*pleat;
     weight+=flute*(.03+.068*bloom)*(1.-smoothstep(.44,.92,fold));
     weight=max(weight,(.83+.17*bloom)*max(lip,smoothstep(.981,.998,t)));
   }else if(species==169. && id==0. && selectionInk>.8){
     float curve=dot(N,vec3(-.51,.62,.59));
     float gleam=smoothstep(.937,.958,curve);
     weight=.117+.184*(1.-smoothstep(-.22,-.15,curve))+.216*corner+.714*lip-.12*gleam;
   }else if(petals){
     float junction=1.-smoothstep(.13,.66,t);
     weight=.016+.108*dim+.142*corner+.214*junction;
     if(species==164.){
       weight=.018+.085*dim+.104*corner+.143*junction;
       weight=max(weight,(.58+.34*bloom)*edge);
     }else{
       weight=max(weight,(.62+.25*bloom)*edge);
       if(species==172.) weight+=.155*(1.-smoothstep(.015,.075,x))*(1.-t);
     }
   }else if(leaf){
     if(species==109.)weight=.061+.142*dim+.093*corner+.15*(1.-t)+.6*lip;
     else if(species==169.&&ink.w<4.)weight=.423+.15*dim+.34*lip;
     else if(species==159.)weight=.106+.193*dim+.139*corner+.19*bloom+.51*lip+.12*(1.-smoothstep(.01,.055,x));
     else if(species==171.)weight=mix(.14+.105*dim+.61*lip,.86+.072*dim+.059*lip,bloom);
     else weight=.097+.145*dim+.174*corner+.606*lip+.17*(1.-smoothstep(.01,.066,x));
   }else if(id==4. || selectionInk<0.)weight=species==109.?.52:species==171.?.55-.46*bloom:.686;
   else weight=species==164.?.876+.104*dim-.195*smoothstep(.73,.94,key):.754+.174*dim;

   // Light flowers retain dark stamens after dusk. Foliage stays outlined.
   if(reverse>.5 && (petals||ink.w==-68.||id==0.&&selectionInk>=0.)){
     weight=.948-.804*weight;
     if(species==164.&&petals)weight*=.59+.41*bloom;
   }
   return vec4(mix(paper,inkColor,clamp(weight,0.,1.)),1.);
 }
 #endif
`
// Vertex equivalent for embedded browsers with WebGL unavailable.
const clamp=t=>Math.min(1,Math.max(0,t))
export function graphite(style,id,u,t,phase,sel,light,face,night){
 const weight=coverage(style,id,u,t,phase,sel,light,face)
 const petal=id===1||id===2
 if(!night||!(petal||phase===-68||id===0&&sel>=0))return weight
 return (.948-.804*weight)*(style===164&&petal?.59+.41*clamp(sel):1)
}
function coverage(style,id,u,t,phase,sel,light,face){
 const dim=clamp(.76-light),corner=clamp(1.1-1.4*face)
 const x=Math.abs(2*u-1),bloom=clamp(sel)
 if(style===168&&phase===-68){
   const fold=Math.cos(10*Math.PI*u)
   return Math.max(.025+.149*dim+.16*corner+.24*clamp(1.75-2.2*t)+.399*clamp((fold-.93)*15)*clamp(5.1-5*t)+(.03+.22*bloom)*clamp(6*t-4)*clamp(1-fold),clamp(49*t-48))
 }
 if(style===169&&id===0&&sel>.8)return .08+.224*dim+.21*corner
 if(id===1||id===2)return Math.max(.02+.104*dim+.146*corner+.183*clamp(1.35-2*t),(.5+.34*bloom)*clamp(6*x-5))
 if(id===3){
   if(style===109)return .06+.16*dim+.12*corner+.15*(1-t)
   if(style===169&&phase<4)return .429+.175*dim+.22*corner
   if(style===159)return .106+.193*dim+.139*corner+.19*bloom
   if(style===171)return .14+.106*dim+.71*bloom
   return .094+.158*dim+.172*corner+.135*clamp(1-9*x)
 }
 if(id===4||sel<0)return style===109?.52:style===171?.55-.46*bloom:.686
 return .755+.165*dim
}
export function contours(depth,pixels,w,size,style,night){
 const step=Math.max(1,Math.round(size*(style===164?.39:.74))),row=step*w
 for(let i=0;i<depth.length;i++){
   const z=depth[i]
   if(z<=-1000)continue
   const gap=z-Math.min(depth[i-step],depth[i+step],depth[i-row],depth[i+row])
   if(gap>1.4){
     const k=i*4,c=gap>500?.88:.59,value=night?15+c*232:247-c*222
     pixels[k]=pixels[k+1]=pixels[k+2]=night?Math.max(value,pixels[k]):Math.min(value,pixels[k])
   }
 }
}

// Parametric moonflower and tube from our 静汀 · 夜露.
import * as T from 'three'
import {seed,orient,curve,polar} from './rose.js'
const flex=t=>t*t*(1.58-.58*t)
export {corolla,floralTube,blade}
const {sin:S,cos:C,PI:P,abs:A,max}=Math,TAU=P*2
const sinc=x=>A(x)<1e-5?1:S(x)/x
const versine=x=>A(x)<1e-5?0:(1-C(x))/x
function smooth(lo,hi,x){
  const t=Math.min(1,max(0,(x-lo)/(hi-lo)))
  return t*t*(3-2*t)
}
const v=(...x)=>new T.Vector3(...x)
const vec=a=>Array.isArray(a)?v(...a):a.clone()
export function tube(b,points,radius,tag,light=1,steps=19,sides=7){
 const spline=new T.CatmullRomCurve3(points.map(vec))
 const {normals,binormals}=spline.computeFrenetFrames(steps,false)
 b.skin(steps,sides,(t,u)=>{
    const i=Math.round(t*steps),r=typeof radius==='function'?radius(t):radius
    return spline.getPointAt(t).addScaledVector(normals[i],r*C(TAU*u)).addScaledVector(binormals[i],r*S(TAU*u))
 },(t,u)=>[tag,light,t,0])
 return spline
}
function blade(b,points,width,turn,lum){
 const line=new T.CatmullRomCurve3(points.map(vec))
 const cross=v(C(turn),S(turn),.24)
 const surface=(t,u)=>{
    const x=u*2-1,side=A(x),phase=46*t+1.72*x+.59*S(15*t+turn)
    const notch=(.5+.5*C(phase))**3.7
    const w=width*(1-.082*notch*side**3)*max(.001,S(P*t))**.53
    const rib=.057*Math.exp(-179*x*x)+.034*Math.exp(-18*x*x)
    const bend=.139*(1-x*x)+.119*x*S(10*t+turn)+.037*x*x*S(phase)
    return line.getPoint(t).addScaledVector(cross,w*x).add(v(0,0,w*(bend+rib)))
 }
 b.skin(lum>1?144:90,lum>1?48:28,surface,()=>[1,lum,turn,0])
 return t=>surface(t,.5)
}
// A flower tube is an angular, tapering surface with scales. For the bud
// the same section continues directly into its closed, lobed receptacle.
function flutes(t,a){
 const phase=a-.28*t-.046*S(9*t)
 return 1+.037*C(5*phase)+.012*C(10*phase)+.009*S(13*phase+.37)+.017*S(16*t+phase)
}
function scales(b,surface,length,count,scale,lum,phase){
 for(let i=0;i<count;i++){
    const phi=2.39996*i+phase
    const start=.064+.813*(i+.17*S(4*phi))/(count-1)
    const span=scale*(.131+.206*start)*(.97+.156*C(3*phi))/length
    const bend=.39+.22*S(phi*4.2)
    b.skin(18,10,(t,u)=>{
       const x=2*u-1
       // The foot is buried. The lower edges clasp the tube and only
       // the free blade curls out of the tangent plane near its tip.
       const w=(.39+.32*S(P*t)**.65)*(1-t**1.71)**.82
       const a=phi+.24*start+x*w+.211*t*t*S(phi*1.3)
       const v=start+span*(t-.067*t**3-.039*x*x*S(P*t))
       const relief=-.006+.012*smooth(0,.24,t)+.009*S(P*t)*(1-x*x)+.145*bend*t**2.83
       return surface(v,a,scale*relief)
    },(t,u)=>[8,lum,start,1])
 }
}
function floralTube(b,points,scale=1,lum=1,phase=0){
 const line=new T.CatmullRomCurve3(points.map(vec))
 const n=scale<1?84:147
 const {normals,binormals}=line.computeFrenetFrames(n,false)
 function surface(t,a,lift=0){
    const i=Math.min(n-1,Math.floor(t*n)),f=t*n-i
    const r=scale*(.061+.029*(1-t)**6+.133*t**3)*flutes(t,a)+lift
    const x=r*C(a),y=r*S(a)
    return line.getPointAt(t).addScaledVector(normals[i],x*(1-f)).addScaledVector(normals[i+1],x*f)
       .addScaledVector(binormals[i],y*(1-f)).addScaledVector(binormals[i+1],y*f)
 }
 b.skin(n,scale<1?28:52,(t,u)=>surface(t,TAU*u),(t,u)=>[8,lum,t,0])
 scales(b,surface,line.getLength(),scale<1?10:15,scale,lum,phase)
}
// A second floral tube descends from the same flattened stem.
// The bud is a closed, lobed receptacle with wrapping outer tepals.
function corolla(b,pivot,q,rng,scale=1,closed=0,light=1){
 const hero=true,begin=b.xyz.length/3
 const world=p=>p.applyQuaternion(q).add(pivot)
 // Irregular spiral of narrow, recurved outer segments around a white cup.
 const sites=[],rods=[],blades=[]
 const facing=v(0,0,1).applyQuaternion(q)
 const bearing=hero?0:Math.atan2(facing.y,facing.x)
 const rows=[
 // whorl size, phase, centreline length, half width
 [10,.19,2.02,.062], [8,.54,1.92,.08],
 [10,.131,2.347,.132], [9,.43,2.094,.201],
 [7,.054,1.951,.342], [5,.532,1.861,.413]]
 // Azimuths along the visible portion of each blade in flower space.
 // Offset successive whorls and leave a little air above the style.
 const bearings=[
   [16,48,84,117,154,192,226,262,302,337],
   [35,77,113,144,172,204,244,282,321],
   [3,56,99,155,197,262,302],
   [35,119,174,239,321]]
 rows.forEach(([count,phase,span,width],row)=>{
   for(let i=0;i<count;i++){
     const narrow=row<2
     // Offset the lower pair where the two pendent whorls overlap in the wind.
     const jitter=rng(-.106,.106)
     const a=narrow ? phase+TAU*(i+jitter)/count+(row===1&&i===6?.183:0)
                    : bearings[row-2][i]*P/180-.091+jitter*.164
     const wave=rng(0,TAU),w=width*rng(.83,1.15),r=span*rng(.89,1.115)
     const opening=rng(-.183,.202)
     const sweep=rng(-.21,.186),twist=rng(-.61,.66),taper=rng(.56,.81)
     const lip=rng(.063,.176),shine=rng(.86,1.09)
     // A long outer segment has a midline that returns behind the cup.
     // Keep a little sideways travel where its tangent faces the viewer.
     const spine=t=>{
       const f=S(P*t)
       const curl=.5+.5*C(2.84*i+row*.51)
       const root=row?.138:.083
       const radius=curve(root,.241+r*.299,r*(1.02+.206*curl),r*(1.048+.092*S(wave)-.315*curl),t)*(1-.51*closed*smooth(.026,.51,t))
       const base=(row?-.365:-.778)+.035*C(3*a)
       const airGap=!hero&&row&&i===2?.158*t*t:0
       const rear=base+airGap+closed*r*t+.148*f+.068*t*S(wave)-(.228+.345*curl)*t**3
       const sweepBack=.103*f*S(3*t+wave)+sweep*t*t+.102*twist*t**4
       const p=world(polar(a,radius,rear).add(polar(a+P/2,sweepBack,0)))
       p.y-=(.081+.076*Math.max(C(a),0)+.07*S(7*a))*t**3
       return p
     }
     const delta=v()
     function at(t,u,face=1){
       const x=2*u-1, f=max(0,S(P*t)),k=t*t
       if(narrow){
         const axis=spine(t+.001).sub(spine(t-.001)).normalize()
         const side=polar(a+P/2,1,0).applyQuaternion(q).projectOnPlane(axis).normalize().applyAxisAngle(axis,.67*S(4*t+wave)+.136*C(8*t+wave))
         const normal=axis.clone().cross(side)
         const h=w*((1-t)*.48+f**.79)*(.992+.148*C(t*6+wave))*(1-.409*t*t)
         const fold=(.2*face*(1-x*x)+.24*x*x+.05*C(x*9))*h
         return spine(t).addScaledVector(side,h*x).addScaledVector(normal,fold)
       }
       // Width is measured across the tissue, independently of the fan angle.
       const rank=row-2,step=TAU/count,inner=rank>1
       const reach=span+.61*(r-span)+span*(.273*opening+.036*S(a*5.33+rank))
       const near=max(0,-C(a-bearing)),polarity=x<0?-1:1
       const awn=.016+(inner?0:.014*C(wave)**2)
       // Pull every lateral displacement back to the same physical tip.
       const tipX=x*max(0,1-t**9)**.5
       const facingLip=rank===3&&near>.9
       const tipStart=facingLip?.784:inner?.781+.057*C(wave):.884
       const arc=max(0,(t-tipStart)/(1-tipStart))
       const turn=arc*(inner?-(.99+.143*S(wave))*(facingLip?.47:near>.72?.67:1):(-.773-.095*C(wave))*(1-.116*near))
       const run=arc*(1-tipStart)*(reach-.199)
       // Keep radius increasing even at full curl. A reversed radial
       // tangent would make the two surfaces cross behind the rim.
       const back=run*(1-sinc(turn))*.518,high=run*versine(turn+.56*tipX*arc)
       const l=.199+.079*(1-t)**2+t*(reach-.199)+awn*t**32-back
       const m=l/2.1, rim=Math.min(1,m)**4
       const arch=1.261-.181*rank-.042*C(4.36*m)-.156*smooth(.392,1.186,m)+.02*S(3*a-4*m)
       const radius=l*S(arch)
       // Long, strap-like outer segments and a much softer inner lip.
       const shaft=inner?.426+.547*(1-(1-t)**3)+.284*S(P*t*t)
                        :.327+.63*(1-(1-t)**3)+.071*k
       const taperPower=inner?3.76+1.04*C(wave):9.4+1.3*S(wave)
       const shoulder=max(0,1-t**taperPower)
       const point=inner?shoulder**(.492+.035*C(wave))*(1-.29*t**17)
                        :shoulder**(.69+.051*C(wave))*(1-.72*t**(14+3*S(wave)))
       const halfWidth=(.47*width+.53*w)*(rank===1?1.066:1)
       const edge=1+.049*S(9*t+wave)+.018*S(21*t+wave)+.021*x*S(11*t+wave)
       const ring=bearings[rank]
       const gap=(polarity*(ring[(i+count+polarity)%count]-ring[i])+360)%360
       const budget=(.465+.059*f*f)*Math.min(step,(gap-3)*P/180)
       const open=Math.atan2(halfWidth*shaft*point*edge*(1+(inner?.11:.025)*near*k),radius)
       const half=.5*(budget+open-Math.hypot(budget-open,.035*f))
       // Bend a strip into an arc. Its projection shortens as the far
       // side turns over and the actual reverse face comes into view.
       const foldAt=.466+.112*S(8*t+wave+polarity)
       const margin=max(0,A(x)-foldAt)
       const roll=margin/(1-foldAt)*smooth(.29,.84,t)*(1-.58*smooth(.946,1,t))*(inner?
          (1.097+.231*S(wave+polarity*1.65)+.094*S(11*t+wave))*(facingLip?-.57:polarity>0?-.84:.74):.39+.32*C(7*t+wave))
       const lateral=x-polarity*margin*(1-sinc(roll))
       const fold=half*margin*versine(roll)*S(arch)
       // The outer blades on the near side would otherwise turn end-on.
       const cant=inner?0:near**3
       // Continue the raised lip over the seam of the two petals behind it.
       // The backing petals overlap near the throat and shoulder. Let
       // the ends separate again before they curl over independently.
       let lap=0
       if(!hero){
          const rise=smooth(.01,.26,t)
          if(rank===1&&i===0)lap=.145*smooth(-.41,1,x)*(1-smooth(.15,.42,t))
          if(rank===1&&i===1)lap=(.125+.053*smooth(.34,.61,t))*smooth(-.72,.94,x)*rise*(1-smooth(.704,.96,t))
          if(rank===3&&i===0)lap=.151*smooth(0,1,x)*rise*(1-smooth(.53,.95,t))
       }
       const az=a+lap+.112*cant*t**4+.113*m+.062*S(5*m+phase)+.224*sweep*m+.038*S(3*a)*m*m+half*lateral
               +.029*S(wave+1.2)*t**6+.022*twist*t**5
       // The viewer-facing lip folds back into the mouth then flares.
       const cup=rank===3?near**3*curve(0,.011,.029,.034,t):
                 rank===2?.005*near*t*t:0
       const shingle=(.063*x+.008*x**3)*half/step+(.026-.025*rim)*(1-x*x)*f
       const folds=(inner?1:.57)*(.008*S(7*x+wave+3*m)+.003*S(15*x-4*m+wave)+.0015*C(28*x+5*m))
       const ridge=.002*Math.exp(-x*x*64)
       const fringe=.015*x**4*S(14*m+wave+2*x)+.013*rim*C(10*x+wave)
       const contour=.058*opening+.029*twist*m+.015*S(6*m+wave)+(inner?.034:.018)*rim*S(3*az+1.1)
       const flick=(inner?.017:-.009+.019*S(wave)+.109*(lip-.115))*t**7
       const rolled=(.087*max(0,-C(az))+.018*S(3*az))*m**3+.007*near*t**9*rank/3
       const sweepLip=inner?(facingLip?.014*tipX:.036*tipX+.017*S(4.6*tipX+wave))*t**3+.013*S(13*t+3*x+wave)*f:.023*x*S(5*t+wave)*f
       const seam=rank*.00255*(C(48*t+wave+2*x)+.43*C(75*t+wave))*x**5*f**.69
       // All white blades turn towards the axis. Spread the change in
       // tangent over the blade and leave a clear view into the throat.
       const gather=(inner?.078:.057)*(1-.47*near)*smooth(.406,1,t)
       const theta=arch*(1-.81*closed*smooth(.08,.84,t))-gather+rolled+cant*(.041*t*t+.026*x*f)+seam+shingle+(folds+ridge+fringe)*f**.57+contour+flick
                  +high/l+fold+sweepLip+cup-face*.0046*f**.77*(1-x*x)
       return world(polar(az,l*S(theta),l*C(theta)-.205)).addScaledVector(delta,flex(t))
     }
     const start=b.xyz.length/3
     const across=hero?narrow?8:30:narrow?5:14
     const steps=hero?narrow?68:66:narrow?24:29
     for(const face of [1]){
       const first=b.tri.length,base=b.xyz.length/3
       b.skin(steps,across,(t,u)=>at(t,u,face),
        (t,u,p)=>[narrow?3:4,shine,p.distanceTo(pivot),row+wave/TAU*.98],narrow?undefined:s=>s+.269*S(P*s))
       // Both seam edges are closed. Split this corner from the root to
       // the interior so no triangle is shared by the front and back.
       
     }
     if(!narrow){
       sites.push({row,at,a,i})
       if(hero)blades.push({first:start,end:b.xyz.length/3,cols:across+1,delta,at,
          phase:wave,az:a,give:row<4?.018:.009,
          side:polar(a,1,0).applyQuaternion(q)})
     }
     else rods.push({line:{getPointAt:t=>at(t,.5,0)},start,cap:b.xyz.length/3,end:b.xyz.length/3,kind:'ribbon'})
   }
 })
 // Recess the insertion of the stamens along the floral tube. The
 // throat flares continuously from its floor to the buried petal bases.
 b.skin(hero?72:48,hero?144:96,(t,u)=>{
   // The flutes continue up the wall, fading out where the tepals attach.
   const a=TAU*u,tip=t>2/3,s=tip?3*t-2:1.5*t
   const r=tip?curve(.178,.216,.258,.31,s):curve(0,.062,.137,.178,s)
   const h=tip?curve(.038,.144,.061,-.108,s):curve(-.365,-.352,-.101,.038,s)
   const phase=a+.042*S(4*a)+.087*t+.024*S(7*a+3*t)
   const flute=.0044*C(23*phase)+.0028*C(14*phase+.81)+.005*S(6*a-.72)
   const radial=r+flute*S(t*P)
   const rise=(.021*S(5*a+.5)+.009*S(3*a-1.7))*S(t*P)**2
   return world(polar(a,radial,h+rise))
 },(t,u)=>[8.5,1,t,u])
 // The tube flares underneath the tepal bases, continuing to the
 // reverse lip of the throat. Narrow segments root inside this surface.
 b.skin(29,48,(t,u)=>{
    const h=-.985+.877*t,a=u*TAU
    const r=(.081+.09*t+.139*t**4)*(1+.028*S(11*a+2*t)*S(P*t))
    return world(polar(a,r,h))
 },t=>[8.25,1,t,0])
 // The lower ranks bow together then lift just before the anther.
 // Leave the mouth open, with a few longer, arching filaments above.
 for(let i=0;i<106;i+=2){
   const high=i>=93,rank=high?3:i%3
   const a=high?.016+(i-93)/12*2.875+rng(-.114,.114):-1.54+((i-rank)/90-.5)*(2.63+.29*(rank===0))+rng(-.053,.053)
   const len=high?rng(.736,1.163):.765+.107*rank+rng(-.094,.111)
   const radius=high?rng(.315,.41):.391+.017*rank+rng(-.056,.044)
   const drift=.094*S(3.1*a)+rng(-.074,.079)
   const at=(r,z,dy,k)=>{
     const base=high?a:(a+P/2)*(.87+.13*C(i*1.83))-P/2
     const angle=base+(a-base)*smooth(.17,.98,k)+drift*k
     return world(polar(angle,r,z)).add(v(.013*z,dy,0))
   }
   const tip=at(radius*(high?.742:.83),len,high?.065:rng(.064,.158),1)
   const start=b.xyz.length/3
   const shade=rng(.76,1.084)
   // The first section is buried. The lower bank bows down in one
   // sweep before the free end lifts, without a kink under the anther.
   const z0=-.224+.012*rank+.018*S(i*2.78)
   const socket=at(.137+.005*rank,z0,0,0)
   const bend=high?.078+.051*S(4.32*i):-.054+.012*S(2.11*i)
   const arc=new T.CubicBezierCurve3(
      at(.12+.006*rank+.004*C(i*1.83),.021,0,.08),
      at(.182+.014*rank,.422*len,bend,.34),
      at(radius*1.102,.977*len,bend,.77),tip)
   const crown=Array.from({length:12},(_,k)=>arc.getPoint((k+1)/12))
   const line=tube(b,[socket,at(.112+.005*rank+.003*C(i*1.83),z0+.069,0,.03),at(.111+.005*rank+.003*C(i*1.83),-.062,0,.052),arc.v0,...crown],
     t=>(high?.0048:.0051)*(.83-.14*smooth(.046,.45,t)+.223*S(P*t)-.13*t),5,shade,hero?48:36,hero?6:5)
   const cap=b.xyz.length/3
   const axis=v(rng(-.88,.88),rng(.17,.71),rng(-.39,.28)).normalize()
   tube(b,[tip.clone().addScaledVector(axis,-.019),tip,tip.clone().addScaledVector(axis,.026)],
         t=>.0096*(.116+S(P*t)**.56)*(1-.15*Math.exp(-98*(t-.57)**2)),6,shade,hero?7:4,hero?7:4)
   rods.push({line,start,cap,end:b.xyz.length/3})
 }
 // Only the portion above the throat is exposed. Its brush sits a
 // little ahead of the anthers, near the lower bank of filaments.
 const reach=1.285-.24*closed
 const stigma=world(v(-.03,-.319,reach))
 const styleStart=b.xyz.length/3
 const style=tube(b,[world(v(0,-.014,-.381)),world(v(-.04,-.076,.323)),world(v(-.091,-.32,.774*reach)),stigma],t=>.023-.01*t+.015*(1-t)**5,5,1.19,54,12)
 const styleEnd=b.xyz.length/3
 for(let i=0;i<16;i++){
   const a=i*TAU/16+rng(-.06,.06),size=rng(.112,.184)*(1-.45*closed)
   const tip=(x,z,da)=>stigma.clone().add(polar(a+da,size*x,z).applyQuaternion(q))
   tube(b,[stigma,tip(.26,.046,0),tip(.63,.084,.087),tip(1,.077+rng(-.054,.051),.234)],t=>.013*(1-.84*t*t),7,rng(.98,1.24),15,6)
 }
 rods.push({line:style,start:styleStart,cap:styleEnd,end:b.xyz.length/3,kind:'style'})
 return {sites,rods,blades}
}

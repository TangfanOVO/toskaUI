// Adapted from our 静汀 · 夜露. Only parametric rose petals, calyx and stamens.
import * as T from 'three'
const {sin:S,cos:C,PI:P,pow,exp:E,abs:A,max,min}=Math
const tau=2*P, v=(...a)=>new T.Vector3(...a)
const blend=(x,y,k)=>x+(y-x)*k, sat=x=>max(0,min(1,x))
const herm=x=>sat(x)**2*(3-2*sat(x))
const curve=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t*t*t
const polar=(a,r,z)=>v(C(a)*r,S(a)*r,z)
const seed=(n)=>(lo=0,hi=1)=>{n=Math.imul(n,1664525)+1013904223|0;return lo+(hi-lo)*((n>>>0)/4294967296)}
const orient=([x,y,z])=>new T.Quaternion().setFromUnitVectors(v(0,0,1),v(x,y,z).normalize())
export {seed,curve,orient,polar,bloom,bud}
const softSkin=(b,n,m,at,params)=>{b.skin(n,m,at,params);return at}
const openWhorls=[
 [5,1.362,1.229,.239,1.304,.083],
 [5,1.12,.949,.214,1.255,.067],
 [5,.868,.668,.178,1.173,.079],
 [3,.562,.357,.168,1.049,.118]
]
function pollen(b,world,lum,key,fine){
 const rng=seed(key*891+31)
 // Concave seat below the ring of stamens, fading to cream at the join.
 b.skin(12,48,(t,u)=>world(polar(u*tau,.0002+.136*t,-.58+.026*t*t)),t=>[15,lum,t,0])
 const rows=fine?[11,16,19,23]:[7,13,19]
 const make=(p,ax,ay,az,kind,light)=>{
    b.skin(fine?9:6,fine?12:8,(t,u)=>{
       const angle=tau*u,lat=P*(t-.5),h=C(lat)
       const lobes=kind===17?1-.34*E(-23*C(angle)**2):1
       return world(p.clone().addScaledVector(ax,h*C(angle)*lobes)
         .addScaledVector(ay,h*S(angle)*lobes).addScaledVector(az,S(lat)))
    },()=>[kind,light,0,0])
 }
 const origin=v(0,0,-.326)
 make(origin,v(.078,0,0),v(0,.078,0),v(0,0,.251),18,lum)
 for(let i=0;i<(fine?23:10);i++){
   const a=2.4*i,r=.071*Math.sqrt(i/23)
   make(polar(a,r,-.074+(.071-r)*.36),polar(a,.012,0),polar(a+P*.5,.012,0),v(0,0,.024),18,lum*rng(.77,1.04))
 }
 for(const [row,count] of rows.entries())for(let j=0;j<count;j++){
    const a=tau*(j+rng(-.39,.39))/count+2.4*row,k=row/(rows.length-1)
    const radius=.076+.134*k+rng(-.023,.025)+.016*S(5*a)
    const h=-.037+.045*k+rng(-.084,.064)+.033*C(4*a)
    const root=polar(a-.24,.039+.024*k,-.587)
    const arch=polar(a+rng(-.42,.37),radius*(.31+.21*k),h-.121)
    const hook=polar(a+rng(-.24,.25),radius*rng(.672,1.184),h+rng(-.075,.062))
    const tip=polar(a,radius,h),s=rng(.751,1.245)
    const light=lum*rng(.81,1.068)
    b.skin(fine?14:7,fine?6:4,(t,u)=>world(root.clone().multiplyScalar((1-t)**3)
        .addScaledVector(arch,3*t*(1-t)**2).addScaledVector(hook,3*t*t*(1-t)).addScaledVector(tip,t*t*t)
        .add(polar(tau*u,s*(.0076-.0037*t),0))),t=>[16,light,t,0])
    const tilt=a+rng(-1.56,1.57)
    const long=polar(tilt,rng(.52,1.13),rng(-.67,.73)).normalize()
    const wide=polar(tilt+P/2,1,0)
    const depth=long.clone().cross(wide)
    make(tip,wide.multiplyScalar(.0121*s),depth.multiplyScalar(.0114*s),long.multiplyScalar(.021*s),17,light)
 }
}
// Each fold has a centre across the blade, a signed angle, a length and
// a half-width. Some petals simply rest against their neighbour.
const turns=[
  null, [-.27,1.77,.17,.47], [.36,-1.26,.166,.51], [-.35,1.53,.216,.53], [.244,-1.47,.174,.481],
  [-.178,1.942,.221,.592], null, [.292,1.78,.206,.55], null, [.207,-1.88,.183,.51],
  [-.353,-1.889,.209,.549], [-.291,1.84,.251,.558], [-.39,.888,.164,.493], [.213,.683,.185,.57], null,
  [.297,.735,.185,.55], [-.34,-2.34,.283,.638], [.388,.87,.154,.49]
]
// Bend the free lip around a transverse axis. Integrating a rotating
// tangent preserves the length along the curl even as the tip turns back.
// Fade the angle across the blade and let the fold arrive on a diagonal.
function rollCorner(surface,pivot,axis,profile){
 if(!profile)return surface
 const [middle,angle,depth,span]=profile
 return (t,u)=>{
   const point=surface(t,u)
   const x=u*2-1,h=(x-middle)/span
   if(A(h)>=1)return point
   const reach=depth*(1+.31*h*Math.sign(middle))
   const amount=1-(1-t)/reach
   if(amount<=0)return point
   const a=angle*amount*herm(1-h*h)
   if(A(a)<.0001)return point
   const from=surface(1-reach,u)
   const across=axis.clone().cross(from.clone().sub(pivot)).normalize()
   const chord=point.sub(from)
   const rise=across.clone().cross(chord)
   return from.add(chord).addScaledVector(rise,(1-C(a))/a)
     .addScaledVector(across.cross(rise),1-S(a)/a)
 }
}
function bloom(b,base,axis,r,lum,openness,key,quality=1){
 const rng=seed(key),q=orient(axis),pivot=v(...base)
 const world=p=>p.applyQuaternion(q).multiplyScalar(r).add(pivot)
 const closed=1-openness,cup=world(v(0,0,.018+.17*closed))
 const fine=quality===2,near=quality>0
 const start=rng(-2,3)+2.79
 const inv=q.clone().invert(),normalAxis=v(0,0,1).applyQuaternion(q)
 // Measure the distal crest on the actual folded surface. The hero is
 // judged in the camera plane, side flowers around their own receptacle.
 function rimAngle(at){
    const p=v()
    // Weight the actual projecting arc rather than the midpoint of the
    // rectangular patch. A curled corner can otherwise move the crest.
    for(let i=0;i<=20;i++){
       const lip=at(1,.05+.045*i).sub(pivot)
       if(!fine)lip.applyQuaternion(inv)
       const d=lip.x*lip.x+lip.y*lip.y
       p.addScaledVector(lip,d**3*(.05+Math.sin(i*P/20)**2))
    }
    return Math.atan2(p.y,p.x)
 }
 let previous=[]
 for(const [j,[n,bottom,top,step,length,loose]] of openWhorls.entries()){
   const row=[],rotation=rng(-.077,.077)
   for(let i=0;i<n;i++){
     const phase=rng(0,tau),offset=rng(-.077,.077)
     let target=start+rotation+i*tau/n+offset
     if(previous.length){
       // One inner petal per chosen gap. Skip some gaps when the
       // inner whorl is smaller, always handling the wrap at 2*pi.
       const k=Math.round(i*previous.length/n)
       const left=previous[k],right=previous[(k+1)%previous.length]
       target=left+((right-left+tau)%tau)*(.5+.48*offset)
     }
     let flower=target
     const spread=rng(.94,1.06),height=rng(-1,1)*loose
     const tuck=rng(.34,.387),width=P/n*rng(1.20,1.39)*(fine?1:1.065+.022*closed)
     const roll=rng(.22,1.06),flutter=rng(.056,.124)
     const bias=rng(-.15,.15),fan=rng(1.2,2.32),scallop=rng(.017,.067),cut=rng(-.45,.45)
     const value=lum*rng(.94,1.049)
     const exposure=herm(.5+.5*S(target))
     const lift=[(exposure-.62)*.13,exposure*.044,-.015*exposure,[.014,.012,-.026][i]][j]
     const reach=length+(height+lift)*(fine?1:.73)+closed*(j-.85)*.036
     const slant=S(phase+target)
     const radius=.067+.105*(.5+.5*S(phase*4)),crimp=.11+.64*S(phase+.8)
     const turnProfile=fine?turns[j*5+i]:near&&C(phase*2) > -.38 ?
       [.21*Math.sign(slant),(.885+.71*C(phase)**2)*Math.sign(S(phase+.4))*(1-.53*closed),
        .114+.048*openness+.019*S(phase),.428+.058*C(phase)]:null
     // A fold may end in a little notch, turn back, or disappear into its neighbour.
     // Displace the midrib as well as the silhouette so shadows follow the folds.
     const blade=(along,u)=>{
        // Round just the two corners where the front lip meets the side.
        // Keep (along,u) unchanged for flex and runoff on the host mesh.
        const raw=2*u-1,left=sat((A(raw)-.72)/.28),up=sat((along-.854)/.146)
        const x=raw-Math.sign(raw)*.28*left*(1-Math.sqrt(1-.408*up*up))
        const t=along-.146*up*(1-Math.sqrt(1-.408*left*left)),X=A(x)
        const crease=x-cut+.121*S(phase+t*3.7)
        const dip=E(-((crease/radius)**2))
        const lobes=.021*S(6*x+phase)+.011*S(12*x+2*phase)+.0039*C(23*x+phase)+.0024*S(42*x+phase)
        const drift=.043*S(phase+3.35*x)+.016*S(phase*2-8.9*x)
        const border=.996+(.845*drift*(1-X**3))-((fine?.375:.263)+.043*S(phase))*X**2.05+
          (1-.048*j)*((fine?1.294:.98)*lobes-scallop*dip+(fine?.054:.036)*x*slant+.015*C(3*x-2*phase))
        const shoulder=.5+.5*C(4.1*x+phase+.64*S(5*x+phase))
        const extent=.14+.126*shoulder+.041*x*slant
        const turn=sat(1-(1-t)/extent)
        const arc=turn*(1.4+1.15*shoulder)
        // Each whorl has its own inclination at the same distance from
        // the receptacle. Adjacent petals overlap in a consistent order.
        const z=.113+(reach*border-.113)*t-.034*(arc-S(arc))*roll*(1-.7*X*X)
        const wrap=herm((z-.06)/1.29)
        const az=flower+x*width*(j===3?.705:1)*(.85+.18*wrap-.016*t**5*X**3)+(.226+.059*j+bias)*wrap+.048*S(3*z+phase)*t
        const wave=.59*S(5*x+phase+fan*t)+.25*C(11*x+phase+2*t)+.124*C(17*x+phase-t)+.07*S(23*x+phase)
        const seam=tuck*x+.039*S(phase+2*z)*x*x
        const pinch=crimp*(crease/radius)*dip*herm((t-.58)/.42)
        const lip=roll*(fine?1:.43)*(.281+.389*shoulder)*(1-C(arc))*(1-herm((X-.195)/.593))
        // A broad belly narrows towards the mouth. The smaller inner folds
        // lean over the cavity while guard petals below it hang free.
        const belly=(.044+.041*j+.181*closed)*S(P*sat((z-.1)/1.34))**2
        const sideways=.14*S(3.3*x+phase)*turn+.162*slant*turn**2
        // A shallow diagonal valley runs from the claw toward one
        // shoulder. Its other side relaxes into the neighbouring petal.
        const rib=x+.37*S(phase)+.21*S(3.82*t+phase)
        const relief=.102*S(phase+.42)*herm((t-.22)/.73)*
          (1-X**2)*(E(-18*rib*rib)-.6*E(-13*(rib-.29)**2))
        const ruffle=(.032*S(12*x+phase+5*t)+.021*C(21*x-phase)+.01*S(30*x+phase))*turn
        const tilt=blend(bottom*(1-.36*closed),top*(1-.843*closed),wrap)+belly
          +step*(1-.79*closed*wrap)*(seam+(fine?1:.61)*(relief+ruffle+sideways*(1-.84*X**2)
            +lip*(turnProfile?.45:1)*[1.03,.913,.665,1.13][j]+.353*pinch+flutter*wave*(.26+1.03*t)+(spread-1)*wrap))
        // A common, continuous warp keeps adjoining whorls nested while
        // giving the rim a loose wave and a slight bias towards one side.
        const R=z*S(tilt),H=z*C(tilt)-.646
        const fold=herm((z-.84)/.64)*(.037*S(9*az+4*tilt)+.017*C(17*az-3*tilt)+.007*C(26*az+7*tilt))
        const fluting=.056*S(4*az-1.37*z)+.027*C(7*az+.68*z)+.011*S(12*az+z)
        const ripple=.009*C(14*az+2.3*z)+.004*S(22*az-3.6*z)
        const pt=world(polar(az,R*(1+.54*fluting+ripple+fold*.44),H+R*(fluting+ripple+fold)))
        pt.y-=r*.051*R*R*(1.1-.49*C(az))
        return pt
     }
     const petal=rollCorner(blade,pivot,normalAxis,turnProfile)
     // Undo the azimuth contributed by twist, rolling, tilt and gravity.
     for(let k=0;k<(fine?4:2);k++){
       const error=target-rimAngle(petal)
       flower+=Math.atan2(S(error),C(error))
     }
     row.push(rimAngle(petal))
     const tip=softSkin(b,fine?58:near?30:11,fine?80:near?40:14,petal,
       (t,u,p)=>[0,value,p.distanceTo(cup)/r,j+phase*.029],phase,[.019,.013,.008][j])
     if(fine)b.petals.push(tip)
     if(near&&j<5){
       const count=Math.round((fine?76:23)*rng(.42,1.72)/(1+j*.48))
       // The main bloom now has hand-placed dew. Keep its original seed
       // sequence (five draws per site) so later folds stay unchanged.
       if(fine){
         for(let d=0;d<5*count;d++)rng()
         continue
       }
       for(let d=0;d<count;d++){
         const t=rng()>.29?rng(.55,.984):rng(.96,.999)
         const u=rng(.041,.96)
         const R=r*(.0057+.0272*rng()**2.29)*(1-j*.089)*1.37
         const aspect=rng(1,1.19)
         b.dew(tip,t,u,R,aspect)
       }
     }
   }
   previous=row
 }
 calyx(b,world,.73,lum,near)
 if(near)pollen(b,world,lum,key,fine)
 return world(v(0,0,-.548))
}
function calyx(b,at,w,light,near){
 for(let j=0;j<5;j++){
   const a=j*tau/5+1.7
   b.skin(near?20:7,8,(t,u)=>at(polar(a+(u-.5)*(.86*(1-t)**.9+.008),w*(.061+t*(.871+.064*C(a))+.086*S(t*P)), -.737+.109*t-.094*t*t+.026*S(3*t)+.031*t*C(7*a))),()=>[1,light*.56,.56,0])
 }
}
function bud(b,base,axis,r,light,key,near=true){
 const q=orient(axis),p=v(...base),rng=seed(key)
 const at=x=>x.applyQuaternion(q).multiplyScalar(r).add(p)
 for(let j=0;j<5;j++){
   const phi=j*2.395+.1*key
   const tip=(t,u)=>{
     const x=2*u-1,l=t*(1-.24*x*x)
     const R=(.035+.53*S(P*l)**.683)*(1.026+.089*x-.053*j)+.064*l
     return at(polar(phi+x*(1.16+.36*S(l*P))+.47*t,R,-.689+l*1.596+.126*x*S(l*P)+.033*S(x*4+phi)*t))
   }
   b.skin(near?19:9,near?15:7,tip,(t,u)=>[0,light,.8-t*.38,j+1.21])
   if(near)for(let k=0;k<5;k++)b.dew(tip,rng(.51,.933),rng(.19,.73),rng(.009,.022),1,-1)
 }
 for(let j=0;j<5;j++){
   const phi=j*tau/5+.62*key,H=.97+.53*C(phi*2)
   b.skin(near?16:8,8,(t,u)=>{
     const x=2*u-1
     return at(polar(phi+.732*x*(1.01-t*t)+.3*t,.109+.488*S(1.87*t)**.72+.192*t**5+.039*(1-x*x),-1.06+H*t))
   },()=>[1,light*.77,.34,0])
 }
 return at(v(0,0,-.974))
}

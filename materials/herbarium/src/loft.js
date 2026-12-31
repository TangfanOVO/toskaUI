import {plain} from './simple.js'
import {surface} from './light.js'
import * as T from 'three'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), {sin:S,cos:C,PI:P}=Math, TAU=P*2
export const polar=(a,r,h=0)=>V(C(a)*r,S(a)*r,h)
export const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
export const path=list=>new T.CatmullRomCurve3(list.map(p=>Array.isArray(p)?V(...p):p))
export const frame=n=>new T.Quaternion().setFromUnitVectors(V(0,0,1),n.clone().normalize())
export const linear=(a,b,k)=>a+(b-a)*k, curve=t=>Math.pow(Math.max(.00001,S(P*t)),.72)
const rgb=h=>typeof h==='number'?[h>>16&255,h>>8&255,h&255].map(x=>x/255):h
// Each sheet is sampled along its growth axis, then across. The middle pose
// preserves the arc of a petal as it unfolds. All sheets share one draw call.
export class Garden{
  constructor(rigid=false){this.rigid=rigid}
  pos=[[],[],[]]; indices=[]; data=[]; color=[]
  sheet(rows,cols,at,type,hue,key=0,phase=0){
    const off=this.pos[0].length/3
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const t=i/rows,v=j/cols
      const p=at(t,v,0)
      p.toArray(this.pos[0],this.pos[0].length)
      if(!this.rigid)for(let h=1;h<=2;h++)(key?at(t,v,h/2):p).toArray(this.pos[h],this.pos[h].length)
      this.data.push(v,t,type,key)
      this.color.push(...rgb(typeof hue==='function'?hue(t,v):hue),phase)
      if(i&&j){
        const k=off+i*(cols+1)+j
        this.indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
      }
    }
  }
  tube(points,r,hue=0x75604b,type=4,n=18,m=8,key=0){
    const curves=[0,.5,1].map(f=>path(typeof points==='function'?points(f):points))
    const rings=curves.map(c=>Array.from({length:n+1},(_,i)=>{
      let t=i/n,p=c.getPoint(t),normal=c.getTangent(t),x=normal.clone().cross(V(0,0,1))
      if(x.lengthSq()<.00001)x=normal.clone().cross(V(0,1,0))
      x.normalize()
      return {p,x,y:normal.clone().cross(x)}
    }))
    this.sheet(n,m,(t,v,f)=>{
      const {p,x,y}=rings[2*f][Math.round(t*n)],a=v*TAU
      const d=typeof r==='function'?r(t):r*(1-.28*t)
      return p.clone().addScaledVector(x,d*C(a)).addScaledVector(y,d*S(a))
    },type,hue,key)
  }
  oval(center,size,hue,type=0,key=0,n=7,angle=0){
    const z=V(0,0,1)
    this.sheet(n,n+3,(t,v,f)=>{
      const a=P*t,b=TAU*v,c=typeof center==='function'?center(f):center
      return V(size[0]*S(a)*C(b),size[1]*S(a)*S(b),size[2]*C(a)).applyAxisAngle(z,angle).add(c)
    },type,hue,key)
  }
  geometry(){
    const g=new T.BufferGeometry(),set=(k,a,n=3)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n))
    g.setIndex(this.indices)
    for(let i=this.rigid?0:2;i>=0;i--){
      set('position',this.pos[i])
      g.deleteAttribute('normal')
      g.computeVertexNormals()
      if(i){g.setAttribute('pose'+i,g.attributes.position);g.setAttribute('n'+i,g.attributes.normal)}
    }
    set('tissue',this.data,4); set('tint',this.color,4)
    return g
  }
}

const vertex=`
attribute vec3 pose1,pose2,n1,n2;
attribute vec4 tissue,tint;
uniform float grow[12], pass;
#ifdef ARTICULATED
attribute float bone;
uniform highp sampler2D joints;
vec4 rig(int offset){return texelFetch(joints,ivec2(offset,int(bone)),0);}
#endif
uniform vec2 tilt;
varying vec4 data,ink;
#ifdef ARTICULATED
varying float selectionInk;
#endif
varying vec3 world,n;
vec3 pose(vec3 a,vec3 b,vec3 c,float f){
  return mix(a,c,f)+4.*f*(1.-f)*(b-(a+c)*.5);
}
void main(){
  #ifdef ARTICULATED
  selectionInk=-1.-rig(6).w;
  int channel=int(tissue.w+.5);
  float f=rig(4+channel/4)[channel%4];
  #else
  float f=grow[int(tissue.w+.5)];
  #endif
  if(tissue.z<2.5 && tissue.w>.5) f+=.19*sin(tint.w*3.8)*tissue.y*f*(1.-f);
  vec3 p=pose(position,pose1,pose2,f);
  vec3 normalAt=pose(normal,n1,n2,f);
  #ifdef ARTICULATED
  mat4 local=mat4(rig(0),rig(1),rig(2),rig(3));
  if(local[3].w<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  p=(local*vec4(p,1.)).xyz;
  mat3 basis=mat3(local);
  normalAt=basis*(normalAt/max(vec3(.0000001),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
  #endif
  float free=smoothstep(-35.,38.,p.z);
  p=mat3(modelMatrix)*p;normalAt=mat3(modelMatrix)*normalAt;vec2 sway=p.z*tilt*free;
  p.xy+=sway;
  n=normalAt;
  n.z-=dot(n.xy,tilt)*free;
  world=p;data=tissue;ink=tint;
  if(tissue.z==25.||tissue.z==29.)ink.w=f;
  if(pass>0.5&&pass<1.5)p.xy-=p.z*vec2(.878,1.628);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const depth=`varying vec3 world;
void main(){float z=clamp(.5+world.z/512.,0.,.9999);gl_FragColor=vec4(floor(z*255.)/255.,fract(z*255.),0.,1.);}`
const paint=surface+`
varying vec3 world,n;
varying vec4 data,ink;
#ifdef ARTICULATED
varying float selectionInk;
#endif
uniform sampler2D shade,eye;
uniform float species;
uniform vec2 view;
uniform float night,grow[12],lit,shadowStrength;
float readZ(vec2 q){
  vec2 rg=texture2D(shade,q/view+.5).rg;
  return (rg.x+rg.y/255.-.5)*512.;
}
float occlusion(vec2 uv,vec3 N){
  float sum=0.;
  vec2 v=vec2(.763,.394);
  for(int i=0;i<16;i++){
    v=mat2(-.737,.675,-.675,-.737)*v;
    float r=.24+.21*float(i);
    float z=readZ(uv+r*v)-world.z;
    sum+=smoothstep(.37+.61*r,1.2+1.45*r,z);
  }
  return sum/16.;
}
float contact(){
 float sum=0.;
 vec2 v=vec2(.763,.394);
 for(int i=0;i<13;i++){
    v=mat2(-.737,.675,-.675,-.737)*v;
    float r=.59+.445*float(i);
    vec2 rg=texture2D(eye,(world.xy+v*r)/view+.5).rg;
    float dz=(rg.x+rg.y/255.-.5)*512.-world.z;
    sum+=smoothstep(.28+.43*r,1.+.65*r,dz)*(1.-smoothstep(6.,36.,dz));
 }
 return 1.-shadowStrength*.67*sum/13.;
}
float stripe(float x,float w){return 1.-smoothstep(w,w+max(fwidth(x),.001),abs(x));}
${plain}
void main(){
 vec3 N=normalize(n+vec3(.000001)),base=ink.rgb;
 if(N.z<0.)N=-N;
 vec3 L=normalize(vec3(.623,1.156,.71));
 float a=dot(L,N),edge=pow(max(0.,1.-abs(N.z)),3.);
 float shadow=finish!=0.?0.:shadowStrength*occlusion(world.xy-world.z*vec2(.878,1.628),N);
 // A material index is discrete. Some GPUs interpolate 30 as 29.999998.
 float x=data.x*2.-1.,t=data.y,kind=floor(data.z+.5),k=ink.w;
 float grain=hash(gl_FragCoord.xy)-.5;
 float gloss=.046, soft=.36;
 if(kind>6.5&&kind<7.5){
   vec2 q=vec2(2.*t-1.,sin(1.74*data.x)*sqrt(max(0.,4.*t*(1.-t))));
   float macro=grit(q*19.+k)-.5;
   float d=min(length((q-vec2(.678,.0))*vec2(.86,1.))-.18,
        min(length((q-vec2(.319,.692))*vec2(.97,1.))-.183,
        min(length((q-vec2(-.12,.366))*vec2(1.08,1.))-.198,
            length((q-vec2(-.57,.52))*vec2(.94,1.14))-.149)));
   float enamel=smoothstep(-.013,.012,d+.019*macro)*smoothstep(.0,.009,data.x);
   float band=1.-smoothstep(.81,1.,data.x);
   vec3 red=mix(vec3(.55,.126,.076),vec3(.784,.275,.158),.47+.32*cos(t*3.61)+.31*macro);
   base=mix(vec3(.039,.029,.029),red,enamel)*(.62+.38*band);
   base+=.022*grain;
 }
 if(finish!=0.){gl_FragColor=printInk(N,base,a);return;}
 float q=x*(1.+.21*t)+.024*sin(k+t*6.+x*5.);
 if(kind>.5 && kind<2.5){ // corolla: radial nerves, colour at the throat, bright cut rim
   float rib=sin(q*27.+k)+.55*cos(q*47.-k);
   float line=pow(max(0.,cos(q*39.+k+sin(q*15.))),12.);
   base+=.012*rib+.022*line+.033*grain;
   float back=pow(max(0.,1.-t),2.3);
   base=mix(base,kind>1.5?vec3(.86,.22,.38):vec3(.76,.61,.28),.59*back);
   if(kind>1.5)base+=vec3(.025,.13,.088)*(t-.42);
   base*=.88+.13*t+.045*sin(3.14*t)-.06*abs(x);
   base+=.035*(stripe(t-1.,.004)+.5*stripe(abs(x)-1.,.004));
   float filament=.5+.5*sin(98.*q+4.*sin(18.*q+k)+6.*t);
   float thickness=(.46+.36*(1.-t)+.16*(1.-x*x)+.05*filament);
   float transmission=pow(max(0.,-a),.8)*(1.-shadow)*(1.-.64*thickness);
   base+=.29*transmission*base+.009*filament;
   soft=.31;gloss=.024;
 }else if(kind>2.5&&kind<3.5){ // secondary ribs slope away from the midrib
   float y=abs(x),s=t*9.-y*(1.17+.46*sin(t*3.14))-.27*y*y+.1*sin(t*6.+k);
   float fine=sin(32.*s+sin(28.*x+t*22.));
   float veins=stripe(fract(s+.5)-.5,.012)*(1.-y)*.092;
   float rib=stripe(x,.005+.012*(1.-t))*.26;
   base*=.78+.27*t+.1*x+.045*sin(s*6.28);
   base+=vec3(.75,.82,.45)*(rib+veins+.012*fine+.12*stripe(y-1.,.006)+.18*t*t);
   base+=grain*.05;gloss=.073;
 }else if(kind>3.5&&kind<4.5){
   base+=.026*sin(61.*x+4.*sin(21.*t+k))+.157*grain+.035*sin(x*22.+t*15.);
   gloss=.02;
 }else if(kind>4.5&&kind<5.5){
   gloss=.28;
 }else if(kind>5.5&&kind<6.5){
   vec3 I=vec3(0.,0.,-1.),r=reflect(I,N);
   vec3 inside=refract(I,N,1./1.333);
   vec3 exitNormal=normalize(N-2.*inside*dot(inside,N));
   vec3 ray=refract(inside,-exitNormal,1.333);
   float fres=.021+.979*pow(clamp(1.-N.z,0.,1.),5.);
   if(species==71.){
     vec2 p=world.xy/22.;
     vec2 uv=ray.xy/(.45+abs(ray.z));
     float wet=1.-smoothstep(.09,.29,N.z);
     float viewY=-p.y+.13*p.x+.035*sin(7.*p.x+grow[3]*6.);
     float opening=smoothstep(.15,.64,viewY+.13*grit(uv*4.));
     vec3 forest=mix(vec3(.19,.265,.28),vec3(.029,.083,.11),night);
     vec3 air=mix(vec3(.84,.94,.94),vec3(.68,.875,.92),night);
     float leaves=grit(vec2(uv.x*6.,uv.y*4.)+vec2(3.*grow[3],.9));
     float light=.09+opening*(.47+.23*leaves)+.32*max(0.,N.y+.18*N.x);
     vec3 interior=mix(forest,air,light);
     float caustic=exp(-pow((N.z-.46+.09*N.x)*8.,2.))*max(0.,-N.y)*1.1;
     float reflection=pow(max(0.,dot(r,normalize(vec3(-.66,.76,.29)))),119.);
     float glint=pow(max(0.,dot(r,normalize(vec3(-.32,.64,.67)))),254.);
     float slit=exp(-pow((length((p-vec2(.02,-.027))*vec2(.97,1.13))-.841)*28.,2.));
     float iris=slit*(.55+.45*sin(p.x*4.8))*smoothstep(-.05,.42,p.y);
     float reflectedSky=exp(-pow((r.x+.29*r.y+.42)*6.,2.)-pow((r.y-.55)*3.9,2.))*smoothstep(-.23,.1,r.z);
     float ring=exp(-pow((N.z-.285)*16.,2.))*(.29+.19*cos(5.*p.x+3.*p.y));
     float boundary=clamp(.62*caustic+1.7*reflection+glint+.63*iris+ring+.47*reflectedSky+.19*wet,0.,1.2);
     float lineY=.145*sin(p.x*3.3-1.48+grow[3]*3.4)+.053*p.x-.01;
     float magnified=1.-smoothstep(.007,.027+min(.065,fwidth(p.y)),abs(p.y-lineY));
     float measure=p.x*(1.8+grow[3]*2.4)+grow[3]*20.;
     float bar=(1.-smoothstep(.016,.048+min(.1,fwidth(measure)*.32),abs(fract(measure+.5)-.5)))*smoothstep(.12,.27,p.y-lineY)*(1.-smoothstep(.38,.57,p.y-lineY));
     vec3 rail=mix(vec3(.07,.16,.185),vec3(.85,.947,.98),night);
     // The volume bead reveals a green vein, not the graduation marks of 06.
     rail=mix(rail,mix(vec3(.42,.686,.485),vec3(.67,.87,.69),night),grow[5]);
     bar*=1.-grow[5];
     interior=mix(interior,rail,(magnified*.84+bar*.41)*(.6+.4*N.z));
     interior*=1.-(1.-night)*(.37*ring+.36*wet+.39*smoothstep(.75,1.,length(p)));
     interior+=vec3(.94,.997,1.)*boundary;
     interior=mix(interior,mix(vec3(.13,.29,.34),vec3(.74,.937,.975),night),.58*fres);
     float alpha=clamp(.56-.11*night+.21*opening+.84*boundary+.48*fres+.48*magnified,0.,1.);
     gl_FragColor=vec4(min(interior,vec3(1.))*alpha,alpha);return;
   }
   // Two interfaces, a bright opening over dark foliage, and a near window
   // reflected in the upper cap. The slider track bends through the lens.
   vec2 uv=ray.xy/(.24+abs(ray.z));
   float canopy=grit(uv*vec2(3.,4.)+.53)+.3*grit(uv*vec2(7.2,10.1));
   float gap=smoothstep(.27,.34,uv.y+.22*uv.x+canopy*.35);
   vec3 shade=mix(vec3(.162,.208,.229),vec3(.067,.103,.123),night);
   vec3 sky=mix(vec3(.78,.843,.856),vec3(.585,.672,.74),night);
   vec3 glass=mix(shade,sky,.12+.86*gap)*(.61+.28*canopy);
   for(int i=0;i<4;i++){
     float j=float(i);
     float reed=abs(uv.x+.27-.25*j+uv.y*(.35-.21*j)+.032*sin(j+uv.y*6.));
     glass*=1.-.37*(1.-smoothstep(.0,.036,reed))*smoothstep(.0,.45,uv.y);
   }
   float glint=pow(max(0.,dot(r,normalize(vec3(-.79,.71,.29)))),128.);
   float second=pow(max(0.,dot(r,normalize(vec3(-.44,.856,.43)))),298.);
   float arc=1.-smoothstep(.0,.064,abs(length((r.xy-vec2(-.065,.27))*vec2(.81,1.))-.54));
   float litArc=arc*smoothstep(.31,.72,r.y)*smoothstep(-.42,.46,r.z);
   float rim=exp(-pow(abs(N.z-.235)*14.,2.));
   float caustic=exp(-pow(abs(N.z-.49+.08*N.x)*13.,2.))*max(0.,-N.y);
   vec3 gleam=vec3(1.4*glint+.91*second+.22*litArc+.235*rim+.48*caustic);
   float blur=clamp(fwidth(uv.y)*.53,.002,.072);
   float track=(1.-smoothstep(.018,.041+blur,abs(uv.y-.094*sin(uv.x*5.))))*grow[2];
   glass=mix(glass,mix(vec3(.06),vec3(.91),abs(night-step(0.,uv.x))),track*.72);
   vec3 water=mix(glass,mix(vec3(.14,.24,.30),vec3(.87,.917,.938),night),fres)+gleam;
   float alpha=clamp(.53+.29*gap+.72*fres+.83*gleam.r+track*.52,.0,1.);
   gl_FragColor=vec4(min(water,vec3(1.))*alpha,alpha);return;
 }else if(kind>7.5&&kind<8.5){
   float phi=5.82*data.x;
   float vein=stripe(fract(phi*2.1+.044*sin(t*17.+phi*12.)+.5)-.5,.009);
   base+=vec3(.09,.084,.052)*(vein*(1.-t)+stripe(t-1.,.013));
   base+=.044*sin(t*17.+phi*3.)*sin(phi*11.+k)*sin(phi*25.-t*22.)+grain*.071;
   gloss=.055;
 }
 float spec=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),24.);
 float direct=1.-.83*shadow;
 float oc=contact();
 float front=max(0.,a),absD=abs(a),fres=pow(max(0.,1.-N.z),2.);
 float fleck=grit(data.xy*vec2(91.,59.))-.5;
 float veins=petalVeins(x,t,k);
 vec3 sky=vec3(.666,.71,.771),sun=vec3(.97,.912,.831);
 vec3 c;
 if(kind>0.5&&kind<2.5){
   float rim=max(abs(x),t),cut=smoothstep(.902,1.,rim);
   float ribs=grit(vec2(84.*x+sin(t*7.+k),5.7*t+k))-.5;
   float fiber=sin(30.*x+sin(t*5.+k))*.46+.54*grit(vec2(x*233.,t*77.));
   float thick=.97-.42*t-.29*cut+.147*ribs+.063*fiber+.085*exp(-43.*x*x)+.12*veins;
   float depth=thick/(.62+.38*N.z);
   float beam=(.105+.39*direct+.35*absD+.11*fres)*(.78+.22*t);
   float uneven=.88+.057*fiber+.094*ribs+.022*fleck;
   float dist=length(world-vec3(-10.58,.66,5.1))/36.5;
   vec3 moonlit=.62*sky*beam*(.52+.48*direct);
   vec3 pigment=ink.rgb;
   if(species==4.)pigment=vec3(.977,.903,.877);
   if(species==1. && k>=2. && kind<1.5){
     float ring=floor(k);
     float d=max(.05,.471*dist-.067*ring+.142*t);
     vec3 air=vec3(.34,.47,.615)*beam*(.48+.089*ring)*(.73+.27*direct);
     c=inPetal(air,d,.72*depth,.57+.43*direct,1.84,.674+.055*ring);
     c+=vec3(.29,.42,.554)*(.14*cut+.18*fres+.053*spec)*(.31+.69*direct);
     c*=uneven*(.803+.197*direct);
     c+=vec3(.71,.843,.96)*(.05*spec+.08*cut*cut)*(.16+.84*direct);
     float grey=dot(c,vec3(.225,.68,.095));
     c=mix(c,vec3(grey),.39);
     c=mix(c,vec3(1.05,.891,.641)*(.24+.48*grey),exp(-2.95*dist*dist)*.95);
     c+=vec3(.118,.081,.032)*exp(-6.2*pow(abs(dist-.718),2.));
     c*=.839+.173*direct+.15*(absD-.48);
     c=c*1.115+vec3(.224,.202,.188)*exp(-1.13*dist*dist);
     c+=.043*smoothstep(.79,1.,abs(x))*(.45+.55*direct);
   }else if(species==1. && kind<1.5 && k<2.){
     c=(1.+.47*(1.-grow[1]))*mix(vec3(.33,.387,.427),vec3(.496,.393,.351),.57+.3*sin(k*9.))*(beam+.13*cut+.12*ribs+.19*exp(-x*x*12.));
   }else{
     // White, blush and charcoal under one high, cool key. Preserve the
     // saturated honey of the inner cup, but keep that pool of light small.
     float m=dot(pigment,vec3(.21,.68,.11));
     float pink=clamp((pigment.r-pigment.g)*1.9,0.,1.);
     vec3 alb=mix(vec3(.999,.964,.929),vec3(.977,.667,.68),pink);
     if(species==3.)alb=vec3(.99,.977,.954);
     if(m<.29)alb=vec3(.292,.266,.328);
     float path=max(.0,depth)*(.72+.38*(1.-direct));
     vec3 transmitting=exp(-path*vec3(1.12,.92,.76));
     c=alb*(vec3(.118,.127,.154)*(.68+.32*N.z)+sky*beam*(.57+.55*direct)+
        vec3(.392,.405,.426)*transmitting*(.35+.65*direct)+.078*veins);
     c+=alb*vec3(.184,.114,.065)*exp(-t*t*6.)*direct;
     c*=uneven*(.92+.1*direct);
     if(m<.29)c+=vec3(.078,.082,.105)*cut*(.3+.7*direct);
     if(species==3.){
       vec3 pearl=c*1.11+vec3(.069,.05,.039)*t;
       vec3 carbon=vec3(.022,.025,.033)+c*vec3(.239,.247,.269)+.054*fres+.043*spec;
       float distanceToCore=clamp(length(world.xy-vec2(-6.,12.))/91.,0.,1.);
       float wave=night+.64*night*(1.-night)*(.51-distanceToCore+.135*sin(k));
       float tinting=smoothstep(.375,.615,wave);
       c=mix(carbon,pearl,tinting);
       c+=vec3(.19,.132,.065)*exp(-pow(abs(wave-.476)*18.,2.))*cut;
     }
   }
   if(species==7.||species==8.||species==11.||species==3.){
     float veinLift=.24*veins+.018*fiber+.026*ribs;
     float silk=.95+.083*grit(vec2(6.*x+sin(t*4.),4.*t)+k);
     float lip=smoothstep(.76,1.,t+abs(x)*.045);
     float throat=exp(-t*t*6.21);
     if(species==8.){
       vec3 ivory=mix(vec3(.94,.709,.659),vec3(.948,.905,.893),t);
       c=mix(c,c*ivory*(1.02+.17*t),.86)+vec3(.24,.153,.032)*throat*(.71+.3*front);
     }
     if(species==7.||species==11.){
       c*=vec3(1.069,.967,.942);
       c+=vec3(.116,.053,.038)*throat*(.45+.55*front);
     }
     float pale=species==3.?night:1.;
     c*=silk*(1.-.048*fleck);
     float transmit=exp(-1.84*depth)*(.22+.78*direct);
     if(species==3.)c+=vec3(.183,.158,.116)*transmit*(.19+.81*night);
     if(species==7.||species==11.)c+=vec3(.184,.091,.061)*transmit;
     c+=vec3(.877,.914,.948)*(.115*lip+.06*fres+.18*veinLift)*(.23+.77*direct)*(.36+.64*pale);
   }
   c*=oc;
   if(night<.5&&species!=3.)c=mix(c,vec3(.875,.836,.79)*pigment*(.68+.43*beam)*(.76+.24*oc),species==4.?.59:.47);
 }else if(kind==3.||kind==8.){
   if(species==72.){
     float a=5.9*data.x;
     float wave=fract(2.4*a+.097*sin(12.*t+a)+.5)-.5;
     float rays=(1.-smoothstep(.005,.061+min(.08,fwidth(wave)*.57),abs(wave)))*smoothstep(.33,.7,t);
     float shoulder=smoothstep(.74,1.,t);
     vec3 pad=mix(vec3(.172,.317,.263),vec3(.128,.256,.258),night)*(.91+.11*sin(11.*a)+.084*grain);
     pad+=vec3(.096,.138,.073)*(.54*rays+.25*shoulder+.27*grow[1]);
     pad*=.81+.19*absD+.17*front+.41*spec;
     gl_FragColor=vec4(pad+.053*stripe(1.-t,.003),1.);return;
   }
   if(species==70.){
     float u=grow[1];
     float cut=.195+.61*u-.26*pow(1.-u,5.)+.26*pow(u,5.);
     float mid=exp(-abs(x)*39.);
     float lane=abs(x);
     float v=t*9.6-1.24*lane-.48*lane*lane+.14*sin(7.*t+2.*x)+.18*x;
     float ribs=abs(fract(v+.5)-.5);
     float vein=(1.-smoothstep(.009,.032+min(.06,fwidth(v)*.49),ribs))*(1.-lane*.81);
     float cells=grit(vec2(v*3.6+1.2*sin(19.*x),x*11.))-.5;
     float wave=t+.04*lane+.009*sin(11.*x+u*18.)+.009*cells;
     float spring=smoothstep(-.069,.076,cut-wave+.021*vein);
     vec3 old=mix(vec3(.108,.272,.219),vec3(.084,.213,.224),night);
     vec3 fresh=mix(vec3(.315,.504,.296),vec3(.337,.527,.392),night);
     vec3 color=mix(old,fresh,spring);
     color*=.55+.38*direct*(.32+.78*absD)+.11*N.z+.093*x+.049*sin(v*6.28);
     color+=vec3(.31,.34,.16)*(.67*mid*(1.11-.56*t)+.35*vein*(1.-.36*spring));
     color+=vec3(.12,.143,.093)*(.54*cells+.21*grain+.25*fleck);
     color+=vec3(.074,.138,.094)*(.71*spec+.68*pow(lane,13.));
     color+=.12*vec3(.59,.67,.4)*exp(-pow((cut-wave)*18.,2.));
     color*=1.-.37*exp(-pow((t-(.20+.6*u))*8.4,2.)-pow(x*.92,2.));
     gl_FragColor=vec4(color,1.);return;
   }
   float lamina=dot(ink.rgb,vec3(.15,.73,.12));
   float rib=exp(-x*x*610.);
   float network=grit(vec2(11.*x+k,t*19.))-.5;
   float branch=1.-smoothstep(.006,.062,abs(fract(t*9.-1.23*abs(x)-.4*x*x+.04*sin(12.*x))-.5));
   vec3 pigment=mix(vec3(.033,.079,.088),vec3(.175,.287,.253),lamina);
   pigment+=vec3(.084,.112,.087)*rib*(1.-.65*t)+.034*branch*abs(x);
   pigment+=vec3(.015,.035,.023)*(network+.7*fleck)+base*.054;
   vec3 pass=vec3(.34,.44,.474)+vec3(.96,1.,1.13)*direct*(.93*front+.68*max(-a,0.));
   c=pigment*pass*oc+vec3(.052,.088,.105)*direct*(spec+.73*edge)*(.77+.44*network);
   if(kind==8.)c=mix(c,base*vec3(.25,.44,.56)*(.47+.47*front),.43);
   c+=vec3(.079,.099,.131)*(.26+.42*N.z+.48*front)*(.61+.39*oc);
   if(species==1.)c*=.74;
   if(species!=1.){
      float mid=1.-smoothstep(.009,.029+fwidth(x),abs(x));
      float s=t*(species==9.?5.8:10.1)-1.18*abs(x)-x*x*.48+.11*sin(7.*t+k);
      float vein=1.-smoothstep(.01,.03+min(.08,fwidth(s)),abs(fract(s+.5)-.5));
      float cell=grit(vec2(21.*x,33.*t)+k)-.5;
      c+=vec3(.153,.164,.109)*(mid*(.94-.63*t)+.55*vein*(1.-abs(x)))*(.32+.68*direct);
      c+=vec3(.04,.054,.049)*(cell+.53*network);
      if(species==9.)c=c*1.29+vec3(.021,.044,.034)+.064*edge;
   }
   if(species==1.)c+=night*vec3(.013,.028,.027);
   if(night<.5)c=mix(c,base*vec3(.75,.77,.79)*(.68+.45*front)*(.55+.45*direct)*oc+.08,.73);
 }else if(kind>8.5){
   c=vec3(.998,.856,.659)*(.47+.32*t+.20*front)*(.7+.3*oc);
 }else if(kind>6.5){
   c=base*vec3(.83,.91,1.)*(.38+.59*front)*(.5+.5*direct)*oc+.17*sky*spec;
 }else if(kind>3.5){
   float grainy=.89+.23*grit(vec2(57.*x,7.*t+k))+.16*grain;
   c=mix(base,vec3(dot(base,vec3(.28,.59,.13))),.58)*grainy*vec3(.68,.778,.91)*(.24+.64*front)*(.29+.71*direct)*oc+.07*spec*sky;
   c+=vec3(.029,.031,.037)*(.53+.54*N.z);
   if(kind==4.)c+=night*vec3(.043,.047,.046)*(.81+.19*front);
   if(species==1.)c*=vec3(1.12,.97,.88);
   if(night<.5)c+=.07;
 }else{
   c=base*mix(vec3(.93,.947,.94),sun,.21)*(.53+.39*direct*front+.14*N.z)*(.74+.26*oc);
   if(species==1.)c=mix(c,vec3(.972,.895,.768)*(.78+.16*direct),.53);
 }
 if(species==5.&&kind==5.)c=base*(.72+.21*front+.11*N.z)*(.86+.14*oc);
 if(species==70.&&kind==4.)c=mix(vec3(.32,.385,.35),vec3(.39,.54,.436),night)*(.81+.21*front);
 if(kind==29.)c=mix(vec3(.34,.29,.23)*(.6+.4*N.z),vec3(1.4,1.12,.63)*(.9+.27*N.z),ink.w);
 c*=mix(1.,.954,night);
 c+=.011*grain;
 c/=1.+.573*max(c-.71,0.);
 #ifdef ARTICULATED
 if(kind==30.){
   // The dyed whorls of 105 carry actual swatch values. Light and
   // transmitted colour vary with the petal, never with the hue family.
   float hem=smoothstep(.8,1.,max(abs(x),t));
   float fibre=grit(vec2(92.*x+sin(4.*t+k),6.*t+k))-.5;
   float silk=.83+.11*t+.042*fibre+.1*veins+.065*hem;
   float scatter=.14*max(-a,0.)+.08*fres+.035*hem;
   float light=(.48+.49*front+.18*N.z+scatter)*(.49+.51*direct)*(.74+.26*oc);
   c=base*silk*light+(.013+.087*spec+.038*fres+.018*grain)*direct;
 }else if(kind==21.){
   // Washi fibres run across the fold. The fold still casts a real shadow.
   float flax=grit(vec2(8.*world.x,1.1*world.y))*.045+grit(vec2(.48*world.x,3.9*world.y))*.038;
   c=base*(.63+.26*N.z+.13*front+.08*absD)*(.67+.33*direct)*(.8+.2*oc)+flax-.036+.03*grain;
 }else if(kind==22.){
   float specular=pow(max(dot(N,normalize(L+vec3(.0,.0,1.))),0.),18.);
   c=base*(.63+.49*front+.12*N.z)*(.5+.5*direct)*oc+sky*(.06*fres+.23*specular)+.025*grain;
 }else if(kind==23.){
   // Aerial perspective follows the real ridge depth.
   float haze=smoothstep(5.,85.,-world.z);
   vec3 fog=mix(vec3(.91,.922,.89),vec3(.55,.66,.734),night);
   vec3 rock=base*(.50+.26*front+.24*N.z)*(.76+.24*direct)*(.72+.28*oc);
   c=mix(rock,fog,.04+.56*haze+.11*(1.-N.z))+.014*grain;
 }else if(kind==24.){
   float glint=pow(abs(sin(world.y*3.+sin(world.x*.15+world.y*.3))),9.);
   c=base*(.72+.26*N.z+.11*front)+(.16*glint+.045*grain)*(.3+.7*front);
 }else if(kind==25.||kind==26.){
   float sea=grit(6.*N.xy+N.z*2.5);
   float basin=grit(13.*N.xy+sea*.3);
   float age=(.38*sea+.26*basin+.14*grit(N.xy*32.)+.09*grain);
   if(kind==25.)c=mix(vec3(1.,.795,.48)*(.83+.19*N.z-.092*age)+.036,base*(.96+.096*N.z+.054*front-.39*age)+.06,smoothstep(.13,.88,ink.w));
   else c=base*(.93+.097*N.z-.085*age)+.075;
 }else if(kind==27.){
   c=base*(.69+.23*front+.15*N.z)*(.66+.34*direct)*(.84+.16*oc)+.032*grain+.057*fleck;
 }else if(kind==28.){
   c=base*(.86+.19*absD+.24*N.z)+.18*spec*sky;
   if(night<.5)c*=.55;
 }
 if(kind==9.){
   vec3 pearl=.5+.5*cos(vec3(0.,2.,4.)+7.*N.z+2.*x+.72*t);
   c=base*(.68+.26*front+.09*direct)+.063*pearl+.21*pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),9.);
   float transparency=clamp(.39+.46*edge+.16*abs(x),0.,1.);
   gl_FragColor=vec4(c*transparency,transparency);return;
 }
 #endif
 gl_FragColor=vec4(c,1.);
}`
// One WebGL context for the whole folio. The visible canvases keep the last
// frame. Nothing has to run in the background to maintain a resting pose.
let web
function studio(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setClearColor(0x000000,0)
 const target=new T.WebGLRenderTarget(2,2,{magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 const windowZ=target.clone()
 const uni={finish:{value:0},species:{value:0},eye:{value:windowZ.texture},shadowStrength:{value:1},grow:{value:new Float32Array(12)},pass:{value:0},shade:{value:target.texture},tilt:{value:new T.Vector2()},night:{value:0},view:{value:new T.Vector2()},lit:{value:0}}
 uni.joints={value:null}
 const mat=(s,rigged=false)=>new T.ShaderMaterial({vertexShader:vertex,fragmentShader:s,uniforms:uni,side:T.DoubleSide,
   defines:rigged?{ARTICULATED:1}:{},
   ...(rigged&&s===paint?{transparent:true,forceSinglePass:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}:{})})
 const articulatedDepth=mat(depth,true),articulated=mat(paint,true)
 const shadow=mat(depth),petal=mat(paint),cam=new T.OrthographicCamera(-1,1,1,-1,1,1200),scene=new T.Scene()
 cam.position.z=600
 const plant=new T.Mesh(new T.BufferGeometry(),shadow)
 plant.frustumCulled=false
 scene.add(plant)
 return (g,w,h,c,values,dx,dy,night,light,angle=0,depthOn=1,finish=0)=>{
   const ctx=c.getContext('2d'),u=uni
   const style=finish?'plain':'natural'
   if(c.dataset.finish!==style)c.dataset.finish=style
   const rig=g.userData.joints
   u.joints.value=rig||null
   u.finish.value=finish
   u.shadowStrength.value=depthOn;plant.rotation.y=angle;plant.geometry=g; u.grow.value.fill(0);u.grow.value.set(values)
   u.night.value=Number(night); u.lit.value=light?1:0;u.species.value=g.userData.kind||0
   u.tilt.value.set(dx,dy)
   const aim=(x,y)=>{cam.left=-x/2;cam.right=x/2;cam.top=y/2;cam.bottom=-y/2;cam.updateProjectionMatrix()}
   // Reuse the two depth buffers across differently sized neighbours. Grow
   // in tiles instead of reallocating framebuffer attachments on every draw.
   const r=Math.min(2,c.width/w),tile=n=>Math.ceil(n/64)*64
   const sw=Math.max(target.width,tile((w+128)*r)),sh=Math.max(target.height,tile((h+128)*r))
   if(sw!==target.width||sh!==target.height){
     target.setSize(sw,sh);windowZ.setSize(sw,sh)
   }
   aim(sw/r,sh/r);u.view.value.set(sw/r,sh/r)
   const dw=Math.ceil((w+128)*r),dh=Math.ceil((h+128)*r)
   for(const dst of [target,windowZ]){
     dst.scissorTest=true
     dst.scissor.set(Math.floor((sw-dw)/2),Math.floor((sh-dh)/2),dw,dh)
   }
   const depthMaterial=rig?articulatedDepth:shadow,colourMaterial=rig?articulated:petal
   plant.material=depthMaterial
   // The plain finish gets both its contour and contact information from
   // eye depth. It needs no extra light camera or cast-shadow texture.
   if(!finish){
     u.pass.value=1
     renderer.setRenderTarget(target);renderer.render(scene,cam)
   }
   u.pass.value=2;renderer.setRenderTarget(windowZ);renderer.render(scene,cam)
   renderer.setRenderTarget(null)
   const el=renderer.domElement
   if(el.width<c.width||el.height<c.height)renderer.setSize(Math.max(el.width,tile(c.width)),Math.max(el.height,tile(c.height)),false)
   renderer.setViewport(0,0,c.width,c.height)
   renderer.setScissor(0,0,c.width,c.height)
   renderer.setScissorTest(true)
   aim(w,h);u.pass.value=0;plant.material=colourMaterial
   // Opaque, deeply layered specimens (e.g. overlapping dandelion fibres)
   // only need lighting for the nearest surface at each MSAA sample.
   if(g.userData.dense){
     plant.material=depthMaterial
     depthMaterial.colorWrite=false
     try{
       renderer.render(scene,cam)
       renderer.autoClear=false
       plant.material=colourMaterial
       renderer.render(scene,cam)
     }finally{
       renderer.autoClear=true
       depthMaterial.colorWrite=true
     }
   }else renderer.render(scene,cam)
   ctx.clearRect(0,0,c.width,c.height)
   ctx.drawImage(el,0,el.height-c.height,c.width,c.height,0,0,c.width,c.height)
 }
}
export function print(...args){(web??=studio())(...args)}

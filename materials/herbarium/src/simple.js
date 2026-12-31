import {botanicalInk} from './illustration.js'
import {coneInk} from './a/cone-ink.js'
// Use the animated surface and the existing eye-depth pass to draw ink edges.
// Coverage changes with opening. No screen-space animation or texture swap.
export const plain=`
uniform float finish;
float inkEdge(vec2 offset){
 vec2 z=texture2D(eye,(world.xy+offset)/view+.5).rg;
 return smoothstep(.92,2.8,world.z-(z.x+z.y/255.-.5)*512.);
}
vec4 printInk(vec3 N,vec3 base,float key){
 float x=abs(2.*data.x-1.),t=data.y,id=floor(data.z+.5);
 float reverse=step(0.,finish);
 if(species==3.&&lit==1.)reverse=smoothstep(.36,.64,night);
 vec3 paper=mix(vec3(.963,.963,.95),vec3(.039,.059,.082),reverse);
 vec3 inkColor=mix(vec3(.082,.112,.128),vec3(.964,.972,.98),reverse);
 ${coneInk}
 float relief=smoothstep(.41,.46,key);
 float ridge=1.-smoothstep(.14,.62,N.z);
 float weight=.9,edgeMark=0.,alpha=1.;
 float shadow=smoothstep(.17,.24,1.-contact());
 float dye=dot(base,vec3(.24,.65,.11));
 bool petals=id==1.||id==2.||id==41.;
 bool leaf=id==3.||id==8.;
 bool glass=id==6.;
 bool marked=false;
 #ifdef ARTICULATED
 marked=selectionInk>=0.||species>=109.;
 #endif
 if(petals||leaf||glass||id==9.||species==73.||marked){
   float b=species==164.?.43:species==1.?1.52:species==3.?1.22:species==4.?1.:.87;
   vec2 u=vec2(b,0.),v=vec2(0.,b);
   float e=inkEdge(u)+inkEdge(-u)+inkEdge(v)+inkEdge(-v);
   u=vec2(.707*b);v=vec2(u.x,-u.y);
   e+=inkEdge(u)+inkEdge(-u)+inkEdge(v)+inkEdge(-v);
   edgeMark=smoothstep(0.,3.4,e);
 }
 float lip=max(edgeMark,.23*ridge);
 ${botanicalInk}
 if(species==1.)lip*=.78+.22*grow[1];
 if(petals){
   // The growth channel is specific to each individual bell, bud or petal.
   float fill=.82;
   #ifndef ARTICULATED
   if(species==1.||species==4.||species==7.||species==11.){
     float amount=grow[int(clamp(data.w+.5,0.,11.))];
     fill=species==4.?.18*smoothstep(.08,1.,amount):smoothstep(.39,.90,amount);
     if(species==1.)fill=.16+.84*fill;
     if(species==7.)fill=smoothstep(.13,.77,amount);
   }
   #endif
   if(id==41.)fill=.08;
   if(species==8.)fill=.972;
   if(species==5.)fill=.025+.94*smoothstep(.26,.87,grow[1]);
   if(species==3.)fill=.93;
   float open=.966+.021*relief-.06*shadow-.65*lip;
   float line=.006+.016*(1.-relief)+.035*shadow;
   line=mix(line,.93,lip);
   weight=mix(line,open,fill);
   if(species==4.||species==7.){
     float center=1.-smoothstep(.0,.62,t);
     float pigment=species==4.?fill:fill*.18;
     weight=max(.06+.16*ridge+.137*shadow+.18*center+pigment*(.4+.6*center),lip*.84);
     if(reverse>.5)weight=.935-.78*weight;
   }
   #ifndef ARTICULATED
   if(species==0.){
     float throat=1.-smoothstep(.08,.69,t);
     float reliefInk=.045+.083*(1.-relief)+.15*shadow+.12*ridge+.21*throat;
     weight=max(reliefInk,.64*lip);
     if(reverse>.5)weight=.94-.81*weight;
   }
   #endif
   if(species==5.)weight=mix(.018+.974*lip,.98-.81*lip,fill);
 }else if(species==5.&&id==5.){
   weight=mix(.95,.015,smoothstep(.26,.87,grow[1]));
 }else if(leaf){
   float mid=stripe(x,.01+.006*(1.-t));
   weight=.012+.028*(1.-relief)+.49*mid+.74*lip;
   if(species==72.)weight=mix(.72,.24,reverse)+.037*relief+.12*lip;
   if(species==70.){
     float walk=1.-smoothstep(.22+.56*grow[1]-.03,.22+.56*grow[1]+.03,t);
     float edge=smoothstep(.86,.965,x);
     weight=.02+.84*edge+.33*mid+.36*walk;
     if(ink.w<.5)weight=mix(.25,.94,smoothstep(ink.w,ink.w+.39,grow[1]))*(.99-.65*mid)+.37*lip;
   }
 }else if(glass){
   float glint=smoothstep(.941,.96,dot(N,normalize(vec3(-.49,.49,.74))));
   float strip=smoothstep(.917,.936,dot(N,normalize(vec3(.27,-.87,.55))));
   float reflection=clamp(glint+.62*strip,0.,1.);
   weight=.157+.79*lip;
   alpha=.89+.11*min(1.,lip+strip+glint);
   vec3 glassTint=vec3(mix(paper.g,inkColor.g,min(weight,1.)));
   return vec4(mix(glassTint,vec3(.995),reflection)*alpha,alpha);
 }else if(id==7.)weight=mix(.045,.94,smoothstep(.09,.28,dye))-.10*ridge;
 else if(id==4.)weight=species==70.?(.41+.53*(1.-smoothstep(grow[1]-.015,grow[1]+.015,t))):.64;
 else if(id==9.){weight=.045+.85*lip;alpha=.88;}
 else if(id==21.)weight=.06+.09*(1.-relief)+.38*shadow;
 else if(id==25.||id==26.)weight=.92;
 else if(id==37.)weight=.955;
 else if(id==38.)weight=mix(.96,.048,smoothstep(.01,.27,cos(t*29.+.1*data.x)));
 else if(id==39.)weight=.025;
 else if(id==40.)weight=.055;
 else if(id==29.)weight=mix(.25,.95,ink.w);
 else if(species==73.)weight=mix(.16,.86,data.w)+.09*relief+mix(.44,-.23,data.w)*lip;
 else weight=.94-.24*smoothstep(.21,.29,dye)-.37*smoothstep(.54,.62,dye)-.035*shadow;
 #ifdef ARTICULATED
 if(marked){
   float seam=max(lip,leaf?.64*stripe(x,.015):0.);
   float coverageInk=smoothstep(.16,.9,selectionInk);
   weight=mix(.045+.041*shadow+.81*seam,.978-.041*shadow-.52*seam,coverageInk);
 }
 #endif
 vec3 c=mix(paper,inkColor,clamp(weight,.018,1.));
 return vec4(c*alpha,alpha);
}
`

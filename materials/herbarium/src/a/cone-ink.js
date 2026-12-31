// Local materials only. Keep the same ink density on light and dark paper.
export const coneInk=`
 if(species==9.&&data.z==8.&&ink.w>820.5&&ink.w<821.5){
   float rim=smoothstep(.969,.998,data.y);
   float lines=1.-smoothstep(.001,.012,min(abs(fract(data.x*(data.w<.5?12.:18.)+.5)-.5),.5)*data.y);
   float tone=(data.w<.5?.25:.09)+.21*lines+.74*rim+.10*smoothstep(.21,.69,1.-N.z);
   return vec4(mix(paper,inkColor,tone),1.);
 }
 if(species==76.){
   if(data.w<.5&&data.z==0.)return vec4(mix(paper,inkColor,.87-.82*smoothstep(6.,9.,world.z)),1.);
   if(data.w<.5)return vec4(mix(paper,inkColor,.47),1.);
   float x=abs(data.x*2.-1.);
   float activePart=data.w<1.5?grow[1]:grow[2];
   float shell=inkEdge(vec2(1.65,0.))+inkEdge(vec2(-1.65,0.))+inkEdge(vec2(0.,1.65))+inkEdge(vec2(0.,-1.65));
   float edge=max(smoothstep(.65,1.64,shell)*smoothstep(.16,.51,data.y),max(smoothstep(.76,.96,x),smoothstep(.84,.984,data.y)));
   float vein=(1.-smoothstep(.012,.065,x))*(1.-smoothstep(.18,.74,data.y));
   float fold=.11*(1.-abs(N.z))+.11*(1.-data.y)+.04*cos(x*23.);
   float line=.08+.70*edge+fold*.59;
   float petal=.72+fold-.32*edge-.35*vein;
   return vec4(mix(paper,inkColor,mix(line,petal,smoothstep(.27,.83,activePart))),1.);
 }
 if(species==74.){
   float inked=.93;
   if(data.w>.5&&ink.w>.5){
     float side=abs(2.*data.x-1.);
     float engraved=1.-smoothstep(.047,.137,abs(data.y+.191*side*side-.911));
     vec2 u=vec2(1.04,0.),v=u.yx;
     vec2 uv=world.xy/view+.5;
     float rim=smoothstep(.16,1.85,
       inkEdge(u)*texture2D(eye,uv+u/view).a+inkEdge(-u)*texture2D(eye,uv-u/view).a+
       inkEdge(v)*texture2D(eye,uv+v/view).a+inkEdge(-v)*texture2D(eye,uv-v/view).a);
     float etched=max(.94*engraved,.84*rim);
     inked=mix(.96,.035,etched);
   }
   return vec4(mix(paper,inkColor,inked),1.);
 }
 if(species==75.){
   float inked=.95;
   if(data.z==3.){
     float x=abs(data.x*2.-1.);
     float ridge=stripe(x,.014);
     float rim=smoothstep(.89,.98,x);
     float relief=.14*(1.-abs(N.z))+.16*(1.-data.y);
     inked=data.w<.5?.43:mix(.15+relief,.72+relief,smoothstep(.07,.93,grow[1]));
     inked=mix(inked,mix(.86,.10,grow[1]),.78*ridge);
     inked=mix(inked,.97,rim);
   }else if(data.w>.5){
     inked=mix(.80,.028,smoothstep(.025,.67,grow[1]));
   }
   return vec4(mix(paper,inkColor,inked),1.);
 }
 if(species==9.&&data.z==3.&&ink.w>816.5&&ink.w<818.5){
   float side=abs(2.*data.x-1.);
   float row=grow[int(clamp(data.w+.5,0.,11.))];
   float fill=smoothstep(.31,.92,row);
   float rim=smoothstep(.78,.955,side);
   float rib=stripe(side,.023);
   float line=max(.96*rim,.84*rib);
   float inked=mix(.08+.90*line,.68+.13*(1.-data.y)+.11*(1.-abs(N.z))-.38*rib-.22*rim,fill*(ink.w>817.5?1.:.84));
   return vec4(mix(paper,inkColor,inked),1.);
 }
`

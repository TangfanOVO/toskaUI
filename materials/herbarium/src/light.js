// Areal light in the cup, with progressively delayed scatter on the outer whorls.
// Depth and distance are independent so a paper-thin tip cannot act like a lamp.
export const moon=`
float nightBreath(float time,float travel) {
  float angle=.744*time+.116*sin(time*.312)-1.52*travel;
  return .5+.437*sin(angle-.64)+.063*sin(2.*angle-1.38);
}
vec3 inPetal(vec3 ambient,float distanceFromCup,float depth,float veil,float time,float strength) {
  float d=max(.0,distanceFromCup);
  float breath=nightBreath(time,d);
  float reach=.62+.146*breath;
  float decay=exp(-1.87*d*d/(reach*reach));
  float flux=strength*decay*(.67+.427*breath)*(.62+.38*veil);
  vec3 tissue=exp(-vec3(1.53,1.1,.8)*max(.0,depth));
  vec3 transmitted=flux*tissue*vec3(1.22,1.38,1.58);
  vec3 pearl=vec3(1.,.954,.902)*flux*flux*.43;
  return ambient+transmitted+pearl;
}
` 

export const surface=moon+`
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
}
float grit(vec2 p){
  vec2 i=floor(p),r=fract(p);r=r*r*(3.-2.*r);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),r.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),r.x),r.y);
}
float petalVeins(float x,float t,float seed){
   float bend=grit(vec2(4.*x+seed,t*3.2))-.5;
   float axis=x*(.92+.08*t)+.081*bend+.039*sin(5.3*t+3.3*x+seed);
   float q=axis*(5.76+1.15*sin(seed))+seed+.051*(grit(vec2(18.*x,13.*t+seed))-.5);
   float px=fwidth(q);
   float cell=floor(q+.5);
   float lateral=hash(vec2(cell,seed));
   float origin=.24+.37*hash(vec2(seed,cell+5.));
   float mid=.23*(lateral-.5)+.059*sin(8.*t+cell);
   float branch=smoothstep(origin,1.02,t);
   float d=q-cell-mid;
   float twig=(.16+.105*lateral)*smoothstep(origin+.235,1.12,t);
   float track=min(abs(d+.216*branch),min(abs(d-.328*branch),abs(d+.216*branch-twig)+.019));
   float width=.031-.019*t;
   float core=1.-smoothstep(0.,width+px*.84,track);
   float tissue=1.-smoothstep(.0,.159+px*.51,track);
   float visible=(1.-smoothstep(.11,.38,px))*smoothstep(.18,.57,t);
   float reach=1.-smoothstep(.825,.996,t);
   return (.78*core*width/max(width,.56*px)+.22*tissue)*visible*
     (.31+.72*lateral)*(.39+.61*reach);
}
`

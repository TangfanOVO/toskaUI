import {V,S,C,P,TAU,seed} from '../loft.js'
const trial=Number(new URLSearchParams(location.search).get('valleyStudy'))||1
function pine(b,x,y,z,h,r){
 const angle=.13*(r()-.52)
 const tip=V(x+angle*h,y+h,z)
 b.tube([V(x,y,z),V(x+angle*h*.31,y+h*.42,z),tip],t=>h*(.021-.016*t),0x283d40,23,8,4)
 for(let j=0;j<7;j++){
  const f=(j+1)/8
  const len=h*(.055+.26*f)*(.63+.44*r())
  const a=2.43*j+r()
  b.sheet(5,19,(u,v)=>{
    const t=v*TAU
    const radius=len*u**.92*(.81+.13*S(9*t+6*j)+.14*S(5*t+j)+.14*C(14*t+j))
    return V(tip.x-angle*h*f+C(t+a)*radius,tip.y-h*f*.7-h*.25*f**.43*u+radius*.23*S(3*t+a),z+radius*S(t+a))
  },23,(t,v)=>[.155+.12*t,.243+.15*t,.257+.15*t])
 }
}
function ridge(b,j,page,mist){
 const seed=j*7.9+page*4.17+(mist?5.39:0)
 const h=(x,z)=>{
   const a=x*.031+seed+.43*S(z*5.1+x*.1)
   let peak=1-.72*Math.abs(S(a+1.3+.13*S(x*.075)))
   if(trial===2)peak=.3+.33*C(x*.048+seed)+.32*C(x*.074)
   if(trial===3)peak=.48+.34*C(.032*x+seed)+.19*C(x*.14+seed)
   const range=mist?46:33
   return (range*(.66+.51*peak)-7*j+2.5*S(2*a+1.2*z)+1.6*C(6*a+3*z)+.97*S(17*a+5*z))
 }
 const amp=trial===2?5.6:3.3
 b.sheet(26,182,(t,v)=>{
   const x=(v-.5)*310
   const u=2*t-1,roll=C(u*P/2)
   const d=(h(x,u)+6*S(8*v+seed))*roll**.89
   const k=.61*amp*S(x*.27+14*u+seed+S(x*.6+11*u))+.78*C(.77*x+17.1*u)
   return V(x+u*6+2*S(4*t+seed),-23+d+.71*k*roll-10*u**6,19*u+k*roll)
 },23,(t,v)=>[.345-j*.06,.489-j*.062,.552-j*.07])
}
function inlet(b,page,mist){
 b.sheet(25,96,(u,v)=>{
   const x=(v-.5)*290
   return V(x,-21.5-u*19.8+.45*S(x*.82+13*u)+.37*C(24*u+x*.29),38*u+.67*S(6*u+x*.27))
 },24,(u,v)=>{
    const shine=Math.exp(-(((v-[.32,.66,.475][page])*12)**2))
    const a=.22+.26*shine*(.59+.32*S(u*105+v*19))-.076*u
    return [a,a+.12,a+.15]
 })
}
export function land(stage,{page=0,mist=false,z=0,art}){
 stage.dense=mist
 const r=seed(8991+page)
 const a=mist?z*.085:z*.039
 for(let j=0;j<4;j++){
   stage.part('ridge'+page+'_'+j,b=>ridge(b,j,page,mist),{x:135+(j+1)*a*22,y:50+2.4*a*j,z:-68+20*j,ry:-a,rx:.03*a})
 }
 if(!mist||page===2)stage.part('lake'+page,b=>inlet(b,page,mist),{z:13,ry:a*.68})
 if(!mist){
   const solar=page===0
   stage.part('disk'+page,b=>b.oval(V(),[10.7,10.7,10.7],solar?0xe6b188:0xc3dce2,solar?26:25,0,36),{x:[82,175,120][page],y:15.5,z:-96,values:[solar?0:1],scale:page===1?.71:1})
 }
 const forest=page===2&&!mist
 stage.part('spruce'+page,b=>{
   for(let i=0;i<(forest?25:15);i++){
     const side=i%2?1:-1
     const x=side*(50+r()*79)
     const h=(forest?39:mist?25:16)*(.23+.82*r())*(1+.13*side)
     pine(b,x,-22,-7+r()*11,h,r)
   }
 },{z:11,x:135-a*68,ry:a,rx:.04*a})
 if(mist&&page===2)stage.part('boat',b=>{
  b.sheet(16,42,(t,v)=>V((v-.5)*48,-23+6*t+4*(2*v-1)**4,5*S(P*t)*S(P*v)),23,0x524844)
  b.tube([[-11,-21,1],[-12,-6,2],[-14,7,0]],.89,0x6d6260,23)
  b.sheet(18,14,(t,v)=>V(-14+3*t+26*v*t,6-22*t+3*S(P*v),4*S(P*v)*t+1),21,0xd0bfa1)
 },{z:25,x:155-25*z})
}

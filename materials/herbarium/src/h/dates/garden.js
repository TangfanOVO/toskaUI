import {V,C,S,P,TAU,polar,seed} from '../../loft.js'

// Five pleated, overlapping petals grow from a funnel. The pollen cap is
// carried by the central staminal column even when the corolla is oblique.
export function hollyhock(b){
 const rnd=seed(715)
 for(let i=0;i<5;i++){
   const a=TAU*(i+.04*rnd())/5,L=18.9+1.6*rnd(),phase=.16+.33*rnd()
   b.sheet(28,28,(t,v,f)=>{
     const u=.5-.49995*C(t*P),x=2*v-1
     const open=.38+.62*f,gather=.4+.6*open
     const tip=.024*C(23*x+a)+.011*S(36*x+i)+.032*S(8*x+phase)
     const l=L*(u+.97*tip*u**6+.021*x*S(7*u)*u)
     const bend=.26+open*(.31+1.01*(1-(1-u)**2))
     const w=S(P*u)**.44*(.55+u*.77)
     const z=1.3+l*C(bend*.82)+2.7*x*x*w+1.24*x*w+1.28*tip*u**4+.42*S(22*x+i)*w*u
     const phi=a+.24*x*gather+.16*u
     return polar(phi,1.4+l*S(bend),z).add(polar(phi+P/2,x*L*.5*w*gather))
   },2,(t,v)=>{
     const blush=(1-t)**2,vein=.039*C(64*v+i)*t
     return [.94-.68*blush+vein,.6-.52*blush+vein,.62-.48*blush+vein]
   },1,a)
 }
 b.oval(V(0,0,3.2),[3.6,3.6,3.5],0x91394e)
 const pole=(t,f)=>V(.46*t*t,-1.3*t*t,3.1+(10.6+2*f)*t)
 b.tube(f=>[pole(0,f),pole(.5,f),pole(1,f)],t=>1.7-.89*t,0xf1ce8f,0,14,10,1)
 for(let j=0;j<39;j++){
   const n=j/39,theta=j*2.3999,r=2.55-.67*n+.45*rnd()
   const center=f=>pole(.55+.46*n,f)
   const tip=f=>center(f).add(polar(theta,r*(.71+.29*f),.62))
   b.tube(f=>[center(f),tip(f)],.12,0xffdb89,0,3,4,1)
   b.oval(tip,[.63,.52,.64],j%3?0xe2aa53:0xf9da91,0,1,5,theta)
 }
}
// The two whorls alternate under a hollow gold corona. Its ruffled rim
// has an inner wall, so the cup stays open in side view and ink mode.
export function narcissus(b){
 for(let j=0;j<6;j++){
   const a=j*P/3+.03*S(5*j),inner=j%2
   b.sheet(22,17,(t,u,f)=>{
     const v=.5-.49994*C(P*t),x=2*u-1,arch=S(v*P)
     const angle=.58+f*(1.06-.21*inner)+.16*S(a+v)+.19*v
     const L=v*(18.8-1.36*inner+.86*S(2.3*j))
     const z=1.52+inner*1.68+L*C(angle)+2.02*arch*(.75*x*x-.82)+.73*x*S(4*v+a)
     const turn=a+.09*x+.11*v
     return polar(turn,1.72+L*S(angle)+1.3*arch,z).add(polar(turn+P/2,x*(6.59-.44*inner)*arch**.63*(.57+.46*f)))
   },1,(t,u)=>[1,.98-.073*(1-t),.917-.19*(1-t)],1,a)
 }
 const cup=(t,v,f)=>{
   const a=v*TAU
   const open=.77+.23*f
   const radius=(3.15+2*t+1.57*t**5+.37*S(12*a)*t**3)*open
   return polar(a,radius,1.4+8.6*t+(.54*C(12*a)+.34*S(6*a))*t**4)
 }
 b.sheet(20,84,cup,1,(t,u)=>[1,.57+.25*t+.04*C(24*P*u),.14+.22*t],1)
 b.sheet(15,84,(t,v,f)=>cup(t,v,f).add(polar(TAU*v,-.47*(1-t**8),.3*(1-t))),2,(t,u)=>[.84+.16*t,.42+.32*t,.08+.09*t],1)
 b.oval(V(0,0,3.1),[3.5,3.5,1.68],0xbb7c32,2)
 for(let i=0;i<6;i++)b.oval(polar(i*P/3,2.04,6.39),[.73,.62,1.86],0xffcc51,0,0,5,i*P/3)
}


// Inner petals spiral over the small central aperture of a double camellia.
// The receptacle is hidden inside the corolla, even when seen from below.
export function teaHeart(b){
 b.oval(V(0,0,4.05),[1.72,1.72,2.4],0xaa243d,2,0,10)
 for(let j=0;j<3;j++){
   const angle=TAU*j/3-.36
   b.sheet(14,13,(t,v,f)=>{
     const u=2*v-1,w=S(P*t),lip=.68+.32*f
     const a=angle+.95*t+u*(1.06+.37*w)
     const r=1.03+lip*(.55*t+.68*w-.33*t**4)+.14*u
     return polar(a,r,3.47+(4.53-.39*j)*t-.68*t*u*u+.21*S(a+t))
   },2,0xd3344c,1,angle)
 }
}

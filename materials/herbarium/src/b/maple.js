// Adapted from 静汀 · 林下. Leaf contour only, no original files changed.
import {V,S,C,P} from '../loft.js'
const ribs=[[-2.56,.037],[-2.14,.656],[-1.788,.32],[-1.475,1.144],[-1.102,.455],[-.788,1.556],[-.435,.57],
 [.012,1.84],[.393,.539],[.76,1.481],[1.111,.4],[1.462,1.221],[1.761,.296],[2.128,.707],[2.62,.033]]
const base=V(.072,.538,.06),joint=V(.334,1.071,-.053)
const angle=-.162
export const maplePoint=(k,f,t)=>{
 const i=k,h=Math.abs(f),[a,r]=ribs[i],[z,l]=ribs[i+(f<0?-1:1)]
 const m=h**.99,w=S(h*P),seed=3.32*i+1.97*f
 const teeth=5+Math.floor(r*4.6)
 const saw=((1+h*teeth+.19*S(13*h+i)+.14*S(7*h+i))%1)
 const serration=(Math.pow(saw,2.33)-.36)*w**.67*(.041+.016*C(43*h+seed))
 const profile=1-h-.113*S(P*h*2)-.052*S(P*h*4.05)*w+.043*S(7.41*P*h+.31*i)*w
 const len=.957*(l+(r-l)*profile+.008*r*w+.9*serration)
 const theta=a+(z-a)*m+angle+.019*S(4.6*t+i)*w+.024*S(6.71*i)*t*t*w+.012*serration
 const radial=t*len
 const x=radial*S(theta),y=-radial*C(theta)
 const volume=.17*x*x-.111*x+.073*S(5*x+2*y)+.14*y*y+.108*y
 const fold=r*(.048*S(t*P)-.142*t**4)*(1-h)**1.63
 const crimp=.009*S(16*h+i)*w*t**3+.055*S(3*i+4*t)*w*t
   +r*w*t*t*(.083*f*C(i*2.3)+.067*S(4.7*t+1.37*i))
 const ripple=(.028*S(8*x+9*y)+.016*C(13*x-18*y))*t**3
 return base.clone().add(V(x+.063*y*y*S(2.74*y)+.017*y,y-.081*x*x,volume+fold+crimp+ripple))
}


// 以画面里的茎、节、翼根和水面为局部坐标。整张图没有背景色或位图。
export const PI=Math.PI, tau=2*PI, {sin,cos,abs,pow}=Math
export const sat=x=>Math.max(0,Math.min(1,x))
export const ease=x=>(x=sat(x),x*x*(3-2*x))
export const noise=i=>(Math.sin(i*82.11+3.54)*4462.13%1+1)%1

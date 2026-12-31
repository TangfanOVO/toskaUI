// 48 eye-angle samples per blade, captured from the three tea surfaces.
// The falling petals and the live reveal share position, drift and time.
import strips from './veils.json'
const TAU=2*Math.PI,{sin,cos}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const noise=n=>{const x=sin(4.132*n+.49)*38713.28;return x-Math.floor(x)}
let originals
const sets=new Map()
export function petalStrip(simple,toDark){
 if(!originals)originals=strips.map(src=>{const img=new Image();img.src=src;return img})
 const key=Number(simple)*2+Number(toDark)
 if(sets.has(key))return sets.get(key)
 const img=originals[toDark?0:1]
 if(!img.naturalWidth)return null
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=img.width;c.height=img.height;ctx.drawImage(img,0,0)
 ctx.globalCompositeOperation='source-atop'
 ctx.globalAlpha=simple?.91:toDark?.64:.71
 ctx.fillStyle=toDark?'#090909':'#f9f9f5';ctx.fillRect(0,0,c.width,c.height)
 if(sets.size>=2)sets.delete(sets.keys().next().value)
 sets.set(key,c)
 return c
}
// Thin outriders followed by two denser banks. Stratification keeps holes
// from opening in the middle of a crossing, even in portrait orientation.
function wind(w,h,x){
 const out=[],side=x<w*.5?1:-1
 const unit=Math.sqrt(w*h)/10.6,cols=Math.ceil(w/unit),rows=Math.ceil(h/unit)
 for(let layer=0;layer<3;layer++){
   const front=layer===0,mid=layer===1
   const count=front?64:mid?90:(cols+2)*(rows+2)
   for(let j=0;j<count;j++){
     const id=331*layer+j,n=i=>noise(411*id+17*i)
     const u=front||mid?n(2):((j%(cols+2))-.5+.38*(n(1)-.5))/cols
     const v=front||mid?n(4):(Math.floor(j/(cols+2))-.5+.38*(n(3)-.5))/rows
     const z=n(6),a=n(8)*TAU
     const offset=clamp(.56*v+.3*(side===1?u:1-u)+.14*n(12))
     const delay=front?.25*n(5)+.04*offset:mid?.135+.197*n(5)+.14*offset:.238+.127*n(5)+.19*offset
     const exit=front?.82+.18*n(7):mid?.757+.17*n(7):.71+.1*offset+.075*n(7)
     out.push({layer,a,z,x:w*u,y:h*v,i:id%3,delay,exit,
       phase:n(13),spin:(n(14)>.5?-1:1)*(.25+.38*n(15)),flutter:.8+n(11),
       vx:side*(.16+.43*n(9))*w,vy:(.28+.49*n(10))*h,
       width:unit*(front?.57+z*.94:mid?1.17+z*1.22:3.34+z*.43)})
   }
 }
 return out.sort((a,b)=>b.layer-a.layer||a.z-b.z)
}
export function drift(origin,x,toDark,mono,duration,swap,done){
 const canvas=document.createElement('canvas')
 canvas.className='jt-fall';canvas.setAttribute('aria-hidden','true')
 const w=innerWidth,h=innerHeight,dir=x>w/2?-1:1
 const res=Math.min(devicePixelRatio||1,1.55,Math.sqrt(2300000/(w*h)))
 canvas.width=Math.ceil(res*w);canvas.height=Math.ceil(res*h)
 const ctx=canvas.getContext('2d')
 ctx.scale(res,res)
 const field=wind(w,h,x)
 const target=origin.closest('dialog[open]')||document.body
 target.append(canvas);petalStrip(mono,toDark)
 let handle=0,last=0,t=0,direction=1,stopped=false,swapped=false
 const stop=()=>{
   if(stopped)return
   stopped=true;cancelAnimationFrame(handle);canvas.remove()
   document.removeEventListener('visibilitychange',hidden)
   done()
 }
 const finish=()=>{swap(direction>0?toDark:!toDark);stop()}
 const hidden=()=>{if(document.hidden)finish()}
 document.addEventListener('visibilitychange',hidden)
 function draw(now){
   if(stopped)return
   if(!last)last=now
   t=clamp(t+direction*(now-last)/duration)
   last=now
   if(t>=1||direction<0&&t===0||document.hidden||!origin.isConnected){finish();return}
   canvas.dataset.time=t.toFixed(3)
   if((t>=.654)!==swapped){
     swapped=!swapped
     swap(swapped?toDark:!toDark)
   }
   ctx.clearRect(0,0,w,h)
   // Seal only hairline gaps between edge-on petals at maximum overlap.
   // This layer follows the petals and is invisible at either end.
   if(t>.58&&t<.721){
     ctx.globalAlpha=ease((t-.58)/.059)*ease((.721-t)/.054)
     ctx.fillStyle=toDark?'#090909':'#f5f5f2'
     ctx.fillRect(0,0,w,h)
     ctx.globalAlpha=1
   }
   const img=petalStrip(mono,toDark)
   let shown=0
   if(img)for(const f of field){
     if(t<=f.delay||t>=f.exit)continue
     const {a,i,z,layer}=f,bulk=layer===2
     const v=(t-f.delay)/(f.exit-f.delay),offset=t-.654
     const k=bulk?ease((t-f.delay)/(.642-f.delay)):ease(v*3.2)
     const leave=ease((f.exit-t)/(bulk?Math.max(.05,f.exit-.663):.19))
     const s=bulk?(k*leave)**.65:Math.min(k,leave)
     const size=f.width*(bulk?.35+.65*s:.61+.39*s)
     const phase=offset*f.flutter*8+a
     const flutter=sin(phase)-sin(a)
     const X=f.x+f.vx*offset+size*.17*flutter,Y=f.y+f.vy*offset+size*.106*(cos(phase)-cos(a))
     if(X<-size||X>w+size||Y<-size||Y>h+size)continue
     const angle=bulk?(f.phase-.5)*.095+offset*f.spin*1.45+.027*flutter:f.phase+offset*f.spin*1.66+.07*flutter
     const rot=Math.floor(angle*48+96.5)%48
     ctx.save()
     ctx.globalAlpha=bulk?ease(s*1.53):ease(v/.16)*leave*(.78+.22*z)
     ctx.translate(X,Y);ctx.rotate(a+.42*flutter+dir*offset*f.spin*3.3)
     ctx.drawImage(img,(rot%12)*108,(Math.floor(rot/12)+4*i)*108,108,108,-size*.5,-size*.5,size,size)
     ctx.restore()
     shown++
   }
   canvas.dataset.shown=shown
   handle=requestAnimationFrame(draw)
 }
 handle=requestAnimationFrame(draw)
 return {stop,finish,aim:next=>{direction=next===toDark?1:-1}}
}

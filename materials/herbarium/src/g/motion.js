import {requestFrame,cancelFrame} from '../frame.js'
import {ref,watch,onBeforeUnmount} from 'vue'
import {state as s} from '../common.js'
// Closed form critically damped response. Mesh joints, type and content
// heights all sample this same clock. A reversal retains position and speed.
export function follow(goal,direct,kind){
 const pose=ref(goal()),speed=pose.value.map(()=>0)
 let raf=0,last=0
 function frame(now){
   raf=0
   const dt=Math.max(.001,Math.min(.046,last?(now-last)/1000:.016))/(s.slow?2.5:1)
   let busy=false
   pose.value=goal().map((g,j)=>{
     const circle=kind==='g74'?(j===0?24:j===3?60:j===4?12:0):0
     if(circle)g+=Math.round((pose.value[j]-g)/circle)*circle
     const x=pose.value[j]-g
     const k=j===1?20:j===2?35:kind==='57a'?10:kind.startsWith('09')?14:j===3?12:13
     if(s.still||s.disabled||direct()&&(j===0||kind==='27a'&&j===3)||Math.abs(x)+.04*Math.abs(speed[j])<.001){
       speed[j]=0;return g
     }
     if(kind==='05b'&&j===0){
       // Uniform horizontal speed in free flight. The two leaf springs
       // supply the acceleration and deceleration near the endpoints.
       const dir=Math.sign(-x),v=dir*Math.min(1.71,Math.max(0,dir*speed[j])+dt*21,Math.sqrt(Math.abs(x)*39))
       speed[j]=v
       busy=true
       return Math.abs(x)<Math.abs(v*dt)?g:g+x+v*dt
     }
     if(circle){
       // Underdamped angular response also drives the clipped number reels.
       const a=16,w=16.5,u=speed[j],decay=Math.exp(-a*dt),sin=Math.sin(w*dt),cos=Math.cos(w*dt)
       speed[j]=decay*(u*cos-(a*u+(a*a+w*w)*x)*sin/w)
       busy=true
       return g+decay*(x*cos+(u+a*x)*sin/w)
     }
     const v=speed[j]+k*x,decay=Math.exp(-k*dt)
     speed[j]=(speed[j]-v*k*dt)*decay
     busy=true
     return g+(x+v*dt)*decay
   })
   last=busy?now:0
   if(busy)wake()
 }
 function wake(){if(!raf)raf=requestFrame(frame)}
 watch(()=>[...goal(),s.still,s.disabled,direct()],wake)
 onBeforeUnmount(()=>cancelFrame(raf))
 return pose
}

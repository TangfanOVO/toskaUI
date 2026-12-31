import {requestFrame,cancelFrame} from '../../frame.js'
import {onBeforeUnmount,ref,watch} from 'vue'
import {state as s} from '../../common.js'

// Keep the time coordinate instead of restarting an easing at each click.
// A reversal follows the same petal edges through any partially exposed area.
export function tide(goal,duration=720,returnTime=duration){
 let t=+goal(),last=0,raf=0
 const progress=ref(t)
 function frame(now){
  const target=+goal(),dt=last?Math.min(58,now-last):16
  const step=dt/((target?duration:returnTime)*(s.slow?2.5:1))
  t=s.still||s.disabled?target:t<target?Math.min(target,t+step):Math.max(target,t-step)
  progress.value=t*(1+.58*t*(1-t)-.35*(1-t))
  last=t===target?0:now
  raf=last?requestFrame(frame):0
 }
 watch(()=>[+goal(),s.slow,s.still,s.disabled],()=>{
   if(!raf)raf=requestFrame(frame)
 })
 onBeforeUnmount(()=>cancelFrame(raf))
 return progress
}


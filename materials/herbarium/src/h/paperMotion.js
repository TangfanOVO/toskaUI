import {requestFrame,cancelFrame} from '../frame.js'
import {computed,onBeforeUnmount,shallowRef,watch} from 'vue'
import {state as s} from '../common.js'

const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

// The controls have a reversible value. Gravity has a separate clock:
// closing starts its own full trip even halfway through the first shower.
export function paperMotion(goal,openMs,closeMs){
 const initial=+goal()
 const motion=shallowRef({open:!!initial,age:1,time:0,amount:initial,extent:initial,closeMs})
 let frame=0,last=0,time=0,start=0,from=initial,height=initial
 function advance(now){
   const open=!!goal()
   const dt=Math.min(55,Math.max(0,now-last))/(s.slow?2.5:1)
   time+=dt
   last=now
   const age=s.still||s.disabled?1:Math.min(1,(time-start)/(open?openMs:closeMs))
   const amount=from+(+open-from)*age
   // Keep all the exit paths visible before returning the space to layout.
   const extent=open?height+(1-height)*ease(age/.14):height*ease((1-age)/.22)
   motion.value={open,age,time,amount,extent,closeMs}
   frame=age===1?0:requestFrame(advance)
 }
 watch(()=>[!!goal(),s.still,s.disabled],([open])=>{
   const m=motion.value
   if(open!==m.open){
     start=time;from=m.amount;height=m.extent
   }else if(m.age===1)return
   cancelFrame(frame)
   last=performance.now()
   advance(last)
 },{flush:'sync'})
 onBeforeUnmount(()=>cancelFrame(frame))
 return {motion,progress:computed(()=>motion.value.amount)}
}


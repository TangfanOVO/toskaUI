// Vue flushes effects between separate native RAF callbacks. Sample all
// springs and paper motion together so a shared canvas sees one complete pose.
const jobs=new Map()
let ticket=0,raf=0
function flush(time){
 raf=0
 for(const id of [...jobs.keys()]){
   const run=jobs.get(id)
   if(!run)continue
   jobs.delete(id)
   try{run(time)}catch(error){queueMicrotask(()=>{throw error})}
 }
}
export function requestFrame(run){
 if(!raf)raf=requestAnimationFrame(flush)
 jobs.set(++ticket,run)
 return ticket
}
export function cancelFrame(id){
 if(jobs.delete(id)&&!jobs.size){cancelAnimationFrame(raf);raf=0}
}

// Two controls can display the same pose at different CSS sizes.
export function mirrorFrame(source,target){
 if(target.width!==source.width)target.width=source.width
 if(target.height!==source.height)target.height=source.height
 // The fallback palette is selected by CSS on each canvas.
 for(const key of ['mode','finish']){
   const value=source.dataset[key]
   if(value===target.dataset[key])continue
   if(value===undefined)delete target.dataset[key]
   else target.dataset[key]=value
 }
 const ctx=target.getContext('2d')
 ctx.clearRect(0,0,target.width,target.height)
 ctx.drawImage(source,0,0)
}

export const samePose=(next,last)=>next.length===last.length&&next.every((n,i)=>Object.is(n,last[i]))

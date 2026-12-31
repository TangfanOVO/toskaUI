import {Rig} from '../stage.js'
import {things} from './objects.js'
// Keep a small pool only for the landscapes used on consecutive page turns.
const pool=new Map(),waiting=new Set()
const key=(page,art)=>page+'-'+Number(art)
export function acquire(p,art,w,h){
 if(p.kind!=='land'||p.mist)return new Rig(w,h,p.kind==='land')
 const id=key(p.page,art),rig=pool.get(id)||new Rig(w,h,true)
 rig.cacheKey=id
 pool.delete(id)
 return rig
}
export function release(rig){
 if(!rig)return
 const id=rig.cacheKey
 if(!id||pool.has(id)){rig.dispose();return}
 pool.set(id,rig)
 if(pool.size>2){
   const oldest=pool.keys().next().value
   pool.get(oldest).dispose()
   pool.delete(oldest)
 }
}
export function warm(page,art,w,h,visible){
 if(!('requestIdleCallback' in window))return
 const next=(page+1)%3,id=key(next,art)
 if(pool.has(id)||waiting.has(id))return
 waiting.add(id)
 requestIdleCallback(()=>{
   waiting.delete(id)
   if(!visible()||pool.has(id)||document.hidden)return
   // Only after the current page turn settles. The outgoing and incoming
   // scenes can both have a zero wind angle during a turn.
   const p={kind:'land',page:next,art}
   const rig=acquire(p,art,w,h)
   rig.begin()
   things.land(rig,p)
   rig.pack()
   release(rig)
 })
}

import {validate as checkGarden} from './i/list.js'
import {validate as checkNew} from './h/data.js'
import {createApp,h,watch,computed} from 'vue'
import {state as s,plates,detach,restore} from './common.js'
import {normalize as valid,days} from './g/data.js'
import {normalize} from './f/data.js'
import Bough from './Bough.vue'
import Specimen from './Specimen.vue'
const modes=['night','branches','mono','slow','disabled','compact']
const keys={moon:'moon',dew:'delivered',camellia:'night',trio:'pick',rail:'reminder',slider:'dew',rose:'rose',pond:'page',fern:'fold'}
const copy=v=>v==null?v:JSON.parse(JSON.stringify(v))
const components=new Map()
let disposed=false,sharedSheet
const values=item=>{
 if(item.id==='b12')return s.night
 if(item.family)return s.values[item.id]
 return item.id==='slider'?s.dew[0]:s[keys[item.id]]
}
function set(item,value){
 if(item.id==='b12'){s.night=!!value;return}
 if(item.family){
   if(!value||typeof value!=='object'||Array.isArray(value))throw new TypeError('请传入组件字段对象')
   const existing=s.values[item.id]
   for(const k of Object.keys(value))if(!Object.hasOwn(existing,k))throw new RangeError('未知字段 '+k)
   if(item.family==='i')checkGarden(item.id,{...existing,...value})
   if(item.family==='h')checkNew(item.id,{...existing,...value})
   if(item.family==='g'){
     value=valid(item.id,value)
     const date={...existing,...value}
     if(item.id==='32a'&&date.day>days(date.year,date.month))throw RangeError('当月无此日期')
   }
   if(item.family==='f')value=normalize(item.id,value)
   for(const k of Object.keys(value))existing[k]=copy(value[k])
 }else if(item.id==='dew')s.failNext=Boolean(value?.failNext)
 else if(item.id==='slider'||item.id==='pond'){
   if(!Number.isFinite(+value))throw new TypeError('需要数值')
   if(item.id==='slider')s.dew=[Math.max(0,Math.min(100,Math.round(value)))]
   else s.page=Math.max(1,Math.min(5,Math.round(value)))
 }else if(['trio','rose'].includes(item.id)){
   if(!['0','1','2'].includes(String(value)))throw new RangeError('索引为 0、1 或 2')
   s[keys[item.id]]=String(value)
 }else s[keys[item.id]]=!!value
}
export {matches} from './directory.js'
export function cover(el){
 const app=createApp(Bough)
 app.mount(el)
 return ()=>app.unmount()
}
export function configure(options={}){
 if(disposed)throw new Error('该图集已销毁')
 for(const key of modes)if(Object.hasOwn(options,key))s[key]=!!options[key]
}
// Only a dedicated playback controller can reset a script. No live state
// (drafts, file selections or the page theme) is shared with these examples.
export function prepareDemo(options){
 if(components.size||s.host)throw new Error('请先停止演示')
 restore()
 s.demo=true
 configure(options)
}
export const catalog=copy(plates)
export function mount(target,id,options={}){
 if(disposed)throw new Error('该图集已销毁')
 const el=typeof target==='string'?document.querySelector(target):target
 const item=plates.find(p=>p.id===id||p.n===id)
 if(!item||!el)throw new Error('请检查挂载点和组件编号')
 if(components.has(item.id))throw new Error('同一控制器内每个编号只挂载一次，需要独立状态时请使用 create()')
 if(el.shadowRoot?.childNodes.length)throw new Error('挂载点已被使用')
 const shadow=el.shadowRoot||el.attachShadow({mode:'open'})
 const targetDiv=document.createElement('div')
 if('adoptedStyleSheets' in shadow){
   if(!sharedSheet){
     sharedSheet=new CSSStyleSheet()
     sharedSheet.replaceSync(__baicaoStyle)
   }
   shadow.adoptedStyleSheets=[sharedSheet]
 }else{
   const style=document.createElement('style')
   style.textContent=__baicaoStyle
   shadow.append(style)
 }
 shadow.append(targetDiv)
 const app=createApp({setup(){
   const value=computed(()=>values(item))
   watch(value,v=>{
     const detail={id:item.id,value:copy(v)}
     el.dispatchEvent(new CustomEvent('baicao-change',{bubbles:true,composed:true,detail}))
     options.onChange?.(detail.value)
   },{deep:true,flush:'post'})
   return ()=>h('div',{class:['book','embedded',{night:s.night,mono:s.mono,rehearsal:s.demo,garden:s.branches,compact:s.compact,slow:s.slow,still:s.still}]},[
      h(Specimen,{item,hideHeading:true,key:item.id+Number(s.branches)})
   ])
 }})
 app.mount(targetDiv)
 let alive=true
 const handle={
   get value(){return copy(values(item))},
   set(value){if(!alive)throw new Error('组件已卸载');set(item,value)},
   unmount(){if(!alive)return;alive=false;app.unmount();shadow.replaceChildren();components.delete(item.id)
     if(s.demo&&item.family)delete s.values[item.id]
   }
 }
 components.set(item.id,handle)
 try{if('value' in options)handle.set(options.value)}catch(e){handle.unmount();throw e}
 return handle
}
export function linkTheme(fn,enabled=()=>true){
 s.host=enabled
 return watch(()=>s.night,v=>{if(enabled())fn(v)},{flush:'sync'})
}
export function destroy(){
 for(const h of components.values())h.unmount()
 detach();disposed=true
}

import {ref,onMounted,onBeforeUnmount,nextTick,watch} from 'vue'
import {state} from '../common.js'

// Measure the browser's line breaks, including the IME's uncommitted text.
// The sentinel is inline and has no advance width, even after a hard return.
export function usePen(book,field){
 const surface=ref(null),copy=ref(null)
 const pose=ref({x:87,y:57,writing:false,tap:0})
 let observer,queued=false,last='',page=-1,width=0,atBottom=true
 function update(){
   queued=false
   const input=field.value,mirror=copy.value,box=surface.value
   if(!input||!mirror||!box||!box.offsetWidth)return
   const value=input.value
   // WebKit may leave the insertion point below the viewport after a
   // replacement, composition or multi-line paste. Don't fight manual scroll.
   const typingAtEnd=value!==last&&(!input.matches(':focus')||input.selectionEnd===value.length)
   if(page!==book.page||typingAtEnd||width!==input.clientWidth&&atBottom)
     input.scrollTop=input.scrollHeight
   width=input.clientWidth
   atBottom=input.scrollHeight-input.clientHeight-input.scrollTop<6
   page=book.page
   const old=pose.value,tap=old.tap+(value!==last?1:0)
   last=value
   if(!value){
     if(mirror.firstChild!==mirror.lastElementChild)mirror.firstChild.data=''
     if(old.writing)pose.value={...old,writing:false,tap}
     return
   }
   const marker=mirror.lastElementChild
   if(mirror.firstChild===marker)mirror.prepend(document.createTextNode(value))
   else if(mirror.firstChild.data!==value)mirror.firstChild.data=value
   const area=box.getBoundingClientRect(),tip=marker.getBoundingClientRect()
   if(!area.width||!area.height)return
   let x=(tip.left-area.left)*258/area.width
   let y=(tip.top-area.top)*124/area.height-input.scrollTop*124/box.offsetHeight
   // A trailing run of spaces can hang beyond the text box. The native
   // caret remains at the right edge but an inline sentinel wraps early.
   if(/[ \t]$/.test(value)&&Math.abs(tip.left-mirror.getBoundingClientRect().left)<.5){
     const style=getComputedStyle(input)
     x=(input.getBoundingClientRect().right-area.left)*258/area.width
       -(parseFloat(style.paddingRight)+1)*258/box.offsetWidth
     y-=parseFloat(style.lineHeight)*124/box.offsetHeight
   }
   const next={x:x+2.35,y:y-.64,tap,writing:true}
   if(Number.isFinite(x+y)&&(old.x!==next.x||old.y!==next.y||!old.writing||old.tap!==tap))pose.value=next
 }
 function queue(){
   if(queued)return
   queued=true
   nextTick(update)
 }
 watch(()=>[book.page,book.pages[book.page],state.zoom],queue,{flush:'post'})
 onMounted(()=>{
   observer=new ResizeObserver(queue)
   observer.observe(surface.value)
   observer.observe(field.value)
   document.fonts?.ready.then(queue)
   window.addEventListener('resize',queue)
   queue()
 })
 onBeforeUnmount(()=>{
   observer?.disconnect()
   window.removeEventListener('resize',queue)
 })
 return {surface,copy,pose,queue}
}

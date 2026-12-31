export const shells=['春潮','夏汐','秋水','冬湾']
export const seeds=['青豆','豌豆','蚕豆','扁豆']
export const portraits=['映雪','照水','晚樱','星辞','清露','疏梅','月泉','初霁']
export function initial(id){
 if(id==='83')return {index:0,failed:false}
 if(id==='84')return {selected:[1]}
 if(id==='85')return {items:[0,1,2,3],selected:[0]}
 return {h:343,s:41,b:83,a:100}
}
export function validate(id,v){
 const inRange=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
 const set=(list,n)=>Array.isArray(list)&&list.length===new Set(list).size&&list.every(i=>inRange(i,n))
 if(id==='83'){
   if(!inRange(v.index,portraits.length)||typeof v.failed!=='boolean')throw RangeError('头像需要有效的序号和加载状态')
 }else if(id==='84'||id==='85'){
   if(!set(v.selected,shells.length))throw RangeError('选项序号应在 0 到 3 之间且不重复')
   if(id==='85'&&(!set(v.items,seeds.length)||v.selected.some(i=>!v.items.includes(i))))throw RangeError('标签或选中项无效')
 }else{
   for(const k of ['h','s','b','a'])if(!Number.isFinite(v[k])||v[k]<0||v[k]>(k==='h'?360:100))throw RangeError('颜色分量超出范围 '+k)
 }
 return v
}
export function rgb({h,s,b}){
 const component=n=>{
   const k=(n+h/60)%6
   return Math.round(255*b/100*(1-s/100*Math.max(0,Math.min(k,4-k,1))))
 }
 return [component(5),component(3),component(1)]
}
export function hex(v){
 return '#'+rgb(v).map(i=>i.toString(16).padStart(2,'0')).join('').toUpperCase()
}
export function fromRGB([r,g,b],v){
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo
 const hue=!d?v.h:60*((hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)+6)%360
 return {h:hue,s:hi?100*d/hi:0,b:100*hi/255,a:v.a}
}
export function parse(text,v=initial('88')){
 const t=text.trim().replace(/^#/,'')
 if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t))return null
 const full=t.length===3?t.split('').map(c=>c+c).join(''):t
 return fromRGB(full.match(/../g).map(x=>parseInt(x,16)),v)
}

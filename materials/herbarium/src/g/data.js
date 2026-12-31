export const options={
 '04a':['清晨','午后','入夜'],'07a':['含苞','初绽','盛放'],'08a':['1','2','3','4','5'],
 '17a':['晨间','午间','夜间'],'18a':['近景','中景','远景'],'58a':['每日','每周','每月'],
 '59a':['读书','散步','摄影','画画'],'60a':['在哪里集合？','几点出发？','要带什么？'],'62a':['晨读','晚读'],
 g76:['粗体','斜体','下划线']
}
export const multi=['17a','59a','g76']
export const binary=id=>['05','09','14','27','61','63'].includes(id.slice(0,2))
export function initial(id){
 if(multi.includes(id))return {picked:options[id].map((_,i)=>i===0)}
 if(id==='27a')return {open:true,angle:0}
 if(id.startsWith('09'))return {open:false,body:'白玉兰通常在早春开放，遇到一场春雨，花期就短了些。'}
 if(binary(id))return {open:false}
 if(id==='32a')return {year:2026,month:12,day:9}
 if(id==='43a')return {text:''}
 if(id==='g73')return {visible:false}
 if(id==='g74')return {hour:8,minute:15}
 if(id==='g75')return {angle:45,wind:2}
 if(id==='21a')return {rating:3.5}
 return {index:id==='57a'?0:1}
}
export const days=(y,m)=>new Date(y,m,0).getDate()
export function normalize(id,v){
 const shape=initial(id),copy={...v}
 for(const [k,val] of Object.entries(v)){
   if(k==='picked'){
     if(!Array.isArray(val)||val.length!==shape.picked.length||val.some(x=>typeof x!=='boolean'))throw TypeError('请按选项顺序传入布尔数组')
   }else if(typeof val!==typeof shape[k]||typeof val==='number'&&!Number.isFinite(val))throw TypeError('字段类型错误 '+k)
   else if(typeof val==='number'){
     const [lo,hi,step=1]=({rating:[0,5,.5],index:[id==='60a'?-1:0,(options[id]?.length||(id==='57a'?9:3))-1],hour:[0,23],minute:[0,59],
       year:[1000,9999],month:[1,12],day:[1,31],angle:id==='27a'?[-36000,36000]:[0,360],wind:[0,4]})[k]
     if(val<lo||val>hi||val%step)throw RangeError('超出范围 '+k)
   }
 }
 return copy
}

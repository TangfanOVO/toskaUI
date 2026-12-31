export const names=['白梅','山樱','睡莲','月季']
export const groves=[{name:'前庭',children:[{name:'月洞门'},{name:'石阶旁'}]},{name:'后园',children:[{name:'荷塘边'},{name:'听雨亭'}]}]
export const sites=groves.flatMap(g=>g.children)
export function normalize(id,value){
 const data={...value}
 if(id==='f1'&&'flower' in data&&!names.includes(data.flower))throw new RangeError('请用花谱内的花名')
 if(id==='f2'){
   if('place' in data&&!sites.some(site=>site.name===data.place))throw new RangeError('地点应选到末级')
   if('expanded' in data){
     if(!Array.isArray(data.expanded)||data.expanded.some(n=>!groves.some(g=>g.name===n)))throw new RangeError('请指定要展开的分组')
     data.expanded=[...new Set(data.expanded)]
   }
 }
 if(id==='f3'&&'title' in data){
   if(typeof data.title!=='string'||!data.title.trim()||data.title.trim().length>12)throw new RangeError('题签限 1 到 12 字')
   data.title=data.title.trim()
 }
 return data
}

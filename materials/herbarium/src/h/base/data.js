export const specimens=['白梅','樱花','月季','昙花','牡丹','荷花','蜀葵','山茶','水仙']
const seeds={
 '42a':{progress:0},'43b':{text:''},'47a':{page:0},
 99:{name:''},100:{name:'',address:'',fail:false,result:'idle'},101:{place:''},102:{frame:1,x:.5,y:.5},103:{vertical:false}
}
export const initial=id=>({...seeds[id]})
export function validate(id,v){
 const n=seeds[id]
 for(const [k,t] of Object.entries(n)){
  if(typeof v[k]!==typeof t||typeof t==='string'&&v[k].length>({name:id==='99'?12:24,address:80,text:40,place:30}[k]??10))throw RangeError(k)
  if(typeof t==='number'&&(!Number.isFinite(v[k])||v[k]<0||(['frame','page'].includes(k)?!Number.isInteger(v[k])||v[k]>(k==='page'?specimens.length-1:2):v[k]>1)))throw RangeError(k)
 }
 if(id==='100'&&!['idle','sent','error'].includes(v.result))throw RangeError('result')
}

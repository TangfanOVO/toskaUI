export const initial=id=>({...({
 86:{start:'06:15',end:'18:40'},
 90:{date:'2026-03-17'},
 91:{date:'2026-05-16'},
 92:{start:'2026-05-11',end:'2026-05-20'},
 93:{start:'2026-04-04',end:'2026-04-21'},
 94:{start:'2026-03-28',end:'2026-04-06'},
 95:{month:'2026-05'},
 96:{start:'2026-03',end:'2026-06'},
 97:{year:2026},
 98:{start:2021,end:2026}
})[id]})
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const pad=(n,k=2)=>String(n).padStart(k,'0')
export const mdays=(y,m)=>[0,31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][m]
export const parts=s=>s.split(/[-:]/).map(Number)
export const date=(y,m,d)=>pad(y,4)+'-'+pad(m)+(d?'-'+pad(d):'')
export const ordinal=s=>{
 const [y,m,d]=parts(s)
 // Gregorian arithmetic with no local zone, DST or Date.UTC's 1900 offset for years 1–99.
 const n=y-1
 let v=365*n+Math.floor(n/4)-Math.floor(n/100)+Math.floor(n/400)
 for(let i=1;i<m;i++)v+=mdays(y,i)
 return v+d
}
export const monthIndex=s=>(+s.slice(0,4)-1)*12+(+s.slice(5,7)-1)
export const monthFrom=i=>date(1+Math.floor(i/12),i%12+1)
export const minOfDay=s=>+s.slice(0,2)*60+ +s.slice(3)
export const limit=9999*12-1
export function add(s,months,n=0){
 const i=clamp(monthIndex(s)+months,0,limit),m=monthFrom(i),d=Math.min(+s.slice(-2),mdays(...parts(m)))+n
 if(d<1)return i===0?'0001-01-01':monthFrom(i-1)+'-'+pad(mdays(...parts(monthFrom(i-1)))+d)
 const days=mdays(...parts(m))
 if(d>days)return i===limit?'9999-12-31':monthFrom(i+1)+'-'+pad(d-days)
 return m+'-'+pad(d)
}
export function validDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false
 const [y,m,d]=parts(s)
 return y>0&&d>0&&d<=mdays(y,m)
}
export function validate(id,v){
 const kind=+id,ok=x=>{
   if(kind>=97)return Number.isInteger(x)&&x>=1&&x<=9999
   if(typeof x!=='string')return false
   if(kind===86)return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x)
   if(kind>=95)return x.length===7&&validDate(x+'-01')
   return validDate(x)
 }
 const keys=Object.keys(initial(id))
 if(!keys.every(k=>ok(v[k])))throw new RangeError('日期或时间超出范围')
 if(keys.length===2&&kind!==86&&v.start>v.end)throw new RangeError('结束日期不能早于开始日期')
 return v
}


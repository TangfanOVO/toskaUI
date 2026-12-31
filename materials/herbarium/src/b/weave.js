import {hub,sites} from './inkStudy.js'
// Every walking point belongs to a real junction or a segment between
// junctions. The mesh and the pointer targets use this same closed loop.
export const version=typeof location==='undefined'?1:Number(new URLSearchParams(location.search).get('petal'))||1
const [a,b,c,d]=sites
const nets=[
 [a,[83,24],[124,20],[165,25],b,[223,69],c,[170,117],[129,122],[85,120],d,[25,76]],
 [a,[120,15],b,[230,66],c,[124,125],d,[22,71]],
 [a,[85,26],[127,19],[164,24],b,[214,45],[229,66],[226,86],c,[171,117],[129,124],[82,121],d,[28,94],[22,75],[30,54]]
]
const anchors=nets[version-1]||nets[0]
const reach=version===2?.71:version===3?.62:.80
export const radii=version===2?[.18,.32,.46,.58,reach,.84,.98]:
 version===3?[.15,.33,.48,reach,.75,.88,.98]:[.135,.255,.39,.52,.66,reach,.965]
export const count=anchors.length
export const spoke=(i,k)=>anchors[(i+count)%count].map((v,j)=>hub[j]+k*(v-hub[j]))
export function thread(i,k,t){
 const p=spoke(i,k),q=spoke(i+1,k)
 // Straight silk, or a single shallow sag in the octagonal study.
 const sag=version===2?k*.021*4*t*(1-t):0
 return p.map((v,j)=>v+(q[j]-v)*t+(hub[j]-(v+q[j])/2)*sag)
}
const lengths=[0]
for(let i=0;i<count;i++){
 const [x,y]=spoke(i,reach),[u,v]=spoke(i+1,reach)
 lengths.push(lengths[i]+Math.hypot(x-u,y-v))
}
const perimeter=lengths[count]
export const stations=sites.map(pt=>lengths[anchors.indexOf(pt)])
export const around=(from,to)=>{
 const d=to-from
 return d-perimeter*Math.round(d/perimeter)
}
export function onThread(at){
 const u=(at%perimeter+perimeter)%perimeter
 let i=0
 while(i+1<count&&u>=lengths[i+1])i++
 return thread(i,reach,(u-lengths[i])/(lengths[i+1]-lengths[i]))
}
export function tangent(at,dir){
 const [x,y]=onThread(at-dir*5),[u,v]=onThread(at+dir*5)
 return Math.atan2(v-y,u-x)+Math.PI*.5
}
export const targets=stations.map((s,j)=>{
 const left=around(s,stations[(j+3)%4])*.5,right=around(s,stations[(j+1)%4])*.5
 return 'M'+Array.from({length:24},(_,n)=>onThread(s+left+(right-left)*n/23)).join('L')
})

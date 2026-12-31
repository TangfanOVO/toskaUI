export const nodes=[[31,61],[96,42],[162,47],[228,29]]
export const ponds=[[42,59],[129,72],[216,57]]
export const years=[[24,55],[94,48],[164,59],[234,43]]
const debug=new URLSearchParams(typeof location==='undefined'?'':location.search)
export const inkStudy=debug.has('rigTest')&&[1,2].includes(+debug.get('inkStudy'))?+debug.get('inkStudy'):3
export const flatStudy=debug.has('rigTest')&&[1,2].includes(+debug.get('flatStudy'))?+debug.get('flatStudy'):3
export const petalStudy=debug.has('rigTest')&&[1,2].includes(+debug.get('petalStudy'))?+debug.get('petalStudy'):3

const topics=[
 [104,'染露','色样','点色样展开，在深浅两底预览透明度。拖动调节，点色号复制。',2,'ColorSwatch'],
 [105,'分染','多色色板','从六种花色中选一到三色。按左右键移动，空格添色或撤色，花瓣按选择顺序分层着色。',2,'ColorSwatchPicker'],
 [106,'沿枝','面包屑','点省略号展开沿途目录。点上一层回去，沿下方的入口再往里走。',5,'Breadcrumb'],
 [107,'听风','命令面板','点击或在组件内按 ⌘ K 或 Ctrl K，输入关键词。上下选择，回车执行，Esc 取消。',5,'Command palette'],
 [108,'叶舟','文件投放','拖入文件或点选一个文件。仅查看名称和大小，不读取文件内容，也不上传。',4,'File drop'],
 [109,'移花','拖动排序','拖动花朵或抓手调整顺序。聚焦后用上下键移动，Esc 取消，回车放下。',2,'Reorder']
]
export const entries=topics.map(([n,plant,title,note,group,reka])=>({n,id:String(n),family:'i',plant,title,note,group,reka,tag:plant+' · '+title}))
export const palette=['#E3CDD1','#B36270','#995962','#A184B4','#CCA16D','#6B907D']
export const names=['樱粉','胭脂','绛红','藤紫','秋金','竹青']
export const labels=['白梅','荷花','山茶','水仙']
const defaults={
 104:{color:'#A95668',alpha:80},
 105:{colors:[palette[0],palette[1]]},
 106:{depth:3},
 107:{page:0,saved:[],reading:false},
 108:{name:'',size:0},
 109:{order:[0,1,2,3]}
}
export const initial=id=>JSON.parse(JSON.stringify(defaults[id]))
const between=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h
export function validate(id,v){
 const array=(a,min,max,valid)=>Array.isArray(a)&&between(a.length,min,max)&&new Set(a).size===a.length&&Array.from(a).every(valid)
 const ok={
  104:()=>typeof v.color==='string'&&/^#[a-fA-F0-9]{6}$/.test(v.color)&&between(v.alpha,0,100),
  105:()=>array(v.colors,1,3,x=>palette.includes(x)),
  106:()=>between(v.depth,0,3),
  107:()=>between(v.page,0,2)&&array(v.saved,0,3,x=>between(x,0,2))&&typeof v.reading==='boolean',
  108:()=>typeof v.name==='string'&&v.name.length<=512&&between(v.size,0,Number.MAX_SAFE_INTEGER)&&(v.name||!v.size),
  109:()=>array(v.order,4,4,x=>between(x,0,3))
 }
 if(!ok[id]?.())throw RangeError('请检查 '+id+' 的字段和范围')
}

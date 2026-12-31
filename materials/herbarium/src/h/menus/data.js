export const places=[
 ['水岸','芦汀','荷塘','白鹭从水纹里起飞。','睡莲浮出水面。'],
 ['花径','梅坞','樱坡','疏梅在石阶旁初开。','一阵风掠过浅粉的树梢。'],
 ['竹园','听雨','清音','叶尖还留着昨夜的雨。','风过时，竹子彼此应答。']
]
export const notebooks=['池上初晴','露落花间','月白风清']
const defaults={
 '51a':{page:0},
 '77':{saved:false,pinned:false,read:false},
 '78':{saved:false,pinned:false,read:false},
 '79':{page:0,saved:false,wide:false,serif:true},
 '80':{path:1,stop:0},
 '81':{title:'月照西窗'},
 '82':{sent:0}
}
export const initial=id=>({...defaults[id]})
export function validate(id,v){
 const valid={page:2,path:2,stop:1,sent:Number.MAX_SAFE_INTEGER}
 for(const [k,x] of Object.entries(defaults[id])){
   const y=v[k]
   if(typeof y!==typeof x||typeof x==='string'&&(!y.trim()||y.length>18)||typeof x==='number'&&(!Number.isSafeInteger(y)||y<0||y>valid[k]))throw RangeError('无效字段 '+k)
 }
}


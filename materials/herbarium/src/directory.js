// Directory sections describe usage. Legacy gallery tabs keep their original group numbers.
export const sections=[
 ['按钮与操作',[1,2,10,11,12,13,14,15,16,52,53,69,77,78]],
 ['开关与选择',[3,4,5,7,17,18,22,25,50,58,59,62,70,71,84,85,104,105,109]],
 ['数值与时间',[6,19,20,21,23,24,32,64,74,86,87,88,89,90,91,92,93,94,95,96,97,98]],
 ['卡片与阅读',[9,26,27,28,29,30,31,33,34,42,56,60,61,63,81,83,102]],
 ['输入与编辑',[35,36,43,44,65,66,72,73,76,99,100,101,108]],
 ['进度与反馈',[37,38,39,40,41,45,46,55,68,82]],
 ['导航与布局',[8,47,48,49,51,54,57,67,75,79,80,103,106,107]]
]
export const root=p=>p.parent||p.n
export const section=p=>sections.findIndex(([,nums])=>nums.includes(root(p)))
export const serial=p=>String(p.n).padStart(2,'0')
export const normalize=value=>value.trim().toLowerCase().replace(/^(\d)([a-z]?)$/,'0$1$2')
const aliases={
 2:'发送 水滴 水珠',3:'黑白 昼夜 深色模式',5:'提醒 切换',6:'水滴 滑块',7:'选项卡',8:'翻页 荷叶',
 9:'展开 收起',14:'花苞',17:'复选',19:'松果',21:'桂花',23:'荷叶 水滴 摇杆',24:'双滑块 水珠',27:'旋转',
 32:'日期',35:'文本框',39:'错误',43:'查找',44:'保存',46:'水滴 连接',48:'选项卡',49:'目录 展开',50:'黑白 昼夜 深色模式',
 57:'分页',58:'频率',59:'多选',60:'展开 折叠',63:'翻卡 花瓣 谜底',64:'数字输入 计数器',65:'标签输入',
 66:'验证码',67:'分栏',68:'提示框',69:'对话框',70:'搜索 自动补全',71:'树形菜单',72:'重命名',76:'马蹄莲 格式'
}
export function matches(p,query){
 const words=query.normalize('NFKC').trim().toLowerCase().split(/\s+/)
 return words.every(word=>{
   if(/^\d+[a-z]?$/.test(word))return [serial(p),normalize(String(root(p)))].includes(normalize(word))
   return [p.title,p.plant,p.note,p.reka||'',aliases[root(p)]||''].some(text=>text.toLowerCase().includes(word))
 })
}

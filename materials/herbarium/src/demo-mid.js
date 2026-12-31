// A score is stateless. Only the preview host advances it, including when
// several versions are playing side by side. Never retain a live mount here.
const hit=(selector,index=0)=>({tap})=>tap(selector,index)
const hits=(selector,...indices)=>indices.map(i=>hit(selector,i))
const write=(selector,text,index=0)=>({input})=>input(selector,text,index)
const press=(selector,name)=>({key})=>key(selector,name)
const patch=fields=>({set})=>set(fields)
const whenIdle=selector=>({tap,value})=>{if(!value.busy)tap(selector)}
const clearSearch=({input,key})=>{input('input','');key('input','Escape')}
const hint=({root})=>{
  // A focus event reveals the tooltip without moving real keyboard focus.
  root.querySelector('.es-tip-button').dispatchEvent(new FocusEvent('focus'))
}
// A click elsewhere in the catalogue may dismiss the preview's popover.
const chooseFlower=(i,flower)=>({root,tap,set})=>{
  if(root.querySelectorAll('.sl-open .sl-option')[i])tap('.sl-option',i)
  else set({flower})
}
const showWind=open=>({root,tap})=>{
  if(root.querySelector('.g-wind>button').getAttribute('aria-expanded')!==String(open))tap('.g-wind>button')
}
const wind=(angle,speed)=>[showWind(true),write('.g-popup input',angle),write('.g-popup input',speed,1),showWind(false)]
const clover=(all,leaves)=>[hit(all),hit(leaves,1),hit(all),hit(all)]
const accordion=selector=>hits(selector,2,0,1,1)
const rename=title=>[hit('.sl-title'),write('.sl-area input',title),hit('[aria-label="保存名称"]')]

export const mid={
 '35':[write('input','晨露'),write('input','晨露还挂在叶尖。'),hit('.cc-row button')],
 '36':[({set,tap})=>{set({text:''});tap('.cc-quote')},write('input','好，带上画册。'),hit('.cc-quote')],
 '37':[whenIdle('.cc-side')],
 // The original transfer reads a local Blob. Pause it, finish, then replay.
 '38':[hit('.cc-shoot'),hit('.cc-shoot'),hit('.cc-shoot'),whenIdle('.cc-shoot')],
 '39':[hit('.cc-side')],
 '40':[hit('.cc-nodes [aria-current]')],
 '41':[hit('.cc-tasks button'),hit('.cc-flow'),hit('.cc-tasks button',1),hit('.cc-flow'),
   patch({pair:[false,false],log:[[],[]]})],
 '42':[hit('.cc-scroll button',2),press('.cc-seek','End'),hit('.cc-row button',1),({key,tap})=>{key('.cc-seek','Home');tap('.cc-row button')}],
 '42a':[press('[role=scrollbar]','PageDown'),press('[role=scrollbar]','End'),press('[role=scrollbar]','PageUp'),press('[role=scrollbar]','Home')],
 '43':[write('input','白'),hit('.cc-scroll button'),clearSearch],
 '43a':[write('input','白'),hit('[role=option]'),clearSearch],
 '43b':[write('input','白'),hit('[role=option]'),clearSearch],
 '44':[write('textarea','廊下有桂香。'),hit('.cc-row button')],
 '45':[whenIdle('.cc-shoot')],
 '46':[whenIdle('.cc-side')],
 '47':[hit('[aria-label="下一景"]')],
 '47a':[hit('[aria-label="下一幅"]')],
 '48':hits('[role=tab]',1,2,0),
 '49':[hit('.b-reveal button',1),hit('.b-summary'),hit('.b-summary'),hit('.b-reveal button',2),hit('.b-reveal button',0)],
 '50':[({set,value})=>set(!value)],
 '51':[hit('.b-mist'),hit('.b-menu button',1),hit('.b-mist'),hit('.b-menu button',2),hit('.b-mist'),hit('.b-menu button')],
 '51a':[hit('.h-mtrigger'),hit('.h-mgrip'),...hits('.h-mdays button',1,2,0),hit('.h-mclose')],
 '52':[hit('.b-rain')],
 // Keep the page and log counts bounded across a long-running preview.
 '53':[hit('.cc-create'),write('textarea','蒲公英'),write('textarea','蒲公英\n飞过了小桥。'),hit('[aria-label="前一页"]'),patch({pages:[''],page:0})],
 '54':[hit('.cc-flow'),...hits('.cc-ticks button',1,0)],
 '55':[hit('.cc-side'),()=>{},hit('.cc-side')],
 '56':[...hits('.cc-ticks button',2,3),hit('.cc-row button'),...hits('.cc-ticks button',0,1),hit('.cc-row button')],
 '57':hits('.cc-row button',1,1,0,0),
 '57a':hits('.g-row button',1,1,0,0),
 '58':hits('.dc-radio input',2,0,1),
 '58a':hits('.g-option',2,0,1),
 '59':clover('.dc-master input','.dc-check label:not(.dc-master) input'),
 '59a':clover('.g-all','.g-clover button:not(.g-all)'),
 '60':accordion('.dc-faq button'),
 '60a':accordion('.g-accord button'),
 '61':[hit('.dc-magnolia button')],
 '61a':[hit('.g-letter')],
 '62':hits('.dc-ginkgo input',1,0),
 '62a':hits('.g-option',1,0),
 '63':[hit('.dc-camellia button')],
 '63a':[hit('.g-letter')],
 '64':hits('.ef-pick',5,8,3,0,2),
 '65':[write('.ef-draft input','春雨'),hit('.ef-add'),hit('[aria-label="移除春雨"]')],
 '66':[...Array.from('0316',(digit,i)=>write('.ef-digit',digit,i)),hit('.ef-clear')],
 '67':[patch({ratio:67}),patch({ratio:34}),press('.es-stalk','Enter')],
 '68':[hint,hit('.es-tip-button')],
 '69':[hit('.es-remove'),hit('.es-confirm'),hit('.es-undo')],
 '70':[hit('.sl-sample'),chooseFlower(2,'睡莲'),hit('.sl-sample'),chooseFlower(0,'白梅')],
 '71':[hit('.sl-row[aria-level="1"]',1),hit('.sl-row[aria-level="2"]',2),
   ...hits('.sl-row[aria-level="1"]',0,0),hit('.sl-row[aria-level="2"]'),hit('.sl-row[aria-level="1"]',1)],
 '72':[...rename('窗前微雨'),...rename('檐下初晴')],
 '73':[hit('.g-secret button')],
 '74':[hit('.g-dial'),hit('[aria-label="增加小时"]'),patch({hour:11,minute:45}),patch({hour:8,minute:15})],
 '75':[...wind('225','4'),...wind('45','2')],
 '76':hits('.g-option',1,2,0,1,2,0)
}

// The botanical collection is loaded only when its tab is visited. Old
// browsers can still display the pre-rendered models without a build server.
import { readFileSync as read, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { basename, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { parse, compileScript } from '@vue/compiler-sfc'
import { makePlates, order } from './src/g/list.js'
import {score} from './src/player.js'
import { section, sections, serial } from './src/directory.js'

const home = fileURLToPath(new URL('.', import.meta.url))
const out = resolve(home, '../../docs/herbarium')
// Keep the gallery's automated gestures out of downloadable components.
await build({entryPoints:[join(home,'../collections.js')],bundle:true,format:'iife',
  target:'safari16',outfile:join(out,'../collections.js')})
const src = join(home, 'src')
const text = file => read(join(src, file), 'utf8')
const family = 'abcdefghi'.split('')
const relative = file => join(src, file)
const plugin = {name:'plant-components', setup(b){
  b.onResolve({filter:/^gallery-modules$/}, () => ({path:'members',namespace:'catalog'}))
  b.onLoad({filter:/.*/,namespace:'catalog'}, () => ({
    contents:family.map(k=>'import '+k+' from "./'+k+'/Set.vue"').join('\n')+'\nexport default {'+family.join(',')+'}',
    resolveDir:src,loader:'js'
  }))
  b.onLoad({filter:/\.vue$/}, ({path}) => {
    const {descriptor, errors} = parse(read(path,'utf8'), {filename:path})
    if(errors.length) throw errors[0]
    return {contents:compileScript(descriptor,{id:basename(path),inlineTemplate:true}).content,loader:'js'}
  })
}}
const result=await build({entryPoints:[relative('library.js')],globalName:'widget',bundle:true,format:'iife',
  target:'safari16',write:false,minify:true,plugins:[plugin],legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"',__VUE_OPTIONS_API__:'true',__VUE_PROD_DEVTOOLS__:'false',__VUE_PROD_HYDRATION_MISMATCH_DETAILS__:'false'}})
const css = ['book.css',...family.filter(k=>k!=='d'&&k!=='e').map(k=>k+'/style.css'),'d/choices.css','d/cards.css','e/fields.css','e/surfaces.css',
  ...['base','menus','dates','tint'].map(k=>'h/'+k+'/style.css'),'ink.css','fan-fold.css','embed.css'].map(text).join('\n').replaceAll(':root',':host')
const licenses = ['vue','reka-ui','three'].map(pkg=>{
  const dir = resolve(home,'../../node_modules',pkg)
  const path = ['LICENSE','LICENSE.md','LICENSE.txt'].map(f=>join(dir,f)).find(existsSync)
  if(!path) throw Error('Missing license for '+pkg)
  return pkg+'\n'+read(path,'utf8')
}).join('\n')
const code = `(() => {
const __baicaoStyle = ${JSON.stringify(css)}
const base = document.currentScript?.src || location.href
const loading = {}
function __loadAssets(name){
  if (api[name]) return Promise.resolve(api[name])
  return loading[name] ||= new Promise((resolve,reject) => {
    const script = document.createElement('script')
    script.src = new URL(name+'.js',base)
    script.onload = () => resolve(api[name])
    script.onerror = () => { delete loading[name]; reject(Error('无法读取花型 '+name)) }
    document.head.append(script)
  })
}
const __loadFrames=()=>__loadAssets('frames')
const __loadPortraits=()=>__loadAssets('portraits')
const api = window.JingtingHerbarium = {create(options){
  ${result.outputFiles[0].text}
  widget.configure(options)
  return widget
}}
})();
/*${licenses.replaceAll('*/','* /')}*/\n`
mkdirSync(out,{recursive:true})
writeFileSync(join(out,'herbarium.js'),code)
const atlases=['stills.json','a/atlas.json','b/still.json','b/engraved.json'].map(text)
writeFileSync(join(out,'frames.js'),'window.JingtingHerbarium.frames=['+atlases.join(',')+'];\n')
writeFileSync(join(out,'portraits.js'),'window.JingtingHerbarium.portraits='+text('h/tint/portraits.json')+';\n')
const items = makePlates(JSON.parse(text('catalog.json'))).sort(order)
if (items.some(x=>section(x)<0) || new Set(items.map(serial)).size!==items.length) throw Error('检查百草集的分组和编号')
const absent=items.filter(item=>!score[serial(item)]?.length)
if(absent.length)throw Error('缺少组件演示 '+absent.map(serial).join(', '))
const catalog={groups:sections.map(([name])=>name),items:items.map(x=>({
  n:serial(x),root:String(x.parent||x.n).padStart(2,'0'),title:x.title,plant:x.plant,
  note:x.note,group:section(x),key:x.id,type:x.reka||''
}))}
writeFileSync(join(out,'catalog.json'),JSON.stringify(catalog))
console.log('herbarium',items.length,'entries,',Math.round(Buffer.byteLength(code)/1024),'KB before fallback')


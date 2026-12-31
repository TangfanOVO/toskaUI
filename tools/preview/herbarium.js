// Render the actual components at a fixed clock, without recording a user session.
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs'), path=require('node:path')
const root=path.resolve(__dirname,'../..'), assets=path.join(root,'docs/herbarium')
const frames=path.join(root,'preview/_frames/herbarium')
const samples=[1,4,'05b',7,8,105]
const fps=16, duration=8
const still=process.argv.includes('--still')

async function render(){
 fs.mkdirSync(frames,{recursive:true})
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:['--enable-unsafe-swiftshader']})
 try {
   const p=await browser.newPage({viewport:{width:900,height:570},deviceScaleFactor:2})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const start=Date.UTC(2026,3,1,12)
   await p.clock.install({time:start-2000})
   await p.clock.pauseAt(start)
   await p.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <style>
      *{box-sizing:border-box}body{background:#111313;display:grid;grid-template-columns:repeat(3,300px);margin:0;color:#efece7;font:14px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
      article{height:285px;border-bottom:1px solid #2b2b2a;border-right:1px solid #2b2b2a;display:grid;grid-template-rows:236px 1fr}
      section{margin:0 11px;display:grid;grid-template-columns:minmax(0,1fr);align-items:center;--plant-scale:.91}
      footer{display:flex;align-items:baseline;gap:10px;padding:10px 17px;font-size:15px;font-weight:600}
      small{font:13px "Songti SC",serif;color:#bdb7ae}
      i{font:12px ui-monospace,monospace;color:#908f88;margin-left:auto}
    </style><body></body></html>`)
   await p.addScriptTag({path:path.join(assets,'herbarium.js')})
   await p.evaluate(ids=>{
     const garden=JingtingHerbarium.create({night:true,branches:true})
     const slots=ids.map(n=>{
        const x=garden.catalog.find(z=>z.n===n)
        const article=document.createElement('article')
        article.innerHTML=`<section></section><footer>${x.title}<small>${x.plant}</small><i>${String(n).padStart(2,'0')}</i></footer>`
        document.body.append(article)
        const target=article.querySelector('section')
        const item=garden.mount(target,n)
        return {item,el:target.shadowRoot}
     })
     const click=(i,sel,j=0)=>slots[i].el.querySelectorAll(sel)[j].click()
     const colors=['#6B907D','#995962','#CCA16D']
     slots[0].item.set(true)
     slots[5].item.set({colors})
     slots[3].item.set('2')
     window.act=index=>{
       switch(index){
        case 35: case 91: click(0,'.bloom');break
        case 6: click(1,'[role=radio]',2);break
        case 25: case 86: click(2,'.g-action');break
        case 29: click(3,'[role=radio]',0);break
        case 37: click(4,'.number',2);break
        case 46: click(5,'.i-shade',5);break
        case 51: click(1,'[role=radio]',0);break
        case 57: click(3,'[role=radio]',1);break
        case 61: click(4,'.number',3);break
        case 66: click(5,'.i-shade',3);break
        case 80: click(3,'[role=radio]',2);break
        case 87: click(4,'.number',1);break
        case 94: click(1,'[role=radio]',1);break
        case 103: slots[5].item.set({colors});break
       }
     }
   },samples)
   await p.waitForTimeout(120)
   await p.clock.runFor(1800)
   for(let i=0;i<(still?1:duration*fps);i++){
      await p.evaluate(n=>act(n),i)
      await p.clock.runFor(Math.round((i+1)*1000/fps)-Math.round(i*1000/fps))
      await p.screenshot({path:path.join(frames,'f'+String(i).padStart(4,'0')+'.png')})
      if(i%16===0)console.log(i)
   }
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
 if(still)return
 execFileSync('ffmpeg',['-v','error','-y','-framerate',String(fps),'-i',path.join(frames,'f%04d.png'),'-frames:v',String(duration*fps),
   '-filter_complex','scale=900:570:flags=lanczos,split[x][y];[x]palettegen=max_colors=256:stats_mode=full[p];[y][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
   '-loop','0',path.join(root,'preview/herbarium.gif')])
}
render().catch(e=>{console.error(e);process.exitCode=1})

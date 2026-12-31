// Refresh the two most expensive, fixed-camera portraits in 83. The lens
// and sprig remain live. Run with node tools/preview/portraits.js.
const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'../../materials/herbarium/src/h/tint')
async function render(){
  const bundle=buildSync({entryPoints:[path.join(dir,'objects.js')],bundle:true,
    globalName:'studio',write:false,format:'iife'})
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE})
  try{
    const page=await browser.newPage()
    await page.goto('about:blank?rigTest')
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const album=await page.evaluate(async()=>{
      const frames={}
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
      canvas.width=canvas.height=234
      for(const i of [6,7])for(const mono of [false,true])for(const night of [false,true]){
        const img=new Image()
        img.src=studio.portrait(i,{mono,night})
        await img.decode()
        ctx.clearRect(0,0,234,234)
        ctx.drawImage(img,0,0)
        frames[[i,mono,night].join('-')]=canvas.toDataURL('image/webp',.98)
      }
      return frames
    })
    fs.writeFileSync(path.join(dir,'portraits.json'),JSON.stringify(album)+'\n')
    console.log('83 ·',Object.keys(album).length,'portrait frames')
  }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1})

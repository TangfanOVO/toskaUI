// The falling silhouettes ARE the paper. Only their positions and their
// angle change in flight. No second image, colour interpolation or backing.
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>{const a=clamp(x);return a*a*(3-2*a)}
const TAU=Math.PI*2
const noise=n=>{const a=Math.sin(n*113.713+3.15)*23673.73;return a-Math.floor(a)}


// Draw one continuous outline, including the small notch on cherry flowers.
// All dimensions are baked into the path in CSS pixels, once, at birth.
function corolla(r,style,seed){
 const p=new Path2D()
 const [count,throat,lip,split]=[
   [5,.54,.92,0],[5,.56,.86,.16],[8,.53,.82,0],
   [4,.42,.8,0],[6,.49,.62,0],[7,.60,.88,.09]
 ][style]
 const half=Math.PI/count
 for(let i=0;i<count;i++){
   const angle=i*half*2,c=Math.cos(angle),s=Math.sin(angle)
   const at=(x,y)=>[r*(x*c-y*s),r*(x*s+y*c)]
   const x=throat*Math.cos(half),y=throat*Math.sin(half)
   const w=Math.tan(half)*.734*lip
   const h=.92+.08*noise(seed+i*4),a=.055*(noise(seed+3*i)-.5)
   if(!i)p.moveTo(...at(x,-y))
   if(split){
     p.bezierCurveTo(...at(.65,-w),...at(h+.02,-w*.96),...at(h,-w*.31))
     p.quadraticCurveTo(...at(h,-w*.18),...at(h-split,a))
     p.quadraticCurveTo(...at(h+.02,w*.13),...at(h,w*.33))
     p.bezierCurveTo(...at(h-.01,w*.93),...at(.65,w),...at(x,y))
   }else{
     p.bezierCurveTo(...at(.64,-w),...at(h,-w*.92),...at(h,a))
     p.bezierCurveTo(...at(h,w*.86),...at(.67,w),...at(x,y))
   }
 }
 p.closePath()
 return p
}
function petal(r,i){
 const path=new Path2D([
  'M-1 .04 C-.58 -.32 -.25 -.77 .43 -.68 C1.15 -.57 1.02 .39 .49 .58 C-.12 .83 -.66 .38 -1 .04 Z',
  'M-.95 .12 C-.53 -.17 -.1 -.99 .64 -.68 Q.92 -.54 .68 -.16 Q1.1 -.07 .84 .34 C.6 .86 -.35 .73 -.95 .12 Z',
  'M-.99 -.24 Q-.21 -.56 .41 -.35 Q.8 -.21 .98 .23 Q.64 .56 .04 .4 Q-.47 .31 -.99 -.24 Z'
 ][i%3])
 const p=new Path2D()
 p.addPath(path,new DOMMatrix([r,0,0,r,0,0]))
 return p
}

// Each contact is drawn with the very same path as its airborne frame.
function pose(f,air){
 // Faster through the middle of the fall, easing into contact.
 const speed=1-air
 const fall=air*(1+speed*(.37-.88*speed))
 // Loose petals travel in the lee of the nearest flower. Each comes
 // free just before contact, like a small tuft separating in the wind.
 if(f.shelter&&air>0){
   const leader=pose(f.shelter,air)
   const open=ease(air/.36)
   const x=f.x+air*f.drift
   const rise=f.shelter.r*1.1+1
   const offset=Math.max(-.21*(f.y+rise),f.shelter.y-f.y)
   const y=(f.y+open*offset)*(1-fall)-rise*fall
   return {x:x+(leader.x-x)*open,y,
     angle:f.turn+air*f.spin}
 }
 const sway=air*(f.drift+f.r*.26*Math.sin(air*4.6+f.phase))
 return {x:f.x+sway,y:f.y-(f.y+f.r*1.1+1)*fall,
   angle:f.turn+air*(f.spin+.23*Math.sin(f.phase+4*air))}
}
function draw(ctx,path,x,y,angle,light,depth=0){
 ctx.save()
 // Only a lifted silhouette casts a shadow. Leave its paper colour and
 // opacity alone. Canvas shadow lengths are in backing-store pixels.
 if(light&&depth>.005){
   const {ratio,night}=light
   const a=ease(depth/.42)*(night?.48:.15)
   ctx.shadowColor=night?'rgba(0,0,0,'+a+')':'rgba(42,37,46,'+a+')'
   ctx.shadowOffsetX=ratio*depth*.75
   ctx.shadowOffsetY=ratio*(.45+depth*2.3)
   ctx.shadowBlur=ratio*(1.5+depth*4.5)
 }
 ctx.translate(x,y)
 ctx.rotate(angle)
 ctx.fill(path)
 ctx.restore()
}
function place(ctx,f,air=0,light){
 const {x,y,angle}=pose(f,air)
 draw(ctx,f.path,x,y,angle,light,f.style<6?air:0)
}

// For adjacent blossoms try a few launch times. Prefer the flight
// with a little daylight around the petals, keeping contacts fixed.
function separate(f,flying,distance,w){
 let best=Infinity
 for(const pace of [.142,.113,.173,.092,.197]){
   const span=Math.min(f.land-.25,.031+pace*distance)
   let cost=.09*Math.abs(pace-.142)
   for(const air of [.65,.42,.22]){
     const a=pose(f,air),t=f.land-span*air
     cost+=.4*clamp(1-Math.min(a.x,w-a.x)/f.r)
     for(let i=flying.length-1;i>=0;i--){
       const b=flying[i]
       if(b.land<t)break
       const u=(b.land-t)/b.flight
       if(u>1)continue
       const p=pose(b,u)
       cost+=clamp(1-((a.x-p.x)**2+(a.y-p.y)**2)/(f.r+b.r+4)**2)
     }
     if(cost>=best)break
   }
   if(cost<best){f.flight=span;best=cost}
 }
}

function scatter(w,h,kind){
 const unit=Math.min(kind==='calendar'?56:Math.min(57,Math.max(28,w/5)), Math.max(22,h*.32))
 const cols=Math.ceil(w/unit),rows=Math.ceil(h/(.84*unit))
 const dx=w/cols,dy=h/rows,base=Math.max(dx,dy)
 const flakes=[]
 // Read each silhouette in its final orientation, never a substitute
 // disk or bounding box. These samples plan contact and ink timing only.
 const side=Math.ceil(2.2*base+8),tile=document.createElement('canvas')
 tile.width=tile.height=side
 const ctx=tile.getContext('2d',{willReadFrequently:true})
 const covered=new Uint8Array(w*h)
 function add(x,y,r,style,lead=0){
   const seed=flakes.length*37+119, n=i=>noise(seed+i)
   const level=clamp(1-y/h)
   const rank=lead?lead-4:level+.038*Math.sin(5.4*x/w+3*level)+.105*(n(1)-.5)
   const f={x,y,r,style,rank,turn:lead===1?Math.PI/2:n(2)*TAU,phase:n(3)*TAU,
     drift:base*(.38*Math.sin(4*level+1)+(n(4)-.5)*(kind==='wind'?2.6:.84)),spin:(n(5)-.5)*1.17,
     path:style<6?corolla(r,style,seed):petal(r,style-6)}
   if(lead)f.drift*=.27
   const left=Math.floor(x-r-1),top=Math.floor(y-r-1)
   const d=Math.ceil(2*r+3)
   ctx.clearRect(0,0,d,d)
   ctx.save();ctx.translate(-left,-top);place(ctx,f);ctx.restore()
   const a=ctx.getImageData(0,0,d,d).data
   const cells=new Int32Array(d*d)
   let count=0
   for(let j=Math.max(0,-top);j<Math.min(d,h-top);j++)
    for(let i=Math.max(0,-left);i<Math.min(d,w-left);i++){
     const t=(j*d+i)*4+3
     // Leave a subpixel margin on the outline so joins are solid even
     // when the display uses a different pixel ratio than the simulation.
     if(a[t]!==255||a[t-4]<240||a[t+4]<240||a[t-d*4]<240||a[t+d*4]<240)continue
     const key=(top+j)*w+left+i
     covered[key]=1;cells[count++]=key
    }
   f.cells=cells.subarray(0,count)
   if(count)flakes.push(f)
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=(i+cols*j)*13+51,n=k=>noise(a+k)
   const x=(i+.5+(j%2?.17:-.17)+.18*(n(1)-.5))*dx
   // Three seed flowers take separate lanes. Leave the central one
   // room to turn before the second and third enter from either side.
   const lead=j?0:[.45,.79,.16].findIndex(v=>i===Math.floor(cols*v))+1
   const r=base*(.677+.082*n(3))
   if(lead)add([0,.45,.794,.175][lead]*w,h-.71*r,r,[0,0,1,2][lead],lead)
   else add(x,h-(j+.45+.32*(n(2)-.5))*dy,r,Math.floor(n(4)*6))
 }
 const blossoms=flakes.slice()
 // Aim each petal into the next remaining seam on this scan line.
 for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){
   if(covered[y*w+x])continue
   const r=Math.max(7,base*(.42+.075*noise(x*19+y)))
   let end=x+1
   while(end<w&&end<x+r*.86&&!covered[y*w+end])end++
   add((x+end)/2,y+.5-Math.min(y,r*.19),r,6+flakes.length%2)
   if(!covered[y*w+x])add(x+.5,y+.5,r*.74,8)
 }
 // Group the loose petals around their closest corolla. Stagger the
 // groups by their contact area, with no extra shower over the sheet.
 for(const f of flakes){
   if(f.style<6)continue
   let best=Infinity
   for(const b of blossoms){
     if(b.rank<0)continue
     const d=(b.x-f.x)**2+(b.y-f.y)**2
     if(d<best){best=d;f.shelter=b}
   }
   if(f.shelter)f.rank=f.shelter.rank+.00001
 }
 // A flake can only stop against the floor or another landed flake.
 // Postpone unsupported pieces until a neighbour has landed.
 const pending=flakes.slice().sort((a,b)=>a.rank-b.rank)
 covered.fill(0)
 const floor=w*(h-1)
 let area=0,edge=w*h
 const stack=[],flying=[]
 for(let i=0;i<flakes.length;i++){
   let at=pending.findIndex(f=>f.cells.some(key=>key>=floor||covered[key]))
   // A narrow seam may only touch the pixel just underneath it.
   if(at<0)at=pending.findIndex(f=>f.cells.some(key=>covered[key+w]))
   if(at<0)break
   const f=pending.splice(at,1)[0]
   const p=area/(w*h)
   const before=area
   for(let j=0;j<f.cells.length;j++){
     const key=f.cells[j]
     if(!covered[key]){covered[key]=1;area++}
   }
   while(edge>0&&covered[edge-1])edge--
   f.edge=edge
   if(area===before)continue
   stack.push(f)
   const start=stack.length-1
   // Move in a loose prelude, then fill from the bottom. Count the
   // actual new area, so a group of seam petals never stalls the fall.
   if(start<3){
     f.land=[.318,.378,.429][start]
     f.flight=f.land-[.004,.084,.16][start]
   }else{
     const distance=clamp((f.y+f.r)/(h+f.r))
     const prev=stack[start-1]
     const together=f.shelter&&prev.land===f.shelter.land
     f.land=together?prev.land:Math.max(prev.land,.382+.496*p)
     if(together)f.flight=f.shelter.flight
     else{
       f.shelter=null
       f.flight=.028+(.122+.034*noise(i+3))*distance
       if(f.style<6)separate(f,flying,distance,w)
     }
   }
   if(f.style<6)flying.push(f)
 }
 // Never retain the per-pixel planning arrays, including on shelter references.
 for(const f of flakes)f.cells=null
 return stack
}

// A close releases the exact poses last drawn, including airborne petals.
// The next opening can start a fresh shower without reversing these paths.
function release(flakes,t,m,w,h,kind,extra){
 // Inline calendars collapse at the tail. Allow one more frame for
 // the last silhouette to clear the bottom before unmounting.
 const duration=m.closeMs*(kind==='calendar'?.84:1)-28
 // Let two high blossoms cross the last gap individually. They belong
 // to the original sheet, so a mid-flight close cannot summon new ones.
 const high=flakes.filter(f=>f.style<6&&f.y<h*.4&&f.x>f.r&&f.x<w-f.r)
 const last=[.26,.72].map(x=>high.reduce((near,f)=>
   !near||Math.abs(f.x-w*x)+f.y<Math.abs(near.x-w*x)+near.y?f:near,null))
 const pieces=[]
 for(const f of flakes){
   if(t<f.land-f.flight)continue
   const air=Math.max(0,(f.land-t)/f.flight)
   const {x,y,angle}=pose(f,air)
   const a=noise(f.phase*11),b=noise(f.phase*13),c=noise(f.phase*17)
   const lift=clamp(1-y/h)
   const loose=air>0
   const distance=h+extra-y+f.r*1.22+3
   const gust=.57*x/w+.43*(.5+.5*Math.sin(4.2*lift-3.3*x/w))
   const trailing=loose?-1:last.indexOf(f)
   const delay=loose?0:.03+.09*lift+.236*gust+.065*a+(extra?.05*(1-b):0)
   const flight=loose?.145+.2*b:trailing>=0?.988-.098*trailing-delay:
     Math.min(.782-delay,(.221+.273*b*b+(f.style>=6?.066:0))*Math.sqrt(distance/(h+extra+f.r*1.16))+.047)
   pieces.push({blossom:f.style<6,air,x,y,angle,path:f.path,r:f.r,phase:f.phase,loose,distance,
     start:m.time+duration*delay,span:duration*flight,
     drift:(c-.5)*Math.min(extra?149:85,w*(extra?.48:.33))+f.r*(gust-.66)*1.53,spin:(a-.5)*2.55})
 }
 return pieces
}

function descend(ctx,p,time,w,gutter,light){
 const u=clamp((time-p.start)/p.span)
 const fall=p.loose?u*(.84+.16*u):u*(.18+.82*u)
 const bend=Math.sin(u*Math.PI)
 const sway=fall*p.drift+bend*p.r*.58*Math.sin(p.phase+u*3)
 // Keep the exit below even on a phone with very little side clearance.
 const room=Math.max(0,(sway<0?p.x:w-p.x)+gutter-p.r)
 const x=p.x+(room?room*Math.tanh(sway/room):0)
 const depth=p.blossom?clamp((1-u)*p.air+.75*bend):0
 draw(ctx,p.path,x,p.y+fall*p.distance,p.angle+p.spin*fall+.36*bend*Math.sin(p.phase+3*u),light,depth)
 return u<1
}

// The silhouettes depend on the paper size, not on the text, ink or
// animation clock. Keep a bounded set of immutable contact plans. In-flight
// and departing positions remain local even for two simultaneous previews.
const plans=new Map()
function plan(w,h,kind){
 const key=kind+':'+w+'x'+h
 let stack=plans.get(key)
 if(stack)plans.delete(key)
 else stack=scatter(w,h,kind)
 if(plans.size>=8)plans.delete(plans.keys().next().value)
 plans.set(key,stack)
 return stack
}

export function snowfall(w,h,kind,bands){
 const flakes=plan(w,h,kind)
 const ink=bands.map((bottom,i)=>({top:i?bands[i-1]:0,bottom,when:Infinity}))
 let row=ink.length-1
 for(const f of flakes){
   while(row>=0&&ink[row].top*w>=f.edge)ink[row--].when=f.land
 }
 let departing=[],previous=0,wasOpen=false,stopped=0,oldInk=0
 function paint(ctx,t,night,color,m,trail=0,gutter=0){
   const open=!m||m.open
   if(m&&wasOpen&&!open){
     departing.push(...release(flakes,previous,m,w,h,kind,trail))
     stopped=m.time
     oldInk=previous
   }
   ctx.clearRect(-gutter,0,w+2*gutter,h+trail)
   ctx.fillStyle=color
   const light={ratio:ctx.canvas.width/(w+2*gutter),night}
   if(departing.length)departing=departing.filter(p=>descend(ctx,p,m.time,w,gutter,light))
   if(open&&trail){
     ctx.save();ctx.beginPath();ctx.roundRect(0,0,w,h,kind==='dialog'?16:8);ctx.clip()
   }
   if(open)for(const f of flakes){
     if(t<f.land-f.flight)continue
     place(ctx,f,Math.max(0,(f.land-t)/f.flight),light)
   }
   if(open&&trail)ctx.restore()
   previous=t
   wasOpen=open
   const stops=[]
   let y=h
   for(const band of ink){
     const alpha=v=>Number.isFinite(band.when)?ease((v-band.when)/Math.min(.108,1-band.when)):0
     const linger=oldInk&&m?alpha(oldInk)*(1-ease((m.time-stopped)/m.closeMs/.147)):0
     const a=Math.max(linger,open?alpha(t):0)
     if(a>.012)y=Math.min(y,band.top)
     stops.push('rgba(0,0,0,'+a.toFixed(3)+') '+band.top+'px '+band.bottom+'px')
   }
   if(stops.length===1)stops.push(stops[0].split(' ')[0])
   return {cut:'inset('+y+'px 0 0 0)',mask:'linear-gradient(to bottom,'+stops.join(',')+')'}
 }
 return {w,h,paint,leaving:()=>departing.length>0}
}


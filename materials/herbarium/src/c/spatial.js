import {Rig} from '../stage.js'
import {season} from './season.js'
import {wild} from './wild.js'
import {herbs} from './herbs.js'
export class Stage extends Rig{
 draw(ctx,n,s){
  const fn=n===4||n===11||n>=15?season:n===10||n>=12?wild:herbs
  ctx.lineCap=ctx.lineJoin='round'
  this.begin()
  ctx.save()
  try{fn(ctx,n,s,this)}finally{ctx.restore()}
  this.finish(ctx,s)
 }
}

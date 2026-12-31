import * as menus from './menus/data.js'
import * as dates from './dates/data.js'
import * as tint from './tint/data.js'
import * as base from './base/data.js'
export const area=id=>id==='51a'||(+id>=77&&+id<=82)?'menus':id==='86'||(+id>=90&&+id<99)?'dates':+id>=83&&+id<=89?'tint':'base'
const sources={menus,dates,tint,base}
export const initial=id=>sources[area(id)].initial(id)
export const validate=(id,v)=>sources[area(id)].validate(id,v)

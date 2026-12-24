// Interlock is used by the public header and option 02. Keep the original
// Parallax artwork for option 01 and the lettering shared by all versions.
import { classic, creative, productions, lettering } from '../parallax/wordmark.mjs'
import { catalog } from '../parallax/pitch.mjs'
import { move, standalone } from '../initial/lettering.mjs'
import { studies as tilted } from '../initial/tilt.mjs'
import { studies as panels } from './panels.mjs'
import assert from 'node:assert/strict'

const m3=catalog.groups.flatMap(group=>group.items).find(item=>item.id==='M3')
assert.equal(catalog.lettering,lettering)
assert.equal(m3.trim,119)
const common=(offset)=>move(creative+productions,offset)
export const home={id:'P1',name:'Parallax',height:290,width:1882,d:move(classic,0)+common(402)}
export const interlock={id:'M3',name:'Interlock',height:290,width:1763,d:move(m3.d,-59.5)+common(283)}
const all=[home,interlock,...tilted,...panels]
export const get=id=>all.find(x=>x.id===id)
export function svg(item,color='#290f1f'){
  return standalone(item,'Creative Productions — '+item.name,color)
}

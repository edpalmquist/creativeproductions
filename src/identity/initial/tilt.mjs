import { buildC } from './strokes.mjs'
import { creative, productions } from '../parallax/wordmark.mjs'

const rest=creative.slice(creative.indexOf('M220.88'))+productions
const slant={angle:23.75,tip:'parallel',rise:0}
const straight={angle:16,tip:'square',rise:0}
const rising={angle:23.75,tip:'parallel',rise:8}
export const studies=[
  ['T1','Flush','A 23.75° turn sets the left stroke flat on the baseline. Both arms meet it edge to edge.',slant,0],
  ['T2','Fine cut','A narrow cut echoes the angle inside the A and keeps the three strokes visible.',slant,10],
  ['T3','Square ends','A gentler 16° lean pairs with two square ends.',straight,0],
  ['T4','Square split','The cut follows the 16° lean. Both ends run parallel to the upright of the R.',straight,10],
  ['T5','Rising arms','Both arms rise at 8° from a flat base.',rising,0],
  ['T6','Rising split','The 8° rise carries through both arms. A diagonal cut reveals the three strokes.',rising,10]
].map(([id,name,note,settings,space])=>{
  const params={...settings,space}
  return {id,name,note,params,width:1480,height:290,d:buildC(params)+rest}
})

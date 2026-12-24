// Each C occupies the original letter's space. Every coordinate from R to
// the end of Productions is unchanged. No second mark or second C is drawn.
import { classic, creative, productions } from '../parallax/wordmark.mjs'
import assert from 'node:assert/strict'

export const slope = 45.5 / 103.43
export const n = x => +x.toFixed(3)
export const xy = (x,y) => n(x)+' '+n(y)
const [c, ...remaining] = creative.match(/M[^Z]*Z/g)
export const sourceC = c
const reative = remaining.join('')
assert.equal(c+reative,creative)
assert.ok(reative.startsWith('M220.88 167.24'))

export function mapPath(d, point) {
  // Expand the H and V shortcuts on the original panels before mapping.
  let sx,sy,x,y,op
  const steps = d.match(/[MLVHQZC]|-?[\d.]+/g)
  const out = []
  for (let i=0; i<steps.length;) {
    const num = () => Number(steps[i++])
    if (/^[A-Z]$/.test(steps[i])) op = steps[i++]
    if (op==='Z') {
      x=sx; y=sy; out.push('Z')
      continue
    }
    const pairs=[]
    if (op==='V') pairs.push([x,num()])
    else if (op==='H') pairs.push([num(),y])
    else for (let j=0;j<(op==='Q'?2:op==='C'?3:1);j++) pairs.push([num(),num()])
    x=pairs.at(-1)[0]; y=pairs.at(-1)[1]
    out.push((op==='V'||op==='H'?'L':op)+pairs.map(p=>xy(...point(...p))).join(' '))
    if (op==='M') { sx=x; sy=y; op='L' }
  }
  return out.join('')
}
export const move = (d, dx, dy=0, scale=1) => mapPath(d,(x,y)=>[x*scale+dx,y*scale+dy])
export function lockup(d) {
  const initial = move(d,1)
  assert.ok(!/NaN|undefined/.test(initial))
  return { width:1480, height:290, d:initial+reative+productions }
}
export function standalone(logo,title='Creative Productions',fill='#290f1f') {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+logo.width+' '+logo.height+'" role="img"><title>'+title+'</title><path fill="'+fill+'" fill-rule="evenodd" d="'+logo.d+'"/></svg>'
}

// All panel studies use the same corners as the homepage mark.
export const plates=move(classic,0).match(/M[^Z]+Z/g).map(segment=>
  [...segment.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(m=>m.slice(1).map(Number)))

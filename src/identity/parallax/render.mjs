import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')

// The standalone proof and deployed page share artwork and controls.
// The caller supplies either inline media or the site's existing asset URLs.
export function renderBoard(catalog, home, font) {
  const pitch=catalog.round==='08'
  const interlocked = catalog.round === '06' || catalog.round === '07'
  const css = '@font-face{font-family:"DM Sans";font-weight:100 1000;src:url("'+font+'") format("woff2");font-display:swap}\n'+read('board.css')
  const reference=catalog.originals[1].id
  const edition=pitch?'Interlock':catalog.round==='07'?'Curiosity':interlocked?'Interlock':'Reverse Angle'
  const controls=catalog.tune?
    read(interlocked||pitch?'interlock.mjs':'pairs.mjs').replaceAll('export ','')+'\n'+
    (pitch?read('refinement.mjs').replace(/^import .*$/m,'').replaceAll('export ','')+read('pitch.js'):interlocked?read('motion.js'):'')+read('adjust.js'):''
  const shell=catalog.tune?read('board.html')
   .replaceAll('Mark studies 04',edition+' · '+catalog.round)
   .replaceAll('Mark studies &nbsp; 04',edition+' &nbsp; '+catalog.round)
   .replaceAll('Open Edge',reference).replaceAll('data-switch="02"','data-switch="'+reference+'"')
   .replaceAll('Type notes','Construction').replace('Close type notes','Close construction')
   :read('board.html')
  const extras=catalog.tune?read('adjust.css').replace('Parallax / 05','Parallax / '+catalog.round)+(interlocked?read('motion.css'):''):''
  const extraCss=pitch?read('pitch.css'):catalog.round==='07'?read('questions.css'):''
  return shell.replace('/*styles*/',()=>css+extras+extraCss)
   .replace('id="data" type="application/json">',()=> 'id="data" type="application/json">'+JSON.stringify({...catalog,home}).replaceAll('<','\\u003c'))
   .replace('/*board*/',()=>read('board.js').replace('/*pair-tools*/',()=>controls))
}

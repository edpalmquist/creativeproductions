import {readFileSync} from 'node:fs'
import {selections,title} from './selection.mjs'
import {initials,source} from './panels.mjs'
import {get} from './art.mjs'

const file=where=>readFileSync(new URL(where,import.meta.url),'utf8')
const icons={
  reverse:'<circle cx="12" cy="12" r="9.5"/><path fill="currentColor" stroke="none" d="M12 2.5a9.5 9.5 0 1 0 0 19Z"/>',
  left:'<path d="M20 12H4M11 5L4 12L11 19"/>',
  right:'<path d="M4 12H20M13 5L20 12L13 19"/>',
}
const icon=name=>`<svg aria-hidden="true" class="icon ${name}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[name]}</svg>`
const logo=({id,width,height})=>`<svg class="logo" viewBox="0 0 ${width} ${height}" aria-hidden="true" fill="currentColor"><use href="#art-${id}"/></svg>`
const reverse=id=>`<button id="${id}" data-reverse aria-label="Reverse colors" title="Reverse colors" aria-pressed="false">${icon('reverse')}<span>Reverse</span></button>`
const tile=item=>`
  <button class="tile sample" data-open="${item.id}" aria-label="View logo ${item.id}" aria-haspopup="dialog">
    <span class="ref">${item.id}</span>${logo(item)}
  </button>`
const panelArt=({width,height,d})=>`<svg viewBox="0 0 ${width} ${height}" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`
const splits=selections.filter(s=>['T4','F6'].includes(s.code))
const splitArt=item=>panelArt({width:initials.find(c=>c.code===item.code)?.width??205,height:176,d:item.d.match(/M[^Z]+Z/g).slice(0,3).join('')})
const splitPair=`<div class="formation splits" role="group" aria-label="Compare logos ${splits.map(s=>s.id).join(' and ')}" hidden>
  ${splits.map(item=>`<button type="button" data-split="${item.id}" aria-label="Compare logo ${item.id}" aria-pressed="false">${splitArt(item)}<span class="ref">${item.id}</span></button>`).join('')}
</div>`
const formation=initials.filter(c=>c.from!=='T4'&&!selections.find(item=>item.code===c.code).lead).map(c=>{
  const {id}=selections.find(item=>item.code===c.code)
  const from=initials.find(mark=>mark.code===c.from)??source
  return `<div class="formation" role="img" aria-label="The three panels form the C" data-formation="${id}" hidden>${panelArt(from)}${icon('right')}${panelArt(c)}</div>`
}).join('')
// Compare the same C against an upright and then a fitted R. Stop at the
// end of the R counter so no neighboring E is clipped into either view.
const pair=d=>panelArt({width:424,height:176,d:d.match(/M[^Z]+Z/g).slice(0,7).join('')})
const pairs=selections.filter(s=>s.lead).map(c=>`<div class="formation pair" role="img" aria-label="The same C beside an upright R and a fitted R" data-formation="${c.id}" hidden>${pair(get(c.code).d)}${icon('right')}${pair(c.d)}</div>`).join('')
const shots=[
  ['puppy','Puppy Bowl','A puppy carrying a television remote down a hallway.'],
  ['landing','Brother vs. Brother','A man in a suit lands in a warehouse.'],
  ['moat','Moat','An alligator crosses a sunny lawn.']
]

// The portable proof and the hosted board share the exact drawings and controls.
export function renderBoard({head,fonts,still}) {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#290f1f">
<meta name="robots" content="noindex,nofollow">
<title>${title}</title>
${head}
<style>
${fonts}
${file('selection.css')}
</style></head>
<body>
<svg width="0" height="0" class="source" aria-hidden="true"><defs>
${selections.map(({id,d})=>'<path id="art-'+id+'" d="'+d+'" fill-rule="evenodd"/>').join('\n')}
</defs></svg>
<main>
  <header>
    <h1>Logo directions</h1>
    ${reverse('reverse')}
  </header>
  <section class="grid" aria-label="Creative Productions logo directions">
    ${selections.map(tile).join('')}
  </section>
</main>
<dialog aria-labelledby="selected">
  <div class="detail">
    <div class="control">
      <button id="back">${icon('left')} Back</button>
      <h2 id="selected" class="ref" aria-live="polite"></h2>
      ${reverse('detail-reverse')}
    </div>
    <div class="exhibit">
      <div id="large">${logo(selections[0])}</div>
      <div class="explanation">
        ${formation}
        ${splitPair}
        ${pairs}
        <p id="detail-note"></p>
      </div>
    </div>
    <figure class="scene">
      <figcaption>
        <span>Homepage preview</span>
        <div class="frames" role="group" aria-label="Choose a reel still">
          ${shots.map(([,name],i)=>`<button data-frame="${i}" aria-label="${name}" title="${name}" aria-pressed="${i===0}"></button>`).join('')}
        </div>
      </figcaption>
      <div class="frame">
        ${shots.map(([file,,alt],i)=>`<img ${still(file,i)} class="${file}" alt="${alt}" width="3840" height="2160"${i?' hidden':''}>`).join('')}
        <div class="sample-header" aria-hidden="true">${logo(selections[0])}<span>About</span><span>Contact</span></div>
      </div>
    </figure>
    <div class="end">
      <span id="position" aria-live="polite"></span>
      <div>
        <button id="prev" aria-label="Previous logo">${icon('left')}</button>
        <button id="next" aria-label="Next logo">${icon('right')}</button>
      </div>
    </div>
  </div>
</dialog>
<script>
const studies=${JSON.stringify(selections.map(({id,note,width,height})=>({id,note,width,height})))}
${file('review.js')}
</script>
</body></html>`
}
export function renderLogoReview({text,display}) {
  return renderBoard({
    head: `<meta name="description" content="Compare nine logo directions for Creative Productions and see how each looks on screen.">
<meta property="og:title" content="Creative Productions — Logo directions">
<meta property="og:description" content="Nine options. Select a logo to see it on the homepage.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://creativeproductions.netlify.app/logo/">
<meta property="og:image" content="https://creativeproductions.netlify.app/logo/directions.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Nine Creative Productions logos in a three-by-three grid on plum.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${text}" as="font" type="font/woff2" crossorigin>`,
    fonts: `@font-face{font-family:DM;font-weight:100 1000;font-display:swap;src:url("${text}") format("woff2")}
@font-face{font-family:Barlow;font-weight:400;font-display:swap;src:url("${display}") format("woff2")}`,
    still: (name,i)=>`src="/branding/${name}-small.webp" srcset="/branding/${name}-small.webp 1280w, /branding/${name}.webp 3840w" sizes="(max-width:1687px) 92vw, 1552px" ${i?'loading="lazy"':'fetchpriority="low"'}`
  })
}

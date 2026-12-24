import {readFileSync} from 'node:fs'
import {selections,title} from './selection.mjs'

const styles=readFileSync(new URL('./selection.css',import.meta.url),'utf8')
const reverse=`<button id="reverse" aria-label="Reverse colors" title="Reverse colors" aria-pressed="false">
  <svg aria-hidden="true" class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" fill="none">
    <circle cx="12" cy="12" r="9.5"/><path fill="currentColor" stroke="none" d="M12 2.5a9.5 9.5 0 1 0 0 19Z"/>
  </svg><span>Reverse</span>
</button>`

const tile=({id,width,height})=>`
  <button class="tile" data-open="${id}" aria-label="View logo ${id}" aria-haspopup="dialog">
    <span class="ref">${id}</span>
    <svg class="logo" viewBox="0 0 ${width} ${height}" aria-hidden="true" fill="currentColor"><use href="#art-${id}"/></svg>
  </button>`

export function renderLogoReview({text,stylesheet,preview,script}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#290f1f">
<meta name="robots" content="noindex,nofollow">
<title>${title}</title>
<meta name="description" content="Compare nine logo directions for Creative Productions and preview each one on the homepage reel.">
<meta property="og:title" content="Creative Productions — Logo directions">
<meta property="og:description" content="Select a logo to see it over the full-screen reel.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://creativeproductions.netlify.app/logo/">
<meta property="og:image" content="https://creativeproductions.netlify.app/logo/directions.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Nine Creative Productions logos in a three-by-three grid on plum.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${text}" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/ism4trt.css">
<link rel="stylesheet" href="${stylesheet}">
<style>${styles}</style>
</head>
<body>
<svg width="0" height="0" class="source" aria-hidden="true"><defs>
${selections.map(({id,d})=>'<path id="art-'+id+'" d="'+d+'" fill-rule="evenodd"/>').join('\n')}
</defs></svg>
<main class="directions">
  <div class="toolbar">
    <h1>Logo directions</h1>
    ${reverse}
  </div>
  <section class="grid" aria-label="Creative Productions logo directions">
    ${selections.map(tile).join('')}
  </section>
</main>
${preview}
<script type="module">${script}</script>
</body></html>`
}

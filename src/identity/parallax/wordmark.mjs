// The mark keeps its original 334 × 290 box, 68 units of space before the type,
// and the same two untouched paths for the lettering in every combination.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export const root = fileURLToPath(new URL('../../../', import.meta.url))
const original = readFileSync(root+'site/parallax.svg', 'utf8')
export const [classic, creative, productions] = Array.from(original.matchAll(/<path d="([^"]+)"/g), m=>m[1])
export const lettering = original.slice(original.indexOf('<g '),original.indexOf('</svg>'))

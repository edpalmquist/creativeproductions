import {catalog as previous} from './questions.mjs'
import {refinement} from './refinement.mjs'

const seed=[45,48,19,262,38,11,0]
const study=(id,name,settings,idea,detail)=>({
  id,name,settings,idea,detail,...refinement(settings)
})
const groups=[
 {title:'Reach',intro:'Watch where the lower arm of the C ends and where the upper arm of the P begins.',items:[
  study('M1','T2 original',seed,
    'The two inner arms reach 45 units past the outer tips.',
    'The starting point. The long inner arms draw an S through the center. The uprights are 53 units wide and the diagonals measure just under 46.'),
  study('M2','Even weight',[45,48,19,262,38,11,1],
    'The same long reach, with one stroke width for both letters.',
    'Both letters now measure 48 units across every straight stroke. The 45-unit offset keeps the long sweep of the original.'),
  study('M3','Half step',[23,48,19,262,38,11,1],
    'Half the overhang leaves a little more of each letter visible.',
    'The two outer tips reach farther into the weave. The offset drops from 45 to 23 units, with the same 48-unit strokes and 19-unit gap as M2.')
 ]},
 {title:'Details',intro:'Compare aligned ends, more space between the letters and a heavier silhouette.',items:[
  study('N1','Flush',[0,48,19,262,38,11,1],
    'Each pair of tips lines up vertically. The P sits farther left.',
    'The top and bottom of each letter reach exactly as far. The lower end of the P falls beneath its top tip and the central diagonal stays long.'),
  study('N2','Open',[28,45,22,262,42,11,1],
    'A wider gap separates the letters at small sizes.',
    'The strokes narrow to 45 units and the gap opens to 22. A slightly longer stem helps the P stand apart from the C.'),
  study('N3','Bold',[26,52,16,262,34,12,1],
    'Heavier strokes and a shorter stem bring the two forms closer.',
    'A 52-unit stroke sits close to the weight of the original uprights. The tighter gap and softer corners give the mark a denser silhouette.')
 ]}
]
export const catalog={round:'08',tune:true,seed,groups,lettering:previous.lettering,
 originals:[previous.originals[0],groups[0].items[0]]}

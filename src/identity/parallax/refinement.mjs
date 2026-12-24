import {interlock} from './interlock.mjs'

// Hold the outer width and horizontal center of the weave fixed as the
// tips move. Each pair of ends travels half the change in offset.
export const fineFields=[
 ['Arm offset',0,60,45],['Stroke width',41,56,48],['Gap',14,25,19],
 ['Overall width',246,284,262],['Stem length',20,52,38],['Corner radius',7,15,11]
]
export function refinement([offset,weight,gap,width,leg,tip,uniform=1]){
 const slope=4/9
 const spine=uniform?weight:53
 const rail=uniform?weight*Math.hypot(1,slope):50
 const span=width-spine-gap
 return interlock({span,gap,reach:offset,leg,tip,spine,rail,slope,
                   round:18+tip*2,bend:tip+7,dot:false})
}

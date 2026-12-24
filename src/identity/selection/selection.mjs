import {get} from './art.mjs'
import {letteringOptions} from './lettering.mjs'
export const title='Creative Productions - Logo directions'
const choices=[
  // Separate marks.
  ['P1','Parallax','Three panels grow from left to right, like the beam from a projector.'],
  ['M3','Interlock','The C and P fit together to suggest a question mark. It starts with “What if?”'],
  ['P2','Parallax C','Centered cuts open a third of the middle panel and a fifth of the largest. The name stays intact.'],
  // Horizontal arms.
  ['F2','Stack','Three whole panels form the C. The shortest one connects the two longer arms.'],
  ['F6','Even Split','Both arms of the C end on the same diagonal. The R follows that line.'],
  ['T4','Square Split','One panel leans forward. The other two form the arms of a square C.'],
  // Three columns.
  ['F3','Tilt','The panels lean forward and sit on the same baseline as the R. A narrow cut opens the C.','C'],
  ['F5','Step','The opening narrows from a third of the middle panel to a fifth of the last one.','C'],
  ['F4','Rise','Three equal columns lean forward. The R follows the last column.','A']
]
// Present only the nine selected drawings. Retain the other lettering
// treatments in the working files with their original reference IDs.
export const drawings=[]
export const selections=choices.map(([code,name,note,lead],i)=>{
  const form=get(code)
  const id=String(i+1).padStart(2,'0')
  const base={id,code,name,note,width:form.width,height:form.height,d:form.d}
  const options=letteringOptions(form)
  if (!options.length) {
    drawings.push({...base,number:id})
    return base
  }
  const variants=options.map(({key,label,d,note:styleNote})=>({
    ...base,id:id+key,number:id,label,d,note:styleNote
  }))
  drawings.push(...variants)
  const chosen=variants.find(v=>v.id===id+lead)
  return {...base,d:chosen.d,lead:chosen.id}
})
export const overview=selections.map(s=>s.lead??s.id)
export const comparison=drawings.filter(item=>item.label)

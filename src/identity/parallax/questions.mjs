import {catalog as previous} from './weave.mjs'
import {interlock} from './interlock.mjs'
import {cloudMark} from './clouds.mjs'

// This is the same six-slider drawing as T1. Use a permanent ID because
// browsers allocate their own T numbers for custom shortlist entries.
const seed = [190,18,55,50,38,8]
const [span,gap,reach,footHeight,leg,tip]=seed
const options={span,gap,reach,footHeight,leg,tip,round:18+tip*2,bend:tip+7}
const start=interlock(options)
const originals=[
 previous.originals[0],
 {id:'K0', name:'Starting point', ...start, dot:true, alternate:'K1',
  detail:'Two interlocking letters form a question mark. The small sloping dot matches the width of the C’s spine.'},
 previous.originals[1],
]
const alternates=[]
function study(id,name,dot,shape,idea,detail){
 const alternate=id==='K1'?'K0':id+'B'
 if(alternate!=='K0')alternates.push({
   id:alternate,name,dot:!dot,alternate:id,base:id,detail,...shape(!dot)
 })
 return {id,name,dot,alternate,idea,detail,...shape(dot)}
}
const plain=align=>dot=>interlock({...options,dot,align})
const cloud=style=>dot=>cloudMark(start,style,dot)
const groups=[
 {title:'Form',intro:'How much of the question mark lives in the dot, and how much in the two letters?',items:[
  study('K1','No dot',false,plain('offset'),
   'The stem of the P ends in a clean diagonal.',
   'The two letters keep their original proportions. With the dot removed, the interlock fills the height of the wordmark.'),
  study('K2','Equal arms',true,plain('short'),
   'The two arms of each letter end on the same vertical line.',
   'Both arms of the C stop at 135 units. The two arms of the P mirror that length. The narrow overlap opens up the center.'),
  study('K3','Halfway',false,plain('middle'),
   'The long and short arms meet halfway, keeping more of the S in the center.',
   'The four arms share a length of 162½ units. Moving both ends halfway keeps the letters interlocked and gives the center a more pronounced S.'),
 ]},
 {title:'Clouds',intro:'Soft outer curves suggest a thought bubble. The diagonal cut still runs through the center.',items:[
  study('L1','Cloud C',true,cloud('left'),
   'The outside of the C swells into a cloud. The P keeps its straight edge.',
   'Four soft curves trace the C. The inner opening, the entire P and the slanted foot follow the starting design.'),
  study('L2','Twin clouds',true,cloud('both'),
   'The P picks up the curve of the C to complete the thought bubble.',
   'The outer edges of both letters form a single cloud. The straight inner edges preserve the original S and echo the angles in Creative.'),
  study('L3','Soft focus',true,cloud('round'),
   'Rounded tips and a circular dot give the question mark a softer voice.',
   'The two bars end in semicircles. The stem and dot repeat that curve, taking the thought bubble into the center of the mark.'),
 ]},
]
export const catalog={
 round:'07',tune:true,seed,groups,originals,alternates,lettering:previous.lettering,
 earlier:previous.groups.flatMap(g=>g.items)
}

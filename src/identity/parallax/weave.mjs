import {classic, lettering} from './wordmark.mjs'
import {pair} from './pairs.mjs'
import {interlock,sourceSettings} from './interlock.mjs'
const item=(id,name,params,idea,detail)=>({id,name,...interlock(params),idea,detail})
const originals=[
 {id:'01',name:'Parallax',d:classic,detail:'The three panels on the current site. The custom wordmark stays the same throughout this review.'},
 {id:'E1',name:'Counterpart',d:pair(),detail:'The starting point from round five. Two equal panels face each other across a vertical gap. The small trapezoid sits inside the right panel.'},
]
const groups=[
 {title:'Interlock',intro:'The C and P weave together. The small piece from inside the P now sits under its left corner.',items:[
  item('H1','First move',sourceSettings,'Both outlines keep their original proportions. The inset drops below the P.',
   'Both hooks keep E1’s 153 by 208 proportions. They slide into one another until the three diagonal gaps are equal. The original inset sits directly beneath the left end of the P.'),
  item('H2','Double bend',{},'The two inside arms reach deeper into each other, drawing an S through the middle.',
   'Longer inner arms bring the two letters together. The long edges stay 17 units apart. The foot sits below the P and matches the width of the C’s spine.'),
  item('H3','Short stem',{span:229,reach:93,leg:26,footHeight:42,footGap:14,tip:10,round:41},'A short downward turn connects the foot visually to the P.',
   'The lower edge of the P turns down just above the small trapezoid. The straight sides of the stem and foot line up, with a 14-unit break between them.'),
 ]},
 {title:'Letterforms',intro:'Shifting which arm passes through the middle changes how quickly the initials appear.',items:[
  item('J1','Overhand',{mode:'under',slope:Math.tan(Math.PI/12),round:39,span:238,footHeight:50},'The top of the C slips inside the P. The foot lands beside the C.',
   'The P passes over the C. A shallower angle lets the bottom of the C and the detached foot land on the same line.'),
  item('J2','Split stem',{mode:'seam',leg:20,span:240,footHeight:47,footGap:15},'One long stroke crosses the gap and fills the bowl of the P.',
   'The lower arm of the C reaches into the P. A slim vertical gap at the top lines up with the left edge of the foot.'),
  item('J3','Baseline',{mode:'base',span:231,footHeight:50,round:39,tip:10},'The P folds into the open C. Its foot and the C finish on the same slope.',
   'The C wraps around the top of the P. The foot sits level with the lower arm of the C, so the two initials share one continuous baseline.'),
 ]},
]
export const catalog={groups,originals,lettering,round:'06',tune:true}

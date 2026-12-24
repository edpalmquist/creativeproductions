// The homepage's middle panel has a 40:91
// pitch. Rotating through that angle levels its foot. The outside panels
// in the source have slightly different slopes from rounding. Use the
// middle one as the common reference for the lean of the panel sides.
import { creative,productions } from '../parallax/wordmark.mjs'
import { plates, move, n, xy } from '../initial/lettering.mjs'
import { splitLettering } from './lettering.mjs'

const [,center]=plates
const width=plane=>plane[1][0]-plane[0][0]
export const slope=(center[3][1]-center[2][1])/width(center)
export const angle=Math.atan(slope)*180/Math.PI
const rest=creative.slice(creative.indexOf('M220.88'))+productions
const top=8.76,base=167.24,span=base-top
const edge=204
const normal=Math.hypot(1,slope)
const start=(y,lean=slope)=>1+(base-y)*lean
const available=edge-start(top)
const quad=points=>'M'+points.map(p=>xy(...p)).join('L')+'Z'
const ribbon=(l,r,t,b,lean=slope)=>[
  [l+start(t,lean),t],[r+start(t,lean),t],
  [r+start(b,lean),b],[l+start(b,lean),b]
]
const path=panels=>panels.map(quad).join('')
const choice=(id,name,panels)=>{
  const initial=path(panels)
  return {id,name,width:1480,height:290,initial,d:initial+rest}
}

// 09. The former Equal Rise. Keep all three columns, the centered
// one-third opening and the exact spacing from the previous board.
const gap=n(8*normal)
const end=n(available)
const column=(end-2*gap)/3
const openTop=top+span/3,openBottom=base-span/3
const split=(l,r)=>[
  ribbon(l,r,top,openTop),
  ribbon(l,r,openBottom,base)
]
export const rise=choice('F4','Rise',[
  ribbon(0,column,top,base),
  ...split(column+gap,2*column+gap),
  ...split(end-column,end)
])

// 04. Three intact pieces. The smaller panel bridges the two arms.
// Both tips share an x coordinate. All four long outside edges and
// both ends of the short panel lean together. The T sets the arm weight.
const weight=52.30-top
const upper=top+weight,lower=base-weight
const line=9
export const stack=choice('F2','Stack',[
  ribbon(0,available,top,upper),
  ribbon(0,60,upper+line,lower-line),
  ribbon(0,edge-start(lower),lower,base)
])

// 07. Only the sides lean. All three feet share the R's baseline and all
// three tops meet its cap line. Keep the previous panel proportions and
// the 32.72-unit opening measured along the vertical axis of each panel.
const pitch=Math.tan(Math.atan(slope)/2)
const spine=width(center), tip=width(plates[2]), seam=17
const unit=(edge-start(top,pitch))/(spine*2+tip+seam*2)
const panel=(u,w,t,b)=>ribbon(unit*u,unit*(u+w),t,b,pitch)
const divide=(u,w,opening=32.72)=>{
  const arm=(span-opening)/2
  return [
    panel(u,w,top,top+arm),
    panel(u,w,base-arm,base)
  ]
}
export const tilt=choice('F3','Tilt',[
  panel(0,spine,top,base),
  ...divide(spine+seam,spine),
  ...divide((spine+seam)*2,tip)
])

// 03. Interpolate along both vertical edges of the original panel. The
// third panel is one unit taller on the left, so measuring each edge
// separately keeps the gap centered at every x, even between the ends.
function cutPanel([a,b,c,d],fraction) {
  const inset=(1-fraction)/2
  const at=(p,q)=>[p[0],p[1]+(q[1]-p[1])*inset]
  return [[a,b,at(b,c),at(a,d)],[at(d,a),at(c,b),c,d]]
}
const cutMark=path([plates[0],...cutPanel(center,1/3),...cutPanel(plates[2],1/5)])
export const parallaxC={
  id:'P2',name:'Parallax C',width:1882,height:290,initial:cutMark,
  d:cutMark+move(creative+productions,402)
}

// 05. Turn the middle panel of 01 so its long sides are horizontal.
// Use that same 40:91 inclination for every short end, and repeat 01's
// 24-unit spacing perpendicular to both the diagonal and horizontal cuts.
const splitSpace=center[0][0]-plates[0][1][0]
const arm=(span-splitSpace)/2
// Anchor the original lower arm. Translate its four corners up the same
// diagonal so both parallel cuts continue across the central opening.
const bottomStart=base-arm
const armLeft=n(start(bottomStart)+arm+splitSpace*normal)
function splitArm(y){
  const offset=n((bottomStart-y)*slope)
  const left=armLeft+offset
  const right=203+offset
  const shift=n(arm*slope)
  return [[left,y],[right,y],[right-shift,y+arm],[left-shift,y+arm]]
}
const aligned=path([
  ribbon(0,arm,top,base),splitArm(top),splitArm(bottomStart)
])
export const evenSplit={
  id:'F6',name:'Even Split',width:1480,height:290,initial:aligned,
  d:aligned+splitLettering(aligned,splitSpace)
}

// 08. Reuse Tilt's three trapezoids exactly. Only the centered cuts
// change, carrying the proportions of the standalone Parallax C into
// the wordmark without changing the top edge, baseline or panel seams.
export const step=choice('F5','Step',[
  panel(0,spine,top,base),
  ...divide(spine+seam,spine,span/3),
  ...divide((spine+seam)*2,tip,span/5)
])

// These are the original panels as drawn on the homepage, for comparison.
export const source={width:334,height:290,d:path(plates)}
export const studies=[parallaxC,stack,evenSplit,tilt,step,rise]
export const initials=studies.map(item=>({
  width:item===parallaxC?source.width:item===evenSplit?245:205,height:item===parallaxC?source.height:176,
  d:item.initial,name:item.name,code:item.id,
  from:item===evenSplit?'T4':item===step?tilt.id:'P1'
}))

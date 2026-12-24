// B1's left panel is 58.32 units across and the ends rise by 25.66.
// Rotating through atan(25.66/58.32) seats both ends on horizontal lines.
export const flat = Math.atan2(25.66,58.32)*180/Math.PI
const round = x=>+x.toFixed(3)
const tangent = degrees=>Math.tan(degrees*Math.PI/180)
const currentAngle = angle=>angle==='flat'||angle===23.75 ? flat : angle
const pt = (x,y)=>round(x)+' '+round(y)
const polygon = (...points)=>'M'+points.map(pair=>pt(...pair)).join('L')+'Z'

// Set the two arms on parallel lines. Their left cuts follow the spine
// even when the user changes the pitch. Distances are measured normal to
// each stroke. The lower-left corner stays anchored to the baseline.
export function buildC({angle=23.75,space=0,tip='parallel',rise=0,stem=58.32,arm=39.39}={}) {
  const top=8.76, bottom=167.24, end=203
  const slope=tangent(currentAngle(angle))
  const pitch=tangent(rise)
  const factor=Math.hypot(1,slope)
  const width=stem*factor
  const height=arm*Math.hypot(1,pitch)
  const bottomLeft=1+width
  const gap=space*factor
  const upper=top+end*pitch
  const lower=bottom+bottomLeft*pitch
  const cut=tip==='square'?0:slope
  // Intersection of x=x0+(y0-y)*lean and y=intercept-x*pitch.
  function line(x0,y0,lean) {
    return intercept=>{
      const y=(intercept-pitch*(x0+y0*lean))/(1-lean*pitch)
      return [x0+(y0-y)*lean,y]
    }
  }
  const edge=line(bottomLeft,bottom,slope)
  const seam=line(bottomLeft+gap,bottom,slope)
  const high=line(end,top,cut)
  const low=line(end,lower-height-end*pitch,cut)
  const topCorner=edge(upper)
  const left=[topCorner[0]-width,topCorner[1]]
  const topInner=upper+height, bottomInner=lower-height
  const topRight=high(upper), topEnd=high(topInner)
  const baseStart=low(bottomInner), baseEnd=low(lower)
  const lengths=[topRight[0]-seam(upper)[0],topEnd[0]-seam(topInner)[0],
                 baseEnd[0]-seam(lower)[0],baseStart[0]-seam(bottomInner)[0]]
  if(Math.min(...lengths)<=0 || topInner>=bottomInner)throw Error('Stroke has no length')
  // One fused path prevents antialiasing seams between abutting panels.
  if(space===0) return polygon(left,topRight,topEnd,edge(topInner),edge(bottomInner),baseStart,baseEnd,[1,bottom])
  return polygon(left,topCorner,[bottomLeft,bottom],[1,bottom])
    + polygon(seam(upper),topRight,topEnd,seam(topInner))
    + polygon(seam(bottomInner),baseStart,baseEnd,seam(lower))
}

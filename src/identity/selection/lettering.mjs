import {creative,productions} from '../parallax/wordmark.mjs'
import {mapPath} from '../initial/lettering.mjs'

// The original R has separate paths for the exterior and its counter.
// Keep both, the custom A and the exact second line from the homepage.
const [,outside,counter,...letters]=creative.match(/M[^Z]*Z/g)
const cap=8.76,base=167.24,height=base-cap
const firstX=220.88, stemX=278.96, width=stemX-firstX
const spacing=14.5
const softLean=Math.tan(Math.atan(40/91)/2)
export const styles=[
  {key:'A',label:'Fitted R',note:'The R follows the C. The remaining letters stay upright.'},
  {key:'B',label:'Angled Es',note:'The R follows the C. The two Es pick up the angles of the A and V.'},
  {key:'C',label:'Soft lean',note:'The angle softens through the rest of Creative. Productions stays level.'}
]

// Read the actual drawing so the two edges remain parallel even if the
// panel angle changes. x(y) is the line through the two rightmost tips.
const numbers=path=>path.match(/-?[\d.]+/g).map(Number)
export function rightEdge(initial){
  const [upper,lower]=initial.match(/M[^Z]+Z/g).slice(-2)
  const [, ,x1,y1]=numbers(upper)
  const [,,,,x2,y2]=numbers(lower)
  const lean=(x1-x2)/(y2-y1)
  return {lean,x:y=>x1+(y1-y)*lean}
}

// The aligned arms put the top of the C past the old upright R. Keep
// its stem parallel at the same perpendicular distance as the two cuts.
// Use Step's gentler slant in the bowl, leg and remaining letters, spreading
// the adjustment over EATIVE so the final E still meets the right margin.
export function splitLettering(initial,gap){
  const edge=rightEdge(initial)
  const normal=Math.hypot(1,edge.lean)
  const shear=y=>softLean*(cap-y)
  const fit=(x,y)=>{
    if(x===firstX||x===stemX)
      return [edge.x(y)+normal*(gap+x-firstX),y]
    return [x+gap+shear(y),y]
  }
  const r=mapPath(outside,fit)+mapPath(counter,fit)
  const firstE=436.05,lastE=1477.12
  const rest=letters.map(d=>mapPath(d,(x,y)=>[
    x+gap*(lastE-x)/(lastE-firstE)+shear(y),y
  ])).join('')
  return r+rest+productions
}

// Only the column-based Cs have alternate lettering studies.
export function letteringOptions(form) {
  if(!['F4','F3','F5'].includes(form.id))return []
  const edge=rightEdge(form.initial)
  const k=edge.lean, anchor=k<0?base:cap
  const normal=Math.hypot(1,k)
  const steep=Math.abs(k)>.3
  return styles.map(style=>{
    const paired=style.key==='B'
    const slant=style.key==='C'?Math.sign(k)*Math.min(Math.abs(k),softLean):0
    const advance=(Math.abs(k)-Math.abs(slant))*height
    const pull=-advance*(paired ? .20 : .23)
    const xShift=y=>slant*(anchor-y)
    // Preserve the visual weight of the left stroke by measuring it and
    // the space beside the C perpendicular to their common edge.
    function fitR(x,y,hole){
      if(x===firstX||x===stemX)
        return [edge.x(y)+normal*(spacing+(x===stemX?width:0)),y]
      return [x+pull+xShift(y)-(hole?advance*.06:0),y]
    }
    const r=mapPath(outside,(x,y)=>fitR(x,y,false))+mapPath(counter,(x,y)=>fitR(x,y,true))
    const tracking=paired?[pull,steep?2:5,6,10,16,0]:[pull,pull*.80,pull*.60,pull*.40,pull*.20,0]
    const rest=letters.map((d,index)=>mapPath(d,(x,y)=>{
      if(paired&&index===0&&x>500){
        // Terminate the first E's arms on a line parallel to the A.
        const m=(694.26-615.95)/height
        const line=615.95+tracking[1]+m*(base-y)
        return [line-spacing*Math.hypot(1,m)-(x===593.14?17.64:0),y]
      }
      if(paired&&index===5&&x<1400){
        // Fit the last E to the V while keeping its outer edge flush
        // with the original wordmark.
        const m=(1292.75-1213.97)/height
        const line=1292.75+tracking[4]+m*(cap-y)
        return [line+(spacing+(x-1304.27))*Math.hypot(1,m),y]
      }
      return [x+xShift(y)+tracking[index],y]
    })).join('')
    const note=slant&&!steep ? 'Creative shares the gentle angle of the C. Productions stays level.' : style.note
    return {...style,note,d:form.initial+r+rest+productions}
  })
}

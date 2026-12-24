// Cut two equal panels in local coordinates, then apply C2's 4:9 rise.
// One rotation exchanges the halves before the final white inset is placed.
export function pair(options = {}){
  const { gap=26, mouth=112, inset=54, islandHeight=inset, shift=0, axis=0, lift=0,
          outer=31, radius=15, inner=0, depth=99, outLeft=outer, outRight=outer,
          roundLeft=radius, roundRight=radius }=options
  const slope=4/9, w=(332-gap)/2, h=276-w*slope-Math.abs(shift)
  const start=145-h/2+w*slope/2
  function side(right){
    const b=right?start-shift/2:start+shift/2
    const pt=(x,y)=>{
      const xx=right?w-x:x
      return [+((right?333-w:1)+xx).toFixed(2),+(b+y-xx*slope).toFixed(2)].join(' ')
    }
    const line=(a,b)=>'L'+pt(a,b)
    const arc=(a,b,c,d)=>'Q'+pt(a,b)+' '+pt(c,d)
    const r=right?outRight:outLeft
    const s=w-depth, z=right?roundRight:roundLeft
    const t=(h-mouth)/2+(right?-axis-lift:axis)
    const u=t+mouth
    let d='M'+pt(w,0)+line(r,0)
    if(r)d+=arc(0,0,0,r)
    d+=line(0,h-r)
    if(r)d+=arc(0,h,r,h)
    d+=line(w,h)+line(w,u)+line(s+z,u)
    if(z)d+=arc(s,u,s,u-z)
    d+=line(s,t+z)
    if(z)d+=arc(s,t,s+z,t)
    d+=line(w,t)+'Z'
    if(right&&inset){
      const a=w-inset, q=t+(mouth-islandHeight)/2, j=q+islandHeight
      d+='M'+pt(w,q)+line(a+inner,q)
      if(inner)d+=arc(a,q,a,q+inner)
      d+=line(a,j-inner)
      if(inner)d+=arc(a,j,a+inner,j)
      d+=line(w,j)+'Z'
    }
    return d
  }
  return side(false)+side(true)
}

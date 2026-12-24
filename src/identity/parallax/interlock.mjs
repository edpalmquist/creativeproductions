// The two hooks and the foot share one sloping grid. Local y coordinates
// run along the vertical stems. All three paths end in real, tangent curves.
export function interlock(options={}){
 const {
   span=232, gap=17, reach=73, leg=0, footHeight=46, footGap=gap, tip=9,
   spine=53, rail=50, slope=4/9, round=36, bend=16, mode='woven', phase=1,
   dot=true, align='offset',
 }=options
 const r=Math.hypot(1,slope), step=rail+gap*r
 let width=span+spine+gap
 // [x, y] for the upper and lower tips on either side, before the shear.
 let ct=[span-reach,0], cb=[span,2*step]
 let pt=[spine+gap,step], pb=[spine+gap+reach,3*step]
 // The long tips face each other. For a matched pair, trim each to
 // the shorter arm or split the difference between the two lengths.
 if(align==='short'||align==='middle'){
   const arm=span-reach*(align==='short'?1:.5)
   ct[0]=cb[0]=arm
   pt[0]=pb[0]=width-arm
 }
 let moveX=0,moveY=0,soften=1,lip=0
 if(mode==='source'){
   // E1 has a 26-unit vertical channel, a 54-unit island and two 153×208
   // panels. Open up the joint before passing the island through the gap.
   const ease=(start,end)=>{
     const t=Math.max(0,Math.min(1,(phase-start)/(end-start)))
     return t*t*(3-2*t)
   }
   const open=ease(0,.23), out=ease(.08,.32), drop=ease(.32,.57)
   const back=ease(.57,.73), mesh=ease(.73,1)
   const at=179+68*open+(spine+gap-247)*mesh
   const level=179*slope+(80-179*slope)*mesh
   width=at+153
   ct=[153,0]; cb=[153,160]; pt=[at,level]; pb=[at,level+160]
   moveX=-74*(out-back)
   moveY=(77-208-footGap*r)*(1-drop)
   soften=ease(0,.32)
 }else if(mode==='under'){
   // The P sits above the C. The tip of the C fills the bowl of the P.
   ct=[span,step]; cb=[133-gap,3*step]
   pt=[spine+gap,0]; pb=[133,2*step]
 }else if(mode==='seam'){
   // Both ends of the P line up over the detached foot.
   ct=[160,-22];cb=[span,step+13]
   pt=[160+gap,13];pb=[160+gap,step*2+13]
 }else if(mode==='base'){
   // The low C and the foot share a baseline. The P folds into the C.
   ct=[159,0];cb=[159-gap,step*3+40]
   pt=[100,step];pb=[159,step*2+40]
   lip=40
 }
 const [a,e]=ct,[b,f]=cb,[c,p]=pt,[d,q]=pb
 const left=[[0,e,round],[a,e,tip],[a,e+rail,tip],[spine,e+rail,bend],
             [spine,f,bend],[b,f,tip],[b,f+rail,tip],[0,f+rail,round]]
 const right=[[width,p,round],[c,p,tip],
   ...(lip?[[c,p+rail+lip,tip],[c+spine,p+rail+lip,tip],[c+spine,p+rail,bend]]:[[c,p+rail,tip]]),
   [width-spine,p+rail,bend],[width-spine,q,bend],[d,q,tip],
   ...(leg?[[d,q+rail+leg,tip],[d+spine,q+rail+leg,tip],[d+spine,q+rail,bend]]:[[d,q+rail,tip]]),
   [width,q+rail,round]]
 const x=d+moveX,y=q+rail+leg+footGap*r+moveY
 const foot=[[x,y,tip],[x+spine,y,tip],[x+spine,y+footHeight,tip],[x,y+footHeight,tip]]
 const shapes=(dot?[left,right,foot]:[left,right]).map(shape=>shape.map(([x,y,t])=>[x,y-slope*x,t]))
 const ys=shapes.flat().map(p=>p[1])
 const y0=Math.min(...ys),y1=Math.max(...ys)
 const scale=Math.min(332/width,282/(y1-y0))
 const trim=Math.round(332-width*scale)
 // A broad outer curve retreats farther from the extremum than a tip.
 const centerY=145+(mode==='seam'?-6:mode==='base'?6:0)
 const ptAt=(x,y)=>[167+scale*(x-width/2),centerY+scale*(y-(y0+y1)/2)].map(n=>+n.toFixed(2)).join(' ')
 function draw(points){
   const parts=points.map(([x,y,t],index)=>{
    const other=dir=>{
      const [a,b]=points[(index+dir+points.length)%points.length]
      const l=Math.hypot(a-x,b-y)
      return [(a-x)/l,(b-y)/l,l]
    }
    const [u,v,m]=other(-1),[s,a,n]=other(1)
    const angle=Math.acos(Math.max(-1,Math.min(1,u*s+v*a)))
    const length=Math.min(m*.49,n*.49,t/Math.tan(angle/2))
    const h=length*(1-(4/3)*Math.tan((Math.PI-angle)/4)*Math.tan(angle/2))
    // The first frame reproduces E1's projected quadratic bends exactly.
    const near=(i,j,handle)=>{
      const orig=t===tip?0:t*(Math.abs(i)>.01?r:1)/(handle?3:1)
      const k=(handle?h:length)*soften+orig*(1-soften)
      return ptAt(x+i*k,y+j*k)
    }
    return near(u,v,false)+'C'+near(u,v,true)+' '+near(s,a,true)+' '+near(s,a,false)
   })
   return 'M'+parts.join('L')+'Z'
 }
 return {d:shapes.map(draw).join(''),trim}
}

export const sourceSettings={mode:'source',span:153,gap:32/Math.hypot(1,4/9),spine:54,rail:48,round:31,bend:15,footHeight:54,footGap:21,tip:9}

// The adjustment bench starts on H2. The gap is measured perpendicular
// to each edge and the foot follows the lower end of the P.
const weaveFields=[
 ['Arm length',190,270,232],['Gap',12,30,17],['Foot position',0,94,73],
 ['Foot height',32,65,46],['Stem length',0,38,0],['Corner radius',6,15,9],
]
function weaveCustom(id,settings){
 const [span,gap,reach,footHeight,leg,tip,dot=1]=settings
 const shape=interlock({span,gap,reach,footHeight,leg,tip,dot:!!dot,round:18+tip*2,bend:tip+7})
 const detail=weaveFields.map(([name],i)=>name+' '+settings[i]).join('  ·  ')+(dot?'':'  ·  No dot')
 return {id,name:'Custom',...shape,detail,settings:[...settings]}
}
function weaveSteps(){
 if(seventh)return [
  ['K0',lookup('K0').d,'Starting point','Two open letters weave into an S. A small slanted dot completes the question mark.'],
  ['K2',lookup('K2').d,'Equal arms','The long ends move in by 55 units. The top and bottom of each letter now line up.'],
  ['L1',lookup('L1').d,'One cloud','Only the outer edge of the C changes. Its straight inner edge keeps the same diagonal gap.'],
  ['L2',lookup('L2').d,'Two clouds','The right side of the P picks up the curves of the C. Open either study to compare it with and without the dot.'],
 ]
 return [
 ['E1',lookup('E1').d,'E1 before the move','The little white trapezoid sits inside the right panel.'],
 ['H1',interlock({...sourceSettings,phase:.73}).d,'A new foot','The inset drops below the left edge of the P. All three shapes keep their original proportions.'],
 ['H1',lookup('H1').d,'Two hooks','The open ends slide past each other, leaving three equal diagonal gaps.'],
 ['H2',lookup('H2').d,'A longer S','The two middle arms reach farther into the opposite curves. The foot moves right with the end of the P.'],
 ]
}
const stops=[
 [0,'E1','The inset sits inside the right panel.'],
 [32,'Release','The panels part to let the inset slide out.'],
 [73,'Drop','The inset moves below the P to form its foot.'],
 [100,'H1','The hooks interlock around a narrow S-shaped gap.'],
]
let request=0,progress=0
function stopMotion(){
 cancelAnimationFrame(request)
 request=0
}
function drawMotion(){
 gallery.innerHTML=`
  <div class="bench motion">
   <div class="demo">
    <div class="piece" role="img" aria-label="Two interlocking letterforms with a detached foot"></div>
    <div class="combined" aria-label="Creative Productions"></div>
   </div>
   <div class="sliders">
    <div class="slidertitle"><h2>From E1 to H1</h2>
     <button data-start></button>
    </div>
    <input aria-label="From E1 to H1" type="range" min="0" max="100" step=".1" value="0">
    <div class="stages">${stops.map(([pos,title,caption],i)=>`
     <button data-stage="${pos}"><small>0${i+1}</small><span>${title}</span><span>${caption}</span></button>`).join('')}
    </div>
    <button class="to-study" data-final>Inspect H1 ${icon('right')}</button>
   </div>
  </div>`
 gallery.oninput=e=>{
  stopMotion()
  showMoment(e.target.valueAsNumber)
 }
 progress=0
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)showMoment(100)
 else playMotion()
}
function showMoment(value){
 progress=value
 const shape=value===0?lookup('E1'):interlock({...sourceSettings,phase:value/100})
 $('.piece').innerHTML=art(shape)
 $('.combined').innerHTML=art(shape,true)
 const knob=$('.motion input')
 knob.value=value
 const stage=stops.findIndex(([p])=>value<=p)
 $$('.stages button').forEach((el,i)=>pressed(el,i===stage))
 knob.setAttribute('aria-valuetext',stops[stage][1]+', '+Math.round(value)+'%')
 const btn=$('[data-start]')
 const text=request?'Pause':value===100?'Replay':'Play'
 if(btn.textContent!==text)btn.innerHTML=icon(request?'pause':'play')+text
}
function playMotion(){
 if(progress>=100)progress=0
 const start=performance.now()-progress*56+(progress===0?480:0)
 function tick(time){
   const t=Math.max(0,Math.min(100,(time-start)/56))
   request=t<100?requestAnimationFrame(tick):0
   showMoment(t)
 }
 request=requestAnimationFrame(tick)
 showMoment(progress)
}
function motionAction(btn){
 if(btn.hasAttribute('data-start')&&!request)return playMotion()
 stopMotion()
 showMoment(btn.hasAttribute('data-stage')?Number(btn.dataset.stage):progress)
 if(btn.hasAttribute('data-final')){
    begin('H1',all)
    openDetail()
 }
}

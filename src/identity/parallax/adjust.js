
// Save only numeric settings. Each favorite is redrawn from those settings.
const fields=eighth?fineFields:hasMotion?weaveFields:[
 ['Panel gap',14,46,26],['Opening height',90,132,112],['Opening depth',88,116,99],
 ['Inset size',32,66,54],['Lift the P',-16,24,0],['Corner radius',0,68,31],
]
const defaults=()=>eighth?[...seed]:seventh?[...seed,1]:fields.map(x=>x[3])
let values=defaults()
function customMark(id,settings){
 if(eighth)return fineCustom(id,settings)
 if(hasMotion)return weaveCustom(id,settings)
 const [gap,mouth,depth,inset,lift,outer]=settings
 const d=pair({gap,mouth,depth,inset,lift,outer,radius:Math.round(outer*15/31)})
 const detail=fields.map(([name],i)=>name+' '+settings[i]).join('  ·  ')
 return {id,name:'Custom',d,detail,settings:[...settings]}
}
function restoreCustom(){
 try{
  const list=JSON.parse(localStorage.getItem(cacheKey+'.shapes')||'{}')
  for(const [id,nums] of Object.entries(list)){
   if(!/^(?:T|U)[1-9]\d*$/.test(id)||!Array.isArray(nums))continue
   if(seventh&&nums.length===fields.length)nums.push(1)
   if((seventh||eighth)&&![0,1].includes(nums[6]))continue
   if(nums.length===defaults().length&&fields.every(([,min,max],i)=>Number.isInteger(nums[i])&&nums[i]>=min&&nums[i]<=max))
    custom.set(id,customMark(id,nums))
  }
 }catch{}
}
function saveCustom(){
 const data={}
 for(const id of picks)if(custom.has(id))data[id]=custom.get(id).settings
 try{localStorage.setItem(cacheKey+'.shapes',JSON.stringify(data))}catch{}
}
function draft(){
 const star=[...picks].map(lookup).find(i=>i.settings?.join()===values.join())
 if(star)return star
 const item=customMark((eighth?'U':'T')+(Math.max(0,...[...custom.keys()].filter(k=>picks.has(k)).map(k=>+k.slice(1)))+1),values)
 const exact=[...all,...earlier,...originals].find(study=>study.d===item.d)
 if(exact)return exact
 custom.set(item.id,item)
 return item
}
function drawAdjust(){
 gallery.innerHTML=`
 <div class="bench">
  <div class="result">
   <button class="artwork" data-inspect aria-label="Inspect the adjusted mark and full logo"></button>
   <div class="tilefoot">
    <button class="identity" data-inspect></button>
    <button class="reel" data-movie>${icon('play')}On reel</button>
    <button class="save">${icon('star')}</button>
   </div>
  </div>
  <div class="sliders">
   <div class="slidertitle"><h2>Adjust ${eighth?'M1':seventh?'K0':hasMotion?'H2':'E1'}</h2>
    ${eighth?'<button data-uniform>Even stroke</button>':seventh?'<button data-dot-switch aria-pressed="'+!!values[6]+'">Show dot</button>':''}
    <button data-reset>Reset</button></div>
   ${fields.map(([name,min,max],i)=>`<label><span>${name}</span><output aria-hidden="true">${values[i]}</output>
     <input aria-label="${name}" type="range" min="${min}" max="${max}" value="${values[i]}" data-index="${i}"></label>`).join('')}
   <p>Star a version to save its shape and settings.</p>
  </div>
 </div>`
 gallery.oninput=e=>{
  if(!e.target.matches('input[type=range]'))return
  values[+e.target.dataset.index]=e.target.valueAsNumber
  e.target.previousElementSibling.textContent=e.target.value
  paint()
 }
 paint()
}
function paint(){
 const item=draft()
 if(eighth){
  $('.slidertitle h2').textContent='Adjust '+item.id
  pressed($('[data-uniform]'),values[6])
  const stroke=$('input[data-index="1"]')
  stroke.disabled=!values[6]
  stroke.previousElementSibling.textContent=values[6]?values[1]:'53 / 45.69'
 }
 if(seventh){
  pressed($('[data-dot-switch]'),values[6])
  $('input[data-index="3"]').disabled=!values[6]
 }
 $('.result .artwork').innerHTML=icon('zoom')+art(item)+art(item,true)
 $('.result .identity').innerHTML=label(item)
 $('.result .save').dataset.id=item.id
 sync()
}
function adjustAction(btn){
 if(btn.matches('[data-dot-switch],[data-uniform]')){
  values[6]=1-values[6]
  paint()
  return
 }
 if(btn.hasAttribute('data-reset')){
  values=defaults()
  drawAdjust()
  return
 }
 const item=draft()
 if(btn.dataset.id){toggle(item.id);paint();return}
 begin(item.id,[item])
 if(btn.hasAttribute('data-movie'))openReel()
 else openDetail()
}
function construction(){
 const base=eighth?null:lookup('E1').d.split(/(?=M)/)
 const steps=eighth?fineSteps():hasMotion?weaveSteps():[
  ['C2',lookup('C2').d,'Starting point','The middle panel comes out. The two outer panels grow to the same width.'],
  ['E1',base[0],'White C','The open side faces inward. The spine is 54 units wide, the same width as the small insert on the right.'],
  ['E1',base[0]+base[1],'Half turn','Rotate the C by 180° to form the other side. The two openings now face each other.'],
  ['E1',lookup('E1').d,'Hidden P','A white trapezoid sits in the right opening. The gap between the panels suggests the stem of the P.'],
 ]
 return steps.map(([id,d,title,desc])=>`<button class="diagram" data-jump="${id}">
 <svg class="letter" viewBox="0 0 334 290" aria-hidden="true"><path d="${d}" fill-rule="evenodd"/></svg>
 <div><h3>${title}</h3><p>${desc}</p><div class="destination">${id} &nbsp;${lookup(id).name} ${icon('right')}</div></div></button>`).join('')
}

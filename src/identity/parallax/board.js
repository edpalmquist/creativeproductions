const $ = s=>document.querySelector(s)
const $$ = s=>Array.from(document.querySelectorAll(s))
const {groups,originals,lettering,letters,home,round='04',tune=false,earlier=[],alternates=[],seed} = JSON.parse($('#data').textContent)
const all = groups.flatMap(g=>g.items)
const eighth=round==='08'
const seventh=round==='07'
const custom=new Map()
const lookup = id=>[...all,...originals,...earlier,...alternates].find(i=>i.id===id)||custom.get(id)
const reference = tune?originals[1].id:'01'
const hasMotion = round==='06'||seventh
const tabs = groups.map((_,i)=>i).concat(eighth?['pair','adjust']:seventh?['earlier','adjust']:hasMotion?['motion','adjust']:tune?['adjust']:[])
const icons = {
  adjust:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4ZM13 14v6h4v-6Z',left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
  close:'M5 5l14 14M5 19 19 5',play:'M6 3.5 20 12 6 20.5Z',pause:'M8 5v14m8-14v14',
  star:'M12 2.2l3.05 6.29 6.95.94-5.07 4.91 1.24 6.94L12 18l-6.17 3.28 1.24-6.94L2 9.43l6.95-.94Z',
  compare:'M3 4h18v16H3ZM12 2v20',notes:'M4 2h12l4 4v16H4ZM15 2v6h5M8 12h8M8 16h6',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  copy:'M8 7h12v14H8ZM4 16V3h11',zoom:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
}
function icon(key){
 const draw = key==='reverse'?'<circle cx="12" cy="12" r="9.5"/><path fill="currentColor" d="M12 2.5a9.5 9.5 0 0 0 0 19Z"/>':'<path d="'+icons[key]+'"/>'
 return '<svg aria-hidden="true" class="icon '+key+'" viewBox="0 0 24 24">'+draw+'</svg>'
}
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
function art(item,full=false,px=null){
 const left=full?(item.trim||0):0
 const transform=left?' transform="translate('+(left/2)+' 0)"':''
 const size = px?' width="'+px+'"':''
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="'+(full?'logo':'symbol')+'"'+size+' viewBox="'+left+' 0 '+(full?1882-left:334)+' 290"><path'+transform+' fill-rule="evenodd" d="'+item.d+'"/>'+(full?lettering:'')+'</svg>'
}
// Both versions of the interlock board share favorites on the same device.
const cacheKey='creative.parallax.'+(seventh?'06':round)+'.shortlist'
/*pair-tools*/
function read(){
 if(tune)restoreCustom()
 try { return new Set(JSON.parse(localStorage.getItem(cacheKey)||'[]').filter(lookup)) }
 catch{ return new Set() }
}
let picks=read(), view=0, last=0, selected, sequence=[], comparison=null
const gallery=$('#gallery'), focusBox=$('#focus'), movie=$('#movie'), frame=$('iframe')
const current=()=>comparison?lookup(comparison):selected
const items=()=>view==='saved'?[...picks].map(lookup):view==='old'?originals:view==='earlier'?earlier:view==='all'?all:groups[view].items
const label = item=>'<span class="code">'+item.id+'</span>'+item.name
const pressed=(el,val)=>el.setAttribute('aria-pressed',String(!!val))
function star(el,item) {
 pressed(el,picks.has(item.id))
 el.setAttribute('aria-label',(picks.has(item.id)?'Remove '+item.name+' from':'Add '+item.name+' to')+' shortlist')
}
function sync(){
 $('#count').textContent=picks.size
 $('#saved').setAttribute('aria-label','Shortlist '+picks.size)
 $$('#gallery .save').forEach(el=>star(el,lookup(el.dataset.id)))
 if(selected){
   star($('#movie .save'),current())
   star($('#focus .save'),current())
 }
}
function toggle(id){
 if(picks.has(id))picks.delete(id)
 else picks.add(id)
 if(tune)saveCustom()
 try{localStorage.setItem(cacheKey,JSON.stringify([...picks]))}catch{}
 if(view==='saved')render()
 else sync()
}
window.addEventListener('storage',e=>{
 if(e.key===cacheKey){picks=read(); if(view==='saved')render(); else sync()}
})
$('#brand').innerHTML=art(originals[0],true)
$('nav').innerHTML=groups.map((group,i)=>'<button data-view="'+i+'"><small>'+group.items[0].id[0]+'</small>'+group.title+'</button>').join('')+
 (eighth?'<button data-view="pair"><small>'+icon('compare')+'</small>Compare</button>':seventh?'<button data-view="earlier"><small>H/J</small>Earlier</button>':hasMotion?'<button data-view="motion"><small>'+icon('play')+'</small>From E1</button>':'')+
 (tune?'<button data-view="adjust"><small>'+icon('adjust')+'</small>Adjust</button>':'')+
 '<button class="all" aria-label="All '+all.length+' studies" title="All '+all.length+' studies" data-view="all">'+icon('grid')+'<span>All '+all.length+'</span></button>'
function change(next){
 view=next
 if(tabs.includes(view)||view==='all')last=view
 render()
 window.scrollTo(0,0)
}
function render(){
 if(hasMotion)stopMotion()
 gallery.oninput=null
 if(seventh){
   $('#replay').hidden=!['earlier','motion'].includes(view)
   $('#replay').innerHTML=view==='motion'?icon('left')+'Earlier':icon('play')+'From E1'
 }
 gallery.classList.remove('split')
 const cards=view==='pair'||view==='adjust'||view==='motion'?[]:items()
 $$('[data-view]').forEach(el=>pressed(el,el.dataset.view===String(view)))
 pressed($('#old'),view==='old')
 pressed($('#saved'),view==='saved')
 $('.selection').hidden=!['old','saved'].includes(view)
 $('h1').textContent=view==='saved'?'Shortlist':'Originals'
 $('#copy').hidden=view!=='saved'||!picks.size
 $('#copy span').textContent='Copy picks'
 gallery.dataset.size=cards.length
 gallery.classList.toggle('overview',view==='all')
 if(view==='motion')return drawMotion()
 if(view==='pair')return drawComparison()
 if(view==='adjust')return drawAdjust()
 gallery.innerHTML=cards.map(item=>`
  <article>
    ${view==='all'?`<button class="quick" data-study="${item.id}" aria-label="Inspect ${item.id} ${item.name} and full logo">${art(item)}<span>${label(item)}</span></button>
    <button class="save" data-id="${item.id}">${icon('star')}</button>`:`
    <button class="artwork" data-study="${item.id}" aria-label="Inspect ${item.id} ${item.name} and full logo">
      ${icon('zoom')}${art(item)}${art(item,true)}
    </button>
    <div class="tilefoot">
      <button class="identity" data-study="${item.id}">${label(item)}</button>
      <button class="reel" data-reel="${item.id}" aria-label="View ${item.name} on reel">${icon('play')}<span>On reel</span></button>
      <button class="save" data-id="${item.id}">${icon('star')}</button>
    </div>`}
  </article>`).join('')||'<div class="empty">'+icon('star')+'Star a study to compare your picks here.<button data-return>Back to the studies</button></div>'
 sync()
}
$('nav').onclick=e=>{
 const button=e.target.closest('[data-view]')
 if(!button)return
 const v=button.dataset.view
 change(v==='all'||tabs.includes(v)?v:Number(v))
}
if(seventh){
 $('#notes').insertAdjacentHTML('beforebegin','<button id="replay" hidden></button>')
 $('#replay').onclick=()=>change(view==='motion'?'earlier':'motion')
}
$('#brand').onclick=$('#old').onclick=()=>change(view==='old'?last:'old')
$('#saved').onclick=()=>change(view==='saved'?last:'saved')
$('#back').onclick=()=>change(last)
$('#reverse').onclick=e=>pressed(e.currentTarget,document.documentElement.classList.toggle('light'))
$('#copy').onclick=async()=>{
 const value='Creative Productions · Mark studies '+round+'\n'+items().map(i=>i.id+'  '+i.name+(i.settings?' ('+i.settings.join(', ')+')':'')).join('\n')
 try{await navigator.clipboard.writeText(value); $('#copy span').textContent='Copied'}
 catch{window.prompt('Copy these picks',value)}
}
function begin(id,list){
 selected=lookup(id)
 sequence=list
 comparison=null
}
gallery.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(view==='motion')return motionAction(b)
 if(view==='adjust')return adjustAction(b)
 const {id,study,reel}=b.dataset
 if(id){
   toggle(id)
   if(view==='saved') ($('#gallery .save')||$('#saved')).focus({preventScroll:true})
 }else if(study||reel){
   begin(study||reel,view==='pair'?sides.map(lookup):typeof view==='number'||view==='all'?all:items())
   if(study)openDetail()
   else openReel()
 }else change(last)
}
function restoreFamily(){
 if(seventh&&view==='motion'&&earlier.includes(selected))change('earlier')
 if(typeof view==='number'&&all.includes(selected)){
   const group=groups.findIndex(group=>group.items.includes(selected))
   if(group!==view)change(group)
 }
}
focusBox.onclose=restoreFamily
function openDetail(){
 focusBox.showModal()
 updateStudy()
}
function updateStudy(){
 const item=current()
 if(eighth)downloadLinks(item)
 if(tune)$('#edit').hidden=!item.settings
 if(seventh){
   $('#dot').hidden=!item.alternate||!!(comparison&&comparison!==selected.alternate)
   $('#dot').textContent=item.dot?'Remove dot':'Add dot'
 }
 $('.title').innerHTML=label(item)
 $('.drawing').innerHTML=art(item)
 $('.spec .full').innerHTML=art(item,true)
 $('.spec p').textContent=item.detail
 $('.sizes').innerHTML=[16,32,64].map(n=>'<div>'+art(item,false,n)+'<span>'+n+' px</span></div>').join('')
 $('[data-switch=study]').textContent=selected.id+' '+(selected.id.match(/^0/)?'mark':'study')
 $$('[data-switch]').forEach(btn=>{
   pressed(btn,(comparison||'study')===btn.dataset.switch)
   btn.hidden=selected.id===btn.dataset.switch
 })
 $$('#focus .arrows,#movie [data-move]').forEach(el=>el.hidden=sequence.length<2)
 sync()
}
if(seventh){
 const controls=document.createElement('div')
 controls.className='studyActions'
 $('#project').before(controls)
 controls.append($('#project'))
 controls.insertAdjacentHTML('beforeend','<button id="dot" hidden></button>')
 $('#dot').onclick=()=>{
  const other=current().alternate
  comparison=other===selected.id?null:other
  updateStudy()
 }
}
$$('[data-switch]').forEach(btn=>btn.onclick=()=>{
 comparison=btn.dataset.switch==='study'?null:btn.dataset.switch
 updateStudy()
})
$$('dialog .save').forEach(btn=>btn.onclick=()=>toggle(current().id))
$$('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
function move(step){
 if($('#type').open)return
 if(movie.open||focusBox.open){
   selected=sequence[(sequence.indexOf(selected)+step+sequence.length)%sequence.length]
   comparison=null
   if(focusBox.open)updateStudy()
   if(movie.open)showLogo()
 }else{
   const idx=tabs.indexOf(view)
   change(tabs[idx<0?(step>0?0:tabs.length-1):(idx+step+tabs.length)%tabs.length])
 }
}
$$('[data-move]').forEach(btn=>btn.onclick=()=>move(Number(btn.dataset.move)))
window.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName)||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   move(e.key==='ArrowRight'?1:-1)
 }
})
// Display the built homepage in isolation. Changing the brand never restarts playback.
let reelStudy
function showLogo(){
 const item=current()
 if(comparison!==reference)reelStudy=item
 $('#now').innerHTML='<b>'+item.id+'</b> &nbsp;'+item.name
 const logo=frame.contentDocument?.querySelector('.brand')
 if(logo)logo.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art(item,true).replace('<svg ','<svg fill="white" '))
 $('#compare').hidden=selected.id===reference
 pressed($('#compare'),comparison===reference)
 $('#compare').textContent=comparison===reference?'Back to '+reelStudy.id:(tune?reference:'Original')
 $$('#movie [data-move]').forEach(el=>el.hidden=sequence.length<2)
 sync()
}
$('#compare').onclick=()=>{
 comparison=comparison===reference?(reelStudy===selected?null:reelStudy.id):reference
 showLogo()
}
const pause=$('#pause')
function openReel(){
 movie.showModal()
 pause.hidden=true
 reelStudy=selected
 showLogo()
 frame.srcdoc=location.protocol==='file:'?home:home.replace('</head>','<link rel="stylesheet" href="https://use.typekit.net/ism4trt.css"></head>')
}
$('#project').onclick=openReel
if(tune){
 $('#project').insertAdjacentHTML('afterend','<button hidden id="edit">'+icon('adjust')+'Edit settings</button>')
 $('#edit').onclick=()=>{
   values=[...current().settings]
   focusBox.close()
   change('adjust')
 }
}
if(eighth){
 const actions=document.createElement('div')
 actions.className='studyActions'
 $('#project').before(actions)
 actions.append($('#project'),$('#edit'))
 actions.insertAdjacentHTML('afterend','<div id="downloads"></div>')
}
frame.onload=()=>{
 if(!movie.open)return
 showLogo()
 const v=frame.contentDocument.querySelector('video')
 if(!v)return
 function status(){
   pause.hidden=!!v.error
   pause.setAttribute('aria-label',v.paused?'Play reel':'Pause reel')
   pause.innerHTML=icon(v.paused?'play':'pause')
 }
 const media=matchMedia('(max-aspect-ratio: 2/3)')
 function setSource(autoplay){
   const t=v.currentTime
   v.src=(location.protocol==='file:'?'../../../site/':'/')+(media.matches?'hero-portrait.mp4':'hero.mp4')
   v.muted=true
   if(t)v.currentTime=t
   if(autoplay)v.play().catch(status)
 }
 media.onchange=()=>setSource(!v.paused)
 movie.onclose=()=>{
   media.onchange=null
   v.pause();pause.onclick=null
   frame.removeAttribute('srcdoc')
   if(focusBox.open)updateStudy()
   else restoreFamily()
 }
 v.onplaying=()=>{v.classList.add('playing');status()}
 v.onerror=()=>{v.classList.remove('playing');status()}
 v.onpause=v.onplay=status
 pause.onclick=()=>v.paused?v.play().catch(status):v.pause()
 setSource(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData)
 status()
}
const facets=[
 ['C',1,199.65,'M144.21 73.95H200.65M145.86 102.97H200.65','Flat ends','The C ends on two horizontal cuts, 29 units apart. Open Gate keeps those ends level across the three sloping panels.','B1'],
 ['R',220.88,198.48,'M387.37 109.19L419.36 167.24','The kick','The leg of the R leans out about 32 units as it drops 58. Kick repeats that exact diagonal at the lower tip of the C.','D2'],
 ['E',436.05,174.73,'M436.05 8.76H608.9V48.15H494.37V167.24H436.05Z','Shared weight','Both Es have a 58.32-unit stem. Their top bars are 39.39 units deep, just like the R. Dissolve uses these two measurements to open the panels in stages.','A1'],
 ['A',615.95,220.58,'M680.39 167.24L726.01 63.81L771.39 167.24','The missing bar','Turn the opening inside the A by 90° and its edges sit at nearly 24°. That is already the angle of the Parallax panels.','D1']
]
$('.typegrid').innerHTML=tune?construction():facets.map(([l,x,width,guide,name,desc,id])=>`
 <button class="diagram" data-jump="${id}">
   <svg class="letter" viewBox="${x-7} -4 ${width+14} 184" aria-label="${l}">
     <path opacity=".35" d="${letters[l]}"/>
     <path d="${guide}" fill="${l==='E'?'currentColor':'none'}" stroke="currentColor" stroke-width="${l==='E'?0:6}"/>
   </svg>
   <div><h3>${name}</h3><p>${desc}</p><div class="destination">${art(lookup(id))} ${id} &nbsp;${lookup(id).name} ${icon('right')}</div></div>
 </button>`).join('')
$('#notes').onclick=()=>$('#type').showModal()
$$('[data-jump]').forEach(btn=>btn.onclick=()=>{
 $('#type').close()
 const id=btn.dataset.jump
 begin(id,originals.some(o=>o.id===id)?originals:earlier.some(o=>o.id===id)?earlier:all)
 openDetail()
})
render()

function openLink(){
 const id=location.hash.slice(1).toUpperCase()
 if(id==='MOTION'&&hasMotion)return change('motion')
 if(id==='COMPARE'&&eighth)return change('pair')
 if(id==='ADJUST'&&tune)return change('adjust')
 if(id==='ALL')return change('all')
 if(seventh){
  if(id==='CLOUDS')return change(1)
  if(id==='EARLIER')return change('earlier')
  if(originals.some(item=>item.id===id)||earlier.some(item=>item.id===id)){
   change(earlier.some(item=>item.id===id)?'earlier':'old')
   begin(id,items())
   return openDetail()
  }
  const variant=alternates.find(item=>item.id===id)
  if(variant){
   change(groups.findIndex(g=>g.items.some(i=>i.id===variant.base)))
   begin(variant.base,all)
   comparison=id
   return openDetail()
  }
 }
 if(!all.some(item=>item.id===id))return
 change(groups.findIndex(g=>g.items.some(i=>i.id===id)))
 begin(id,all)
 openDetail()
}
openLink()

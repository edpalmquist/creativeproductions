// The client board has one entry per number. Neither the overview nor a
// detail view writes preferences, even when opened from an older link.
const one=selector=>document.querySelector(selector)
const all=selector=>[...document.querySelectorAll(selector)]
const dialog=one('dialog')
const splitPair=one('.splits')
const splits=all('[data-split]')
const press=(button,active)=>button.setAttribute('aria-pressed',String(active))
let current=0
let opener

function show(index){
  current=(index+studies.length)%studies.length
  const item=studies[current]
  one('#selected').textContent=item.id
  one('#detail-note').textContent=item.note
  one('#position').textContent=(current+1)+' of '+studies.length
  for(const use of all('dialog use')){
    use.setAttribute('href','#art-'+item.id)
    use.ownerSVGElement.setAttribute('viewBox','0 0 '+item.width+' '+item.height)
  }
  for(const drawing of all('[data-formation]')) drawing.hidden=drawing.dataset.formation!==item.id
  const comparing=splits.some(button=>button.dataset.split===item.id)
  // Keep focus inside the dialog when a key or swipe leaves the split pair.
  if(!comparing&&splitPair.contains(document.activeElement))one('#back').focus({preventScroll:true})
  splitPair.hidden=!comparing
  for(const button of splits)press(button,button.dataset.split===item.id)
}

for(const button of all('[data-open]'))button.onclick=()=>{
  opener=button
  show(studies.findIndex(item=>item.id===button.dataset.open))
  dialog.showModal()
  dialog.scrollTop=0
}
for(const button of splits)button.onclick=()=>show(studies.findIndex(item=>item.id===button.dataset.split))
for(const button of all('[data-reverse]'))button.onclick=()=>{
  const light=document.documentElement.classList.toggle('reverse')
  for(const control of all('[data-reverse]'))press(control,light)
  one('meta[name="theme-color"]').content=light?'#ffffff':'#290f1f'
}
for(const button of all('[data-frame]'))button.onclick=()=>{
  for(const control of all('[data-frame]'))press(control,button===control)
  all('.frame img').forEach((el,i)=>el.hidden=String(i)!==button.dataset.frame)
}
one('#back').onclick=()=>dialog.close()
one('#prev').onclick=()=>show(current-1)
one('#next').onclick=()=>show(current+1)
dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}))
dialog.addEventListener('keydown',event=>{
  if(event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault()
    show(current+(event.key==='ArrowRight'?1:-1))
  }
})
let gesture
dialog.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button')||!e.target.closest('.exhibit,.frame'))return
  gesture=e
  dialog.setPointerCapture(e.pointerId)
})
dialog.addEventListener('pointerup',e=>{
  if(gesture?.pointerId!==e.pointerId)return
  const distance=e.clientX-gesture.clientX
  if(Math.abs(distance)>Math.max(40,1.6*Math.abs(e.clientY-gesture.clientY)))show(current+(distance<0?1:-1))
  gesture=null
})
dialog.addEventListener('pointercancel',()=>gesture=null)

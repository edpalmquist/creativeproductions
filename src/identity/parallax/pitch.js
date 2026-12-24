let sides=['M1','M3']
function drawComparison(){
 const list=[...all,...[...picks].filter(k=>custom.has(k)).map(lookup)]
 const options=id=>list.map(item=>'<option value="'+item.id+'" '+(item.id===id?'selected':'')+'>'+item.id+'  '+item.name+'</option>').join('')
 gallery.dataset.size=2
 gallery.classList.add('split')
 gallery.innerHTML=sides.map((id,i)=>{
  if(!list.some(it=>it.id===id))sides[i]=id=all[i].id
  const item=lookup(id)
  return `<article>
    <div class="picker"><select aria-label="${i?'Second':'First'} mark" data-side="${i}">${options(id)}</select>
    <button class="save" data-id="${id}">${icon('star')}</button></div>
    <button class="artwork" data-study="${id}" aria-label="Inspect ${id}">${icon('zoom')}${art(item)}${art(item,true)}</button>
    <p>${item.idea||item.detail}</p></article>`
 }).join('')
 gallery.oninput=e=>{
  const side=e.target.dataset.side
  if(side===undefined)return
  sides[side]=e.target.value
  drawComparison()
  gallery.querySelectorAll('select')[side].focus({preventScroll:true})
 }
 sync()
}
function fineCustom(id,settings){
 const detail=fineFields.map(([name],i)=>name+' '+(i===1&&!settings[6]?'53 / 45.69':settings[i])).join('  ·  ')
 return {id,name:'Custom',...refinement(settings),settings:[...settings],detail}
}
function fineSteps(){
 return [['M1','Starting point'],['M2','One stroke width'],['M3','Shorter offset'],['N1','Aligned ends']].map(([id,title])=>[id,lookup(id).d,title,lookup(id).detail])
}
function downloadLinks(item){
 const ink=document.documentElement.classList.contains('light')?'#290f1f':'#ffffff'
 const color=ink==='#ffffff'?'White':'Plum'
 const link=full=>{
  const svg=art(item,full).replace(/ aria-hidden="true" class="[^"]+"/,' fill="'+ink+'"')
    .replace('><path','><title>Creative Productions — '+item.id+' '+item.name+'</title><path')
  return '<a download="Creative-Productions-'+item.id+'-'+(full?'Logo':'Mark')+'-'+color+'.svg" href="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'">'+(full?'Full logo':'Mark')+'</a>'
 }
 $('#downloads').innerHTML='<span>'+color+' SVG</span>'+link(true)+link(false)
}

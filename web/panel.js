const card=$('card'),head=$('head'),bodyPanel=$('reading'),nav=$('nav')
const node=(tag,text,cls)=>{
  const el=document.createElement(tag)
  if(text!=null)el.textContent=text
  if(cls)el.className=cls
  return el
}
function button(text,fn,cls,title){
  const b=node('button',text,cls)
  b.onclick=fn
  if(title){b.title=title;b.setAttribute('aria-label',title)}
  return b
}
function badge(type){
  const icon=node('span',null,'badge')
  icon.innerHTML=emblem(type)
  return icon
}
const options={},prefKey='tongjian.layers.1'
let density=1,saved={}
try{saved=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
function persist(){
  try{localStorage.setItem(prefKey,JSON.stringify({...options,density}))}catch{}
}
function buildOptions(){
  const box=$('options')
  box.replaceChildren()
  for(const key of [...Object.keys(groups),...Object.keys(tones)]){
    if(key==='军事')box.append(node('h3','事件类别'))
    const label=node('label'),input=node('input')
    input.type='checkbox'
    input.checked=options[key]=saved[key]!==false
    if(key==='城址复原')input.id='siteToggle'
    input.onchange=()=>{
      options[key]=input.checked
      persist()
      if(ready){
        if(groups[key])toggleGroup(key)
        refreshEvents()
        highlight()
      }
    }
    label.append(input,key)
    box.append(label)
  }
  const menu=node('select')
  menu.setAttribute('aria-label','事件密度')
  ;['精简','适中','丰富'].forEach((t,i)=>menu.add(new Option(t,i)))
  density=[0,1,2].includes(saved.density)?saved.density:1
  menu.value=density
  menu.onchange=()=>{density=Number(menu.value);persist();refreshEvents()}
  box.append(node('h3','事件密度'),menu,button('恢复默认',()=>{
    saved={}
    buildOptions()
    persist()
    if(ready){Object.keys(groups).forEach(toggleGroup);refreshEvents();highlight()}
  }))
}
buildOptions()
for(const [t,[,name]] of Object.entries(icons)){
  const item=node('span',name)
  item.prepend(badge(t))
  $('iconKey').append(item)
}
function identify(name,coord){
  return Object.keys(chronicle.places).find(k=>{
    const p=chronicle.places[k]
    return p.name===name&&p.coord&&Math.hypot(p.coord[0]-coord[0],p.coord[1]-coord[1])<.09
  })
}
function placeFor(id){
  const p=mapPlaces[id]
  const f=previous.places.find(f=>f.properties.id===id)
  const period=p.periods?.find(t=>visibleAt(t,year))
  return {...f?.properties,...p,...period,id,coord:f?.geometry.coordinates||siteLocation(p.name,year,p.coord)}
}
const initialView=()=>({mode:'none',sheet:1,scroll:0})
let view=initialView(),trail=[]
function resetFocus(){
  if(ready&&view.mode!=='none')map.stop()
  view=initialView()
  trail=[]
}
function clearFocus(){
  resetFocus()
  renderPanel()
}
function remember(){
  view.scroll=bodyPanel.scrollTop
  view.open=[...bodyPanel.querySelectorAll('details')].map(d=>d.open)
  trail.push({...view,year})
}
function activate(next,y=year){
  if(next.mode===view.mode&&(next.data===view.data||
    (view.mode==='place'&&view.data.name===next.data.name&&String(view.data.coord)===String(next.data.coord))))return locate()
  remember()
  view={...initialView(),...next}
  display(y)
}
function display(y){
  map.stop()
  if(year!==y)choose(y,true)
  else renderPanel()
  locate()
}
function back(){
  if(!trail.length)return clearFocus()
  view=trail.pop()
  display(view.year)
}
const openEvent=s=>activate({mode:'event',data:s},s.year)
const openPlace=p=>activate({mode:'place',data:p})
function focusedPoints(){
  if(view.mode==='none')return []
  const list=view.mode==='place'?[view.data]:view.data.placeIds.map(placeFor)
  return list.filter(p=>p.coord)
}
function highlight(){
  const s=view.mode==='event'&&view.data
  const points=focusedPoints().map(p=>point(p.coord,s&&p.id===s.placeIds[0]&&options.历史事件&&options[icons[s.type][0]]?{icon:'ink-'+s.type}:{}))
  map.getSource('selection').setData(collection(points))
  map.setPaintProperty('events','icon-opacity',s ? .53 : 1)
}
function viewPadding(){
  const h=$('map').clientHeight,w=$('map').clientWidth
  return compact()?{top:16,left:14,right:14,bottom:Math.min(h*.6,(view.sheet===1&&view.mode==='event'?h*.48:card.offsetHeight)+20)}:
    {top:24,left:Math.min(w*.51,card.offsetWidth+32),right:30,bottom:32}
}
function locate(){
  const coords=focusedPoints().map(p=>p.coord)
  if(!coords.length)return
  const padding=viewPadding()
  if(coords.length>1){
    const bounds=new maplibregl.LngLatBounds()
    coords.forEach(c=>bounds.extend(c))
    return map.fitBounds(bounds,{padding,duration:850,maxZoom:10,retainPadding:false})
  }
  const center=coords[0],p=map.project(center)
  const offset=[(padding.left-padding.right)/2,(padding.top-padding.bottom)/2]
  const place=view.mode==='place'
  if(place&&p.x>padding.left&&p.y>45&&p.x<$('map').clientWidth-40&&p.y<$('map').clientHeight-padding.bottom)return
  const zoom=place?map.getZoom():Math.max(map.getZoom(),8)
  map.flyTo({center,zoom,offset,duration:place?450:900})
}
function eventRow(s,dated=false){
  const b=button((dated?yearLabel(s.year)+' · ':'')+s.title,()=>openEvent(s),'row')
  b.prepend(badge(s.type))
  return b
}
const section=t=>bodyPanel.append(node('h3',t))
function paragraph(t){if(t)bodyPanel.append(node('p',t))}
function fold(title,content){
  if(!content)return
  const d=node('details')
  d.append(node('summary',title),node('p',content))
  bodyPanel.append(d)
}
function overview(){
  const events=previous.events
  const eraName=era.key==='qin'&&year>=-206?'楚汉之际':era.title
  head.append(node('strong',yearLabel(year)),node('small',eraName),
    button(view.mini?'＋':'−',()=>{view.mini=!view.mini;view.sheet=1;renderPanel()},'end',view.mini?'展开':'收起'))
  if(view.mini)return
  paragraph(frame.caption)
  if(!events.length)bodyPanel.append(node('small','本年暂无已收录的纪事'))
  if(events.length){
    section(view.all?'本年纪事':'本年大事')
    const list=view.all?events:[...events].sort((a,b)=>b.importance-a.importance).slice(0,3)
    list.forEach(s=>bodyPanel.append(eventRow(s)))
    if(events.length>3)nav.append(button(view.all?'收起':'全部纪事 · '+events.length,()=>{view.all=!view.all;renderPanel()}))
  }
  const dates=[...new Set(scenes.map(s=>s.year))]
  const before=dates.findLast(y=>y<year),after=dates.find(y=>y>year)
  nav.className='yearNav'
  for(const [y,arrow] of [[before,'‹ '],[after,'› ']])if(y)
    nav.append(button(arrow+yearLabel(y),()=>choose(y),null,'跳至有纪事的年份 '+yearLabel(y)))
}
function placePanel(p){
  const label={depot:'军事后勤',ferry:'渡口',city:'城邑',pass:'关隘',capital:'都城',country:'政权',neighbor:'邻国'}[p.kind]||(p.site?'城址复原':'地点')
  bodyPanel.append(node('small',[label,p.polity,p.admin].filter(Boolean).join(' · ')),node('h1',p.name))
  if(p.approx)paragraph(p.approx)
  if(p.modern)paragraph('今 '+p.modern)
  if(p.coord&&!p.polity&&!['country','neighbor'].includes(p.kind)){
    const regions=frame.polities.filter(r=>containsPoint(atlas.shapes[r.shape],p.coord))
    if(regions.length)paragraph('分期图示范围 · '+regions.map(r=>r.title).join('、'))
  }
  paragraph(p.summary||p.note)
  paragraph(p.range)
  if(p.volume)paragraph('《资治通鉴》同名见卷'+p.volume)
  if(p.source){
    const a=node('a','查看原图出处')
    a.href=p.source;a.target='_blank';a.rel='noopener'
    bodyPanel.append(a)
  }
  const matches=scenes.filter(s=>s.placeIds.includes(p.id))
  for(const current of [true,false]){
    const list=matches.filter(s=>(s.year===year)===current)
    if(list.length)section(current?'本年纪事':'历年纪事')
    list.forEach(s=>bodyPanel.append(eventRow(s,!current)))
  }
  fold('历史沿革',p.history)
  if(p.coord)nav.append(button('⌖  定位',()=>map.flyTo({center:p.coord,zoom:Math.max(8,map.getZoom()),
    offset:compact()?[0,-viewPadding().bottom/2]:[viewPadding().left/2,0],duration:800})))
}
function eventPanel(s){
  const [category,label]=icons[s.type]
  const meta=node('small',[category,label,s.dateLabel,s.reference?.volume&&'通鉴卷'+s.reference.volume].filter(Boolean).join(' · '))
  meta.prepend(badge(s.type))
  bodyPanel.append(meta,node('h1',s.title))
  if(mapPlaces[s.placeIds[0]]?.approx)paragraph(mapPlaces[s.placeIds[0]].approx)
  paragraph(s.summary)
  if(s.parties?.length)paragraph(s.parties.join(' · '))
  if(s.people?.length)paragraph('人物　'+s.people.join('、'))
  if(s.placeIds.length){
    section('相关地点')
    for(const id of s.placeIds)bodyPanel.append(button(chronicle.places[id].name+' ›',()=>openPlace(placeFor(id)),'chip'))
  }
  if(s.steps.length)section('事件经过')
  for(const a of s.steps){
    const item=node('article')
    item.append(node('b',a.actor),node('p',a.verb))
    if(a.controlAfter)item.append(node('small','守方 · '+a.controlAfter))
    bodyPanel.append(item)
  }
  if(s.result){section('结果');paragraph(s.result)}
  fold('《资治通鉴》原文',s.reference?.excerpt)
  fold('相关课程',s.reference?.lesson)
  for(const delta of [-1,1]){
    const other=scenes[scenes.indexOf(s)+delta]
    const b=button(delta<0?'‹ 上一事件':'下一事件 ›',()=>openEvent(other),null,other?.title)
    b.disabled=!other
    nav.append(b)
  }
}
function renderPanel(){
  card.getAnimations().forEach(a=>a.finish())
  const old=card.offsetHeight
  for(const el of [head,bodyPanel,nav])el.replaceChildren()
  card.dataset.mode=view.mode
  card.dataset.sheet=view.sheet
  card.classList.toggle('mini',!!view.mini)
  nav.className=''
  if(view.mode==='none')overview()
  else{
    head.append(button('←',back,null,'返回'),node('strong',yearLabel(year)),node('span',view.data.title||view.data.name,'sheetTitle'),button('×',clearFocus,'end','关闭'))
    if(view.mode==='place')placePanel(view.data)
    else eventPanel(view.data)
  }
  bodyPanel.querySelectorAll('details').forEach((d,i)=>d.open=!!view.open?.[i])
  bodyPanel.scrollTop=view.scroll
  highlight()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const height=card.offsetHeight
    if(old&&old!==height){
      const transition=card.animate([{height:old+'px'},{height:height+'px'}],{duration:230,easing:'ease-out'})
      if(view.scroll){
        const restored=view
        transition.onfinish=()=>{if(view===restored)bodyPanel.scrollTop=restored.scroll}
      }
    }
    bodyPanel.animate([{opacity:.35},{opacity:1}],180)
  }
}

const targets=['events','places','sites','transport','countries']
let interactiveLayers
function hit(e){
  const find=area=>{
    const hits=map.queryRenderedFeatures(area,{layers:interactiveLayers})
    for(const source of targets){
      const f=hits.find(f=>{
        if(f.source!==source||f.properties.kind==='road')return false
        if(f.layer.id==='cityName'&&map.getZoom()<=4)return false
        if(source!=='events'||f.properties.cluster)return true
        // The padded symbol box also contains the city anchor. Leave that tap for the city.
        const anchor=map.project(f.geometry.coordinates)
        const dx=e.point.x-anchor.x,dy=e.point.y-anchor.y
        return Math.hypot(dx,dy)>(compact()?12:8)
      })
      if(f)return f
    }
  }
  const {x,y}=e.point
  return find(e.point)||(compact()&&find([[x-9,y-9],[x+9,y+9]]))
}
map.on('click',async e=>{
  if(!ready)return
  const f=hit(e)
  if(!f){if(view.mode!=='none'||view.all)clearFocus();return}
  const p=f.properties
  const coord=f.geometry.type==='Point'?f.geometry.coordinates:e.lngLat.toArray()
  if(f.source==='events'){
    if(p.cluster){
      const key=pinKey
      try{
        const zoom=await map.getSource('events').getClusterExpansionZoom(p.cluster_id)
        if(key===pinKey)map.easeTo({center:coord,zoom,duration:450})
      }catch{ /* Year changed during worker request. */ }
      return
    }
    const list=visibleGroups.get(p.id)
    if(!list)return
    if(list.length===1)return openEvent(list[0])
    return openPlace(placeFor(p.id))
  }
  if(f.source==='transport'){
    const site=placeFor(p.link)
    return openPlace({...site,coord,name:p.name,kind:p.kind,summary:p.summary,range:'秦汉交通示意 · 位置取附近地点'})
  }
  const id=p.id||(f.source!=='countries'?identify(p.name,coord):undefined)
  openPlace({...p,...(id&&chronicle.places[id]?placeFor(id):{}),id,coord})
})
map.on('mousemove',e=>{
  if(!ready||map.isMoving())return
  const f=hit(e),canvas=map.getCanvas(),p=f?.properties
  canvas.style.cursor=f?'pointer':''
  canvas.title=p?.cluster?p.total+' 条纪事':p?.title||[p?.name,p?.modern].filter(Boolean).join(' · ')
})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!ready||$('info').open)return
  const menu=document.querySelector('header details[open]')
  if(menu)menu.open=false
  else clearFocus()
})
const handle=$('handle')
let drag
handle.onpointerdown=e=>{
  handle.setPointerCapture(e.pointerId)
  drag={y:e.clientY,h:card.offsetHeight}
}
handle.onpointermove=e=>{
  if(drag){drag.last=e.clientY;card.style.height=Math.max(66,drag.h+drag.y-e.clientY)+'px'}
}
handle.onlostpointercapture=e=>{
  if(!drag)return
  const dy=(drag.last??drag.y)-drag.y
  drag=null
  card.style.height=''
  if(dy>105&&view.sheet<=1&&view.mode!=='none')return clearFocus()
  if(Math.abs(dy)>18)view.sheet=Math.max(0,Math.min(2,view.sheet-Math.sign(dy)))
  else view.sheet=(view.sheet+1)%3
  if(view.mini){view.mini=false;view.sheet=1;renderPanel()}
  card.dataset.sheet=view.sheet
}
handle.onkeydown=e=>{
  if(['Enter',' '].includes(e.key))card.dataset.sheet=view.sheet=(view.sheet+1)%3
}

const $=id=>document.getElementById(id)
const coord=([x,y])=>[y,x]
const compact=()=>innerWidth<=760
const map=L.map('map',{zoomControl:false,fadeAnimation:false,zoomSnap:.25,zoomDelta:.5,minZoom:3.75,maxZoom:14,
  maxBounds:[[4,52],[61,156]],maxBoundsViscosity:1,preferCanvas:true,attributionControl:false})
L.control.scale({imperial:false}).addTo(map)
function home(){
  map.fitBounds([[26,102],[42,123]],{paddingTopLeft:compact()?[0,90]:[240,15],paddingBottomRight:[20,20],animate:false})
}
home()
const layers={}
for(const [i,name] of ['land','borders','terrain','water','dots','names'].entries()){
  map.createPane(name).style.zIndex=250+i*40
  layers[name]=L.layerGroup().addTo(map)
}
const eventPins=L.layerGroup().addTo(map)
const options={政权疆域:true,山地阴影:true,河流湖泊:true,城址复原:true,纪事地点:true,都城:true,城邑:true,关隘:true}
for(const key of Object.keys(options)){
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox';box.checked=true
  if(key==='城址复原')box.id='siteToggle'
  box.onchange=()=>{options[key]=box.checked;draw()}
  label.append(box,' '+key);$('options').append(label)
}
const sea='#a8d8f2'
L.geoJSON(atlas.land,{pane:'land',interactive:false,style:{fillColor:'#ffffff',fillOpacity:1,color:'#83bddc',weight:1}}).addTo(layers.land)
// The upstream relief extends 80 / 40 SVG units beyond a 1000 x 700 Mercator viewport.
const rad=Math.PI/180
const merc=y=>Math.asinh(Math.tan(y*rad))/rad
const scale=Math.min(1000/76,700/(merc(55)-merc(14)))
const lat=y=>Math.atan(Math.sinh(((merc(55)+merc(14))/2+(350-y)/scale)*rad))/rad
const bounds=[[lat(740),104-580/scale],[lat(-40),104+580/scale]]
const overview=L.imageOverlay('data/terrain.webp',bounds,{pane:'terrain',opacity:.21}).addTo(layers.terrain)
let zoomPending=false,zoomTimer
map.on('zoomstart',()=>{
  clearTimeout(zoomTimer)
  zoomPending=true
  siteRevision++
})
const relief=new ReliefGrid({pane:'terrain',minZoom:7,maxZoom:14,noWrap:true,
  bounds,updateWhenIdle:true,keepBuffer:1}).addTo(layers.terrain)
function adjustOverview(){
  overview.setOpacity(map.hasLayer(relief)&&map.getZoom()>=7&&relief.hasDetail?.() ? .035 : .21)
}
relief.on('load tileload',adjustOverview)

const populated=new Map()
let year=-403, frame, era, scene=null, step=0, focus=null
const textNode=s=>{const n=document.createElement('span');n.textContent=s;return n}
const riverGrid=new RiverGrid({pane:'water',bounds,noWrap:true,minZoom:8,maxZoom:14,
  updateWhenIdle:true,keepBuffer:1})
function updateRiverCredit(){
  const tiles=riverGrid.getContainer()?.querySelectorAll('canvas[data-source=detail]')||[]
  const view=map.getContainer().getBoundingClientRect()
  $('riverCredit').hidden=!map.hasLayer(riverGrid)||![...tiles].some(tile=>{
    const rect=tile.getBoundingClientRect()
    return rect.right>view.left&&rect.left<view.right&&rect.top<view.bottom&&rect.bottom>view.top
  })
}
riverGrid.on('tileload load remove',updateRiverCredit)
let detailed=false
// A drag can interrupt flyTo with only a moveend.
map.on('zoomend moveend',()=>{
  if(!zoomPending)return
  clearTimeout(zoomTimer)
  zoomTimer=setTimeout(()=>{
    zoomPending=false
    if(detailed!==(map.getZoom()>=8))water()
    for(const grid of [relief,riverGrid]){
      if(map.hasLayer(grid))grid._update()
    }
    adjustOverview()
    refreshViewport()
  },2000)
})
function water(){
  const group=layers.water
  detailed=map.getZoom()>=8
  const showGrid=detailed&&options.河流湖泊
  if(showGrid)riverGrid.addTo(map)
  else riverGrid.remove()
  group.clearLayers()
  const fill={pane:'water',color:sea,weight:0,fillOpacity:1,interactive:false}
  for(const p of atlas.paleoSea)if(visibleAt(p,year))
    L.geoJSON({type:'MultiPolygon',coordinates:p.polys},{...fill,style:fill}).addTo(group)
  if(!options.河流湖泊)return
  for(const lake of atlas.lakes)if(visibleAt(lake,year))
    L.polygon(lake.rings.map(r=>r.map(coord)),{...fill,color:'#86c8ed'}).addTo(group)
  for(const r of atlas.rivers)if(visibleAt(r,year)&&(!showGrid||r.appear!=null||r.vanish!=null))
    L.polyline(r.lines.map(line=>line.map(coord)),{pane:'water',color:'#499ed6',opacity:r.rank < 3 ? .84 : .58,weight:r.rank<2?2:r.rank<4?1.25:.75,interactive:false}).addTo(group)
}
function borders(){
  layers.borders.clearLayers()
  $('places').replaceChildren()
  const polities=frame.polities.filter(p=>p.role!=='neighbor')
  for(const p of polities){
    const button=document.createElement('button'),swatch=document.createElement('i')
    swatch.style.background=p.tint
    button.append(swatch,p.title)
    button.onclick=()=>{
      $('legend').open=false
      map.setView(coord(p.anchor),Math.max(map.getZoom(),6.5))
    }
    $('places').append(button)
  }
  if(!options.政权疆域)return
  for(const p of [...frame.polities].reverse()){
    const outer=p.role==='neighbor'
    L.geoJSON(atlas.shapes[p.shape],{pane:'borders',style:{fillColor:p.tint,fillOpacity:outer ? .055 : .145,
      color:outer?'#84969e':p.tint,weight:outer?.8:1.45,opacity:.72,smoothFactor:.5}})
      .bindPopup(textNode(yearLabel(year)+' · '+p.title)).addTo(layers.borders)
  }
}
function bindPlace(marker,name,desc){
  const event=options.纪事地点&&scenes.find(s=>s.year===year&&s.place===name)
  if(event&&event!==scene)marker.on('click',()=>openStory(event))
  else marker.bindPopup(textNode(desc))
}
function markers(){
  populated.clear()
  layers.dots.clearLayers()
  function place(p,kind){
    const {name,volume}=siteAt(p,year)
    if(!name)return
    const pass=kind==='pass',capital=kind==='capital'
    const event=scenes.find(s=>s.year===year&&s.place===name)
    const pos=coord(siteLocation(name,year,event?.coord||p.coord))
    const desc=[name,pass?'关隘':capital?'都城':'城邑',p.modern?'今 '+p.modern:'',p.range,'同名见卷'+volume].filter(Boolean).join(' · ')
    const color=pass?'#a23c21':'#182331'
    const marker=pass?L.marker(pos,{pane:'dots',icon:L.divIcon({className:'diamond',iconSize:[10,10]}),title:name}):
      L.circleMarker(pos,{pane:'dots',radius:capital?5:3,weight:1.2,color:'#ffffff',fillColor:color,fillOpacity:1})
    bindPlace(marker,name,desc)
    marker.addTo(layers.dots)
    populated.set(marker,{kind,name,pos,desc})
  }
  for(const p of era.cities)if(visibleAt(p,year)){
    const capital=capitalAt(p,year)
    if(capital?options.都城:options.城邑)place(p,capital?'capital':'city')
  }
  if(options.关隘)for(const p of atlas.passes)if(visibleAt(p,year))place(p,'pass')
  refreshViewport()
}
function refreshViewport(){
  if(zoomPending)return
  updateRiverCredit()
  refreshSites()
  $('map').classList.toggle('closeup',map.getZoom()>=9)
  labels()
}
function labels(){
  layers.names.clearLayers()
  const size=map.getSize(),used=[],points=[]
  const overlaps=(x,y,w,h)=>used.some(([a,b,c,d])=>Math.abs(x-a)<(w+c)/2+3&&Math.abs(y-b)<(h+d)/2+2)
  for(const {pos} of populated.values()){
    const {x,y}=map.latLngToContainerPoint(pos);points.push([x,y,10,10])
  }
  function add(pos,name,kind,desc){
    const point=map.latLngToContainerPoint(pos)
    const country=kind==='country'||kind==='neighbor'
    const h=kind==='country'?24:map.getZoom()>=9?20:16,w=h*name.length
    const offsets=country?[[0,0],[0,-16],[0,16],[-14,0],[14,0],[0,-26],[-22,12],[20,-20],[22,12]]:[[0,-16],[0,16],[w/2+9,0],[-w/2-9,0]]
    if(country)offsets.sort(([a,b],[c,d])=>{
      const cost=(dx,dy)=>Math.hypot(dx,dy)+points.filter(([x,y])=>Math.abs(x-point.x-dx)<w/2+5&&Math.abs(y-point.y-dy)<h/2+5).length*24
      return cost(a,b)-cost(c,d)
    })
    for(const [dx,dy] of offsets){
      const x=point.x+dx,y=point.y+dy
      if(x<-50||y<-50||x>size.x+50||y>size.y+50||overlaps(x,y,w,h))continue
      used.push([x,y,w,h])
      const marker=L.marker(pos,{pane:'names',keyboard:false,interactive:!country,
        icon:L.divIcon({className:'tag '+kind,html:textNode(name),iconSize:[0,0],iconAnchor:[-dx,-dy]})})
      if(!country)bindPlace(marker,name,desc)
      marker.addTo(layers.names)
      break
    }
  }
  if(options.政权疆域)for(const p of frame.polities){
    const neighbor=p.role==='neighbor'
    add(coord(p.anchor),p.title,neighbor?'neighbor':'country')
  }
  used.push(...points)
  for(const kind of ['pass','capital','city'])for(const item of populated.values()){
    if(item.kind===kind&&(kind!=='city'||map.getZoom()>=5.5))add(item.pos,item.name,kind,item.desc)
  }
}
function openStory(s){
  $('stories').open=false
  const target=coord(siteLocation(s.place,s.year,s.coord))
  const zoom=s.place==='咸阳'?14:s.place==='未央宫'?13:s.place==='长安'?12:9
  // Aim at the center of the uncovered map in one continuous flight.
  const offset=compact()?[0,-100]:[-110,0]
  const center=map.unproject(map.project(target,zoom).add(offset),zoom)
  const duration=Math.min(2.2,1.1+Math.abs(zoom-map.getZoom())*.14)
  map.flyTo(center,zoom,{duration,animate:!matchMedia('(prefers-reduced-motion: reduce)').matches})
  scene=s
  step=0
  choose(s.year,true)
}
function storyButton(s,full){
  const btn=document.createElement('button')
  btn.textContent=(full?yearLabel(s.year)+'　':'')+s.title
  btn.onclick=()=>openStory(s)
  return btn
}
function renderScene(){
  if(focus)focus.remove()
  eventPins.clearLayers()
  $('annual').replaceChildren()
  $('story').hidden=!scene
  for(const s of scenes.filter(s=>s.year===year&&s!==scene)){
    const button=storyButton(s,false)
    $('annual').append(button)
    if(options.纪事地点){
      const icon=L.divIcon({className:'eventPin',iconSize:[14,14]})
      L.marker(coord(siteLocation(s.place,s.year,s.coord)),{icon,title:s.title,alt:s.title})
        .bindTooltip(textNode(s.place+' · '+s.title)).on('click',()=>button.click()).addTo(eventPins)
    }
  }
  if(!scene)return
  $('storyTitle').textContent=scene.title+' · 卷'+scene.volume
  $('actions').replaceChildren()
  scene.steps.forEach((a,i)=>{
    const btn=document.createElement('button')
    btn.textContent=a.actor+' · '+a.verb
    btn.setAttribute('aria-pressed',i===step)
    btn.onclick=()=>{step=i;renderScene()}
    $('actions').append(btn)
  })
  const owner=scene.steps.slice(0,step+1).findLast(a=>a.controlAfter)?.controlAfter
  const a=scene.steps[step]
  const box=document.createElement('div')
  const heading=document.createElement('b')
  heading.textContent=scene.place+'　'+(step+1)+' / '+scene.steps.length
  box.append(heading,document.createElement('br'),a.actor+' · '+a.verb)
  if(owner)box.append(document.createElement('br'),'守方　'+owner)
  focus=L.tooltip({permanent:true,direction:'top',offset:[0,scene.place==='咸阳'?-107:-38],className:'sceneTip'})
    .setLatLng(coord(siteLocation(scene.place,scene.year,scene.coord))).setContent(box).addTo(map)
}
for(const s of scenes)$('storyList').append(storyButton(s,true))
$('exit').onclick=()=>choose(year)
function draw(){
  map.closePopup()
  const period=periodAt(atlas,year)
  era=period.era;frame=period.frame
  $('year').textContent=yearLabel(year)
  $('era').textContent=era.key==='qin'&&year>=-206?'楚汉之际':era.title
  $('count').textContent='分期 '+(era.phases.indexOf(period.phase)+1)+' / '+era.phases.length
  $('caption').textContent=frame.caption
  $('slider').value=years.indexOf(year)
  $('slider').setAttribute('aria-valuetext',yearLabel(year))
  $('jump').value=era.fromYear
  $('track').style.setProperty('--active',palette[atlas.eras.indexOf(era)])
  $('prev').disabled=year===years[0];$('next').disabled=year===years.at(-1)
  if(options.山地阴影)layers.terrain.addTo(map)
  else layers.terrain.remove()
  borders();water();markers();renderScene()
}
function choose(y,keepScene=false){
  if(!years.includes(y))return
  if(!keepScene)scene=null
  year=y;draw()
  if(location.protocol.startsWith('http'))history.replaceState(null,'','?year='+year)
}
const palette=['#397f78','#b85a40','#b48b44','#567ea4','#995a75','#48949d','#797297','#bb7053','#4b998b','#42698a','#a77346']
const bands=atlas.eras.map((d,i)=>{
  $('jump').add(new Option(d.title,d.fromYear))
  // The thumb centre travels between two 9 px insets. Split neighbouring years halfway.
  function edge(index){
    const t=(index-.5)/(years.length-1)
    return 'calc('+100*t+'% + '+(9-18*t)+'px)'
  }
  const start=i===0?'0%':edge(years.indexOf(d.fromYear))
  const end=atlas.eras[i+1]?edge(years.indexOf(atlas.eras[i+1].fromYear)):'100%'
  return palette[i]+' '+start+' '+end
})
$('track').style.setProperty('--bands','linear-gradient(to right,'+bands.join(',')+')')
function preview(e){
  const rect=$('slider').getBoundingClientRect()
  const ratio=Math.max(0,Math.min(1,(e.clientX-rect.left-9)/(rect.width-18)))
  const y=years[Math.round(ratio*(years.length-1))]
  const peek=$('peek')
  peek.textContent=periodAt(atlas,y).era.title+' · '+yearLabel(y)
  peek.hidden=false
  peek.style.left=Math.max(32,Math.min(rect.width-32,ratio*rect.width))+'px'
}
$('slider').onpointermove=preview
$('slider').onpointerleave=$('slider').onpointercancel=$('slider').onpointerup=()=>{$('peek').hidden=true}
$('jump').onchange=e=>choose(Number(e.target.value))
let request
$('slider').oninput=e=>{
  const y=years[e.target.valueAsNumber]
  cancelAnimationFrame(request)
  request=requestAnimationFrame(()=>choose(y))
}
$('prev').onclick=()=>choose(years[years.indexOf(year)-1])
$('next').onclick=()=>choose(years[years.indexOf(year)+1])
$('fit').onclick=home
$('source').onclick=()=>$('info').showModal()
document.addEventListener('click',e=>{for(const k of ['layers','stories','legend','siteMenu'])if(!$(k).contains(e.target))$(k).open=false})

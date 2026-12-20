const $=id=>document.getElementById(id)
const compact=()=>innerWidth<=760
// MapLibre's 512 px world tiles give the old 256 px camera scale at zoom - 1.
function createMap(config){
  try{return new maplibregl.Map(config)}
  catch(error){
    $('map').textContent='地图初始化失败。请确认浏览器支持 WebGL 2，并开启硬件加速后刷新。'
    throw error
  }
}
const map=createMap({
  container:'map',style:{version:8,sources:{},layers:[{id:'ocean',type:'background',paint:{'background-color':sea}}]},
  center:[111,34],zoom:4,minZoom:2.75,maxZoom:13,maxBounds:[[52,4],[156,61]],
  attributionControl:false,renderWorldCopies:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,
  maxPitch:0,cancelPendingTileRequestsWhileZooming:true
})
// Tune notched wheels separately from precision touchpads.
map.scrollZoom.setWheelZoomRate(1/200)
map.touchZoomRotate.disableRotation()
map.keyboard.disableRotation()
map.addControl(new maplibregl.ScaleControl({unit:'metric'}),'bottom-left')
function home(){
  map.fitBounds([[102,26],[123,42]],{padding:compact()?{top:90,left:0,right:20,bottom:20}:
    {top:15,left:240,right:20,bottom:20},duration:ready?700:0,retainPadding:false})
}
let year=-403, frame, era, scene=null, step=0, focus=null, popup=null, ready=false
const options=Object.fromEntries(Object.keys(groups).map(k=>[k,true]))
for(const key of Object.keys(options)){
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox'
  box.checked=true
  if(key==='城址复原')box.id='siteToggle'
  box.onchange=()=>{
    options[key]=box.checked
    if(ready)toggleGroup(key)
  }
  label.append(box,' '+key)
  $('options').append(label)
}
function toggleGroup(key){
  for(const id of groups[key])map.setLayoutProperty(id,'visibility',options[key]?'visible':'none')
  popup?.remove()
  if(key==='城址复原')scheduleSites()
  updateWaterView()
}
let modernVisible=false,usingDetail=false
function useDetail(enabled){
  if(enabled===usingDetail)return
  usingDetail=enabled
  map.setPaintProperty('rivers','line-opacity',riverOpacity(enabled))
}
function updateWaterView(){
  const show=options.河流湖泊&&map.getZoom()>=7&&!historicalView(map.getBounds().toArray())
  if(show===modernVisible)return
  modernVisible=show
  for(const id of modernLayers)map.setLayoutProperty(id,'visibility',show?'visible':'none')
  $('riverCredit').hidden=!show
  if(!show)useDetail(false)
}
function checkWater(){
  if(modernVisible)useDetail(map.queryRenderedFeatures({layers:modernLayers}).length>0)
}
const snapshotAt=recentYears(y=>{
  const period=periodAt(atlas,y),places=[]
  const events=scenes.filter(s=>s.year===y)
  function place(p,kind){
    if(!visibleAt(p,y))return
    const {name,volume}=siteAt(p,y)
    if(!name)return
    const event=events.find(s=>s.place===name)
    const desc=[name,kind==='pass'?'关隘':kind==='capital'?'都城':'城邑',
      p.modern?'今 '+p.modern:'',p.range,'同名见卷'+volume].filter(Boolean).join(' · ')
    places.push(point(siteLocation(name,y,event?.coord||p.coord),{name,kind,desc}))
  }
  for(const p of period.era.cities)place(p,capitalAt(p,y)?'capital':'city')
  for(const p of atlas.passes)place(p,'pass')
  const dates=[...atlas.paleoSea,...atlas.lakes,...atlas.rivers]
  return {...period,places,placeKey:JSON.stringify(places),waterKey:dates.map(d=>+visibleAt(d,y)).join(''),events}
})
let previous
function syncYear(period){
  if(period.frame!==previous?.frame){
    const states=[...period.frame.polities].reverse()
    map.getSource('states').setData(collection(states.map(p=>feature(atlas.shapes[p.shape],
      {name:p.title,tint:p.tint||'#84969e',kind:p.role}))))
    map.getSource('countries').setData(collection(states.map(p=>point(p.anchor,
      {name:p.title,kind:p.role==='neighbor'?'neighbor':'country'}))))
    legend()
  }
  if(period.placeKey!==previous?.placeKey)map.getSource('places').setData(collection(period.places))
  if(period.waterKey!==previous?.waterKey){
    for(const [id,type] of [['sea','sea'],['lakes','lake'],['rivers','river']])
      map.setFilter(id,['all',kind(type),['<=',['get','start'],year],['>',['get','end'],year]])
  }
  previous=period
}
function legend(){
  $('places').replaceChildren()
  const polities=frame.polities.filter(p=>p.role!=='neighbor')
  for(const p of polities){
    const button=document.createElement('button'),swatch=document.createElement('i')
    swatch.style.background=p.tint
    button.append(swatch,p.title)
    button.onclick=()=>{
      $('legend').open=false
      map.flyTo({center:p.anchor,zoom:Math.max(map.getZoom(),5.5),duration:950})
    }
    $('places').append(button)
  }
}
const targets=['events','places','sites','countries','states']
let interactiveLayers
function hit(e){
  if(!ready)return
  const hits=map.queryRenderedFeatures(e.point,{layers:interactiveLayers})
  for(const id of targets){
    const item=hits.find(f=>f.source===id&&!(f.layer.id==='cityName'&&map.getZoom()<=4))
    if(item)return item
  }
}
map.on('click',e=>{
  const f=hit(e)
  if(!f)return
  const p=f.properties
  if(f.source==='events')return openStory(scenes[p.index])
  if(f.source==='places'&&options.纪事地点){
    const s=previous.events.find(s=>s.place===p.name&&s!==scene)
    if(s)return openStory(s)
  }
  popup?.remove()
  popup=new maplibregl.Popup({offset:8}).setLngLat(e.lngLat)
  if(f.source==='sites')popup.setDOMContent(siteInfo(p))
  else popup.setText(p.desc||yearLabel(year)+' · '+p.name)
  popup.addTo(map)
})
map.on('mousemove',e=>{
  if(map.isMoving())return
  const f=hit(e),canvas=map.getCanvas()
  canvas.style.cursor=f&&f.source!=='states'?'pointer':''
  canvas.title=f?.source==='events'?f.properties.title:''
})
function openStory(s){
  $('stories').open=false
  scene=s
  step=0
  choose(s.year,true)
  const zoom=s.place==='咸阳'?13:s.place==='未央宫'?12:s.place==='长安'?11:8
  map.flyTo({center:siteLocation(s.place,s.year,s.coord),zoom,offset:compact()?[0,100]:[110,0],
    duration:Math.min(2200,1100+Math.abs(zoom-map.getZoom())*140)})
}
function storyButton(s,full){
  const btn=document.createElement('button')
  btn.textContent=(full?yearLabel(s.year)+'　':'')+s.title
  btn.onclick=()=>openStory(s)
  return btn
}
function renderScene(){
  if(focus)focus.remove()
  const pins=[]
  $('annual').replaceChildren()
  $('story').hidden=!scene
  for(const s of previous.events){
    if(s===scene)continue
    $('annual').append(storyButton(s,false))
    pins.push(point(siteLocation(s.place,s.year,s.coord),{index:scenes.indexOf(s),title:s.place+' · '+s.title}))
  }
  const key=pins.map(p=>p.properties.index).join(',')
  if(key!==pinKey)map.getSource('events').setData(collection(pins))
  pinKey=key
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
  focus=new maplibregl.Popup({closeButton:false,closeOnClick:false,focusAfterOpen:false,
    anchor:'bottom',offset:scene.place==='咸阳'?107:38,className:'sceneTip'})
    .setLngLat(siteLocation(scene.place,scene.year,scene.coord)).setDOMContent(box).addTo(map)
}
let pinKey=''
for(const s of scenes)$('storyList').append(storyButton(s,true))
$('exit').onclick=()=>choose(year)
function draw(){
  popup?.remove()
  const period=snapshotAt(year)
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
  if(ready){
    syncYear(period)
    renderScene()
    scheduleSites()
  }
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

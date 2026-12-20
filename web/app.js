const scenes=chronicle.events, mapPlaces=displayPlaces(chronicle.places)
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
function home(duration=700){
  map.fitBounds([[102,26],[123,42]],{padding:viewPadding(),duration,retainPadding:false})
}
let year=-403,frame,era,ready=false
function toggleGroup(key){
  for(const id of groups[key])map.setLayoutProperty(id,'visibility',options[key]?'visible':'none')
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
  const show=options.河流湖泊&&map.getZoom()>=7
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
    places.push(point(siteLocation(name,y,p.coord),{name,kind,volume,modern:p.modern,range:p.range,
      polity:p.polity,admin:p.admin,summary:p.summary,history:p.history,id:p.id||identify(name,p.coord)}))
  }
  for(const p of period.era.cities)place(p,capitalAt(p,y)?'capital':'city')
  for(const p of atlas.passes)place(p,'pass')
  const dates=[...atlas.paleoSea,...atlas.lakes,...atlas.rivers]
  return {...period,places,transport:inQinHan(y),placeKey:JSON.stringify(places),waterKey:dates.map(d=>+visibleAt(d,y)).join(''),events}
})
let previous
function syncYear(period){
  const active=period.transport
  if(active!==previous?.transport){
    map.getSource('transport').setData(active?transportFeatures(mapPlaces):collection([]))
    map.setFilter('riverNames',active?['all',kind('river'),['!=',['get','name'],''],['<=',['get','start'],year],['>',['get','end'],year]]:kind('hidden'))
  }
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
      openPlace({name:p.title,kind:'country',coord:p.anchor})
    }
    $('places').append(button)
  }
}
function draw(){
  const period=snapshotAt(year)
  era=period.era;frame=period.frame
  $('slider').value=years.indexOf(year)
  $('slider').setAttribute('aria-valuetext',yearLabel(year))
  $('jump').value=era.fromYear
  $('track').style.setProperty('--active',palette[atlas.eras.indexOf(era)])
  $('prev').disabled=year===years[0];$('next').disabled=year===years.at(-1)
  if(ready){
    syncYear(period)
    refreshEvents()
    renderPanel()
    scheduleSites()
  }
}
function choose(y,keepFocus=false){
  if(!years.includes(y))return
  if(!keepFocus)resetFocus()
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
$('fit').onclick=()=>home()
$('source').onclick=()=>$('info').showModal()
document.addEventListener('click',e=>{for(const k of ['layers','legend','siteMenu'])if(!$(k).contains(e.target))$(k).open=false})

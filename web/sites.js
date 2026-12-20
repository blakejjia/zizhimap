// Public data is small, but it is only requested for the matching era and viewport.
window.cityFiles={}
const citySites={
  qin:{from:-221,to:-206,center:[108.857529,34.414349],zoom:14,label:'秦咸阳 · 宫区及府库',year:-207},
  han:{from:-200,to:8,center:[108.879,34.322],zoom:13,label:'汉长安 · 城垣及宫区',year:-190}
}
const siteGroup=L.layerGroup().addTo(map)
map.createPane('sites').style.zIndex=390
map.createPane('siteText').style.zIndex=430
const siteRequests=new Map()
function loadSites(key){
  if(!siteRequests.has(key)){
    siteRequests.set(key,new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='data/'+key+'-sites.js'
      script.onload=()=>resolve(window.cityFiles[key])
      script.onerror=()=>{siteRequests.delete(key);reject(Error('城址资料加载失败'))}
      document.head.append(script)
    }))
  }
  return siteRequests.get(key)
}
function siteLocation(name,y,fallback){
  if(name==='咸阳'&&y>=-350&&y<=-206)return citySites.qin.center
  if(name==='长安'&&y>=-202&&y<=8)return citySites.han.center
  if(name==='未央宫'&&y>=-200&&y<=8)return [108.857222,34.304444]
  return fallback
}
let siteRevision=0
async function refreshSites(){
  const ticket=++siteRevision
  siteGroup.clearLayers()
  const badge=$('siteBadge')
  badge.hidden=true
  const zoom=map.getZoom(),view=map.getBounds()
  if(!options.城址复原||zoom<10)return
  const key=Object.keys(citySites).find(k=>{
    const d=citySites[k]
    return year>=d.from&&year<=d.to&&view.intersects(L.latLng(coord(d.center)).toBounds(11000))
  })
  if(!key)return
  let data
  try{data=await loadSites(key)}catch(e){
    if(ticket===siteRevision){badge.hidden=false;badge.textContent=e.message}
    return
  }
  if(ticket!==siteRevision)return
  for(const feature of data.features){
    const {name,kind,from,to,source,note}=feature.properties
    if(year<from||year>to)continue
    const gate=kind==='gate',wall=kind==='wall'
    if(gate&&zoom<12.5)continue
    const ink=wall?'#275c66':kind==='store'?'#886032':'#984425'
    const layer=gate?L.circleMarker(coord(feature.geometry.coordinates),{
      pane:'sites',radius:4,color:'#254652',weight:2,fillColor:'white',fillOpacity:1
    }):L.polygon(feature.geometry.coordinates[0].map(coord),{
      pane:'sites',color:ink,weight:wall?2.6:2,dashArray:wall?'9 4':'5 3',fillColor:wall?'#55adac':'#f5a655',
      fillOpacity:wall?.14:.27,smoothFactor:0
    })
    const box=document.createElement('div'),link=document.createElement('a')
    link.href=source;link.target='_blank';link.rel='noopener';link.textContent='查看原图出处'
    box.append(name+' · 据图复原',document.createElement('br'),note,document.createElement('br'),link)
    layer.bindPopup(box).addTo(siteGroup)
    if(!wall && (gate?zoom>=12.5:zoom>=(key==='qin'?13:11.5))){
      const label=gate?layer.getLatLng():layer.getBounds().getCenter()
      const offset=gate?[0,14]:scene?.place===name?[0,-23]:[0,0]
      L.marker(label,{pane:'siteText',interactive:false,keyboard:false,
        icon:L.divIcon({className:gate?'tag gateName':'tag palaceName',html:textNode(name),
          iconSize:[0,0],iconAnchor:offset})}).addTo(siteGroup)
    }
  }
  const visible=siteGroup.getLayers().some(l=>l.getBounds?view.intersects(l.getBounds()):view.contains(l.getLatLng()))
  badge.hidden=!visible
  badge.textContent=key==='qin'?'秦咸阳 · 局部据图推定，非外郭':'汉长安 · 据图复原，非实测边界'
}
for(const [key,d] of Object.entries(citySites)){
  const btn=document.createElement('button')
  btn.textContent=d.label
  btn.onclick=()=>showSite(key)
  $('siteChoices').append(btn)
}
function showSite(key){
    const d=citySites[key]
    $('siteMenu').open=false
    options.城址复原=true
    $('siteToggle').checked=true
    choose(d.year)
    map.fitBounds(L.latLng(coord(d.center)).toBounds(key==='qin'?3400:7500),{
      paddingTopLeft:compact()?[10,160]:[260,32],paddingBottomRight:[16,42],maxZoom:d.zoom,animate:false
    })
    if(location.protocol.startsWith('http'))history.replaceState(null,'','?year='+year+'&site='+key)
}
map.on('moveend',refreshViewport)
const query=new URLSearchParams(location.search)
const initial=Number(query.get('year'))
if(Object.hasOwn(citySites,query.get('site')))showSite(query.get('site'))
else choose(years.includes(initial)?initial:-403)

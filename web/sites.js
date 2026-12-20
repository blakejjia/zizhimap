// Public data is small, but it is only requested for the matching era and viewport.
window.cityFiles={}
const citySites={
  qin:{from:-221,to:-206,center:[108.857529,34.414349],zoom:14,label:'秦咸阳 · 宫区及府库',year:-207},
  han:{from:-200,to:8,center:[108.879,34.322],zoom:13,label:'汉长安 · 城垣及宫区',year:-190}
}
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
﻿function siteLayers(){
  const wall=kind('wall')
  layer('walls','fill','sites',{'fill-color':byKind('wall','#55adac','#f5a655'),
    'fill-opacity':['case',wall,.14,.27]},{filter:['!',kind('gate')]})
  layer('outlines','line','sites',{'line-color':byKind('wall','#275c66',byKind('store','#886032','#984425')),
    'line-width':['case',wall,2.6,2],'line-dasharray':[3,1.5]},{filter:['!',kind('gate')]})
  layer('gates','circle','sites',{'circle-radius':4,'circle-color':'white','circle-stroke-width':2,
    'circle-stroke-color':'#254652'},{filter:kind('gate'),minzoom:11.5})
  label('gateNames','sites',13,'#244458',{filter:kind('gate'),minzoom:11.5},{'text-offset':[0,-1.1]})
  label('siteNames','sites',17,'#823820',{filter:['all',['!',wall],['!',kind('gate')]],minzoom:10.5},
    {'text-variable-anchor':['center','top','bottom']},['step',['zoom'],['case',is('site','qin'),0,1],12,1])
}
function siteInfo({name,source,note}){
  const box=document.createElement('div'),link=document.createElement('a')
  link.href=source
  link.target='_blank'
  link.rel='noopener'
  link.textContent='查看原图出处'
  box.append(name+' · 据图复原',document.createElement('br'),note,document.createElement('br'),link)
  return box
}
let siteRevision=0,siteTimer,activeSite=''
function scheduleSites(){
  const ticket=++siteRevision
  clearTimeout(siteTimer)
  const view=map.getBounds(),badge=$('siteBadge')
  const key=options.城址复原&&map.getZoom()>=9&&Object.keys(citySites).find(k=>{
    const d=citySites[k]
    return year>=d.from&&year<=d.to&&view.intersects(maplibregl.LngLatBounds.fromLngLat(maplibregl.LngLat.convert(d.center),5500))
  })
  if(!key||!activeSite.startsWith(key)){
    badge.hidden=true
    if(activeSite)map.getSource('sites').setData(collection([]))
    activeSite=''
  }
  if(!key)return
  async function refresh(){
    try{
      const data=await loadSites(key)
      if(ticket!==siteRevision)return
      const features=data.features.filter(({properties:p})=>p.from<=year&&year<=p.to)
      const id=key+features.map(f=>f.properties.name).join('|')
      if(activeSite!==id){
        map.getSource('sites').setData(collection(features.map(f=>feature(f.geometry,{...f.properties,site:key}))))
        activeSite=id
      }
      badge.hidden=!features.some(f=>{
        if(f.geometry.type==='Point')return map.getZoom()>=11.5&&view.contains(f.geometry.coordinates)
        const bounds=new maplibregl.LngLatBounds()
        for(const p of f.geometry.coordinates[0])bounds.extend(p)
        return view.intersects(bounds)
      })
      badge.textContent=key==='qin'?'秦咸阳 · 局部据图推定，非外郭':'汉长安 · 据图复原，非实测边界'
    }catch(e){
      if(ticket===siteRevision){badge.hidden=false;badge.textContent=e.message}
    }
  }
  if(siteRequests.has(key))refresh()
  else siteTimer=setTimeout(refresh,180)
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
  if(ready)toggleGroup('城址复原')
  choose(d.year)
  const bounds=maplibregl.LngLatBounds.fromLngLat(maplibregl.LngLat.convert(d.center),key==='qin'?1700:3750)
  map.fitBounds(bounds,{padding:{top:compact()?140:32,left:compact()?10:260,right:16,bottom:42},
    maxZoom:d.zoom-1,duration:1250,retainPadding:false})
  if(location.protocol.startsWith('http'))history.replaceState(null,'','?year='+year+'&site='+key)
}
map.once('load',()=>{
  home()
  installLayers()
  interactiveLayers=map.getStyle().layers.filter(l=>targets.includes(l.source)).map(l=>l.id)
  ready=true
  for(const key in groups)if(!options[key])toggleGroup(key)
  map.on('movestart',()=>{siteRevision++;clearTimeout(siteTimer)})
  map.on('moveend',scheduleSites)
  map.on('move',updateWaterView)
  map.on('idle',checkWater)
  map.on('error',e=>{
    if(e.sourceId==='modern')useDetail(false)
    else console.warn(e.error)
  })
  updateWaterView()
  const query=new URLSearchParams(location.search)
  const initial=Number(query.get('year'))
  if(Object.hasOwn(citySites,query.get('site')))showSite(query.get('site'))
  else choose(years.includes(initial)?initial:-403)
})

const sea='#a8d8f2'
const is=(key,value)=>['==',['get',key],value]
const kind=value=>is('kind',value)
const byKind=(value,yes,no)=>['case',kind(value),yes,no]
const ramp=(...stops)=>['interpolate',['linear'],['zoom'],...stops]
const geo=data=>({type:'geojson',data})
function layer(id,type,source,paint,extra={}){
  map.addLayer({id,type,source,paint,...extra})
}
function label(id,source,size,color,extra={},layout={},opacity=1){
  layer(id,'symbol',source,{
    'text-color':color,'text-halo-color':'white','text-halo-width':1.6,'text-opacity':opacity
  },{...extra,layout:{
    'text-field':['get','name'],'text-font':['Microsoft YaHei','PingFang SC','sans-serif'],
    'text-size':size,'text-padding':3,'text-max-width':12,...layout
  }})
}
function terrainLayers(){
  const rad=Math.PI/180,merc=y=>Math.asinh(Math.tan(y*rad))/rad
  const scale=Math.min(1000/76,700/(merc(55)-merc(14)))
  const lat=y=>Math.atan(Math.sinh(((merc(55)+merc(14))/2+(350-y)/scale)*rad))/rad
  const w=104-580/scale,e=104+580/scale,s=lat(740),n=lat(-40)
  map.addSource('overview',{type:'image',url:'data/terrain.webp',coordinates:[[w,n],[e,n],[e,s],[w,s]]})
  layer('overview','raster','overview',{'raster-saturation':-1,'raster-opacity':ramp(5,.21,7,.09)})
  map.addSource('heights',{type:'raster-dem',encoding:'terrarium',tileSize:256,
    tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
    bounds:[w,s,e,n],maxzoom:14})
  layer('relief','hillshade','heights',{'hillshade-shadow-color':'#203c38',
    'hillshade-exaggeration':ramp(6,0,7,.32),'hillshade-illumination-direction':315},{minzoom:6})
}
const modernLayers=['channels','streams','courses']
function riverOpacity(detail){
  return ramp(6,['step',['get','rank'],.84,3,.58],7,detail?0:['case',['get','dated'],.88,.58])
}
function waterLayers(){
  map.addSource('water',geo(waters(atlas)))
  layer('sea','fill','water',{'fill-color':sea},{filter:kind('sea')})
  layer('lakes','fill','water',{'fill-color':'#86c8ed'},{filter:kind('lake')})
  layer('rivers','line','water',{
    'line-color':'#499ed6','line-width':['step',['get','rank'],2,2,1.25,4,.75],
    'line-opacity':riverOpacity(false)
  },{filter:kind('river'),layout:{'line-join':'round','line-cap':'round'}})
  map.addSource('modern',{type:'vector',url:'https://tiles.openfreemap.org/planet'})
  const river=is('class','river')
  layer('channels','fill','modern',{'fill-color':'#74bee9'},
    {layout:{visibility:'none'},'source-layer':'water',filter:river,minzoom:7})
  layer('streams','line','modern',{'line-color':'#86c5e6','line-width':1},
    {layout:{visibility:'none'},'source-layer':'waterway',filter:is('class','stream'),minzoom:11})
  layer('courses','line','modern',{'line-color':'#53a9dc','line-width':ramp(7,1.45,13,2.5)},
    {layout:{visibility:'none'},'source-layer':'waterway',filter:river,minzoom:7})
}
function placeLayers(){
  const ink='#182331'
  for(const type of ['city','capital','pass']){
    const filter=kind(type)
    if(type==='pass'){
      label('pass','places',15,'#922b13',{filter},{'text-field':'◆','text-allow-overlap':true})
    }else{
      layer(type,'circle','places',{'circle-color':ink,'circle-radius':type==='capital'?5:3,
        'circle-stroke-width':1.2,'circle-stroke-color':'white'},{filter})
    }
    label(type+'Name','places',ramp(5,type==='capital'?15:14,9,19),type==='pass'?'#922b13':ink,
      {filter},{'text-variable-anchor':['bottom','top','left','right'],'text-radial-offset':.65},
      type==='city'?ramp(4,0,4.5,1):1)
  }
  label('neighbor','countries',15,'#3a4b5c',{filter:kind('neighbor')})
  label('country','countries',compact()?18:22,ink,{filter:kind('country')},
    {'text-letter-spacing':.08,'text-variable-anchor':['center','bottom','top','left','right']})
}
function transportLayers(){
  map.addSource('transport',geo(collection([])))
  const along={'symbol-placement':'line','symbol-spacing':320,'text-keep-upright':true}
  label('riverNames','water',13,'#176595',{filter:kind('hidden'),minzoom:5,maxzoom:7},along)
  const road={filter:kind('road'),minzoom:4,maxzoom:9,layout:{'line-join':'round','line-cap':'round'}}
  layer('roadEdge','line','transport',{'line-color':'#fff9e8','line-width':ramp(4,2.6,8,5),'line-opacity':.86},road)
  layer('road','line','transport',{'line-color':'#ad6829','line-width':ramp(4,1.2,8,2.6),'line-dasharray':[5,1.8]},road)
  label('roadName','transport',13,'#81461e',{filter:kind('road'),minzoom:5,maxzoom:9},along)
  for(const [type,glyph,color] of [['depot','●','#86551e'],['ferry','◆','#126688']]){
    const spec={filter:kind(type),minzoom:4,maxzoom:10}
    label(type,'transport',17,color,spec,{'text-field':glyph,'text-offset':[0,.8],'text-allow-overlap':true})
    label(type+'Name','transport',13,color,spec,{'text-anchor':'top','text-offset':[0,1.65]})
  }
}
function installLayers(){
  map.addSource('land',geo(collection(atlas.land.map(g=>feature(g)))))
  layer('land','fill','land',{'fill-color':'#fff','fill-outline-color':'#83bddc'})
  for(const id of ['states','countries','places','sites'])map.addSource(id,geo(collection([])))
  layer('realm','fill','states',{'fill-color':['get','tint'],'fill-opacity':byKind('neighbor',.055,.145)})
  layer('border','line','states',{'line-color':byKind('neighbor','#84969e',['get','tint']),
    'line-width':byKind('neighbor',.8,1.45),'line-opacity':.72})
  terrainLayers()
  waterLayers()
  transportLayers()
  placeLayers()
  siteLayers()
  installEvents()
}
const groups={
  政权疆域:['realm','border','country','neighbor'],山地阴影:['overview','relief'],
  河流湖泊:['lakes','rivers','riverNames'],古道示意:['roadEdge','road','roadName'],军需渡口:['depot','depotName','ferry','ferryName'],城址复原:['walls','outlines','gates','siteNames','gateNames'],
  历史事件:['events','clusters'],都城:['capital','capitalName'],城邑:['city','cityName'],关隘:['pass','passName']
}

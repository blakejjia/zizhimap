// 24-unit engravings, with a shared ivory bevel for legibility over terrain.
const tones={军事:'#a43f2b',政治:'#87601f',外交:'#725682',人物:'#306a65',其他:'#425f7b'}
const icons={
  battle:['军事','会战','M4 3l4 2 11 13M4 3l1 5 13 11M14 20l6-6m-2 4 3 3M20 3l-4 2-3 4m7-6-1 5-4 4M4 14l6 6m-7 1 7-8'],
  defend:['军事','防守','M12 2Q7 6 4 5v7q1 6 8 10 7-4 8-10V5q-3 1-8-3ZM12 6v12M8 9l4 2 4-2'],
  siege:['军事','攻城','M3 20V10h3v3h4v-3h4v3h4v-3h3v10H3Zm7 0v-3h4v3M4 3l10 4m-2-4 2 4-5 1'],
  capture:['军事','攻克','M6 21V3m0 2q4-3 8 0t7 0l-3 4 3 4q-3 3-7 0t-8 0M3 21h9'],
  march:['军事','进军','M3 8h10V4l8 8-8 8v-4H3l4-4Z'],
  retreat:['军事','撤退','M10 4 3 10l7 6v-4q8 0 10 8 2-13-10-12Z'],
  rise:['军事','起兵','M12 2q2 5-3 9L6 7q-6 13 6 15 13-2 6-15l-2 4Q16 5 12 2ZM12 15q-4 5 0 7 4-2 0-7Z'],
  crown:['政治','称王','M2 7l9-4 11 4-9 4ZM6 9v5h12V9M4 7v10m4-3v6m4-6v7m4-7v6m4-13v10'],
  court:['政治','朝政','M4 4h4v16H4zm6 1h4v14h-4zm6-1h4v16h-4zM2 8h20M2 16h20'],
  seal:['政治','封授','M8 12l2-4a3 3 0 1 1 4 0l2 4M4 12h16v5H4zM5 20h14'],
  treaty:['外交','会晤','M3 20l3-14 4-3 1 5-4 13ZM21 20 18 6l-4-3-1 5 4 13ZM4 15l4 1m12-1-4 1'],
  person:['人物','人物','M7 6h10l-2 4H9ZM10 6V3h4v3M8 11q4 8 8 0M3 21q1-5 6-5l5 5m7 0q-1-5-6-5l-3 3'],
  death:['人物','逝世','M12 2q-7 8 0 9 6-1 0-9ZM9 14h6v7H9zM5 21h14'],
  build:['其他','营建','M3 20h18M5 20V10h14v10M3 10q6-1 9-7 3 6 9 7ZM9 20v-6h6v6M4 13h16'],
  disaster:['其他','灾害','M3 9q4 3 8-3t9 2q-4-2-6 3M3 14q3 3 9 0t9 0M3 19q3 3 9 0t9 0']
}
function emblem(type){
  const [category,,path]=icons[type]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="-4 -4 32 32" aria-hidden="true">
  <circle cx="12" cy="12" r="15" fill="${tones[category]}" stroke="#fffaf0" stroke-width="2"/>
  <path d="${path}" stroke="#fffbee" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>`
}
function groupEvents(rows,places,minimum,categories){
  const grouped=new Map()
  for(const s of rows){
    const k=s.placeIds[0]
    if(!places[k]?.coord||s.importance<minimum||!categories.includes(icons[s.type][0]))continue
    if(!grouped.has(k))grouped.set(k,[])
    grouped.get(k).push(s)
  }
  for(const list of grouped.values())list.sort((a,b)=>b.importance-a.importance)
  return grouped
}
if(typeof module!=='undefined')module.exports={icons,emblem,groupEvents}
async function registerIcons(){
  await Promise.all(Object.keys(icons).map(async type=>{
    const image=new Image()
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(emblem(type))
    await image.decode()
    map.addImage('ink-'+type,image,{pixelRatio:2})
  }))
}
function installEvents(){
  map.addSource('events',{...geo(collection([])),cluster:true,clusterRadius:42,clusterMaxZoom:9,
    clusterProperties:{total:['+',['get','count']]}})
  const cluster=['has','point_count']
  layer('clusters','circle','events',{'circle-color':'#254e49','circle-radius':16,
    'circle-stroke-color':'#fffaf0','circle-stroke-width':2},{filter:cluster})
  layer('events','symbol','events',{'text-color':'#fff','text-halo-color':'#254e49','text-halo-width':2},{
    layout:{'icon-image':['case',cluster,'',['get','icon']],
      'icon-offset':[20,-21],'icon-size':compact()?.94:.8,'icon-padding':1,
      'symbol-sort-key':['case',cluster,0,['get','order']],
      'text-field':['case',cluster,['to-string',['get','total']],['>', ['get','count'],1],['concat',['get','approx'],['to-string',['get','count']]],['get','approx']],
      'text-font':['Arial','sans-serif'],'text-size':14,'text-offset':['case',cluster,['literal',[0,0]],['literal',[2,-1.9]]],
      'text-allow-overlap':true}})
  map.addSource('selection',geo(collection([])))
  layer('halo','circle','selection',{'circle-radius':12,'circle-color':'#bc4724','circle-opacity':.2,
    'circle-stroke-color':'#a63c20','circle-stroke-width':2})
  layer('chosen','symbol','selection',{}, {filter:['has','icon'],layout:{
    'icon-image':['get','icon'],'icon-offset':[16,-17],'icon-allow-overlap':true}})
  map.on('zoomend',refreshEvents)
}
let pinKey='',visibleGroups=new Map()
function refreshEvents(){
  if(!previous)return
  const min=density===2?1:Math.min(5,Math.max(1,8-Math.floor(map.getZoom())-density))
  visibleGroups=groupEvents(previous.events,mapPlaces,min,Object.keys(tones).filter(k=>options[k]))
  const pins=Array.from(visibleGroups,([id,list])=>{
    const p=mapPlaces[id],s=list[0]
    return point(siteLocation(p.name,year,p.coord),{id,approx:p.approx?'≈':'',icon:'ink-'+s.type,count:list.length,order:6-s.importance,
      title:p.approx?p.name+' · '+p.approx:list.length>1?p.name+' · '+list.length+' 条纪事':s.title})
  })
  const key=JSON.stringify(pins)
  if(key!==pinKey)map.getSource('events').setData(collection(pins))
  pinKey=key
}

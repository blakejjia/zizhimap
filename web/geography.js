// GeoJSON construction is independent of the camera and the rendering engine.
const collection=features=>({type:'FeatureCollection',features})
const feature=(geometry,properties={})=>({type:'Feature',geometry,properties})
const point=(coordinates,properties)=>feature({type:'Point',coordinates},properties)
function closed(ring){
  const [x,y]=ring[0],last=ring.at(-1)
  return last[0]===x&&last[1]===y?ring:[...ring,ring[0]]
}
function waters(atlas){
  const dates=r=>({start:r.appear??-1000,end:r.vanish??2000})
  return collection([
    ...atlas.paleoSea.map(s=>feature({type:'MultiPolygon',coordinates:s.polys.map(p=>p.map(closed))},{...dates(s),kind:'sea'})),
    ...atlas.lakes.map(l=>feature({type:'Polygon',coordinates:l.rings.map(closed)},{...dates(l),kind:'lake'})),
    ...atlas.rivers.map(r=>feature({type:'MultiLineString',coordinates:r.lines},
      {...dates(r),kind:'river',rank:r.rank,dated:r.appear!=null||r.vanish!=null}))
  ])
}
// Keep one consistent hydrography across the screen at a historical delta.
function historicalView([[west,south],[east,north]]){
  return [[112.4,32.3,121,39.6],[120.4,30.8,122.5,32.3]].some(([w,s,e,n])=>
    west<e&&east>w&&south<n&&north>s)
}
function recentYears(build,limit=12){
  const cache=new Map()
  return year=>{
    const value=cache.has(year)?cache.get(year):build(year)
    cache.delete(year)
    cache.set(year,value)
    if(cache.size>limit)cache.delete(cache.keys().next().value)
    return value
  }
}
// A period map is approximate. This is a geographic hint, not proof of control.
function containsPoint(shape,[x,y]){
  function inside(ring){
    let odd=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j]
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)odd=!odd
    }
    return odd
  }
  const polygons=shape.type==='Polygon'?[shape.coordinates]:shape.coordinates
  return polygons.some(([outer,...holes])=>inside(outer)&&!holes.some(inside))
}
if(typeof module!=='undefined')module.exports={containsPoint,waters,historicalView,recentYears}

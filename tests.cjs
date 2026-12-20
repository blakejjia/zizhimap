const {test}=require('node:test')
const assert=require('node:assert/strict')
const {years,snapshot}=require('./web/time.js')
test('calendar',()=>{
 assert.equal(years.length,1362)
 assert.deepEqual(years.slice(402,404),[-1,1])
 assert.equal(years.at(-1),959)
})
test('replay and expiry',()=>{
 const actions=[{year:-206,step:2,key:'gate',value:'B',until:-206},{year:-206,step:1,key:'gate',value:'A',until:-206},{year:null,key:'unknown'}]
 assert.equal(snapshot(actions,-206,2).get('gate').value,'B')
 assert.equal(snapshot(actions,-206,1).get('gate').value,'A')
 assert.equal(snapshot(actions,-205,1).size,0)
})
const atlas=require('./web/data/atlas')
const {events:scenes,places}=require('./web/data/events')
const {periodAt,siteAt,visibleAt}=require('./web/calendar')
test('complete chronological coverage and layer limits',()=>{
 const frames=new Set()
 for(const year of years){
   const {phase,frame}=periodAt(atlas,year)
   frames.add(phase.snap)
   assert.ok(frame.polities.length)
   for(const p of frame.polities)assert.ok(atlas.shapes[p.shape])
 }
 assert.equal(frames.size,151)
 assert.equal(periodAt(atlas,-221).era.key,'qin')
 assert.equal(periodAt(atlas,-206).phase.snap,'s_qin_206')
 assert.equal(periodAt(atlas,959).era.key,'wudai')
 assert.ok(!JSON.stringify(atlas).includes('prefectures'))
})
test('place labels have volume matches',()=>{
 for(const year of years){
  const {era}=periodAt(atlas,year)
  for(const p of [...era.cities,...atlas.passes]){
   if(!visibleAt(p,year))continue
   const ref=siteAt(p,year)
   if(ref.name)assert.ok(ref.volume>=1&&ref.volume<=294)
  }
 }
})
test('original Qin-Han records retain their reviewed actions and dates',()=>{
 const ids='chen-wang liu-rise feng-fight enter-xianyang hangu-fall hongmen-feast pengcheng-battle jingxing-battle xingyang-defense nangong hanxin-arrest return-pei wall-start wall-resume enter-weiyang'.split(' ')
 const reviewed=ids.map(id=>scenes.find(s=>s.id===id))
 assert.ok(reviewed.every(Boolean))
 assert.equal(reviewed.flatMap(s=>s.steps).length,41)
 assert.ok(!/sources|quote|\.md|episode/.test(JSON.stringify(scenes)))
 const gate=reviewed.find(s=>s.id==='hangu-fall')
 assert.notEqual(gate.steps[0].controlAfter,gate.steps.at(-1).controlAfter)
 assert.equal(reviewed.find(s=>s.id==='pengcheng-battle').year,-205)
 assert.equal(reviewed.find(s=>s.id==='xingyang-defense').year,-204)
 assert.ok(reviewed.every(s=>s.reference.volume>=7&&s.reference.volume<=13&&s.placeIds.every(k=>places[k].coord.every(Number.isFinite))))
})
test('city outlines: closed rings, chronology and matching browser exports',()=>{
 const fs=require('node:fs')
 for(const key of ['han','qin']){
   const base='web/data/'+key+'-sites'
   const data=JSON.parse(fs.readFileSync(base+'.geojson','utf8'))
   assert.equal(fs.readFileSync(base+'.js','utf8').trim(),'window.cityFiles.'+key+'='+JSON.stringify(data)+';')
   const polygons=data.features.filter(f=>f.geometry.type==='Polygon')
   assert.equal(polygons.length,key==='han'?3:2)
   for(const f of polygons){
     const ring=f.geometry.coordinates[0]
     assert.deepEqual(ring[0],ring.at(-1))
     assert.ok(ring.every(([x,y])=>x>108.8&&x<109&&y>34.25&&y<34.5))
     assert.ok(ring.slice(1).reduce((v,[x,y],i)=>v+ring[i][0]*y-ring[i][1]*x,0)>0)
   }
   assert.equal(data.features.filter(f=>f.properties.kind==='gate').length,key==='han'?12:0)
   if(key==='han')assert.equal(polygons.find(f=>f.properties.kind==='wall').properties.from,-190)
   else assert.ok(!polygons.some(f=>f.properties.kind==='wall'))
 }
})

const {waters,recentYears}=require('./web/geography')
test('historical water keeps chronology and closed polygon rings',()=>{
 const data=waters(atlas).features
 const sources=[...atlas.paleoSea,...atlas.lakes,...atlas.rivers]
 assert.equal(data.length,sources.length)
 data.forEach(({geometry:g,properties:p},i)=>{
   if(g.type!=='MultiLineString'){
     for(const ring of g.type==='Polygon'?g.coordinates:g.coordinates.flat()){
       assert.ok(ring.length>=4)
       assert.deepEqual(ring[0],ring.at(-1))
     }
   }
   for(const y of years)assert.equal(p.start<=y&&y<p.end,visibleAt(sources[i],y))
 })
})

test('recent years reuse snapshots and evict least recently viewed',()=>{
 const get=recentYears(year=>({year}),2)
 const first=get(-206),second=get(-205)
 assert.equal(get(-206),first)
 get(-204)
 assert.equal(get(-206),first)
 assert.notEqual(get(-205),second)
})
test('static preview contains all referenced scripts and style sheets',()=>{
 const fs=require('node:fs')
 const html=fs.readFileSync('web/index.html','utf8')
 for(const [,path] of html.matchAll(/(?:script src|link rel="stylesheet" href)="([^"]+)"/g)){
   assert.ok(fs.existsSync('web/'+path),path)
 }
 assert.match(html,/maplibre-gl\.js/)
 assert.doesNotMatch(html,/leaflet/i)
})

test('published chronicle has stable keys, icons and valid links',()=>{
 const {icons,emblem}=require('./web/events-ui')
 assert.deepEqual(require('./scripts/chronicle.json'),require('./web/data/events'))
 assert.deepEqual(Object.keys(icons),require('./scripts/chronicle.schema.json').$defs.event.properties.type.enum)
 assert.equal(new Set(scenes.map(s=>s.id)).size,scenes.length)
 for(const s of scenes){
   assert.match(emblem(s.type),/<path d="M/)
   assert.ok(s.placeIds.every(k=>places[k]))
 }
})
test('event grouping keeps unknown locations off the map and ranks the main icon',()=>{
 const {groupEvents}=require('./web/events-ui')
 const s=scenes.find(s=>s.id==='pengcheng-battle')
 const list=[{...s,importance:2},s,{...s,placeIds:[]},{...s,type:'court'}]
 const grouped=groupEvents(list,places,1,['军事'])
 assert.equal(grouped.size,1)
 assert.equal(grouped.get(s.placeIds[0])[0],s)
 assert.equal(grouped.get(s.placeIds[0]).length,2)
 assert.equal(groupEvents(list,places,4,['军事']).get(s.placeIds[0]).length,1)
})
test('period polygons respect interior holes',()=>{
 const {containsPoint}=require('./web/geography')
 const shape={type:'Polygon',coordinates:[[[0,0],[4,0],[4,4],[0,4],[0,0]],[[1,1],[2,1],[2,2],[1,2],[1,1]]]}
 assert.ok(containsPoint(shape,[3,3]))
 assert.ok(!containsPoint(shape,[1.5,1.5]))
 assert.ok(!containsPoint(shape,[5,5]))
})

test('Qin and Han navigation follows annal order across the tenth-month new year',()=>{
 const order=scenes.map(e=>e.id)
 for(const row of [
   ['dazexiang-uprising','chen-wang','liu-rise'],
   ['dingtao-battle-xiangliang-death','huaiwang-pact','julu-battle','yaoguan-lantian'],
   ['wuguan-capture','wangyigong-coup','ziying-kill-zhaogao','yaoguan-lantian','march-bashang'],
   ['yidi-assassination','pengcheng-battle','suishui-lingbi-rout','xingyang-retreat-aocang','feiqiu-fall'],
   ['jingxing-battle','xingyang-defense','chenggao-fall-204','xiuwu-takeover'],
   ['guling-battle','gaixia-battle','liubang-emperor','nangong'],
   ['qixi-battle-yingbu-end','return-pei','liubang-death','huidi-accession'],
   ['lvtong-yan-king','lvhou-death','zhoubo-seize-north-army','enter-weiyang','wendi-selected-weiqiao']
 ]){
   let previous=-1
   for(const id of row){
     const index=order.indexOf(id)
     assert.ok(index>previous,id)
     previous=index
   }
 }
 assert.equal(scenes.find(x=>x.id==='huaiwang-pact').year,-208)
})
test('Qin and Han transport and regional pins leave original coordinates untouched',()=>{
 const {inQinHan,displayPlaces,transportFeatures}=require('./web/transport')
 const shown=displayPlaces(places)
 assert.deepEqual([-211,-210,-180,-179].map(inQinHan),[false,true,true,false])
 assert.equal(places.gaixia.coord,undefined)
 assert.match(shown.gaixia.approx,/示意/)
 for(const e of scenes.filter(e=>inQinHan(e.year)&&e.importance>=4)){
   const p=shown[e.placeIds[0]]
   assert.ok(p?.coord?.every(Number.isFinite),e.id)
 }
 const {features}=transportFeatures(shown)
 for(const [kind,count] of Object.entries({road:6,depot:3,ferry:4})){
   const rows=features.filter(f=>f.properties.kind===kind)
   assert.equal(rows.length,count)
   for(const f of rows){
     if(kind!=='road')assert.ok(places[f.properties.link])
     const coords=kind==='road'?f.geometry.coordinates:[f.geometry.coordinates]
     for(const pair of coords)assert.ok(pair.length===2&&pair.every(Number.isFinite))
   }
 }
})
test('modern river detail replaces even dated lines at close zoom and falls back offline',()=>{
 const vm=require('node:vm')
 const context=vm.createContext({})
 vm.runInContext(require('node:fs').readFileSync('web/layers.js','utf8'),context)
 assert.equal(context.riverOpacity(true).at(-1),0)
 assert.equal(context.riverOpacity(false).at(-1)[2],.88)
})
test('independent biographical stops resolve to events in chronological order',async()=>{
 const {footprints}=await import('./scripts/footprints.mjs')
 const people=footprints({events:scenes,places})
 assert.equal(Object.keys(people).length,5)
 for(const rows of Object.values(people)){
   assert.ok(rows.length>0)
   rows.forEach((r,i)=>assert.ok(!i||r.year>=rows[i-1].year,r.eventId))
 }
})

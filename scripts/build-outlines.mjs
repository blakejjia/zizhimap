import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Figure 1, page 84. At page height 3680 px, crop origin (680,2160).
// Fit the two axes to the reported palace spans. UNESCO point used as a provisional centre.
const han=([x,y])=>[108+51/60+26/3600+(x-286)*2250/377/92050,34+18/60+16/3600+(929-y)*2150/327/110930]
const hanSource='https://jdn.ucas.ac.cn/public/uploads/files/67db877192634.pdf#page=2'
const features=[]
function outline(project,name,from,to,kind,points,source,note){
  let ring=points.map(p=>project(p).map(v=>Number(v.toFixed(6))))
  const flat=ring.map(([lon,lat])=>[(lon-108)*92050,(lat-34)*110930])
  let area=0,length=0
  flat.forEach(([x,y],i)=>{
    const [u,v]=flat[(i+1)%flat.length]
    area+=(x*v-y*u)/2
    length+=Math.hypot(x-u,y-v)
  })
  if(area<0)ring.reverse()
  ring.push(ring[0])
  console.log(name,(Math.abs(area)/1e6).toFixed(2)+' km²',(length/1000).toFixed(2)+' km')
  features.push({type:'Feature',properties:{name,from,to,kind,source,note},geometry:{type:'Polygon',coordinates:[ring]}})
}
const until=8
outline(han,'汉长安城',-190,until,'wall',[
  [76,1112],[557,1112],[557,1162],[731,1162],[733,992],[1163,993],[1165,85],[813,82],
  [810,125],[741,124],[563,220],[485,220],[484,260],[283,260],[130,357],[124,755],[79,758]
],hanSource,'据图复原。采用惠帝五年城成的纪年，折线表示城垣大致走向。')
outline(han,'未央宫',-200,until,'palace',[[97,1093],[474,1093],[476,766],[99,766]],hanSource,'宫区轮廓依据发掘报告所载长宽配准，非实测地籍边界。')
outline(han,'长乐宫',-200,until,'palace',[
  [650,953],[747,953],[748,937],[900,938],[900,967],[1137,971],[1140,601],[1005,600],[1005,580],[654,579]
],hanSource,'据图复原的宫区范围，不表示每座建筑的年代。')
for(const [name,x,y] of [
  ['横门',326,260],['厨城门',512,220],['洛城门',781,125],['宣平门',1164,240],
  ['清明门',1164,506],['霸城门',1164,725],['覆盎门',965,992],['安门',621,1162],
  ['西安门',323,1112],['章城门',77,1001],['直城门',124,724],['雍门',129,416]
]){
  features.push({type:'Feature',properties:{name,from:-190,to:until,kind:'gate',source:hanSource,note:'据图中门道位置标注，非实测坐标。'},geometry:{type:'Point',coordinates:han([x,y])}})
}
// 645 x 444 overview published by Wen Hui. Tie the two areas to the
// vicinity of sites 13 and 6, never to the purple statutory protection line.
const qinSource='https://www.whb.cn/zhuzhan/jjl/20210119/388813.html'
const qin=([x,y])=>[108.862415+(x-479)*.00029,34.415805+(108-y)*.00024]
outline(qin,'咸阳宫区',-221,-206,'palace',
  [[458,120],[516,99],[509,84],[450,98]],qinSource,
  '据总平面图宫区线粗配准。包含六号高台一带，非单体大殿基址，亦非咸阳外郭。')
outline(qin,'秦府库区',-221,-206,'store',
  [[421,120],[443,124],[441,106],[416,112]],qinSource,
  '据总平面图府库区色块概括。参考地点 6，边缘位置有较大不确定性。')
for(const [key,source] of [['han',hanSource],['qin',qinSource]]){
  const group=features.filter(f=>f.properties.source===source)
  const data={type:'FeatureCollection',features:group}
  assert.equal(group.length,key==='han'?15:2)
  const json=JSON.stringify(data)
  writeFileSync('web/data/'+key+'-sites.geojson',json+'\n')
  // Static file:// previews cannot fetch GeoJSON in Chrome.
  writeFileSync('web/data/'+key+'-sites.js','window.cityFiles.'+key+'='+json+';\n')
}

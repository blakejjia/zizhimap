// Only used for display. Never treat the centre of a region as a surveyed site.
const regionalPins={
  xi:[[109.3,34.4],'临潼新丰一带'],
  bashang:[[109.1,34.25],'西安东郊灞河沿岸'],
  yaoguan:[[109.4,34.05],'蓝田以南山道'],
  gaixia:[[117.55,33.32],'据濠城说，战场位置有争议'],
  wangyigong:[[108.9,34.45],'泾河南岸一带'],
  'anyang-chu':[[115.5,34.8],'据楚丘附近说，另有异说'],
  eyu:[[113.6,37.3],'据和顺说，另有沁县说']
}
function displayPlaces(places){
  const result={...places}
  for(const [id,[coord,note]] of Object.entries(regionalPins)){
    if(places[id]&&!places[id].coord)result[id]={...places[id],coord,approx:'区域示意 · '+note}
  }
  return result
}
const inQinHan=y=>y>=-210&&y<=-180
// Generalised itinerary nodes, not surveyed road alignments. Hide at street scales.
function transportFeatures(places){
  const features=[]
  function road(name,...nodes){
    const coordinates=nodes.map(n=>typeof n==='string'?places[n].coord:n)
    features.push({type:'Feature',properties:{name:name+' · 示意',kind:'road'},geometry:{type:'LineString',coordinates}})
  }
  road('崤函古道','xianyang','hongmen','xi',[110.1,34.55],[110.45,34.6],'hangu',[111.2,34.75],'mianchi','xinan','luoyang','gong','chenggao','xingyang')
  road('武关道','xianyang','bashang','lantian','yaoguan',[109.95,33.87],'wuguan',[110.89,33.53],'xi-nanyang','danshui','wan','ye')
  road('陈仓故道','nanzheng','baozhong',[106.62,33.62],[106.52,33.92],[106.9,34.18],'chencang','haozhi','feiqiu','xianyang')
  road('井陉道','jinyang',[112.97,37.87],[113.58,37.88],[113.84,37.96],'jingxing','dongyuan')
  road('秦直道',[108.8,34.7],[108.7,35.3],[108.8,35.9],[108.9,36.5],[109.1,37.3],[109.4,38.1],[109.6,39.3],[109.841,40.661])
  road('中原驰道','xingyang','daliang','chenliu','suiyang','xiaoxian','pengcheng')
  function station(link,name,kind,summary,coordinates=places[link].coord){
    features.push({type:'Feature',properties:{link,name,kind,summary},geometry:{type:'Point',coordinates}})
  }
  station('aocang','敖仓','depot','汉军从荥阳筑甬道接黄河，取敖仓粮。楚军多次截断甬道，荥阳一度粮尽。')
  station('yueyang','栎阳','depot','萧何留守关中，征发兵员，转漕供应前线。')
  station('nanzheng','南郑','depot','汉中后方，连接巴蜀粮源和北出秦岭的道路。')
  station('linjin','临晋渡','ferry','西岸临晋，东对蒲坂。汉军曾在此陈船牵制魏军。')
  station('xiayang','夏阳渡','ferry','韩信以木罂渡军袭魏。按夏阳标示渡河区域。')
  station('baimajin','白马津','ferry','武臣由白马渡河北上，略取赵地。')
  station('chenggao','成皋北津','ferry','刘邦自成皋北渡，宿小修武。仅示城北渡河方向，渡址未定。',[113.21,34.9])
  return {type:'FeatureCollection',features}
}
if(typeof module!=='undefined')module.exports={displayPlaces,inQinHan,transportFeatures}

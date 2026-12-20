import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync('.local/'+name+'.json','utf8'))
const atlas=read('atlas')
const refs=JSON.parse(readFileSync('scripts/attestations.json','utf8'))
function selectSites(items){
  return items.map(p=>{
    const ref=refs[p.ancient]
    const eraNames=p.eraNames?.map(({from,until,zh})=>({from,until,zh:refs[zh]?.name??null,volume:refs[zh]?.volume}))
    return {...p,ancient:ref?.name??null,volume:ref?.volume,eraNames}
  }).filter(p=>p.ancient||p.eraNames?.some(n=>n.zh))
}
for(const era of atlas.eras)era.cities=selectSites(era.cities)
atlas.passes=selectSites(atlas.passes)
const shapes=[], ids=new Map()
// Limit frontier overlays to participants in the chronicle, not global contemporaries.
const frontier=new Set('匈奴 东胡 月氏 南越 闽越 卫氏朝鲜 西羌 西域诸国 乌孙 北匈奴 鲜卑 柔然 突厥 东突厥 西突厥 吐蕃 高句丽 百济 新罗 渤海 回鹘 黠戛斯 契丹 安南'.split(' '))
for(const frame of Object.values(atlas.frames)){
  frame.polities=frame.polities.filter(p=>p.role!=='neighbor'||frontier.has(p.title))
  for(const p of frame.polities){
    const k=JSON.stringify(p.shape)
    if(!ids.has(k)) ids.set(k,shapes.push(p.shape)-1)
    p.shape=ids.get(k)
  }
}
atlas.shapes=shapes
atlas.land=read('land').features.map(f=>f.geometry).filter(g=>g.coordinates.flat(g.type==='Polygon'?1:2)
  .some(([lon,lat])=>lon>=48&&lon<=158&&lat>=-6&&lat<=70))
const data=JSON.stringify(atlas)
if(/prefectures|PROVINCE_OUTLINES/.test(data))throw Error('Unexpected layer')
writeFileSync('web/data/atlas.js','const atlas='+data+';\nif(typeof module!=="undefined")module.exports=atlas;\n')
console.log(data.length,shapes.length,atlas.land.length,atlas.passes.filter(x=>x.eraNames).length)

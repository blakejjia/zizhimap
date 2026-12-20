import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const atlas=createRequire(import.meta.url)('../web/data/atlas.js')
const root='research/deepseek/qinhan/'
const read=name=>readFileSync(root+name+'.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse)
const rows=read('actions')
const sites=new Map(read('sites').map(p=>[p.id,p]))
const links=new Set(read('links').map(l=>l.actionId+'/'+l.siteId))
const sources=new Map()
const actions=new Map()
for(const row of rows){
  if(actions.has(row.id))throw Error('duplicate '+row.id)
  for(const s of row.sources){
    if(!sources.has(s.file))sources.set(s.file,readFileSync('熊毅讲透资治通鉴txt/'+s.file,'utf8').split(/\r?\n/))
    if(!s.quote||!sources.get(s.file)[s.line-1]?.includes(s.quote))throw Error('unverified '+row.id)
  }
  actions.set(row.id,row)
}
// Reviewed against 通鉴 卷九、卷十. Coordinates denote the scene, not a person's exact position.
const qin=atlas.eras.find(e=>e.key==='qin')
const scenes=[
  [-206,'刘邦入咸阳','咸阳',qin.cities.find(p=>p.ancient==='咸阳').coord,
    ['zijian-detain','xianyang-loot','zhangliang-advice']],
  [-206,'函谷关易手','函谷关',atlas.passes.find(p=>p.ancient==='函谷关').coord,
    ['hangu-guard','xiangyu-at-hangu','hangu-assault','hangu-fall']],
  [-206,'鸿门宴','鸿门',[109.211,34.371],
    ['hongmen-camp','hongmen-liubang-arrives','xiangzhuang-sword','xiangbo-cover','fankuai-storm-tent']],
  [-204,'井陉之战','井陉口',[114.14,38.03],
    ['jingxing-han-attack','jingxing-zhao-defense','jingxing-backwater','hanxin-occupy-camp','hanxin-pincer']]
].map(([year,title,place,coord,ids])=>({
  year,title,place,coord,steps:ids.map(id=>{
    const row=actions.get('qh-'+id)
    if(row?.year!==year||row.status!=='明述')throw Error('check '+id)
    const {actor,verb,controlAfter}=row
    return {actor,verb,...(place==='函谷关'&&controlAfter?{controlAfter}:{})}
  })
}))
for(const scene of scenes)scene.volume=scene.year===-206?9:10
// Editorial selection by stable ID. Regnal-year disagreements are reviewed individually.
const reviewed=[
  [-209,7,'陈胜称王','陈县','chenxian',[
    ['014-chen-county','攻下陈县'],['014-king','召集当地豪杰，称王，国号张楚']]],
  [-209,7,'刘邦起兵','沛县','peixian',[
    ['038-peixian-plan','商议响应陈胜，召刘邦回沛'],
    ['038-peixian-reverse','反悔，闭城拒守'],['038-liubang-letter','将帛书射入城中'],
    ['038-peixian-uprising','杀沛令，开城拥立刘邦为沛公']]],
  [-208,8,'丰邑争夺','丰邑','fengyi',[
    ['044-sishui-fight','出城击败围军'],['044-yongchi-feng','留雍齿守丰'],
    ['049-yongchi-surrender','以丰降魏'],['049-liubang-attack-feng','回攻丰邑未克'],
    ['055-liubang-retake-feng','收复丰邑，雍齿逃往魏地']]],
  [-205,9,'彭城之战','彭城','pengcheng',[
    ['123-pengcheng-entry','进入彭城，连日设宴'],['123-pengcheng-rout','回师突袭，击溃汉军'],
    ['123-liubang-escape','趁大风突围']]],
  [-204,10,'荥阳突围与失守','荥阳','xingyang',[
    ['136-jixin','纪信假扮汉王出降，刘邦从西门脱身'],['136-jixin-burned','烧死纪信'],
    ['137-xingyang-fall','攻陷荥阳，俘获周苛']]],
  [-202,11,'南宫论成败','洛阳','hanguguan-luoyang',[
    ['156-nangong','在洛阳南宫设宴，问群臣楚汉胜负之由']]],
  [-201,11,'韩信被捕','陈县','chenxian',[
    ['164-hanxin-arrest','在陈地会诸侯，下令拘捕韩信']]],
  [-195,12,'高祖还乡','沛县','peixian',[
    ['194-dafengge','在沛宫宴请父老，酒酣作歌']]],
  [-192,12,'征调民众筑长安','长安','changan',[
    ['206-changan-wall','征发长安周边民众筑城，六月再征徒隶']]],
  [-190,12,'续筑长安城','长安','changan',[
    ['211-wall-done','再次征发民众筑城，三十日后停工']]],
  [-180,13,'诛吕与文帝入宫','未央宫','weiyang',[
    ['231-liuzhang-attack','率兵入宫，追杀吕产'],['240-enter-weiyang','以代王身份进入未央宫']]]
]
import {dateReviews} from './qinhan-dates.mjs'
for(const id of dateReviews.keys())if(!actions.has(id))throw Error(id)
for(const [year,volume,title,place,key,items] of reviewed){
  const siteId='qh-site-'+key
  const site=sites.get(siteId)
  const coord=key==='xingyang'?qin.cities.find(p=>p.ancient===place).coord:site?.crs==='WGS84'&&site.coord
  if(!Array.isArray(coord)||coord.length!==2||!coord.every(Number.isFinite))throw Error(siteId)
  const steps=items.map(([suffix,verb])=>{
    const id='qh-'+suffix,row=actions.get(id)
    if(row?.status!=='明述'||!links.has(id+'/'+siteId))throw Error(id)
    const date=dateReviews.get(id)
    if((date?.year??row.year)!==year||(date&&date.volume!==volume))throw Error(id)
    return {actor:row.actor,verb}
  })
  scenes.push({year,title,place,coord,volume,steps})
}
scenes.sort((a,b)=>a.year-b.year)
const numerals='一二三四五六七八九十'
const conflicts=[]
for(const row of rows){
  const match=row.dateText?.match(/^汉高帝(元|十一|十二|[一二三四五六七八九十])年/)
  if(!match||!row.year)continue
  const n=match[1]
  const expected=-207+(n==='元'?1:n==='十一'?11:n==='十二'?12:numerals.indexOf(n)+1)
  if(expected!==row.year||dateReviews.has(row.id))
    conflicts.push({id:row.id,dateText:row.dateText,year:row.year,expected,reviewed:dateReviews.has(row.id)?{...dateReviews.get(row.id),courseLine:row.sources[0].line}:null})
}
writeFileSync('research/qinhan-date-review.json',JSON.stringify(conflicts,null,2)+'\n')
writeFileSync('web/data/events.js','const scenes='+JSON.stringify(scenes,null,2)+';\nif(typeof module!=="undefined")module.exports=scenes;\n')
console.log(rows.length,'checked;',scenes.flatMap(s=>s.steps).length,'mapped')

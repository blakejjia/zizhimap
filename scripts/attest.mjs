import {readFileSync,writeFileSync} from 'node:fs'
const original=JSON.parse(readFileSync('.local/original.json','utf8'))
const data=JSON.parse(readFileSync('.local/atlas.json','utf8'))
if(original.length!==294||original.some(([n],i)=>n!==i+1))throw Error('Incomplete corpus')
const aliases={'虎牢关':'虎牢','井陉关':'井陉','娘子关':'井陉','横浦关':'横浦','逻些':'逻娑','郢 / 江陵':'江陵','金陵邑':'金陵','东都洛阳':'洛阳','神都洛阳':'洛阳','北都太原':'太原','高昌国':'高昌','西州（安西都护府）':'安西都护府','郴县':'郴','琅琊国':'琅邪'}
const names=new Set([...data.eras.flatMap(e=>e.cities),...data.passes].flatMap(c=>[c.ancient,...(c.eraNames??[]).map(n=>n.zh)]))
const refs={}
for(const raw of names){
  const name=aliases[raw]||raw
  const hit=original.find(([,text])=>text.includes(name))
  if(hit)refs[raw]={name,volume:hit[0]}
}
writeFileSync('scripts/attestations.json',JSON.stringify(refs,null,2)+'\n')
console.log('matched names',Object.keys(refs).length,'of',names.size)

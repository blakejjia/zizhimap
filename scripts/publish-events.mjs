import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {icons}=createRequire(import.meta.url)('../web/events-ui.js')
const data=JSON.parse(readFileSync('scripts/chronicle.json','utf8'))
assert.equal(data.version,1)
const seen=new Set()
for(const p of Object.values(data.places)){
  assert.ok(p.name)
  if(p.coord)assert.ok(p.coord.length===2&&p.coord.every((x,i)=>Number.isFinite(x)&&Math.abs(x)<=(i?85:180)))
}
for(const s of data.events){
  assert.ok(s.id&&!seen.has(s.id)&&s.title&&Object.hasOwn(icons,s.type),s.id)
  seen.add(s.id)
  assert.ok(Number.isInteger(s.year)&&s.year!==0&&s.year>=-403&&s.year<=959)
  assert.ok([1,2,3,4,5].includes(s.importance))
  assert.ok(s.placeIds.every(k=>Object.hasOwn(data.places,k)))
  assert.ok(Array.isArray(s.steps))
}
data.events.sort((a,b)=>a.year-b.year)
writeFileSync('web/data/events.js','const chronicle='+JSON.stringify(data,null,2)+';\nif(typeof module!=="undefined")module.exports=chronicle;\n')

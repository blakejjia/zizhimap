const years = Array.from({length:1362}, (_,i)=>i<403 ? i-403 : i-402)
function yearLabel(y) {
  return '公元'+(y<0?'前':'')+Math.abs(y)+'年'
}
function snapshot(actions,year,step) {
  const state = new Map()
  for(const a of actions) {
    if(!a.year || a.year>year || (a.year===year && a.step>step)) continue
    if(a.until!=null && year>a.until) continue
    const prev=state.get(a.key)
    if(!prev || prev.year<a.year || (prev.year===a.year && prev.step<a.step)) state.set(a.key,a)
  }
  return state
}
if(typeof module!=='undefined') module.exports={years,snapshot,yearLabel}

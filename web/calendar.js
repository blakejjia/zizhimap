function periodAt(data,year){
  const era=data.eras.findLast(d=>year>=d.fromYear)
  const i=era.phases.findIndex(p=>year<p.until)
  const phase=era.phases[i<0?era.phases.length-1:i]
  return {era,phase,frame:data.frames[phase.snap]}
}
function visibleAt(item,y){
  return (item.appear==null||item.appear<=y)&&(item.vanish==null||item.vanish>y)
}
function siteAt(item,y){
  const n=item.eraNames?.find(n=>(n.from==null||n.from<=y)&&(n.until==null||n.until>y))
  return n?{name:n.zh,volume:n.volume}:{name:item.ancient,volume:item.volume}
}
function capitalAt(item,y){
  return item.isCapital&&(!item.capitalPeriods?.length||item.capitalPeriods.some(([a,b])=>a<=y&&y<=b))
}
if(typeof module!=='undefined')module.exports={periodAt,visibleAt,siteAt,capitalAt}

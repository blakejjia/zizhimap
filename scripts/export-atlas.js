// Run on the upstream atlas after its full snapshots and place data have loaded.
const exportAtlas=()=>{
const eras=DYNASTY_DATA.filter(d=>d.fromYear<960).map(({key,title,fromYear,phases,settlements})=>({key,title,fromYear,phases:phases.map(({until,snap})=>({until,snap})),cities:settlements.map(({ancient,modern,coord,appear,vanish,isCapital,capitalPeriods,eraNames})=>({ancient,modern,coord,appear,vanish,isCapital,capitalPeriods,eraNames}))}))
const frames={}
for(const era of eras)for(const {snap} of era.phases){
 const {polities,caption}=ATLAS_SNAPSHOTS[snap]
 frames[snap]={caption,polities:polities.map(({title,tint,anchor,shape,role})=>({title,tint,anchor,shape,role}))}
}
const passes=ATLAS_LORE_DATA.STRATEGIC_PASSES.filter(p=>p.appear==null||p.appear<960).map(({ancientZh,modernZh,coord,appear,vanish,eraNames,rangeZh})=>({ancient:ancientZh,modern:modernZh,coord,appear,vanish,eraNames,range:rangeZh}))
const {rivers,lakes,paleoSea}=HYDRO_DATA
return {eras,frames,passes,rivers,lakes,paleoSea}
}
URL.createObjectURL(new Blob([JSON.stringify(exportAtlas())],{type:'application/json'}))

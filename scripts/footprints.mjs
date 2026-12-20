// Selected attestations only. No interpolation between stops or map dependencies.
// Each pair identifies an event and the particular place relevant to the person.
const stops={
  刘邦:[
    ['liu-rise','pei'],['join-xiangliang-xue','xue'],['wan-surrender','wan'],
    ['march-bashang','bashang'],['enter-xianyang','xianyang'],['hongmen-feast','hongmen'],
    ['liubang-hanzhong','nanzheng'],['pengcheng-battle','pengcheng'],['xiayi-recovery-plan','xiayi'],
    ['xingyang-defense','xingyang'],['xiuwu-takeover','xiuwu'],['guling-battle','guling'],
    ['gaixia-battle','gaixia'],['liubang-emperor','dingtao'],['nangong','luoyang'],
    ['hanxin-arrest','chen'],['baideng-siege','pingcheng'],['chenxi-rebel','handan'],
    ['qixi-battle-yingbu-end','qixian'],['return-pei','pei'],['liubang-death','changle']
  ],
  项羽:[
    ['xiang-rise-wu','wu'],['xiangyu-xiangcheng','xiangcheng'],['xiangyu-kill-songyi','anyang-chu'],
    ['julu-battle','julu'],['xinan-massacre','xinan'],['hongmen-feast','hongmen'],
    ['pengcheng-battle','pengcheng'],['xingyang-defense','xingyang'],['chenggao-fall-204','chenggao'],
    ['gaixia-battle','gaixia'],['xiangyu-death-wujiang','wujiang']
  ],
  韩信:[
    ['hanxin-general','nanzheng'],['hanxin-conquer-wei','xiayang'],['jingxing-battle','jingxing'],
    ['hanxin-attack-qi','linzi'],['weishui-battle','weishui'],['gaixia-battle','gaixia'],
    ['hanxin-arrest','chen'],['hanxin-killed','changle']
  ],
  彭越:[
    ['pengyue-join-liang','waihuang'],['pengyue-cross-sui','xiapi'],
    ['pengyue-liang-17-cities','suiyang'],['gaixia-battle','gaixia'],['pengyue-killed','luoyang']
  ],
  英布:[
    ['suihe-persuade-yingbu','liu-jiujiang'],['zhouyin-defect-han','shouchun'],
    ['gaixia-battle','gaixia'],['yingbu-rebel','shouchun'],['qixi-battle-yingbu-end','qixian']
  ]
}
export function footprints({events,places}){
  const index=new Map(events.map(e=>[e.id,e]))
  return Object.fromEntries(Object.entries(stops).map(([name,rows])=>[name,rows.map(([eventId,placeId])=>{
    const event=index.get(eventId)
    if(!event?.placeIds.includes(placeId)||!places[placeId])throw Error(eventId+' / '+placeId)
    return {eventId,placeId,year:event.year,place:places[placeId].name,title:event.title,volume:event.reference.volume}
  })]))
}

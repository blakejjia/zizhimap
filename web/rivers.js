// Keep the dated eastern floodplains and estuaries on the historical layer.
const historicWaterBounds=[
  [112.4,32.3,121,39.6],
  [120.4,30.8,122.5,32.3]
]
const staticRivers=atlas.rivers.filter(r=>r.appear==null&&r.vanish==null)
let riverSource
async function tileURL(){
  if(!riverSource){
    riverSource=fetch('https://tiles.openfreemap.org/planet',{
      referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)
    }).then(r=>r.json()).then(data=>{
      const template=data.tiles[0]
      if(!template.startsWith('https://tiles.openfreemap.org/'))throw Error('Unexpected tile source')
      return template
    }).catch(error=>{riverSource=null;throw error})
  }
  return riverSource
}
function drawRiverFeatures(ctx,bytes,z){
  const tile=new VectorTile(new Pbf(bytes))
  ctx.lineJoin=ctx.lineCap='round'
  for(const key of ['water','waterway']){
    const layer=tile.layers[key]
    if(!layer)continue
    for(let i=0;i<layer.length;i++){
      const feature=layer.feature(i)
      const kind=feature.properties.class
      const area=key==='water'
      if(kind!=='river'&&!(kind==='stream'&&!area&&z>=12))continue
      const scale=256/feature.extent
      ctx.beginPath()
      for(const path of feature.loadGeometry()){
        for(const [j,p] of path.entries()){
          if(j)ctx.lineTo(p.x*scale,p.y*scale)
          else ctx.moveTo(p.x*scale,p.y*scale)
        }
        if(area)ctx.closePath()
      }
      if(area){
        ctx.fillStyle='#74bee9'
        ctx.fill('evenodd')
      }else{
        ctx.strokeStyle=kind==='stream'?'#86c5e6':z>=12?'#74bee9':'#53a9dc'
        ctx.lineWidth=kind==='stream'?1:Math.min(2.5,1.45+(z-8)*.2)
        ctx.stroke()
      }
    }
  }
}
const RiverGrid=ViewportGrid.extend({
  initialize(options){
    L.GridLayer.prototype.initialize.call(this,options)
    this.on('tileunload',e=>e.tile.controller?.abort())
  },
  createTile(coords,done){
    const canvas=document.createElement('canvas')
    const ratio=Math.min(2,Math.ceil(window.devicePixelRatio||1))
    canvas.width=canvas.height=256*ratio
    const ctx=canvas.getContext('2d')
    ctx.scale(ratio,ratio)
    const {x,y,z}=coords
    const project=([lon,lat])=>{
      const p=L.CRS.EPSG3857.latLngToPoint(L.latLng(lat,lon),z)
      return [p.x-x*256,p.y-y*256]
    }
    const masks=new Path2D()
    let protectedTile=false,intersects=false
    for(const [west,south,east,north] of historicWaterBounds){
      const [l,t]=project([west,north]),[r,b]=project([east,south])
      if(r<=0||b<=0||l>=256||t>=256)continue
      if(l<=0&&t<=0&&r>=256&&b>=256)protectedTile=true
      intersects=true
      masks.rect(l,t,r-l,b-t)
    }
    function local(){
      ctx.strokeStyle='#58a9db'
      for(const river of staticRivers){
        ctx.lineWidth=river.rank<2?2:1.25
        ctx.beginPath()
        for(const line of river.lines){
          line.forEach((pos,i)=>i?ctx.lineTo(...project(pos)):ctx.moveTo(...project(pos)))
        }
        ctx.stroke()
      }
    }
    canvas.controller=new AbortController()
    const signal=canvas.controller.signal
    const load=async()=>{
      if(protectedTile){local();canvas.dataset.source='historic';return}
      const template=await tileURL()
      const response=await fetch(L.Util.template(template,coords),{
        signal:AbortSignal.any([signal,AbortSignal.timeout(9000)]),referrerPolicy:'no-referrer'
      })
      if(!response.ok||response.status===204)throw Error('No river tile')
      const bytes=new Uint8Array(await response.arrayBuffer())
      if(signal.aborted)return
      drawRiverFeatures(ctx,bytes,z)
      if(intersects){
        ctx.clip(masks)
        ctx.clearRect(0,0,256,256)
        local()
      }
      canvas.dataset.source='detail'
    }
    load().catch(()=>{
      if(signal.aborted)return
      ctx.clearRect(0,0,256,256)
      local()
      canvas.dataset.source='offline'
    }).then(()=>{if(!signal.aborted)done(null,canvas)})
    return canvas
  }
})

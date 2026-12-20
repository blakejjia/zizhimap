// Terrarium encodes metres as R * 256 + G + B / 256 - 32768.
function shadeTile(pixels, width, metres) {
  const heights=new Float32Array(pixels.length/4)
  for(let i=0;i<heights.length;i++){
    heights[i]=pixels[4*i]*256+pixels[4*i+1]+pixels[4*i+2]/256-32768
  }
  for(let i=0;i<heights.length;i++){
    // One-sided differences at tile edges avoid artificial ridges at the seams.
    const left=i%width?i-1:i, right=(i+1)%width?i+1:i
    const up=i<width?i:i-width, down=i+width>=heights.length?i:i+width
    const dx=(heights[right]-heights[left])/(right-left)/metres
    const dy=(heights[down]-heights[up])*width/(down-up)/metres
    const slope=Math.hypot(dx,dy)
    // Northwest light. Limit shadows so labels remain legible on steep slopes.
    const shadow=Math.min(74,Math.max(0, (slope-.64*(dx+dy))*112/(1+slope)))
    pixels[4*i]=32
    pixels[4*i+1]=60
    pixels[4*i+2]=56
    pixels[4*i+3]=shadow
  }
}

// Leaflet 1.9 calls _update from both zoom resets and moveend.
// Keep transforming existing tiles while the user chooses a zoom level.
const ViewportGrid=L.GridLayer.extend({
  _update(center){
    if(!zoomPending)L.GridLayer.prototype._update.call(this,center)
  }
})
const ReliefGrid=ViewportGrid.extend({
  hasDetail(){
    return !!this.getContainer()?.querySelector('canvas[data-ready]')
  },
  createTile({z,x,y},done){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const tile=new Image()
    tile.crossOrigin='anonymous'
    tile.referrerPolicy='no-referrer'
    tile.onload=()=>{
      try{
        const ctx=canvas.getContext('2d')
        ctx.drawImage(tile,0,0,256,256)
        const pixels=ctx.getImageData(0,0,256,256)
        const world=2**z
        const metres=40075016.686/(256*world*Math.cosh(Math.PI*(1-2*(y+.5)/world)))
        shadeTile(pixels.data,256,metres)
        ctx.putImageData(pixels,0,0)
        canvas.dataset.ready='1'
      }catch(error){
        canvas.width=256
        done(error,canvas)
        return
      }
      done(null,canvas)
    }
    tile.onerror=()=>done(new Error('Terrain unavailable'),canvas)
    tile.src='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+z+'/'+x+'/'+y+'.png'
    return canvas
  }
})

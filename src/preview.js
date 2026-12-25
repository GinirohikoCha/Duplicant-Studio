import {bodySymbols} from './clothes.js'
import {fitGarment} from './fit.js'
import {canvas,loadImage} from './pack.js'
import {garment} from './model.js'

// Measured in the same head-local coordinates as geom(). Matrix columns are
// the full UV width and height vectors (including transparent margins), then
// the top-left corner. Order: torso, left/right sleeve, left/right cuff.
// The ladder-idle pose turns the face sideways but shows the back of the coat.
export const poses=[
  {transform:'translate(-10 -4) rotate(-5.23)',frames:[1,0,0],uv:[
    [50.38,7.51,-6.29,49.07,-12.77,20.94],
    [9.86,17.96,-39.62,22.92,-3.58,18.06],
    [-7.9,17.52,39.64,17.93,16.39,20.94],
    [19.69,-3.1,3.65,23.16,-39.78,41.99],
    [-19.71,2.53,2.99,23.18,52.34,38.4]
  ]},
  {transform:'translate(-7 -4) rotate(-14.07)',frames:[20,2,0],uv:[
    [44.66,4.62,-10.27,41.64,-13.99,23.47],
    [-2.66,21.29,-38.99,-4.87,2.16,30.54],
    [17.83,11.64,32.18,-49.43,6.72,43.97],
    [-19.02,-2.6,9.44,-22.31,-23.11,41.17],
    [19.22,4.88,2.41,-28.9,31.29,13.23]
  ]},
  {transform:'translate(-8 5) rotate(5.24)',frames:[22,2,0],uv:[
    [47.6,-11.49,13.81,36.98,-22.85,29.63],
    [-5.24,20.72,-36.58,-10.39,4.63,30.76],
    [7.08,20.11,44.96,-16.76,6.99,29.83],
    [-19.31,4.19,-4.93,-22.81,-14.21,32.81],
    [19.4,-3.06,-7.53,-22.85,37.89,30.5]
  ]}
]
const slots=bodySymbols('',512,344)
const cache=new WeakMap()
const parts=c=>c.outfit===3?c.clothes:CLOTHING[c.outfit-1]
export async function prepareOutfit(c,view){
  const key=parts(c)
  if(!cache.has(key))cache.set(key,new Map())
  const images=cache.get(key)
  await Promise.all(poses[view].frames.map(async (start,slot)=>{
    const frame=slots[slot].frames.find(f=>f.start===start)
    if(images.has(frame))return
    const source=await loadImage(garment(c,frame.part))
    const {width,height}=frame
    // Match the export atlas's 2x raster after fitting to the symbol.
    const ctx=canvas(width*2,height*2)
    ctx.drawImage(fitGarment(source,frame),0,0,width*2,height*2)
    images.set(frame,ctx.canvas.toDataURL())
  }))
}
export function piece(c,view,index){
  const slot=[0,1,1,2,2][index],pose=poses[view]
  const frame=slots[slot].frames.find(f=>f.start===pose.frames[slot])
  const url=cache.get(parts(c)).get(frame)
  return '<image width="1" height="1" preserveAspectRatio="none" transform="matrix('+pose.uv[index].join(' ')+')" href="'+url+'"/>'
}

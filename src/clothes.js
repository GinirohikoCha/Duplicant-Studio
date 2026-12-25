import {tr} from './i18n.js'
// KAnim body_swap slot measurements. Each entry is [start, duration, pivot x,
// pivot y, width, height, template]. Coordinates are game units, two per pixel.
// Body poses 5, 12, 24 hold for multiple frame indices. The game supplies the
// animation transforms, and the templates supply artwork only.
const poses={
 torso:[
  [0,1,-1.61,-65.24,84,90,0], [1,1,-4.56,-61.81,102,99,0],
  [2,1,3.34,-63.43,97,93,2], [3,1,-5.82,-63.26,102,94,0],
  [4,1,7.35,-62.25,105,92,2], [5,5,.83,-41.05,98,135,0],
  [10,1,.38,-63.12,88,95,0], [11,1,-.3,-63.11,94,95,0],
  [12,8,2.95,-63.87,97,94,2], [20,1,-.89,-64.54,90,89,1],
  [21,1,-1.45,-61.9,90,91,1], [22,1,.19,-63.35,93,81,1],
  [23,1,-7.39,-58.7,102,86,1], [24,2,-2.44,-50.12,101,70,1],
  [26,1,-4.43,-61.7,103,99,0]
 ],
 arm_sleeve:[
  [0,1,-3.93,29.17,41,92,3], [1,1,1.62,30.35,38,95,3],
  [2,1,4.55,29.33,43,91,3], [3,1,-5.93,63.13,66,161,3],
  [4,1,-12.94,63.85,62,154,3], [5,1,-14.34,67.58,65,170,3],
  [6,1,-12.02,65.51,61,157,3], [7,1,-11.94,65.26,60,157,3]
 ],
 arm_lower_sleeve:[
  [0,1,-.07,15.02,40,47,4], [1,1,-.25,.42,45,46,4], [2,1,.45,15.65,44,54,4]
 ]
}
export function bodySymbols(suffix,size,top){
 const groups=Object.entries(poses).map(([slot,rows])=>({
   id:slot+suffix,
   frames:rows.map(([start,duration,cx,cy,w,h,part])=>({
     start,duration,box:[cx,cy,w,h],width:Math.round(w/2),height:Math.round(h/2),part
   }))
 }))
 // Pack below the two hair rows. Keep a 2-pixel transparent border on all sides.
 const heightMap=new Uint16Array(size).fill(top)
 const frames=groups.flatMap(g=>g.frames).sort((a,b)=>b.height-a.height)
 for(const f of frames){
   let low=Infinity,left=0
   const w=f.width+4
   for(let i=0;i<=size-w;i++){
     let y=heightMap[i]
     for(let j=i+1;j<i+w&&y<low;j++)y=Math.max(y,heightMap[j])
     if(y<low){low=y;left=i}
   }
   if(low+f.height+4>size)throw Error(tr('上衣图集超出边界',"The top texture exceeds the atlas bounds."))
   f.x=left+2;f.y=low+2
   heightMap.fill(low+f.height+4,left,left+w)
 }
 return groups
}

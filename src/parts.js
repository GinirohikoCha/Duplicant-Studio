// The head pivot lies below the chin. Side and stretched head frames use
// different pivots. Reuse the front canvas for the stretched expression.
const heads=[[-8.5,-60.5,176,176],[-8.5,-60.5,176,176],[-5,-61,176,176],[5.63,-87.5,188,238]]
// [first index, hold, hip offset X, offset Y, scale X, scale Y, view].
// No pelvis is drawn on body frames 5–9. The belt is a separate accessory.
const hips=[
 [0,1,-.5,0,1,1,0],[1,1,.5,.2,1,1,0],[2,1,-1.8,-1.2,1.02,1.09,2],
 [3,1,2.73,-.8,1.04,1.01,0],[4,1,.66,1,1.12,1.10,2],
 [10,1,.06,.8,1.04,1,0],[11,1,3,1.8,1.08,1.04,0],[12,8,-1.33,.7,1.06,1.01,2],
 [20,1,.36,-1.1,1.04,1,1],[21,1,-.53,.4,1.05,1.04,1],
 [22,1,-3.38,-1,1.01,1,1],[23,1,1.98,-1.1,1,1.06,1],
 [24,2,-11.47,1,1,1.05,1],[26,1,5.19,2.28,1.05,1.05,0]
]
export const faceFiles=['0-front','1-back','2-right']
export const pantsFiles=['0-front','1-back','2-right','3-leg','4-bent','5-folded','6-straight']
export const footFiles=pantsFiles.slice(3).map(name=>'foot-'+name)
export const hasFootwear=c=>c.pants===1||(c.pants===3&&!!c.footArt)
export function extraSymbols(c,suffix){
 const groups=[]
 const add=(slot,frames)=>groups.push({id:slot+suffix,frames})
 // Separate band at the bottom of the atlas. Padding prevents texture bleed.
 if(c.face)add('headshape',heads.map((box,i)=>({
    box,start:i,part:i===3?0:i,width:88,height:88,x:4+94*i,y:516,kind:'face'
 })))
 if(c.pants){
   add('pelvis',hips.map(([start,duration,x,y,sx,sy,part],i)=>({
     start,duration,part,box:[x*.55,y-7*sy,100*sx,100*sy],width:50,height:50,
     x:4+i%7*55,y:612+Math.floor(i/7)*55,kind:'pants'
   })))
   add('leg',[0,1,2,3].map(i=>({
     start:i,part:3+i,box:[14,32,72,108],width:36,height:54,
     x:399+i%2*48,y:516+Math.floor(i/2)*60,kind:'pants'
   })))
   // Foot and leg share the same joint transform for each pose.
   if(hasFootwear(c))add('foot',[[455,639],[389,728],[430,728],[471,728]].map(([x,y],i)=>({
     start:i,part:i,box:[14,32,72,108],width:36,height:54,x,y,kind:'foot'
   })))
 }
 if(c.outfit)add('neck',[0,1].map(i=>({
   start:i,part:i,box:[.5,-1,100,64],width:50,height:32,x:398,y:640+38*i,kind:'neck'
 })))
 if(c.pants)add('belt',hips.map(([start,duration,x,y,sx,sy,part],i)=>({
   start,duration,part:part===1?1:0,box:[x*.55,y-34*sy,100*sx,64*sy],width:50,height:32,
   x:4+i%7*55,y:720+Math.floor(i/7)*35,kind:'belt'
 })))
 if(c.eye===8){
   // Index 28 is unused in the game's expression track.
   const expressions=[0,6,2,0,1,5,6,4,1,2,0,1,3,1,1,6,5,0,2,1,2,1,6,5,0,3,1,5,
     0,3,2,1,2,0,4,0,1,3,0,0,5,1,2,4]
   add('eyes',expressions.map((part,i)=>{
     const side=i>=28&&i!==39
     return {start:i>=28?i+1:i,part,box:[side?-46:-9,18,140,62],width:68,height:30,
       x:4+(i%7)*72,y:790+Math.floor(i/7)*33,kind:side?'profile':'eyes'}
   }))
 }
 return groups
}
export function partImage(c,kind,i){
 if(kind==='foot')return (c.pants===3?c.footArt:FOOTWEAR[0])[i]
 if(kind==='eyes'||kind==='profile')return LINERS[kind==='profile'?1:0][i]
 if(kind==='neck'||kind==='belt'){
   const neck=kind==='neck',style=neck?c.outfit:c.pants
   if(style===3&&c[kind+'Art']?.[i])return c[kind+'Art'][i]
   return TRIMS[style===2?1:0][i+(neck?0:2)]
 }
 return c[kind]===3?c[kind+'Art'][i]:(kind==='face'?FACES:PANTS)[c[kind]-1][i]
}

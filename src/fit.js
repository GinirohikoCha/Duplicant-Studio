// The BILD rectangle includes transparent margins. Keep the artwork's pivot in
// that rectangle, but bend each garment between the joints in its own local space.
// Five x positions along each seam, in game pixels from the left edge of the cell.
// Front, facing away and profile are different poses even with the same body art.
const spine={
   0:[22,21.5,21,21,21], 1:[20,21.5,24,27,29], 2:[30,28,25,22,20],
   3:[19,21,24,27,29], 4:[33,30,27,24,22], 5:[26,25,24,23,22],
  10:[23,22,22,22,21], 11:[21,22,23,24,25], 12:[29,27,25,22,21],
  20:[22,22,22,22.5,22.5],21:[20,21,22,23,24],22:[29,27,25,23,21],
  23:[19,21,24,27,29],24:[30,29,26,24,23],26:[21,22,24,27,29]
}
const chestWidth={0:33,1:38,2:36,3:38,4:40,5:39,10:35,11:36,12:36,20:35,21:35,22:35,23:38,24:39,26:38}
// On rear views the belt curves UP across the spine. Its foreground sprite
// only hides a narrow strip. Leave the lower corners tucked under that strip.
const hem={
  20:'M0 43 Q22 30 45 43',
  21:'M0 47 Q26 26 45 40',
  22:'M0 39 Q21 23 47 41',
  23:'M0 53 Q25 18 51 35',
  24:'M0 30 Q20 10 51 42'
}
const upper=[
  [12.5,10.6,9.6,9.7,12], [8,9,9.5,9.6,9.8], [7,10.5,12.2,11.1,8],
  [18,23,24,19.5,8], [22.6,19.6,16.1,12.9,9.6], [24,16.5,11,9.7,11.6],
  [21.5,19,15.5,12,8.7], [21.5,18.5,13.5,11,8.8]
]
function curve(points,t){
  const u=Math.max(0,Math.min(t,1))*4,i=Math.min(3,Math.floor(u)),s=u-i
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(4,i+2)]
  return b+.5*s*((c-a)+s*((2*a-5*b+4*c-d)+s*(3*(b-c)+d-a)))
}
// At 4x resolution the strip boundaries are exact integer pixels. Resampling
// the finished tile once gives a continuous, antialiased outline even at bends.
export function fitGarment(source,{width:w,height:h,start,part}){
  const sheet=document.createElement('canvas')
  const n=4
  sheet.width=w*n;sheet.height=h*n
  const g=sheet.getContext('2d')
  g.imageSmoothingQuality='high'
  const body=part<3,sleeve=part===3
  if(body&&hem[start]){
    g.scale(n,n)
    g.clip(new Path2D(hem[start]+' V0 H0 Z'))
    g.setTransform(1,0,0,1,0,0)
  }
  const seam=body?spine[start]:sleeve?upper[start]:[w*.48,w*.48,w*.49,w*.5,w*.5]
  const span=body?chestWidth[start]:sleeve?(start===7?12.4:11.9):start===1?13.8:12
  const pad=body?4:sleeve?3.9:4
  // Effective ink extents in the exported 48x48, 24x48 and 24x28 templates.
  const [wide,top,bottom]=body?[37/48,2/48,43/48]:sleeve?[20/24,2/48,46/48]:[19/24,2/28,24/28]
  const step=(bottom-top)/(h-2*pad)/n
  for(let j=0;j<h*n;j++){
    const t=((j+.5)/n-pad)/(h-2*pad)
    const waist=body?1-.05*Math.max(0,(t-.58)/.42):1
    // The flexed bicep extends toward the outside of the arm only.
    const flex=sleeve&&start===7?3.5*Math.exp(-(((t-.42)/.08)**2)):0
    const width=((span+flex)*waist/wide)*n
    const u=top+(j-pad*n)*step
    if(u<0||u+step>1)continue
    g.drawImage(source,0,u*source.height,source.width,step*source.height,
      n*(curve(seam,t)-flex/2)-width/2,j,width,1)
  }
  return sheet
}


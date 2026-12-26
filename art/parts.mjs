import {scar} from './duo.mjs'

// Draw in head-local space (face) or native joint units (hips and legs).
// Eyes, collars, belts and footwear each use their own animation track.
const ink='#171221',dark='#272036',ice='#ecf5ff',pink='#f73f71'
const path=(d,color='none',w=0,stroke=ink)=>`<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${w}"/>`
const tile=(x,y,w,h,n,art)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w*n}" height="${h*n}" viewBox="${x} ${y} ${w} ${h}" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`
function head(v,cyber){
 const side=v===2,back=v===1
 const skin=cyber?'#ffeae8':'#e5ab75',shade=cyber?'#e6b6c1':'#c48663'
 const outline=cyber?
 'M-32 -14Q-32 -34 -9 -35L13 -34Q32 -34 34 -15L35 6Q35 20 26 26L14 31Q9 33 -4 31Q-25 29 -29 11Z':
 'M-32 -17Q-32 -35 -15 -35H15Q32 -34 34 -14L36 9Q37 26 24 30Q6 36 -15 31Q-28 29 -30 10Z'
 const ear=path(side?'M-14 1C-24 -2 -22 17 -10 15':'M-30 4C-41 2 -42 20 -25 18',skin,2.5)
 const shadow=path('M-30 -22L-24 -26Q-25 8 -18 18Q-12 27 2 30Q-23 30 -27 11Z',shade)
 const marks=cyber||side?'':scar
 return tile(-44,-44,88,88,5,(!side?ear:'')+path(outline,skin,2.65)+shadow+(side?ear:'')+(back?'':marks))
}
// The two legs can swap draw order with the pelvis. Fade the ink into
// the fabric at both joins so neither layer draws a line through the seam.
const uniformCloth='#251e27',suit='#201c32'
function edge(fill,from,to){
 return `<linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}"><stop stop-color="${ink}"/><stop offset="1" stop-color="${fill}"/></linearGradient>`
}
function hips(view,cyber){
 const back=view===1,side=view===2
 // Leave enough fabric at the centre for both legs to cross in a stride.
 // The leg pivots can drop almost 19 units below the pelvis during a fall.
 const shape=!cyber?
   'M-31 -38H31L34 -10Q36 6 27 11Q19 15 9 11Q1 9 -10 12Q-22 15 -30 9Q-35 5 -34 -10Z':
   back||side?
   'M-31 -38H31L34 -10Q36 6 26 10Q17 12 10 10Q0 8 -11 10Q-23 13 -30 8Q-35 3 -34 -13Z':
   'M-31 -38H31L34 -12Q36 7 29 10Q18 13 13 11L5 9H-6L-14 11Q-21 13 -30 9Q-35 6 -35 -9Z'
 const fill=cyber?suit:uniformCloth
 const body=edge(fill,-7,6)+path(shape,fill,4.4,'url(#edge)')
 const trim=cyber?
   path('M-30 -23L-25 -22L-28 -6L-33 3ZM30 -22L33 -2L27 -7L25 -23Z','#554c72')+
   path(back?'M-20 -15L-8 -14L-10 -10L-21 -11ZM10 -14L21 -15L21 -11L11 -10Z':
     side?'M-13 -18L0 -18L-1 -14L-13 -14Z':'M-21 -16L-15 -16L-18 -9L-24 -10ZM21 -15L17 -16L18 -10L24 -11Z','#9188aa'):
   path('M-25 -22L-18 -20L-24 -5L-30 -7ZM22 -19L17 -20L22 -5L27 -7Z','#493c41')+
   path(back?'M-11 -18L-18 -4M10 -18L17 -5':'M-13 -18L-18 -7M14 -18L19 -7M1 -19V-6','none',2.8)
 return tile(-50,-55,100,100,4,body+trim)
}
// Fold the loose fabric above the shin. Keep the white gaiter in the leg
// drawing so it remains visible underneath the separate footwear layer.
const uniform=[
 ['M-13 -11Q-19 3 -14 20L-9 23L-10 27Q2 34 18 27L23 21Q27 11 13 -11Q10 -21 -5 -18Q-11 -17 -13 -11Z',
  'M-2 21L18 21Q19 38 14 56L-4 54Q0 39 -2 21Z',
  'M0 32L15 38M-1 41L14 46','M-9 3Q-7 16 3 22L-7 19Q-13 15 -9 3ZM10 3L19 17L14 21Z'],
 ['M-13 -11Q-20 2 -10 17L1 24L4 28Q16 30 25 21Q31 11 13 -11Q7 -21 -6 -18Q-11 -17 -13 -11Z',
  'M6 14L25 21L14 44L-4 37Z',
  'M4 28L16 33M1 34L13 39','M-9 2Q-3 10 9 15L2 19Q-7 14 -9 2ZM9 0L22 11L20 17Z'],
 ['M-12 -12Q-20 0 -9 11L5 17L9 21Q23 26 29 16Q34 5 15 -10Q8 -20 -4 -18Q-10 -18 -12 -12Z',
  'M12 10L28 19L13 37L-1 26Z',
  'M10 21L18 28M6 26L13 32','M-10 0Q1 7 12 6L6 12Q-6 9 -10 0ZM9 -3L23 3L25 10Z'],
 ['M-14 -9Q-21 4 -18 17L-13 22L-15 25Q-6 31 12 27L17 23L15 20Q23 10 13 -10Q9 -20 -4 -18Q-12 -18 -14 -9Z',
  'M-10 20L11 20L10 56L-9 56Z',
  'M-9 31L10 37M-9 40L9 46','M-10 1L-4 19L-11 15Q-14 10 -10 1ZM7 6L14 13L7 20Z']
]
function uniformLeg(pose){
 const [cloth,wrap,seams,folds]=uniform[pose]
 return tile(-22,-22,72,108,4,path(wrap,'#fff9ed',4.4)+path(seams,'none',2.5,'#978b93')+
   edge(uniformCloth,7,-6)+path(cloth,uniformCloth,4.2,'url(#edge)')+path(folds,'#504047')+
   path(['M-7 19L2 25L12 21','M0 18L10 23L17 20','M5 14L13 17L21 12','M-10 19L-2 23L8 18'][pose],'none',2.8))
}
function sandal(pose){
 const [x,y,angle]=[[5,55,9],[5,40,25],[7,30,42],[1,56,0]][pose]
 const sole=path('M-11 -4Q1 -8 11 -4L12 6Q11 15 0 15Q-11 15 -12 6Z','#b58254',4)
 const toe=path('M-10 -4Q-1 -9 10 -4L10 3Q10 10 0 10Q-10 10 -10 3Z','#28222b',2.8)
 const ties=path('M-9 -3L0 4L9 -3','none',3.3,'#963e38')
 return tile(-22,-22,72,108,4,'<g transform="translate('+x+' '+y+') rotate('+angle+') scale(1 .86)">'+sole+toe+ties+'</g>')
}
function leg(pose,cyber){
 if(!cyber)return uniformLeg(pose)
 const knee=['M0 0Q14 24 5 54','M0 0Q24 17 5 39','M0 0Q36 11 7 30','M0 0L1 55'][pose]
 const line=(width,color)=>path(knee,'none',width,color)
 // Continue the hip colour down the moving thigh. The upper end blends
 // into the hip even when this leg is composited in front of it.
 const thigh=['M-1 -9Q6 8 7 15','M-2 -9Q8 3 11 12','M-2 -9Q11 1 15 9','M0 -9L1 14'][pose]
 const band=['M-1 17L16 11','M4 17L18 6','M10 15L21 3','M-8 14H10'][pose]
 const lower=['M0 26L18 22','M7 24L23 16','M16 20L25 10','M-8 25H10'][pose]
 const seam=line(17,'#353049')+path(thigh,'none',20,suit)+
   path(band,'none',4,'#918db4')+path(lower,'none',5,ice)+path(lower,'none',1.8,pink)
 return tile(-22,-22,72,108,4,line(23,ink)+seam)
}
export const footwear=[[0,1,2,3].map(sandal)]
export const faces=[false,true].map(c=>[0,1,2].map(v=>head(v,c)))
export const pants=[false,true].map(c=>[...[0,1,2].map(v=>hips(v,c)),...[0,1,2,3].map(i=>leg(i,c))])

// Neck and belt use independent pivots. The game draws the belt over the seam.
function collar(back,cyber){
 const rim=path('M-36 -18Q-3 -23 35 -18L35 13Q3 25 -36 13Z',cyber?'#262039':'#231d29',5)
 const trim=cyber?path('M-33 -14L-7 -6L-3 14L-33 8ZM33 -14L9 -7L4 14L32 8Z',ice)+
   path('M-31 -6L-14 -2L-23 2L-28 2ZM31 -6L14 -2L23 2L28 2Z','#a09cb9'):
   path('M-31 -13Q-4 -7 31 -14','none',3,ice)
 return tile(-50,-32,100,64,4,'<g transform="translate(0 -2) scale(.9 .74)">'+rim+trim+(back?'':cyber?path('M-4 -7H5L3 6H-2Z',pink):path('M-1 -9V16','none',3,ice))+'</g>')
}
function belt(back,cyber){
 const shape=back?'M-36 -11Q0 -22 36 -11L35 15Q0 4 -35 15Z':'M-36 -17Q0 -3 36 -17L35 10Q2 23 -35 10Z'
 const trim=cyber?path(back?'M-31 -4Q0 -13 30 -4':'M-32 -7Q1 4 32 -7','none',3,'#aea5cd')+
   path(back?'M-7 -10H8L2 3H-3Z':'M-22 -5L-13 -3L-13 9L-22 6ZM23 -5L30 -9L29 4L23 7Z',pink):
   path('M-26 -10L-26 10M25 -10L25 10','none',3,'#635b66')
 return tile(-50,-32,100,64,4,'<g transform="translate(0 6) scale(.94 .76)">'+path(shape,cyber?dark:ice,5)+trim+(back?'':cyber?
   path('M2 -5H18L14 8H7Z','#ef3675',3)+path('M8 -2H13L11 4Z',ice):
   path('M0 -8H23V12H0Z','#d3ae77',4)+path('M4 -4H19V8H4Z','#463b49')+path('M12 0H20V3H12Z',ice))+'</g>')
}
export const trims=[false,true].map(c=>[collar(false,c),collar(true,c),belt(false,c),belt(true,c)])

// The eyeliner moves and blinks with the eyes, independent of the face paint.
function liner(pose,side){
 function one(x,y,scale){
   const shut=pose===1,wide=pose===2,low=pose===3,happy=pose===4,angry=pose===5,worried=pose===6
   // The pink wash follows the lower lid. The light band in the iris stays
   // above the mint edge as the open eye stretches and narrows.
   const white=path('M-21 -9L16 -6Q14 5 7 9Q-6 13 -14 4Z','#fffafa',1.9)
   const iris=path('M-8 -7H10Q13 5 6 9Q-4 13 -8 4Z','url(#spectrum)',2.35,'#211932')+
     '<circle cx="1.5" cy="1" r="3.2" fill="#170e28" stroke="none"/>'+
     path('M-12 -1L-4 -2L-4 1L-11 2Z','#fff')
   const wing=path('M-32 -14L-19 -10L-10 8Z M-11 8L13 6L5 15Z','#f66d88')
   const lash=path('M-27 -14Q-6 -10 19 -9L14 -5L-17 -7L-10 6Z M10 -6L14 0L15 -7Z',ink)
   const brow=worried?'M-21 -14Q0 -14 11 -23':angry?'M-22 -22L13 -13':'M-20 -20Q-6 -22 14 -16'
   const closed=path(happy?'M-22 -3Q-6 -15 13 -2':'M-22 -2Q-7 8 13 0','none',4.3)+path('M-30 -7L-17 -4L-14 2Z','#ed5369')
   const g=path(brow,'none',2.2,'#625776')+(shut||happy?closed:wing+white+iris+lash)
   return '<g transform="translate('+x+' '+y+') scale('+scale+' '+(low?.65:wide?1.2:.9)+')">'+g+'</g>'
 }
 const gradient='<defs><linearGradient id="spectrum" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#967cea"/><stop offset=".5" stop-color="#f3afdc"/><stop offset=".8" stop-color="#83f5df"/><stop offset="1" stop-color="#b4fff1"/></linearGradient></defs>'
 return tile(side?-116:-79,-13,140,62,3,gradient+(side?one(-43,16,.99):one(-39,18,1.03)+one(25,25,-.84)))
}
export const liners=[false,true].map(side=>Array.from({length:7},(_,i)=>liner(i,side)))

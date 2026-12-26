import {scar} from './duo.mjs'

// Draw in head-local space (face) or native joint units (hips and legs).
// Eyes, collars and belts use their own animation tracks. The game animates
// the mouth and supplies footwear.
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
function hips(view,cyber){
 const back=view===1,side=view===2
 // Separate the thigh roots instead of wrapping one arc below both legs.
 // The inner seam sits behind the two moving upper legs.
 const shape=back||side?
   'M-31 -38H31L34 -10Q36 4 26 6Q16 8 10 2Q0 -5 -11 3Q-22 10 -30 4Q-35 1 -34 -13Z':
   'M-31 -38H31L34 -12Q36 7 29 8Q18 11 13 6L5 0H-6L-14 6Q-21 11 -30 7Q-35 6 -35 -9Z'
 const body=path(shape,cyber?'#201c32':'#332e42',4.4)
 const trim=cyber?
   path('M-30 -23L-25 -22L-28 -6L-33 3ZM30 -22L33 -2L27 -7L25 -23Z','#554c72')+
   path(back?'M-20 -15L-8 -14L-10 -10L-21 -11ZM10 -14L21 -15L21 -11L11 -10Z':
     side?'M-13 -18L0 -18L-1 -14L-13 -14Z':'M-21 -16L-15 -16L-18 -9L-24 -10ZM21 -15L17 -16L18 -10L24 -11Z','#9188aa'):
   path('M-29 -19L-18 -16L-25 0L-31 5ZM29 -19L18 -16L24 0L31 5Z','#514b63')+
   path(back?'M-22 -13H-5L-8 -6L-20 -6ZM8 -13H23L21 -6L10 -6Z':'M-16 -16L-24 -7M16 -16L23 -7M1 -17V-5','none',3)
 return tile(-50,-55,100,100,4,body+trim)
}
function leg(pose,cyber){
 const knee=['M0 0Q14 24 5 54','M0 0Q24 17 5 39','M0 0Q36 11 7 30','M0 0L1 55'][pose]
 const line=(width,color)=>path(knee,'none',width,color)
 // Continue the hip colour down the moving thigh. The upper end blends
 // into the hip even when this leg is composited in front of it.
 const fabric=cyber?'#201c32':'#332e42'
 const width=cyber?23:28
 const thigh=['M-1 -5Q6 8 7 15','M-2 -4Q8 3 11 12','M-2 -3Q11 1 15 9','M0 -5L1 14'][pose]
 const band=['M-1 17L16 11','M4 17L18 6','M10 15L21 3','M-8 14H10'][pose]
 const lower=['M0 26L18 22','M7 24L23 16','M16 20L25 10','M-8 25H10'][pose]
 const seam=cyber?
   line(17,'#353049')+path(thigh,'none',20,fabric)+
   path(band,'none',4,'#918db4')+path(lower,'none',5,ice)+path(lower,'none',1.8,pink):
   line(22,fabric)+path(thigh,'none',22,fabric)+
   path(['M6 3L12 20','M7 3L17 16','M9 2L17 9','M5 2V20'][pose],'none',5,'#59536a')+
   path(['M-1 29L16 27M0 35L15 33','M4 21L21 17M4 27L19 23','M13 16L22 10M11 22L22 17','M-10 33H11M-9 39H10'][pose],'none',3,ice)
 return tile(-22,-22,72,108,4,line(width,ink)+seam)
}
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

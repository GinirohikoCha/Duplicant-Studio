// A short work jacket over the stock trousers, belt and gloves. The two sleeve
// pieces overlap at the elbow, where ONI bends the arm during work animations.
const path=(d,fill,width=0)=>'<path d="'+d+'" fill="'+fill+'" stroke-width="'+width+'"/>'
const mark=(d,w=1.4)=>path(d,'none',w)
const green='#39c58e',dark='#191926',white='#f4f3ff',blue='#aaaad4',lilac='#676497',navy='#292743'
function check(w,h,size){
 let grid=''
 for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
   if((x/size+y/size)%2===0)grid+='M'+x+' '+y+'h'+size+'v'+size+'h-'+size+'Z'
 }
 return path(grid,dark)+path('M0 4L47 2V6L1 10Z','#ffffff24')
}
function tile(w,h,edge,color,contents){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w*4+'" height="'+h*4+'" viewBox="0 0 '+w+' '+h+'" stroke="#100e13" stroke-linejoin="round" stroke-linecap="round">'+
  '<clipPath id="cut">'+path(edge,'white')+'</clipPath>'+path(edge,color)+'<g clip-path="url(#cut)">'+contents+'</g>'+mark(edge,2.75)+'</svg>'
}
function torso(checks,v){
 const back=v===1,side=v===2,outline=side?'M8 16Q10 3 25 3Q39 3 41 15Q44 27 41 37Q38 42 22 42Q8 41 7 37Q4 27 8 16Z':'M7 17Q8 5 21 3Q36 2 40 13Q43 22 41 37Q36 41 24 42Q12 43 7 38Q5 31 7 17Z'
 const clasp=side?34:27
 let body
 if(checks){
  body=back?check(48,48,12):'<g transform="translate(-2 -2)">'+check(56,56,8)+'</g>'
  if(!back)body+=path(side?'M32 0L27 46H42L41 1Z':'M18 2L18 45H32L31 0Z','#3f2632',2)+
    path(side?'M31 14L35 20L41 14L39 10Z':'M15 12L26 21L34 13L31 6L21 5Z',dark,1.5)+
    mark('M'+clasp+' 22v19',1.2)+[24,33].map(y=>'<circle cx="'+clasp+'" cy="'+y+'" r="2.7" fill="#fff5df" stroke-width="1.4"/>').join('')+
    (side?'':path('M28 17H33V20H28Z','#fff3da',1))
 }else{
  body=path('M0 16L25 21L48 17V22L26 26L0 21Z',lilac)+mark('M'+clasp+' 8v30')+
    path(back?'M1 17L23 23L47 17V40L2 41Z':side?'M0 16L24 19L27 39H0Z M43 19H48V39H40Z':'M1 13L18 18L17 42H0Z M32 17L48 14L49 42L33 41Z',white,2)+
    path(back?'M0 11L23 18L48 11L47 19L23 25L0 18Z':side?'M1 10L26 14L25 21L1 18Z M43 14L48 11V19L42 21Z':'M0 8L17 14L16 20L1 15Z M34 14L48 8V16L35 20Z',navy,2)+
    path('M1 32L14 30L13 35L0 38Z M42 24L47 21L46 36L39 34Z',blue)+
    (back?mark('M23 26V38M17 28H19M27 28H29M17 33H19M27 33H29',1.8):
      path('M'+clasp+' 17l5 5 -1 8 -8 0 -1 -8Z','#fb4659',1.7)+
      mark(side?'M25 24L21 28M24 29L20 33':'M13 22L18 27L12 26L17 33M37 22L32 27L38 26L33 33',1.8))
 }
 return tile(48,48,outline,checks?green:'#3b355c',body+path('M0 6L50 6L46 17Q27 21 9 16L11 40L48 37V49H0Z','#18112536')+mark('M5 27L9 30M6 32L9 34M43 31L40 35',1.2))
}
function sleeves(checks){
 const upper=tile(24,48,'M3 11Q3 3 12 3Q21 3 21 11L21 36Q21 45 12 45Q3 45 3 36Z',checks?green:white,
  (checks?'<g transform="translate(-4 0)">'+check(40,48,10)+'</g>':path('M1 4L24 3L24 12L2 15Z',navy,2)+path('M0 16L8 24L7 19L17 26L6 27L14 35L1 38Z',blue)+mark('M18 16L10 21M20 17L17 20'))+
   path('M1 0H8L6 35L24 34V48H1Z','#23173135')+mark('M5 33L10 31M5 37L9 35',1.25))
 const lower=tile(24,28,'M4 10Q4 3 12 3Q20 3 20 10L20 18Q19 23 12 23Q4 23 4 18Z',checks?green:white,
  (checks?check(24,28,12):path('M0 1H11L7 5L14 8L6 10L11 17L22 16V22H0Z',blue)+mark('M14 8L20 5M16 10L20 8'))+
  path('M1 15Q11 18 24 15L23 23L1 23Z',checks?'#fff5ec':navy,1.8)+mark('M7 13L6 10M10 15L8 10',1.1))
 return [upper,lower]
}
export const coats=[true,false].map(checks=>[...[0,1,2].map(v=>torso(checks,v)),...sleeves(checks)])

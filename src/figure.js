import {geom,pickFrame,skin,shirts,hatCut,garment} from './model.js'

// Independently drawn editor illustration, with a head-centred pixel grid.
// Custom outfits and hair share the exact same image sources as the exporter.
const ink='#100e13',gold='#f3bf3f'
const path=(d,fill='none',width=0)=>'<path d="'+d+'" fill="'+fill+'" stroke-width="'+width+'"/>'
const line=(d,w=1.7)=>path(d,'none',w)
const group=(t,contents)=>'<g transform="'+t+'">'+contents+'</g>'
const draw=(s)=>'<g stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>'
const dark=(d,opacity=.16)=>'<g opacity="'+opacity+'">'+path(d,'#311629')+'</g>'
const pair=(x,y)=>'translate('+x+' '+y+')'
const solid=(d,w=0)=>path(d,ink,w)

export function features(n,side=false,pose=0){
  function eye(dir){
    const lash=n===2||n===4
    const lashes=lash?line(n===2?'M-3 1L-10 6M-2 4L-6 9M-4 0L-11 2':'M-2 -2L-9 -10M-6 0L-12 -6M0 -3L-3 -11',1.8):''
    const pupil=pose===1?line('M-7 2Q-1 -6 6 1',3.1):
      solid('M-6.4 -.4C-6.4 -4.4 -3.2 -7 1 -6.7C5 -6.5 7.1 -3.7 6.7 .8C6.4 5 3.5 6.9 -.7 6.7C-4.9 6.6 -6.9 3.7 -6.4 -.4Z')
    const brows=[
      '', '', '',
      path('M-8 -13C-10 -18 4 -20.4 8 -16.2C11 -11 1 -10 -5 -11Q-8 -11 -8 -13','#514c49',1.6),
      '',
      side?line('M-8 -13L7 -14',5):'',
      solid('M-6 -18Q4 -20 8 -15L8 -11L-6 -11Z')+line('M-9 -18L-9 -12M-12 -17L-12 -13',1.3),
      line('M-7 -11L5 -15',2.5)
    ]
    if(n===7&&dir<0){
      return path('M-16 -10L-10 -17L6 -17L15 -10L16 6L9 14L-8 15L-16 7Z','#247071',2.8)+
        path('M-10 -3Q-8 -13 1 -12Q12 -11 11 0Q10 11 0 10Q-11 10 -10 -3Z',ink,1.7)+
        path('M-6 -2Q-5 -8 2 -7Q8 -6 6 1Q5 7 -1 6Q-8 6 -6 -2','#35605c')+
        path('M-4 -2L1 -5L3 -3L-1 0Z','#b5fff6')
    }
    const brow=pose===2?line('M-7 -13Q-3 -19 5 -17',2.65):brows[n]
    return brow+lashes+pupil
  }
  if(side)return draw(group('scale(-1 1)',eye(1)))
  const bridge=n===5&&pose!==2?path('M-27 -14Q-22 -19 2 -18Q23 -17 27 -14Q20 -10 2 -11Q-19 -11 -27 -14Z','#514c49',1.6):''
  return draw(group('translate(-20.7 .3) rotate(-6)',eye(-1))+group('translate(20.5 -.7) scale(-1 1)',eye(1))+bridge)
}

function mouth(pose,side){
  const t=side?'translate(21 10) scale(.78 1)':'translate(8 10)'
  if(pose===1)return group(t,
    path('M-20 -5Q-7 .6 18 -6C17 5 10 12 -2 11C-11 11 -18 5 -20 -5Z',ink,2.6)+
    path('M-18 -4Q-4 1 16 -5L14 -1Q-2 4 -16 .1Z','#fffbed')+
    line('M-9 -1L-9 2M-2 0V3M6 -1L7 2',1.3)+path('M-9 8Q-1 4 5 9Q-4 11 -9 8','#e47164'))
  if(pose===2)return group(t,path('M-6 3C-6 -6 7 -7 7 2Q7 10 1 10Q-6 10 -6 3',ink,1.7)+path('M-3 7Q2 3 5 7Q1 10 -3 7','#e5716b'))
  return group(t,solid('M-17 1C-11 -1.7 7 -3.2 16 -.3Q18 1.5 16 2Q-1 .1 -16 3Q-18 3 -17 1Z'))
}

function glove(open){
  if(open)return path('M-6 -5L6 -4L7 1C15 6 13 10 7 8L6 13Q5 19 1 16L-1 11L-4 16Q-9 20 -9 14L-7 9L-12 12Q-17 12 -14 7L-7 1Z',gold,2.45)+
    dark('M-6 -4L4 -3L6 0Q0 -2 -7 2Z')+line('M-6 -2L4 -1',1.2)
  return path('M-6 -6L5 -6L6 0Q14 8 10 10Q8 11 5 7Q7 17 2 16Q-1 18 -5 15Q-10 15 -9 8L-6 0Z',gold,2.35)+
    line('M-4 14Q-6 11 -4 7M1 15Q-1 11 1 8M-5 -2L5 -2',1.35)+dark('M-8 7Q-6 15 4 14Q-4 20 -8 12Z')
}
const cloth=(c,i,x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" href="'+garment(c,i)+'"/>'
function arm(c,sleeve,open){
  if(c.outfit)return group('translate(-1 0) rotate(40)',cloth(c,3,-7.5,-6,15,40))+
    group('translate(-18 21) rotate(16)',cloth(c,4,-7.5,-4,15,22))+
    group('translate(-24 39) rotate(12)',glove(open))
  return path('M-2 0Q-14 3 -24 21L-29 39L-18 42L-13 24L6 12Z',gold,2.65)+
   path('M0 -1Q-13 3 -24 21L-13 25L7 10Z',sleeve,2.5)+
   line('M-19 18L-12 21M-17 16L-11 19',1.15)+dark('M-20 21L-13 25L0 14L1 6L-6 6Z')+
   group('translate(-24 39) rotate(12)',glove(open))
}
function suit(c,view,pose){
 const color=shirts[c.body-1],side=view===2,back=view===1
 const high=pose===1&&!back
 const belt=path('M-20 64Q-7 67 19 64L20 74Q6 79 -20 76Z',gold,2.4)+
    dark('M-19 66L-13 67L-13 76L-19 75ZM14 66L19 65L19 74L14 75Z')+
    line('M-14 66L-14 75M13 66L14 74',1.3)+
    (back?'':group(pair(side?14:3,71),path('M-6 -.5C-6 -9 7 -8 6 0C6 8 -6 8 -6 -.5Z','#ffd765',1.9)+line('M-3 -2L-2 -3',1.1)))
 const shirt=c.outfit?cloth(c,view,-22,27,44,45):path('M-13 35Q-22 41 -20 56L-19 70L19 69Q22 47 12 36Z',color,2.7)+
     dark('M-18 42L-15 64L-6 65Q-13 58 -12 45L15 48L15 40Z',.23)+
     line('M-13 49L-10 54M-13 53L-11 56M15 59L13 63',1.2)
 const collar=path('M-19 32L18 32L18 43Q5 49 -18 44Z',gold,2.6)+
    line('M-13 36L-13 44M-4 37L-4 45M6 38V45M14 37L14 44',1.55)+
    dark('M-17 34H17V39Q4 44 -17 40Z',.21)
 const legs=solid('M-19 72Q-22 85 -16 90Q-20 98 -20 111C-19 116 -10 116 -10 111Q-10 100 -6 94Q2 96 9 93L13 111C14 116 23 115 23 110L18 88Q22 82 19 71Z')
 const frontOpen=c.style%2===0
 const far=group('translate(13 36) scale(-1 1) rotate('+(high?25:frontOpen?2:-4)+') scale(.93 .95)',arm(c,color,!frontOpen))
 const near=group('translate(-13 37) rotate('+(high?28:frontOpen?-4:2)+') scale(.93 .95)',arm(c,color,frontOpen))
 const sideArm=group('translate(-6 41) rotate('+(high?15:-21)+') scale(.89 .85)',arm(c,color,false))
 const turned=group('translate(5 39) scale(-.84 .84) rotate('+(high?17:-12)+')',arm(c,color,true))
 const tilt=back?0:side?4:c.style%2===0?5:-5
 return draw(group('translate(-4 0)',(side?group('scale(.84 1)',legs):legs)+
   group('rotate('+tilt+' 0 78)',(side?turned:far)+shirt+belt+(side?sideArm:near)+collar)))
}

function helmet(side,back){
 return draw(path('M-42 -23Q-40 -58 -5 -58Q35 -60 42 -24Z','#e4a128',2.9)+
   path('M-39 -27Q-35 -51 -11 -54Q-29 -46 -30 -27Z','#ffdb68')+
   line('M-26 -40L-21 -45M-22 -39L-20 -41',1.4)+
   path('M-46 -25Q2 -28 46 -26L47 -18L-46 -17Z','#ffce50',2.7)+
   (back?line('M-5 -23L8 -23'):group(pair(side?31:7,-32),
    path('M-13 12L-14 -3L-8 -11L6 -12L13 -5L13 12Z','#665c61',2.6)+
    path('M-8 0C-8 -12 9 -12 9 0C9 11 -8 10 -8 0Z','#fffaad',2.1)+line('M-5 0L-1 -4',1.1))))
}

export function figure(c,view=0,hat=false,thumb=false,pose=0){
  const {left,top,width,height}=geom(c,view)
  const side=view===2,back=view===1,color=skin[c.head-1]
  const uid='cut'+(serial++)
  const ear=path('M-36 4C-50 -2 -52 19 -37 18Q-33 18 -33 15',color,2.7)+line('M-43 9Q-40 6 -38 11',1.4)
  const shape='M-39 -20Q-39 -35 -19 -37Q8 -42 29 -37Q36 -35 38 -16Q42 10 36 25C30 36 13 39 -4 38Q-29 37 -34 27Q-40 14 -39 -20Z'
  const face=draw((back?group('scale(-1 1)',ear):'')+
    path(shape,color,3.1)+
    dark('M-36 -25L-24 -31Q-32 24 -13 36Q-29 35 -33 24Q-39 3 -36 -25Z',.24)+
    (back?'':(side?group('translate(16 1)',ear):ear)+
    group(side?'translate(25 1)':'translate(6 1)',features(c.eye,side,pose))+mouth(pose,side)))
  const hair='<image x="'+left+'" y="'+top+'" width="'+width+'" height="'+height+'" preserveAspectRatio="none" href="'+pickFrame(c,view,hat)+'"/>'
  const crop='<clipPath id="'+uid+'"><rect x="-135" y="'+hatCut+'" width="270" height="180"/></clipPath>'
  const lean=thumb?0:side?4:back?0:pose===1?-9:pose===2?9:[-3,5,-6,1,0,-4,3][c.style]
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(thumb?'-62 -73 124 123':'-94 -88 188 215')+'" fill="none">'+
    suit(c,view,pose)+group('rotate('+lean+' 0 34)',face+
    (hat?crop+'<g clip-path="url(#'+uid+')">'+hair+'</g>'+helmet(side,back):hair))+'</svg>'
}
let serial=0

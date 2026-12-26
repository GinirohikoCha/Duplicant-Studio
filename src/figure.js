import {geom,pickFrame,skin,shirts,hatCut} from './model.js'

import {poses,piece} from './preview.js'
import {partImage,extraSymbols,hasFootwear} from './parts.js'
export {prepareOutfit} from './preview.js'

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
  if(n===8){
    const m=side?'matrix(.4923 -.0854 .0854 .4923 22.175 -9.825)':'matrix(.4923 -.0854 .0854 .4923 9.925 -11.075)'
    return group(m,paintPart(partImage({},side?'profile':'eyes',pose===1?4:pose),side?-116:-79,-13,140,62))
  }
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
  if(side)return draw(group('scale(.9 .9)',eye(1)))
  const bridge=n===5&&pose!==2?path('M-27 -14Q-22 -19 2 -18Q23 -17 27 -14Q20 -10 2 -11Q-19 -11 -27 -14Z','#514c49',1.6):''
  return draw(group('translate(-10 2) rotate(-6) scale(.9)',eye(-1))+group('translate(25.5 .4) scale(-.84 .87)',eye(1))+group('translate(7 0) scale(.88 1)',bridge))
}

function mouth(pose,side){
  const t=side?'translate(21 10) scale(.78 1)':'translate(8 10)'
  if(pose===1)return group(t,
    path('M-20 -5Q-7 .6 18 -6C17 5 10 12 -2 11C-11 11 -18 5 -20 -5Z',ink,2.6)+
    path('M-18 -4Q-4 1 16 -5L14 -1Q-2 4 -16 .1Z','#fffbed')+
    line('M-9 -1L-9 2M-2 0V3M6 -1L7 2',1.3)+path('M-9 8Q-1 4 5 9Q-4 11 -9 8','#e47164'))
  if(pose===2)return group(t,path('M-6 3C-6 -6 7 -7 7 2Q7 10 1 10Q-6 10 -6 3',ink,1.7)+path('M-3 7Q2 3 5 7Q1 10 -3 7','#e5716b'))
  return line(side?'M8 13Q18 8 30 11':'M1 11Q10 18 19 9',1.95)
}

function glove(open){
  if(open)return path('M-6 -5L6 -4L7 1C15 6 13 10 7 8L6 13Q5 19 1 16L-1 11L-4 16Q-9 20 -9 14L-7 9L-12 12Q-17 12 -14 7L-7 1Z',gold,2.45)+
    dark('M-6 -4L4 -3L6 0Q0 -2 -7 2Z')+line('M-6 -2L4 -1',1.2)
  return path('M-6 -6L5 -6L6 0Q14 8 10 10Q8 11 5 7Q7 17 2 16Q-1 18 -5 15Q-10 15 -9 8L-6 0Z',gold,2.35)+
    line('M-4 14Q-6 11 -4 7M1 15Q-1 11 1 8M-5 -2L5 -2',1.35)+dark('M-8 7Q-6 15 4 14Q-4 20 -8 12Z')
}

// Pelvis and left/right leg transforms in the same reference poses as the top.
// The foot track is independent of the shin even if they share a pivot.
const lowerPoses=[
 [[1,.4946,.0739,-.0626,.4963,7.436,80.043],[3,.467,.1426,-.227,.5568,-4.625,77.726],[3,.517,-.0163,-.1305,.5767,19.983,79.812]],
 [[20,.4968,.0512,-.1157,.4675,-3.974,76.665],[3,.4885,.0883,-.1125,.6229,6.946,80.286],[2,.063,-.4986,-.3929,-.0919,-14.254,72.63]],
 [[22,.5118,-.1244,.172,.458,18.675,71.628],[2,.3387,-.3767,.3231,.2916,25.698,69.895],[2,-.3934,-.2943,-.2518,.3341,9.29,71.581]]
]
const paintPart=(src,x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" href="'+src+'"/>'
function pants(c,view){
 const [hips,legs]=extraSymbols({pants:c.pants},'')
 const parts=lowerPoses[view].map(([index,...matrix],i)=>{
   const f=(i?legs:hips).frames.find(f=>f.start===index)
   const [x,y,w,h]=f.box
   const shoe=!i?'':hasFootwear(c)?paintPart(partImage(c,'foot',index),x-w/2,y-h/2,w,h):
     solid(['M0 39Q16 38 16 55Q17 67 6 67Q-4 67 0 39Z','M1 27Q20 23 17 41Q9 56 -4 44Z','M0 19Q18 9 19 29Q9 45 -6 32Z','M-9 40L11 40V59Q8 73 -8 65Z'][index])
   return group('matrix('+matrix.join(' ')+')',paintPart(partImage(c,'pants',f.part),x-w/2,y-h/2,w,h)+shoe)
 })
 return parts[2]+parts[0]+parts[1]
}
// The foreground shoulder crosses the lower edge of the hair while climbing.
function body(c,view,head){
 const color=shirts[c.body-1],side=view===2
 const art=i=>piece(c,view,i)
 const collarPos=[[0,.4938,.0703,-.0703,.4938,5.969,36.746],[1,.4923,.0766,-.0766,.4923,5.503,35.513],[1,.489,.0845,-.0845,.489,10.59,32.72]]
 function trim(kind){
   const [index,...matrix]=kind==='neck'?collarPos[view]:lowerPoses[view][0]
   const frame=extraSymbols(c,'').find(s=>s.id===kind).frames.find(f=>f.start===index)
   const [x,y,w,h]=frame.box
   return group('matrix('+matrix.join(' ')+')',paintPart(partImage(c,kind,frame.part),x-w/2,y-h/2,w,h))
 }
 const buckle=path('M-6 0C-6 -9 6 -8 6 0C6 8 -6 8 -6 0Z','#fabe40',1.8)+line('M-3 -2L-2 -3',1)
 const collar=path('M-11 29L23 29L23 40Q8 48 -10 41Z','#eba63b',2.2)+
    line('M-3 33L-3 43M6 34L7 44M16 33L17 42',1.25)+dark('M-10 30H22V37Q4 41 -10 37Z')
 if(!view){
  const legs=solid('M-6 68Q-6 80 -8 86L-20 109C-24 117 -15 119 -11 111L-1 91Q8 94 15 92L10 112C9 120 18 120 19 112L26 83L28 68Z')
  const belt=path('M-6 58Q9 65 27 57L29 70Q13 80 -6 72Z','#eba63b',2.1)+
    dark('M-5 60L3 63L4 74L-5 72Z')+line('M4 62L5 74M24 60L25 71',1.2)+group(pair(18,68),buckle)
  const arms=c.outfit?art(1)+art(2)+art(3)+art(4):
    path('M-5 30Q-31 34 -34 47L-22 48L-5 40ZM20 30Q45 33 48 46L38 47L20 40Z',color,2.2)+
    line('M-21 36L-17 45M-24 38L-20 46M34 36L31 43M37 37L34 44',1.2)
  const hands=group('translate(-28 50) rotate(-14) scale(.79 .87)',glove(false))+
    group('translate(44 50) rotate(1) scale(-.8 .85)',glove(false))
  const shirt=c.outfit?art(0):path('M-9 34Q-13 46 -6 65L27 64Q28 47 20 33Z',color,2.2)+
    dark('M-10 36Q-11 46 -7 59L1 61Q-4 48 -2 39Z')+line('M-6 48L-4 52M22 54L20 58',1.3)
  return draw((c.pants?pants(c,view):legs)+arms+hands+shirt+(c.pants?trim('belt'):belt)+(c.outfit?trim('neck'):collar))+head
 }
 const legs=side?solid('M-6 60Q-13 62 -6 77L-2 83C3 88 6 81 3 76Q16 85 30 75C32 87 39 82 41 74L42 66Q42 58 32 62L26 52Z'):
   solid('M-11 55Q-24 59 -28 65Q-32 75 -26 73L-18 68Q-23 90 5 84L-2 115C-3 125 7 122 8 116L15 80Q21 74 18 58Z')
 const far=(c.outfit?art(1)+art(3):path('M-25 30Q-23 44 2 44L5 35L-20 25Z',color,2.1))+
   group(side?'translate(-26 27) rotate(161) scale(.78)':'translate(-28 32) rotate(210) scale(.72)',glove(false))
 const near=c.outfit?art(2)+art(4):path(side?'M13 33Q35 34 46 22L50 11L41 8L15 30Z':'M13 35Q38 21 45 4L38 2L10 26Z',color,2.1)
 const hand=group(side?'translate(44 12) rotate(159) scale(.76)':'translate(42 -1) rotate(186) scale(.71)',glove(false))
 const shirt=c.outfit?art(0):path('M-16 58Q-13 12 15 30L22 59Z',color,2.2)
 const belt=path('M-16 52Q-1 47 17 52L16 65Q1 61 -16 65Z','#eba63b',2.2)+
   dark('M-16 53L-10 51L-10 63L-16 65Z')
 const turn=side?'translate(8 -2) rotate(-15 0 58)':'rotate(7 0 58)'
 const neckline=path('M-13 38Q-5 18 17 34L15 40Z','#eba63b',2.2)+line('M-5 29L-3 34M5 28L6 33',1.1)
 return draw(far+(c.pants?pants(c,view):legs)+hand)+head+draw((c.outfit?trim('neck'):group(turn,neckline))+shirt+(c.pants?trim('belt'):group(turn,belt))+near)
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
  const ear=side?path('M-11 0C-19 -1 -21 15 -8 15',color,1.9):
    path('M-29 6C-38 4 -40 21 -24 20',color,2.1)
  const shape='M-31 -20Q-31 -25 -26 -27Q6 -37 26 -33Q33 -25 35 0Q39 23 30 28Q14 37 -17 31Q-25 29 -29 6Q-33 -10 -31 -20Z'
  const base=c.face?paintPart(partImage(c,'face',view),-44,-44,88,88):
    (side?'':ear)+path(shape,color,2.3)+dark('M-30 -21Q-27 -26 -20 -28Q-22 20 -7 32L-17 30Q-26 28 -30 3Q-32 -12 -30 -21Z',.24)+(side?ear:'')
  const face=draw(base+(back?'':group(side?'translate(8.5 -1)':'translate(0 0)',features(c.eye,side,pose))+mouth(pose,side)))
  const hair='<image x="'+left+'" y="'+top+'" width="'+width+'" height="'+height+'" preserveAspectRatio="none" href="'+pickFrame(c,view,hat)+'"/>'
  const crop='<clipPath id="'+uid+'"><rect x="-135" y="'+hatCut+'" width="270" height="180"/></clipPath>'
  const head=face+(hat?crop+'<g clip-path="url(#'+uid+')">'+hair+'</g>'+helmet(side,back):hair)
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(thumb?'-68 -82 124 126':'-94 -88 188 215')+'" fill="none">'+
    group(poses[view].transform,thumb?head:body(c,view,head))+'</svg>'
}
let serial=0

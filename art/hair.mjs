// Original, head-centred drawings. View order follows the three KAnim frames.
// All paths use the same local grid as the fitting view. The build rasterizes
// once at 3x for editing, then the game atlas is painted at native scale.
import {characterHair} from './duo.mjs'
const ink='#130f18'
function shape(d,fill,width=2.65){
  return '<path d="'+d+'" fill="'+fill+'" stroke-width="'+width+'"/>'
}
const line=(d,width=1.25)=>shape(d,'none',width)
const tint=(d,fill)=>shape(d,fill,0)
const place=(t,s)=>'<g transform="'+t+'">'+s+'</g>'

// A singed, copper-coloured quiff with a chipped pair of brazing lenses.
function ember(v){
  const copper='#b4482d',flame='#e57439',shadow='#712d2a'
  const outline=[
    'M-39 4L-47 -9L-42 -8Q-52 -20 -50 -27L-41 -24Q-48 -36 -43 -48L-34 -42Q-33 -54 -21 -60L-22 -51Q-10 -65 5 -63L2 -54C20 -58 26 -48 39 -51L34 -43Q50 -38 45 -20L40 -11L37 -18Q25 -15 12 -19L14 -15L-10 -21L-7 -16L-25 -20L-24 -7L-31 -11L-30 10L-37 6Z',
    'M-39 8L-47 -8L-43 -7Q-51 -19 -48 -31L-42 -28Q-43 -43 -34 -47L-31 -42Q-23 -57 -5 -55L-6 -62Q8 -61 16 -52L17 -59Q32 -54 33 -44L42 -50L41 -35L47 -39L44 -14L50 -17L41 5L37 2L36 19L31 14L24 27L18 23L7 29L3 25L-12 29L-14 24L-29 26L-27 20L-36 18Z',
    'M-42 12L-51 1L-46 0L-53 -15L-47 -13Q-56 -27 -52 -38L-41 -32Q-44 -46 -34 -55L-33 -46Q-19 -61 -6 -61L-8 -53Q12 -63 22 -56L17 -50Q34 -52 44 -46L38 -41L47 -37Q52 -25 41 -17L35 -21L8 -18L-4 -7L-4 7L-13 6L-16 16L-21 12L-25 24L-32 20L-36 25Z'
  ][v]
  const shine=[
    'M-38 -39L-28 -33Q-30 -45 -24 -52L-23 -42Q-13 -56 -3 -58L-9 -49Q5 -55 23 -47Q3 -48 -9 -39L-29 -29Z',
    'M-40 -24L-34 -39L-32 -31Q-25 -46 -11 -48L-14 -43L1 -51L22 -44L29 -33L36 -38L35 -26L18 -33L5 -30L-18 -32Z',
    'M-47 -31L-35 -25L-31 -44L-29 -36Q-19 -49 -11 -54L-15 -45Q0 -54 14 -53Q-2 -46 -17 -35L-29 -26Z'
  ][v]
  const shade=[
    'M-45 -22L-33 -19L-28 -11L-32 -14L-32 7L-39 1L-39 -13Z M-23 -23L3 -26L28 -23L39 -28L37 -19L12 -21L10 -19Z',
    'M-42 -12L-31 -7L-25 12L-21 6L-13 17L3 12L12 15L27 3L28 8L39 -10L35 12L24 24L17 20L4 24L-14 23L-31 19Z',
    'M-47 -16L-37 -10L-38 -4L-25 5L-24 0L-12 2L-16 13L-22 10L-26 21L-33 17L-36 21L-43 4L-39 6Z'
  ][v]
  const band=shape(v===1?'M-43 -19Q-5 -15 43 -20L43 -13Q-1 -6 -42 -12Z':v===2?'M-47 -20L36 -36L38 -29L-45 -13Z':'M-40 -17L-37 -24L38 -41L44 -35L39 -32L-35 -15Z','#4e3840',2.1)
  const lens=shape('M-13 -2L-8 -10L4 -11L11 -6L12 3L5 11L-6 10L-13 5Z','#dfa532',2.4)+
   shape('M-8 -1Q-7 -8 2 -7Q10 -6 7 3Q4 9 -4 6Q-9 4 -8 -1Z','#285663',1.85)+
   tint('M-6 -1L0 -6L3 -5L-5 2ZM-3 4L5 -4L6 -2L-1 5Z','#84cdc1')
  const detail=[line('M-40 -31L-36 -26M-34 -29L-32 -26M-17 -43L-12 -49M-16 -46L-14 -49M24 -42L28 -41M-37 -9L-35 -3'),
    line('M-24 -36L-18 -42M-22 -34L-16 -39M15 -40L21 -36M-19 9L-13 16M-14 8L-9 14M25 7L20 14'),
    line('M-43 -30L-38 -25M-38 -29L-36 -27M-12 -43L-5 -46M-22 0L-16 -5M-21 3L-18 0')][v]
  return shape(outline,copper)+tint(shade,shadow)+tint(shine,flame)+detail+band+
    (v===1?shape('M-14 -17L-1 -17L0 -9L-13 -9Z','#bd8939',1.6):
     v===0?place('translate(-20 -25) rotate(-14)',lens)+place('translate(6 -31) rotate(-14)',lens):
     place('translate(20 -29) rotate(-13)',lens)+place('translate(39 -33) scale(.65 1) rotate(-10)',lens))
}

// Uneven double knots. Their bands are brass, and a single small pin
// breaks up the silhouette on the hairline.
function orbit(v){
  const blue='#393650',shadow='#26243b',light='#626181',band='#ddb060'
  const bun=shape('M-18 2Q-21 -7 -12 -14L-7 -14Q1 -21 10 -14L13 -11Q24 -6 18 6L16 11Q5 19 -5 16Q-16 16 -18 2Z',blue)+
    tint('M-16 -1Q-10 -14 -2 -13L-5 -10Q5 -17 13 -8Q2 -8 -4 -4L-2 -7Z',light)+
    line('M-15 4Q-5 -5 8 -5M-6 11Q-3 5 12 0M8 5L13 3M10 7L14 5')+
    shape('M-19 6Q1 2 18 8L17 13Q2 9 -18 11Z',band,2)
  const outline=['M-41 9Q-46 -13 -39 -30C-27 -53 13 -54 29 -39Q46 -27 40 -13Q32 -19 22 -17L26 -12Q1 -12 -7 -23Q-10 -12 -26 -9Q-23 -12 -23 -17L-31 -11L-29 17Q-40 15 -41 9Z',
    'M-41 9Q-46 -17 -38 -30Q-28 -50 1 -48Q35 -49 41 -21Q46 -5 40 13Q40 24 32 31L24 26L21 31L11 27L0 33L-8 29L-19 32L-19 26L-29 30L-32 25L-38 29Z',
    'M-43 7Q-49 -22 -36 -34C-16 -56 35 -54 43 -26L43 -14L37 -18Q21 -11 9 -19L13 -14L1 -16L-10 4L-12 22L-22 18L-25 26L-33 21L-40 25Z'][v]
  const hatching=[line('M-37 -12L-35 3M-34 -6V-1M-19 -18Q-11 -22 -9 -35M-4 -31Q0 -22 10 -19M3 -29L7 -24M30 -30L37 -24'),
    line('M-35 -5Q-20 4 -17 20M-32 3L-28 12M-8 -23L1 -14L9 -23M0 22L1 -12M21 14L27 0M25 15L29 6'),
    line('M-38 3L-36 15M-34 5L-33 10M-23 11Q-19 -3 -8 -10M0 -30Q17 -28 23 -20M24 -33L33 -27')][v]
  const glow=['M-35 -25Q-17 -50 16 -40L13 -37Q28 -38 36 -24Q22 -32 8 -30L10 -33Q-14 -36 -35 -25Z',
   'M-39 -19Q-21 -53 21 -40L17 -37L33 -29Q13 -35 1 -25L-1 -29Q-23 -35 -39 -19Z',
   'M-38 -27Q-13 -55 23 -39L17 -37Q33 -35 37 -26Q11 -36 5 -29L6 -32Z'][v]
  const pin=shape('M-3 -3L1 -9L3 -3L10 -2L5 2L6 9L0 5L-7 8L-5 1L-9 -3Z','#f5c459',1.95)
  const knots=v===2?place('translate(8 -45) rotate(12) scale(.86)',bun):
    place('translate(-34 -42) rotate(-31)',bun)+place('translate(31 -46) rotate(20) scale(.9)',bun)
  return knots+shape(outline,blue)+tint(glow,light)+tint(v===1?'M-39 -7Q-18 34 40 -8L33 27L22 24L1 30L-19 24L-34 23Z':'M-41 -19L-33 -13L-32 14L-38 8Z',shadow)+hatching+
   (v===2?place('translate(-33 -32) rotate(-27) scale(1.15)',bun):'')+
   (v===1?'':place(v===0?'translate(-30 -19) rotate(-12)':'translate(-4 -19)',pin))
}


// A tied garden kerchief, short curls and one unruly lock.
function pip(v){
  const brown='#653e32',light='#986047',shadow='#432b2b',cloth='#e7ac38'
  const knot=shape('M-1 1Q-15 2 -21 -14Q-6 -16 1 -4Q6 -18 21 -18Q18 -3 5 0Z',cloth)+
    line('M-10 -9L-4 -4M6 -6L12 -10')+shape('M-8 -4Q-5 -9 3 -6Q11 -6 7 3L-5 5Z','#f8c853',2)
  const curl=shape('M-36 -20C-52 -15 -44 3 -51 10Q-55 18 -47 22C-33 28 -24 14 -33 8C-39 3 -46 12 -38 14C-43 15 -40 7 -33 4Q-26 -2 -31 -15Z',brown)+
    tint('M-44 -10Q-47 4 -49 10Q-43 5 -40 -2Z',light)+
    line('M-48 13Q-49 19 -42 20M-44 16L-42 17')
  const outline=[
   'M-41 -5Q-53 -27 -35 -33Q-33 -47 -18 -45Q-4 -55 7 -48Q28 -52 32 -38Q51 -35 44 -18L39 -11L34 -19Q23 -11 13 -20Q5 -11 -8 -19Q-18 -8 -29 -13L-32 -2Z',
   'M-42 -12Q-47 -29 -35 -35Q-30 -51 -12 -45Q0 -53 12 -47Q34 -50 36 -35Q46 -32 43 -13Q53 -5 46 8Q54 26 36 28Q30 39 17 32Q7 41 -4 33Q-19 38 -26 31Q-44 37 -43 22Q-55 13 -45 2Z',
   'M-40 24Q-53 19 -46 4Q-56 -5 -45 -20Q-47 -35 -33 -37Q-28 -49 -14 -46Q-1 -55 11 -47Q29 -50 31 -37Q47 -38 43 -21Q38 -16 31 -17Q20 -9 12 -19Q5 -12 -1 -13Q-6 -7 -13 -6L-20 7Q-12 21 -22 27Q-30 34 -40 24Z'
  ][v]
  const scarf=shape(['M-44 -16Q-24 -62 25 -45Q37 -40 43 -29L42 -21Q29 -36 13 -36Q-19 -40 -41 -8Z','M-43 -24Q-29 -46 10 -47Q32 -44 44 -23L43 -14Q14 -48 -43 -13Z','M-43 -23Q-23 -54 18 -44L28 -37Q-17 -44 -43 -13Z'][v],cloth,2.2)
  const hatch=[line('M-28 -14L-25 -19M-24 -15L-21 -20M-7 -22L-4 -27M17 -24Q22 -16 29 -23M31 -27L37 -23'),
    line('M-35 -7L-31 -10M-33 -3L-28 -8M-18 21Q-11 24 -12 16M-4 -8Q1 -1 10 -8M22 17Q35 23 35 11M31 -8L37 -4M30 -5L33 -3'),
    line('M-28 12Q-32 24 -40 18M-39 13L-36 11M-35 15L-32 11M9 -24L15 -19M14 -25L17 -22M31 -27L36 -25')][v]
  const glow=['M-26 -24Q-12 -37 4 -32L-4 -30Q8 -33 18 -28L13 -26Q-1 -29 -9 -24L-8 -28Z',
    'M-40 -6Q-30 -28 -15 -21Q-9 -29 3 -24Q23 -29 35 -17Q21 -19 10 -14L6 -18Q-2 -21 -15 -14L-15 -18Q-26 -20 -40 -6Z',
    'M-35 -12Q-19 -34 5 -32L0 -28L18 -30Q12 -27 7 -23Q-7 -23 -13 -17L-13 -21Z'][v]
  const dots=[[-34,-27],[-24,-35],[-13,-40],[0,-42],[13,-41],[26,-37],[36,-30]].map(([x,y])=>
    '<circle cx="'+x+'" cy="'+y+'" r="1.95" stroke="none" fill="#fff2b4"/>').join('')
  return shape(outline,brown)+tint(glow,light)+(v===1?tint('M-43 7Q-31 28 -17 24L-11 30L9 26L21 30Q36 30 46 10Q48 25 34 25Q28 36 17 30Q8 38 -4 30Q-15 35 -25 28Q-40 33 -40 22Z',shadow):'')+
    hatch+(v===1?'':place(v===2?'translate(30 -3)':'translate(0 0)',curl))+scarf+
    (v===2?place('translate(-10 1) scale(.82 1)',dots):v===1?place('translate(0 4)',dots):dots)+
    place(['translate(-16 -41) rotate(-14)','translate(15 -42) rotate(13)','translate(5 -42) rotate(7)'][v],knot)
}

// A long, swept storm cloud with two short turquoise clips.
function mist(v){
  const silver='#babbd5',dark='#797fa8',pearl='#e1e1ef'
  const outline=[
   'M-39 14Q-50 10 -45 -4C-56 -7 -54 -23 -46 -27Q-52 -42 -34 -43Q-31 -59 -11 -52C-1 -68 22 -52 28 -63Q38 -51 28 -44Q52 -44 44 -28Q55 -23 46 -10L39 -17Q32 -10 17 -21L17 -14Q1 -14 -12 -26L-10 -19L-27 -24L-32 -7L-32 7Z',
   'M-43 3C-58 -2 -53 -21 -46 -25Q-55 -40 -32 -43Q-38 -49 -30 -62Q-20 -53 -7 -57Q8 -61 14 -52Q31 -58 36 -43Q53 -41 46 -26Q59 -18 46 -5Q52 8 42 12L36 25L28 20L12 30L7 25L-9 29L-13 24L-32 26L-31 21L-43 18Z',
   'M-42 19Q-54 14 -48 1C-58 -1 -57 -22 -45 -24Q-54 -37 -37 -40Q-32 -57 -15 -52C1 -64 20 -50 30 -62Q39 -51 31 -43Q53 -42 46 -27Q51 -20 44 -12L39 -18Q34 -10 24 -17L25 -12Q7 -16 4 -22L6 -15L-10 -20L-9 -2L-18 7L-16 15L-26 13L-28 26L-36 20L-43 25Z'
  ][v]
  const shadow=['M-46 -27Q-48 -12 -34 -16L-34 7L-39 11L-42 4L-41 -6L-49 -10Z M-26 -32Q-18 -26 -14 -31Q1 -19 10 -21L6 -26L23 -22L23 -28Q36 -20 44 -27L41 -18L36 -17L14 -24L15 -16L-15 -29L-13 -22L-27 -25Z',
   'M-44 -14L-35 -5L-37 -11Q-30 1 -12 1L-13 6L0 5L4 10Q24 8 32 -5L30 3Q44 -1 44 -8L40 11L35 22L27 17L13 27L6 22L-9 27L-12 22L-30 23L-29 19L-40 16Z',
   'M-49 -20Q-51 -7 -37 -7L-39 -12L-20 -6L-14 -12L-11 -4L-21 7L-19 12L-30 9L-30 23L-36 17L-41 21L-40 14Q-49 9 -45 -3L-52 -8Z M-12 -27Q12 -19 13 -23L31 -19L36 -24L44 -26L43 -17L39 -21L30 -17L21 -21L22 -16L1 -25L3 -19L-9 -22Z'][v]
  const glow=['M-44 -32Q-43 -41 -31 -39Q-26 -54 -13 -46Q-1 -58 9 -53Q18 -50 24 -56Q23 -44 4 -46L8 -42Q-5 -47 -14 -40L-16 -43Q-27 -43 -29 -36Z',
   'M-41 -31Q-38 -43 -22 -37L-26 -51Q-14 -43 -1 -52L-4 -46Q4 -51 13 -44Q27 -52 32 -38L18 -40L19 -36Q3 -43 -4 -38L-9 -42L-18 -34Z',
   'M-43 -31Q-33 -39 -30 -36Q-28 -51 -15 -46Q-7 -55 13 -51L28 -56Q18 -40 1 -46L4 -41Q-7 -46 -15 -39Q-25 -43 -27 -35Z'][v]
  const clips=shape('M-10 -3L8 -6L8 -2L-9 1ZM-8 4L7 1L7 5L-7 8Z','#5ccbc2',1.75)
  return shape(outline,silver)+tint(shadow,dark)+tint(glow,pearl)+
    line(['M-10 -39Q-1 -30 12 -33M13 -36L20 -36M33 -37L39 -34M-39 -4L-38 3M-36 -5L-35 -1',
      'M-38 -26L-33 -30M-32 -26L-29 -29M-26 -5Q-24 4 -13 6M9 -7Q20 -9 25 -15M14 16L9 19M17 18L13 21',
      'M-38 2L-36 8M-34 1L-33 5M-5 -40Q8 -32 20 -36M21 -30L27 -30M31 -33L35 -33'][v])+
    (v===1?'':place(v===2?'translate(-20 -21) rotate(-12)':'translate(-38 -19) rotate(-12)',clips))
}

// Low-profile hair under a brim, without headbands, bows, pins or lenses.
// Share the back silhouette but keep the same pivot and canvas for each pair.
function underHat(style,v){
  const [base,shadow]=[
    ['#b4482d','#712d2a'],['#393650','#26243b'],['#653e32','#432b2b'],['#babbd5','#797fa8']
  ][style]
  if(v===1){
    const back=[
      'M-41 -27L42 -28L40 6L34 4L34 18L30 13L24 26L13 22L6 30L2 25L-14 28L-12 23L-30 26L-29 19L-38 17L-35 14L-42 6Z',
      'M-41 -24L41 -24Q46 16 31 30L24 26L19 32L7 28L0 32L-9 29L-25 32L-24 27L-35 29Q-45 15 -41 -24Z',
      'M-41 -28L40 -28Q41 -10 46 -4Q50 6 44 9Q52 24 36 27Q31 39 15 33Q8 40 -3 33Q-18 39 -27 30Q-43 36 -42 21Q-50 12 -43 2Z',
      'M-41 -25L41 -25Q50 -9 42 -4Q47 5 38 12L34 24L28 20L14 30L8 25L-9 29L-14 24L-32 26L-31 19L-40 18Q-48 8 -43 -3Z'
    ][style]
    return shape(back,base)+tint('M-40 -22H40L39 -11Q27 -14 14 -9L17 -14Q-16 -6 -40 -10Z',shadow)+
      line(['M-28 -7L-22 5M-28 -1L-26 4M26 6L21 15M22 7L20 11','M0 26L1 -12M-32 -4L-26 12M-30 9L-28 14M28 -3L21 14','M-32 6Q-35 14 -26 13M-14 -4Q-4 8 4 -1M16 17Q23 22 29 14M32 3L37 6','M-30 2Q-18 13 -10 11M14 13L20 9M17 14L23 11'][style])
  }
  const face=[
    ['M-40 -28L5 -28L-11 -16L-7 -12L-27 -17L-26 -8L-31 -11L-30 11L-39 5L-44 -6L-39 -5Z','M-41 -28L31 -28L6 -14L-4 -5L-4 6L-14 5L-16 16L-21 11L-26 23L-30 18L-37 25L-42 8L-46 -1L-41 -1Z'],
    ['M-40 -27L38 -26L37 -16Q16 -11 7 -15L11 -11Q2 -10 -11 -20Q-18 -12 -31 -12L-30 16L-39 11Z','M-40 -26L40 -24L37 -17Q17 -9 10 -18L11 -14L-6 -16L-11 20L-19 17L-27 24L-31 20L-40 26Z'],
    ['M-40 -28L40 -25Q32 -11 20 -17Q11 -11 5 -17Q-8 -11 -16 -18L-32 -13Q-29 -5 -35 2Q-21 13 -35 22Q-54 25 -46 5Z','M-40 -26L39 -24Q32 -10 15 -18Q7 -12 -3 -16Q-5 -3 -10 3Q-3 18 -17 21Q-24 29 -32 24Q-48 26 -43 13Q-52 5 -43 -8Z'],
    ['M-40 -27L38 -28L40 -15Q25 -14 18 -20L21 -13Q1 -13 -11 -23L-9 -17L-28 -22L-31 9Q-44 13 -41 -1Q-48 -4 -42 -14Z','M-40 -27L41 -27L39 -17L24 -13L24 -17Q16 -12 3 -20L6 -15L-11 -17L-10 -1L-19 7L-18 15L-28 13L-30 25L-37 19L-42 22L-43 6Q-52 -2 -41 -8Z']
  ][style][v===2?1:0]
  return shape(face,base)+tint(v===2?'M-39 -20H-15L-18 -12L-36 -10Z':'M-38 -20H-31L-35 -2Z',shadow)+
    line([['M-38 -11L-34 -5M-38 -6L-35 -1','M-36 -10L-30 0M-33 -12L-30 -7M-21 1L-13 -5'],
      ['M-36 -9L-34 5M-33 -10L-32 -6','M-35 -4L-33 10M-31 2L-30 6M-22 5L-16 -5'],
      ['M-35 3Q-45 13 -38 15Q-33 16 -34 11','M-25 -1C-38 18 -15 23 -18 9Q-21 5 -25 10'],
      ['M-38 -6L-37 2M-35 -7L-34 -4','M-35 3L-34 10M-32 3L-31 5M-22 -5L-16 -11']][style][v===2?1:0])
}
export function source(style,view,[w,h,x,top],hat=false){
 const left=Math.round(x-w/2)
 const art=style>=5?characterHair(style,view,hat):hat?underHat(style,view):[ember,orbit,pip,mist][style](view)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w*3+'" height="'+h*3+'" viewBox="'+[left,top,w,h].join(' ')+'" stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>'
}

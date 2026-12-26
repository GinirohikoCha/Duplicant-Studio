import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'

// Exercise all four thigh poses even without a local game installation.
// Each matrix maps a leg point into the pelvis coordinate system.
const poses=[
  ['jump',1,0,[.71,-.89,-15,.89,.68,11.5]],
  ['stride',0,1,[.83,-.69,5,.55,.9,14]],
  ['climb',20,3,[-.96,-.24,-23,-.1,1.08,9.5]],
  ['bend',4,1,[1,-.16,17,.13,1.05,16]],
  ['run',2,2,[1.31,.52,0,.02,.81,14]],
  ['fall',0,1,[.96,-.24,-4.5,.14,.99,19]]
]

// Optional: point OSC_JOINTS at a Smoke run with -oscReview -oscJoints.
// Repeated contact-sheet poses can reference the very same animation.
function traces(dir){
  const seen=new Set()
  let frames=0
  for(const file of readdirSync(dir).filter(f=>/^joints-\d+\.txt$/.test(f))){
    const text=readFileSync(join(dir,file),'utf8').trim()
    if(seen.has(text))continue
    seen.add(text)
    const groups=new Map()
    for(const line of text.split(/\r?\n/)){
      const [frame,slot,index]=line.split(' ')
      const m=line.slice(line.indexOf('[')).match(/[-+.\deE]+/g).map(Number)
      assert.ok(m.length===6&&m.every(Number.isFinite),line)
      if(!groups.has(frame))groups.set(frame,[])
      groups.get(frame).push({slot,id:+index,m})
    }
    for(const [frame,parts] of groups){
      // A hidden pelvis (5–9) can coexist with the visible one during a fall.
      const hip=parts.find(p=>p.slot==='pelvis'&&(p.id<5||p.id>=10))
      if(!hip)continue
      const [a,b,c,d,e,f]=hip.m,det=a*e-b*d
      frames++
      for(const leg of parts.filter(p=>p.slot==='leg')){
        const [g,h,x,j,k,y]=leg.m
        const rel=[e*g-b*j,e*h-b*k,e*(x-c)-b*(y-f),a*j-d*g,a*k-d*h,a*(y-f)-d*(x-c)]
        poses.push([file+' frame '+frame,hip.id,leg.id,rel.map(v=>v/det)])
      }
    }
  }
  assert.ok(frames>0,'No joint traces in '+dir)
  console.log('Testing leg fit across',seen.size,'clips and',frames,'frames')
}
if(process.env.OSC_JOINTS)traces(process.env.OSC_JOINTS)

// Use the exported BILD boxes and alpha, not the vector drawing bounds.
// A thin antialiased edge or contact with the other leg must not pass.
export function checkLegFit(png,parts,character){
  function opaque({x,y,u,v,box:[cx,cy,w,h]}){
    return (px,py)=>{
      const i=x+Math.floor(((px-cx)/w+.5)*(u-x))
      const j=y+Math.floor(((py-cy)/h+.5)*(v-y))
      return i>=x&&i<u&&j>=y&&j<v&&png.data[(j*png.width+i)*4+3]>=192
    }
  }
  for(const [pose,hip,leg,[a,b,c,d,e,f]] of poses){
    const waist=opaque(parts.pelvis[hip]),thigh=opaque(parts.leg[leg])
    let rows=0
    for(let y=-21.5;y<16&&rows<6;y++){
      let run=0
      for(let x=-20.5;x<26;x++){
        run=thigh(x,y)&&waist(a*x+b*y+c,d*x+e*y+f)?run+1:0
        if(run>=8)break
      }
      rows=run>=8?rows+1:0
    }
    assert.equal(rows,6,character+' loose thigh at '+pose+' (pelvis '+hip+', leg '+leg+')')
  }
}

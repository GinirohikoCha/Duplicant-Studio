import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {run,download,withPage} from '../tools/browser.mjs'
import {initial,duo,verify,keyFor,geom,hairTemplateBase,styles} from '../src/model.js'
import {bodySymbols} from '../src/clothes.js'
import {symbolID} from '../src/pack.js'
import {unzipSync,strFromU8} from 'fflate'
import {PNG} from 'pngjs'
import {checkLegFit} from './leg-fit.mjs'

// Empty DLC restrictions are ONI's default for the base game and every pack.
function checkDlcMetadata(yaml){
  assert.doesNotMatch(yaml,/^\s*(?:supportedContent|requiredDlcIds|forbiddenDlcIds)\s*:/im)
}
for(const file of ['native','examples/MyFirstPack','examples/StudioExample']){
  checkDlcMetadata(readFileSync(file+'/mod_info.yaml','utf8'))
}

// Test the exported alpha, independently of the seam interpolation in fit.js.
// Three cross sections catch both a straight tube in a bent slot and a sleeve
// that fills its bounding box but misses the elbow or the shoulder.
function checkPose(png,slot,index,x,y,u,v){
  const sample=t=>{
    const row=y+Math.floor((v-y)*t)
    let l=u,r=x
    for(let i=x;i<u;i++)if(png.data[(row*png.width+i)*4+3]>120){l=Math.min(l,i);r=i+1}
    assert.ok(l>x&&r<u&&r>l,slot+' '+index+' missing or clipped at '+t)
    return [(l+r-2*x)/4,(r-l)/2]
  }
  const rear=slot==='torso'&&index>=20&&index<=24
  const cuts=[.2,.5,rear?.64:.8].map(sample)
  if(slot==='arm_sleeve'){
    const expected=[[11,10,11],[9,9,10],[9,12,10],[22,23,14],[20,16,11],[19,11,10],[20,16,11],[20,14,10]][index]
    cuts.forEach(([cx,w],k)=>{
      assert.ok(Math.abs(cx-expected[k])<=2.25,'Upper arm joint '+index+' / '+k+' at '+cx)
      assert.ok(w>=9&&w<=(index===7?16:14),'Upper arm thickness '+index+' / '+k+' at '+w)
    })
  }else if(slot==='arm_lower_sleeve'){
    assert.ok(cuts[1][1]>=10&&cuts[1][1]<=15)
    assert.ok(Math.abs(cuts[1][0]-(u-x)/4)<1.25)
  }else{
    const lean=cuts[2][0]-cuts[0][0]
    if([1,3,23,26].includes(index))assert.ok(lean>(rear?4:5),'Left lean '+index)
    if([2,4,12,22,24].includes(index))assert.ok(lean<(rear?-3:-4),'Right lean '+index)
    if(rear){
      const edge=[37,36,32,32,24][index-20]
      const col=x+Math.floor((u-x)/2)
      for(let row=y+edge*2;row<v;row++)
        assert.equal(png.data[(row*png.width+col)*4+3],0,'Coat protrudes below rear belt '+index)
    }
    if([0,20].includes(index))assert.ok(Math.abs(lean)<2&&cuts[2][1]>=30&&cuts[2][1]<=36)
  }
}

function checkPack(bytes,project){
  const files=unzipSync(bytes)
  const at=path=>files[project.pack+'/'+path]
  if(project.pack==='TanjiroLucy'){
    const pack=Object.keys(files)[0].split('/')[0]
    assert.match(pack,/^Crew_[0-9a-f]{7}$/)
    project={...project,pack}
  }
  assert.equal(Object.keys(files).length,3+project.crew.length*3)
  const manifest=JSON.parse(strFromU8(at('strings/duplicant-studio.json')))
  assert.equal(manifest.Schema,1)
  assert.equal(manifest.Requires,'OSC.DuplicantStudio')
  assert.match(strFromU8(at('mod.yaml')), /OSC\.DuplicantStudio/)
  checkDlcMetadata(strFromU8(at('mod_info.yaml')))
  assert.ok(!at('PERSONALITIES.json')&&!Object.keys(files).some(f=>f.endsWith('.dll')))
  const json=manifest.Characters
  assert.equal(Object.keys(json).length,project.crew.length)
  for(const c of project.crew){
    const key=keyFor(project,c)
    assert.equal(json[key].Name,c.en)
    assert.equal(json[key].Eyes,c.eye===8?4:c.eye)
    assert.equal(json[key].StartingMinion,c.printable&&c.starting)
    assert.equal(json[key].NameZh,c.name)
    assert.equal(json[key].DescriptionZh,c.bio)
    assert.equal(json[key].Anim,key.toLowerCase()+'_parts')
    const base=key.toLowerCase()+'_parts',root='anim/assets/'+base+'/'+base
    assert.deepEqual([...at(root+'_anim.bytes')],[65,78,73,77,5,...Array(23).fill(0)])
    const png=PNG.sync.read(Buffer.from(at(root+'.png')))
    assert.equal(png.width,1024)
    const build=Buffer.from(at(root+'_build.bytes'))
    let o=0
    const read=()=>{o+=4;return build.readInt32LE(o-4)}
    const text=(n=read())=>{o+=n;return build.toString('utf-8',o-n,o)}
    const float=()=>{o+=4;return build.readFloatLE(o-4)}
    const foot=c.pants===1||(c.pants===3&&!!c.footArt)
    const extra=(c.face?1:0)+(c.pants?3:0)+(c.outfit?1:0)+(c.eye===8?1:0)+(foot?1:0)
    assert.equal(png.height,c.eye===8?2048:c.pants?1600:extra?1536:1024)
    assert.deepEqual([text(4),read(),read(),read(),text()],['BILD',10,(c.outfit?5:2)+extra,
      (c.outfit?34:6)+(c.face?4:0)+(c.pants?32:0)+(c.eye===8?44:0)+(foot?4:0),base])
    const rect=()=>[float(),float(),float(),float()].map((v,i)=>Math.round(v*(i%2?png.height:png.width)))
    const ids=[json[key].Hair,'hat_'+json[key].Hair]
    const areas=[]
    function occupied(x,y,u,v){
      assert.ok(x>0&&y>0&&u<=png.width&&v<=png.height&&x<u&&y<v)
      for(const [l,t,r,b] of areas)assert.ok(x>=r+2||u+2<=l||y>=b+2||v+2<=t,'Overlapping atlas cells')
      areas.push([x,y,u,v])
    }
    for(const id of ids){
      const h=symbolID(id)
      assert.deepEqual([read(),read(),read(),read(),read()],[h,h,0,0,3])
      for(let i=0;i<3;i++){
        const {width,height,left,top}=geom(c,i)
        assert.deepEqual([read(),read(),read()],[i,1,0])
        assert.deepEqual([float(),float(),float(),float()],[2*left+width+[-14.5,-14.95,-11][i],2*top+height+[60.45,60.65,59.95][i],width*2,height*2].map(Math.fround))
        const [x,y,u,v]=rect()
        occupied(x,y,u,v)
        assert.ok(u-x===width*2&&v-y===height*2)
        let count=0,distinct=false
        const hat=id.startsWith('hat_')
        const stock=c.style!==4&&c.adjust[i].join()==='0,0,100'
        for(let row=y;row<v;row++)for(let col=x;col<u;col++){
          const j=(row*1024+col)*4
          const a=png.data[j+3]
          if(a>100)count++
          if(hat&&(row-y)/2<-19-top)assert.equal(a,0)
          if(hat&&(row-y)/2>=-19-top&&Math.abs(a-png.data[j+3-336*1024*4])>80)distinct=true
          // Check the visible area of both eyes on each built-in frame.
          const dx=left+(col-x)/2,dy=top+(row-y)/2
          if(stock&&c.style===6&&i===2&&dx>=6&&dx<=19&&dy>=-6&&dy<=6)
            assert.ok(a<20,'Lucy side lock covers the game eye at '+dx+','+dy)
          if(stock&&i!==1&&(i===0?[-15,27]:[25]).some(cx=>(dx-cx)**2+(dy-1)**2<=7**2)){
            assert.ok(a<20,key+' covers eye on frame '+i+' at '+dx+','+dy)
          }
        }
        if(hat&&stock)assert.ok(distinct,key+' needs its own hat frame '+i)
        assert.ok(count>40&&count<4*width*height)
      }
    }
    if(c.outfit){
      const body=json[key].Body
      assert.equal(body,json[key].Hair.replace('hair','torso'))
      const symbols=[
        ['torso',[0,1,2,3,4,5,10,11,12,20,21,22,23,24,26,27],[-1.61,-65.24,84,90]],
        ['arm_sleeve',[0,1,2,3,4,5,6,7,8],[-3.93,29.17,41,92]],
        ['arm_lower_sleeve',[0,1,2,3],[-.07,15.02,40,47]]
      ]
      for(const [slot,starts,first] of symbols){
        const id=body.replace('torso',slot),h=symbolID(id)
        ids.push(id)
        assert.deepEqual([read(),read(),read(),read(),read()],[h,h,0,0,starts.length-1])
        for(let i=0;i<starts.length-1;i++){
          assert.deepEqual([read(),read(),read()],[starts[i],starts[i+1]-starts[i],0])
          const box=[float(),float(),float(),float()]
          if(!i)assert.deepEqual(box,first.map(Math.fround))
          const [x,y,u,v]=rect()
          occupied(x,y,u,v)
          assert.equal(u-x,Math.round(box[2]/2)*2);assert.equal(v-y,Math.round(box[3]/2)*2)
          if(c.outfit===1||c.outfit===2)checkPose(png,slot,starts[i],x,y,u,v)
          let count=0
          for(let row=y;row<v;row++)for(let col=x;col<u;col++)if(png.data[(row*1024+col)*4+3]>100)count++
          assert.ok(count>50&&count<(v-y)*(u-x))
        }
      }
    }else assert.equal(json[key].Body,c.body)
    const parts=[]
    const suffix=json[key].Hair.slice(4)
    assert.equal(json[key].Face,c.face?'headshape'+suffix:undefined)
    assert.equal(json[key].Pants,c.pants?'pelvis'+suffix:undefined)
    assert.equal(json[key].EyeStyle,c.eye===8?'eyes'+suffix:undefined)
    if(c.face)parts.push(['headshape',[0,1,2,3]])
    if(c.pants)parts.push(['pelvis',[0,1,2,3,4,10,11,12,20,21,22,23,24,26]],['leg',[0,1,2,3]])
    if(foot)parts.push(['foot',[0,1,2,3]])
    if(c.outfit)parts.push(['neck',[0,1]])
    if(c.pants)parts.push(['belt',[0,1,2,3,4,10,11,12,20,21,22,23,24,26]])
    if(c.eye===8)parts.push(['eyes',Array.from({length:45},(_,i)=>i).filter(i=>i!==28)])
    const joints={pelvis:[],leg:[]}
    for(const [slot,frames] of parts){
      const id=slot+suffix,h=symbolID(id)
      ids.push(id)
      assert.deepEqual([read(),read(),read(),read(),read()],[h,h,0,0,frames.length])
      for(const index of frames){
        const hold=slot==='pelvis'||slot==='belt'?(index===12?8:index===24?2:1):1
        assert.deepEqual([read(),read(),read()],[index,hold,0])
        const box=[float(),float(),float(),float()]
        if(slot==='leg'||slot==='foot')assert.deepEqual(box,[14,32,72,108])
        if(slot==='headshape'&&!index)assert.deepEqual(box,[-8.5,-60.5,176,176])
        const [x,y,u,v]=rect()
        occupied(x,y,u,v)
        if(joints[slot])for(let i=index;i<index+hold;i++)joints[slot][i]={box,x,y,u,v}
        assert.ok(y>=1024)
        let visible=0
        for(let row=y;row<v;row++)for(let column=x;column<u;column++){
          if(png.data[(row*png.width+column)*4+3]>120)visible++
        }
        assert.ok(visible>80&&visible<(u-x)*(v-y),slot+' frame '+index)
      }
    }
    if(c.pants===1||c.pants===2)checkLegFit(png,joints,key)
    assert.equal(read(),ids.length)
    for(const id of ids)assert.deepEqual([read(),text()],[symbolID(id),id])
    assert.equal(o,build.length)
  }
}
assert.equal(symbolID('hair_001'),415576276)
const invalid=initial()
invalid.crew[1].id='ember'
assert.throws(()=>verify(invalid))
assert.throws(()=>verify({...initial(),pack:'../bad'}))
const badCoat=duo()
badCoat.crew[0].outfit=3
assert.throws(()=>verify(badCoat))
// The source template, never the character selected before import, owns
// the view bounds. Include a different resolution and a front-only upload.
for(const [i,style] of styles.entries()){
  if(!style)continue
  const sizes=style.frames.map(([w,h])=>[w*3,h*3])
  assert.equal(hairTemplateBase(sizes),i)
  assert.equal(hairTemplateBase([sizes[0],null,null]),i)
}
assert.equal(hairTemplateBase([[464,464],[464,464],[464,464]]),5)
assert.equal(hairTemplateBase([[240,390],null,null]),null)
await run(async p=>{
  const click=s=>p.click(s)
  await click('[data-tab=tune]')
  const views=unzipSync(await download(p,'[data-action=template]'))
  await click('[data-tab=info]');await click('[data-action=fresh]');await click('#ok')
  await click('[data-tab=look]')
  for(const base of [0,6]){
    await click('[data-pick=style][data-val="'+base+'"]')
    await click('[data-action=png]')
    for(const [i,name] of ['0-front.png','1-back.png','2-right.png'].entries()){
      await p.setInputFiles('#png'+i,{name,mimeType:'image/png',buffer:Buffer.from(views[name])})
    }
    await click('#ok')
    const saved=await download(p,'#save'),project=JSON.parse(saved)
    const c=project.crew[0]
    assert.equal(c.customBase,5)
    async function checkViews(){
      for(const v of [2,1,0]){
        await click('[data-view="'+v+'"]')
        const bounds=geom(duo().crew[0],v)
        assert.deepEqual(geom(c,v),bounds)
        const image=p.locator('#doll svg image')
        const {left,top,width,height}=bounds
        assert.deepEqual(await image.evaluate(el=>['x','y','width','height'].map(k=>+el.getAttribute(k))),[left,top,width,height])
        assert.ok(await image.getAttribute('href')===c.custom[v])
      }
    }
    await checkViews()
    await p.setInputFiles('#file',{name:'roundtrip.oni.json',mimeType:'application/json',buffer:saved})
    await p.getByText('已打开工程',{exact:true}).waitFor()
    await checkViews()
    await click('#export');checkPack(await download(p,'#ok'),project)
  }
})
await run(async p=>{
  const click=s=>p.click(s)
  assert.equal(await p.locator('#name').innerText(),'灶门炭治郎')
  assert.equal(await p.locator('.person').count(),2)
  await click('#export')
  const pack=await download(p,'#ok')
  checkPack(pack,duo())
  // Compare the garment pixels shown in the preview to the corresponding
  // UV cells in the independently generated game atlas.
  const files=unzipSync(pack)
  const atlas=PNG.sync.read(Buffer.from(files[Object.keys(files).find(k=>k.endsWith('_tanjiro_parts.png'))]))
  const symbols=bodySymbols('',512,344)
  for(const [v,torso,upper] of [[0,1,0],[2,22,2],[1,20,2]]){
    await click('[data-view="'+v+'"]')
    await p.waitForSelector('#doll:not([aria-busy]) svg')
    const urls=await p.locator('#doll image[transform]').evaluateAll(elements=>elements.map(el=>el.getAttribute('href')))
    assert.equal(urls.length,5)
    const pieces=urls.map(url=>PNG.sync.read(Buffer.from(url.split(',')[1],'base64')))
    for(const [slot,start] of [torso,upper,0].entries()){
      const {x,y,width,height}=symbols[slot].frames.find(f=>f.start===start)
      const ref=new PNG({width:width*2,height:height*2})
      PNG.bitblt(atlas,ref,x*2,y*2,width*2,height*2,0,0)
      const matching=pieces.filter(piece=>piece.width===ref.width&&piece.height===ref.height)
      assert.equal(matching.length,slot===0?1:2)
      // Chromium can round colour channels by one step between a standalone
      // canvas and the atlas. Alpha, including every silhouette edge, is exact.
      for(const piece of matching){
        assert.ok(piece.data.every((value,j)=>Math.abs(value-ref.data[j])<=(j%4===3?0:1)),
          'Preview disagrees with atlas on view '+v+' slot '+slot)
      }
    }
  }
  await click('[data-crew="1"]')
  assert.equal(await p.locator('#name').innerText(),'露西')
  const coat=unzipSync(await download(p,'[data-action=coatTemplate]'))
  const images=['0-front','1-back','2-right','3-upper','4-lower'].map(n=>({name:n+'.png',mimeType:'image/png',buffer:Buffer.from(coat[n+'.png'])}))
  await click('[data-action=coatPNG]')
  const trim=async (name,files)=>{
    for(const [i,view] of ['front','back'].entries()){
      const key=name+'-'+view+'.png'
      await p.setInputFiles('#'+name+i,{name:key,mimeType:'image/png',buffer:Buffer.from(files[key])})
    }
  }
  await trim('neck',coat)
  for(const [i,img] of images.entries())await p.setInputFiles('#coat'+i,i===4?images[0]:img)
  await click('#ok');await p.locator('#error').filter({hasText:'比例'}).waitFor();assert.match(await p.locator('#error').innerText(),/比例/)
  await p.setInputFiles('#coat4',images[4]);await click('#ok')
  for(const [kind,count] of [['face',3],['pants',7]]){
    if(kind==='pants')await click('[data-pick=pants][data-val="1"]')
    const files=unzipSync(await download(p,'[data-action='+kind+'Template]'))
    const pieces=Object.keys(files).filter(f=>/^\d-.*\.png$/.test(f)).sort()
      .map(name=>({name,mimeType:'image/png',buffer:Buffer.from(files[name])}))
    assert.equal(pieces.length,count)
    await click('[data-action='+kind+'PNG]')
    if(kind==='pants'){
      await trim('belt',files)
      const shoes=Object.keys(files).filter(k=>k.startsWith('foot-')).sort()
      assert.equal(shoes.length,4)
      for(const [i,name] of shoes.entries())await p.setInputFiles('#foot'+i,{name,mimeType:'image/png',buffer:Buffer.from(files[name])})
    }
    for(const [i,img] of pieces.entries())await p.setInputFiles('#'+kind+i,i===0?images[3]:img)
    await click('#ok');await p.locator('#error').filter({hasText:'比例'}).waitFor()
    await p.setInputFiles('#'+kind+'0',pieces[0]);await click('#ok')
  }
  await click('[data-crew="0"]');await click('[data-pick=outfit][data-val="0"]')
  const saved=await download(p,'#save'),project=JSON.parse(saved)
  assert.equal(project.crew[0].outfit,0)
  assert.equal(project.crew[1].outfit,3)
  assert.equal(project.crew[1].clothes.length,5)
  assert.equal(project.crew[1].neckArt.length,2)
  assert.equal(project.crew[1].beltArt.length,2)
  assert.equal(project.crew[1].footArt.length,4)
  for(const [kind,count] of [['face',3],['pants',7]]){
    assert.equal(project.crew[1][kind],3)
    assert.equal(project.crew[1][kind+'Art'].length,count)
  }
  await p.setInputFiles('#file',{name:'outfit.json',mimeType:'application/json',buffer:saved})
  await p.getByText('已打开工程',{exact:true}).waitFor()
  await click('#export');checkPack(await download(p,'#ok'),project)
  const scaled=duo()
  for(const c of scaled.crew)for(const a of c.adjust)a[2]=140
  await p.setInputFiles('#file',{name:'scaled.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(scaled))})
  await p.locator('[data-pick=outfit][data-val="1"][aria-pressed=true]').waitFor()
  await click('#export');checkPack(await download(p,'#ok'),scaled)
  await p.setViewportSize({width:390,height:840})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.ok(await p.isVisible('#reset'))
})
await run(async p=>{
  const click=s=>p.click(s)
  const value=s=>p.locator(s).innerText()
  await click('#reset');await p.selectOption('#preset','ember');await click('#ok')
  assert.equal(await p.locator('.person').count(),4)
  await click('#export')
  checkPack(await download(p,'#ok'),initial())
  await click('[data-pose="1"]')
  assert.equal(await p.locator('[data-pose="1"]').getAttribute('aria-pressed'),'true')
  await click('[data-view="1"]')
  assert.ok(await p.locator('[data-pose="2"]').isDisabled())
  await click('[data-crew="1"]')
  await click('[data-tab=tune]')
  const views=unzipSync(await download(p,'[data-action=template]'))
  await click('[data-action=png]')
  for(const [i,name] of ['0-front.png','1-back.png','2-right.png'].entries()){
    await p.setInputFiles('#png'+i,{name,mimeType:'image/png',buffer:Buffer.from(views[name])})
  }
  await click('summary')
  const hats=['3-hat-front.png','4-hat-back.png','5-hat-right.png']
  for(const [i,name] of hats.entries()){
    await p.setInputFiles('#png'+(i+3),{name,mimeType:'image/png',buffer:Buffer.from(views[name])})
    if(i===0){
      await click('#ok')
      assert.match(await value('#error'),/三张帽下图/)
    }
  }
  await click('#ok')
  await click('[data-view="2"]')
  await p.locator('[data-slide="0"]').press('ArrowRight')
  await click('#hat')
  assert.equal(await p.locator('#hat').getAttribute('aria-pressed'),'true')
  await click('[data-tab=info]')
  await p.fill('[data-bind=name]','星环二号')
  await click('[data-bind=printable]')
  assert.equal(await value('#name'),'星环二号')
  await click('[data-tab=look]')
  await click('[data-pick=eye][data-val="3"]')
  const saved=await download(p,'#save'),project=JSON.parse(saved)
  const second=project.crew[1]
  assert.equal(second.style,4)
  assert.equal(second.custom.length,6)
  assert.equal(second.customVersion,3)
  assert.equal(second.eye,3)
  assert.equal(second.adjust[2][0],1)
  assert.equal(second.printable,false)
  await click('#add')
  assert.equal(await p.locator('.person').count(),5)
  await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:saved})
  await click('#ok')
  await click('#export')
  checkPack(await download(p,'#ok'),project)
  // Old projects with just three images retain their previous sizing.
  second.custom.length=3
  delete second.customVersion
  assert.equal(geom(second,0).width,99)
  await p.setInputFiles('#file',{name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))})
  await p.getByText('已打开工程',{exact:true}).waitFor()
  await click('#export')
  checkPack(await download(p,'#ok'),project)
  await p.setViewportSize({width:390,height:840})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
})
await withPage(async p=>{
  const file=new URL('../dist/ONI-Studio.html',import.meta.url).href
  const lang=()=>p.locator('html').getAttribute('lang')
  await p.goto(file)
  assert.equal(await lang(),'en')
  assert.equal(await p.locator('#name').innerText(),'Tanjiro Kamado')
  const ui=async()=>{
    const text=await p.locator('body').innerText()
    assert.doesNotMatch(text.replace('中文',''),/\p{Script=Han}/u)
  }
  for(const tab of ['look','tune','info']){
    await p.click('[data-tab='+tab+']')
    await ui()
  }
  await p.click('[data-action=fresh]');await p.click('#ok')
  await p.fill('[data-bind=en]','Nell')
  await p.fill('[data-bind=desc]','Gardener')
  const before=await download(p,'#save')
  await p.click('#language')
  assert.equal(await lang(),'zh-CN')
  await p.click('#language')
  assert.equal(await lang(),'en')
  assert.ok((await download(p,'#save')).equals(before))
  await p.click('[data-tab=look]')
  for(const s of ['[data-action=png]','[data-action=coatPNG]','[data-action=facePNG]','[data-action=pantsPNG]','#export','#help']){
    await p.click(s);await ui();await p.click('#close')
  }
  await p.click('#export');checkPack(await download(p,'#ok'),JSON.parse(before))
  await p.goto(file+'#zh');await p.reload();assert.equal(await lang(),'zh-CN')
  await p.goto(file+'#en');await p.reload();assert.equal(await lang(),'en')
  await p.setViewportSize({width:375,height:810})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
},'en-US')
console.log('Passed both teams, 9 ZIP exports, independent hair sizing, preview/atlas pixels, PNG round-trips, clothing frame holds, eye clearance, hats, BILD, ANIM, UV, Chinese and English UI.')

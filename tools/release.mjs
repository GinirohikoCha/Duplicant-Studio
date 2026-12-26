import {run,download} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {unzipSync,zipSync} from 'fflate'
import {dirname} from 'node:path'
import {initial,duo} from '../src/model.js'
import {build} from 'esbuild'
await mkdir('dist/creator',{recursive:true})
for(const {crew,pack,title} of [duo(),initial()])await run(async p=>{
  const isDuo=crew.length===2
  if(!isDuo){await p.click('#reset');await p.selectOption('#preset','ember');await p.click('#ok')}
  else await p.screenshot({path:'dist/studio.png'})
  await writeFile('dist/'+pack+'.oni.json',await download(p,'#save'))
  await p.locator('#snack').evaluate(el=>el.hidden=true)
  let zip
  if(isDuo){
    // Only the main mod owns these original character and symbol IDs.
    const api=await build({entryPoints:['src/pack.js'],bundle:true,write:false,format:'iife',globalName:'StudioBuild'})
    await p.addScriptTag({content:api.outputFiles[0].text})
    const raw=await p.evaluate(async project=>{
      const bytes=await StudioBuild.assemble(project)
      return await new Promise(resolve=>{
        const r=new FileReader(); r.onload=()=>resolve(r.result.split(',')[1]); r.readAsDataURL(new Blob([bytes]))
      })
    },duo())
    zip=Buffer.from(raw,'base64')
  }else{
    await p.click('#export')
    zip=await download(p,'#ok')
    await writeFile('dist/creator/'+pack+'.zip',zip)
  }
  const unpack=unzipSync(zip)
  for(const [key,value] of Object.entries(unpack)){
    if(!key.startsWith(pack+'/')||key.includes('..')||key.includes('\\'))throw Error('Bad path')
    const sub=key.slice(pack.length+1)
    if(isDuo&&sub.startsWith('mod'))continue
    const file=isDuo?'native/builtins/'+sub:'dist/creator/'+key
    await mkdir(dirname(file),{recursive:true})
    await writeFile(file,value)
  }
  const cards=[],assets={}
  for(const [i,c] of crew.entries()){
    await p.click('[data-crew="'+i+'"]')
    if(isDuo){
      for(const [tab,action,folder] of [['look','coatTemplate','outfit'],['look','faceTemplate','face'],['look','pantsTemplate','pants'],['tune','template','hair']]){
        await p.click('[data-tab="'+tab+'"]')
        const parts=unzipSync(await download(p,'[data-action="'+action+'"]'))
        for(const [filename,data] of Object.entries(parts))assets[c.id+'/'+folder+'/'+filename]=data
      }
    }
    const pose=isDuo?[1,0][i]:[0,1,2,0][i]
    if(pose)await p.click('[data-pose="'+pose+'"]')
    const svg=await p.locator('#doll svg').evaluate(el=>el.outerHTML)
    cards.push('<article><div>'+svg+'</div><section><b>'+c.name+'</b><small>'+c.en.toUpperCase()+'</small></section></article>')
  }
  const poster=p
  await poster.setContent('<!DOCTYPE html><meta charset="utf-8"><style>'+await readFile('src/poster.css','utf8')+
    (isDuo?'.pair{grid-template-columns:repeat(2,1fr);gap:0;margin:36px 38px 0}.pair article div{height:450px;border:0}.pair svg{width:98%}h1{width:330px;font-size:38px}header{margin:32px 36px 0}.pair section{padding:18px 0} .pair b{font-size:26px}':'')+
    '</style><header><span>ONI STUDIO</span><i></i><span>试装预览　/　0'+crew.length+'</span></header><h1>'+title+'</h1><main class="'+(isDuo?'pair':'')+'">'+cards.join('')+'</main>')
  if(isDuo){
    await writeFile('dist/TanjiroLucy-art.zip',zipSync(assets,{level:4}))
    await poster.setViewportSize({width:900,height:696})
    await poster.screenshot({path:'dist/TanjiroLucy.png'})
    await poster.setViewportSize({width:768,height:768})
    await poster.addStyleTag({content:'.pair article div{height:532px}.pair svg{width:114%;transform:translateY(43px)}.pair{overflow:hidden}'})
    await poster.screenshot({path:'dist/TanjiroLucy-cover.png'})
    return
  }
  await poster.setViewportSize({width:1200,height:548})
  await poster.screenshot({path:'dist/crew.png'})
  await poster.setViewportSize({width:768,height:768})
  await poster.screenshot({path:'dist/preview.png'})
  console.log('Exported '+Object.keys(unpack).length+' files and preview images.')
})

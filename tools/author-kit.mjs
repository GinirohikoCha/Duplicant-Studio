import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {strToU8,unzipSync,zipSync} from 'fflate'

// Keep unchanged archives identical across native builds.
async function writeArchive(name,entries){
  try{
    const existing=unzipSync(await readFile(name))
    if(Object.keys(existing).length===Object.keys(entries).length&&
       Object.entries(entries).every(([k,v])=>existing[k]&&Buffer.from(existing[k]).equals(v)))return
  }catch(e){if(e.code!=='ENOENT')throw e}
  await writeFile(name,zipSync(entries,{level:6}))
}

const output='dist/creator/'
const kit={}
const add=async(path,name=path)=>{kit[name]=await readFile(path)}
for(const file of ['examples/README.md','examples/duplicant-studio.schema.json','tools/validate.ps1',
                   'dist/ONI-Studio.html','dist/EmberCrew.oni.json'])await add(file)
kit['README.md']=strToU8('# 复制人工坊作者工具包\n\n先读 [角色包制作指南](examples/README.md)。只需复制 examples 下自己的扩展文件夹进行测试和发布。游戏内导出不需要安装此工具包。\n\nMyFirstPack 是单人模板，StudioExample 展示不同出场条件，EmberCrew 展示自绘发型。自绘时可用浏览器打开 dist/ONI-Studio.html，再打开 dist/EmberCrew.oni.json。\n')
for(const name of ['MyFirstPack','StudioExample','EmberCrew']){
  const src=name==='EmberCrew'?output+name:'examples/'+name
  execFileSync('pwsh',['-NoProfile','-File','tools/validate.ps1',src],{stdio:'inherit'})
  const pack={}
  for(const f of ['mod.yaml','mod_info.yaml','strings/duplicant-studio.json'])pack[name+'/'+f]=await readFile(src+'/'+f)
  const manifest=JSON.parse(pack[name+'/strings/duplicant-studio.json'])
  for(const {Anim} of Object.values(manifest.Characters)){
    if(!Anim)continue
    assert.match(Anim,/^[a-z][a-z0-9_]{0,110}$/)
    for(const suffix of ['.png','_anim.bytes','_build.bytes']){
      const f='anim/assets/'+Anim+'/'+Anim+suffix
      pack[name+'/'+f]=await readFile(src+'/'+f)
    }
  }
  for(const [file,bytes] of Object.entries(pack))kit['examples/'+file]=bytes
  await writeArchive(output+name+'.zip',pack)
}
assert.ok(Object.keys(kit).every(f=>!f.endsWith('.dll')))
await writeArchive(output+'DuplicantStudio-Authors.zip',kit)
console.log('Packaged '+Object.keys(kit).length+' author files.')

import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {PNG} from 'pngjs'
import {build} from 'esbuild'

import {source} from '../art/hair.mjs'
import {coats} from '../art/coats.mjs'
import {faces,pants,trims,liners,footwear} from '../art/parts.mjs'
import {styles} from '../src/model.js'
import {withPage} from './browser.mjs'

const drawings=styles.map((s,i)=>s?[false,true].flatMap(hat=>s.frames.map((frame,v)=>source(i,v,frame,hat))):[]).concat(coats,faces,pants,trims,liners,footwear)
let sprites
await withPage(async page=>{
  sprites=await page.evaluate(rows=>Promise.all(rows.map(row=>Promise.all(row.map(async svg=>{
    const img=new Image()
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=img.width
    canvas.height=img.height
    canvas.getContext('2d').drawImage(img,0,0)
    return canvas.toDataURL()
  })))),drawings)
})
for(const [i,views] of sprites.entries())for(const [v,image] of views.entries()){
  const {data,width:w,height:h}=PNG.sync.read(Buffer.from(image.split(',')[1],'base64'))
  const border=(x,y)=>data[(x+y*w)*4+3]>20
  for(let j=0;j<Math.max(w,h);j++){
    if(j<w&&(border(j,0)||border(j,h-1))||j<h&&(border(0,j)||border(w-1,j)))
      throw Error('Drawing touches the edge of frame '+i+'/'+v+' at '+j)
  }
}
const bundle=await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,format:'iife',target:'es2020'})
const template=await readFile('src/studio.html','utf8')
const css=await readFile('src/style.css','utf8')
const license=await readFile('node_modules/fflate/LICENSE','utf8')
const html=template.replace('/*STYLES*/',()=>css).replace('/*APP*/',()=>
  '/* fflate\n'+license+'*/\n'+[['ATLAS',styles],['CLOTHING',coats],['FACES',faces],['PANTS',pants],['TRIMS',trims],['LINERS',liners],['FOOTWEAR',footwear]]
    .map(([name,items])=>'const '+name+'='+JSON.stringify(sprites.splice(0,items.length))+';\n').join('')+
    bundle.outputFiles[0].text.replace(/<\/script/ig,'<\\/script'))
await mkdir('dist',{recursive:true})
await writeFile('dist/ONI-Studio.html',html)
console.log('Built standalone editor',html.length,'bytes')

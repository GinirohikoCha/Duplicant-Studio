import {tr} from './i18n.js'
import {strToU8,zipSync} from 'fflate'
import {keyFor,geom,pickFrame,hatCut,verify,garment,styles,outfits,partNames} from './model.js'
import {bodySymbols} from './clothes.js'
import {fitGarment} from './fit.js'
import {extraSymbols,partImage,faceFiles,pantsFiles,footFiles,hasFootwear} from './parts.js'

// Accessory-only KAnim. The character's existing animations request the symbol frames.
// All integers and floats in the BILD and ANIM formats are little endian.
export function symbolID(name){
  let n=0
  for(const c of name.toLowerCase())n=(Math.imul(n,65599)+c.charCodeAt(0))|0
  return n
}
function writer(){
  const bytes=[]
  const raw=s=>bytes.push(...strToU8(s))
  const i=n=>bytes.push(n&255,n>>>8&255,n>>>16&255,n>>>24&255)
  const f=n=>{const b=new DataView(new ArrayBuffer(4));b.setFloat32(0,n,true);i(b.getInt32(0,true))}
  return {raw,i,f,str:s=>{i(strToU8(s).length);raw(s)},finish:()=>Uint8Array.from(bytes)}
}
function hairBox(left,top,width,height,index){
  // Directional head centre relative to snapto_hair in local KAnim units.
  // Both uncovered and hat variants follow the same socket.
  const [hx,hy]=[[-14.5,60.45],[-14.95,60.65],[-11,59.95]][index]
  return [left*2+width+hx,top*2+height+hy,width*2,height*2]
}
export function buildFile(name,symbols,size,rows=size){
  const {raw,i,f,str,finish}=writer()
  raw('BILD');i(10);i(symbols.length);i(symbols.reduce((n,s)=>n+s.frames.length,0));str(name)
  for(const {id,frames} of symbols){
    i(symbolID(id));i(symbolID(id));i(0);i(0);i(frames.length)
    frames.forEach(({left,top,width,height,x,y,start,duration,box},index)=>{
      i(start??index);i(duration??1);i(0)
      const rect=box??hairBox(left,top,width,height,index)
      rect.forEach(f)
      f(x/size);f(y/rows);f((x+width)/size);f((y+height)/rows)
    })
  }
  i(symbols.length)
  for(const {id} of symbols){i(symbolID(id));str(id)}
  return finish()
}
function animFile(){
  const {raw,i,finish}=writer()
  raw('ANIM');i(5);for(let j=0;j<5;j++)i(0)
  return finish()
}
export function canvas(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h
  const ctx=a.getContext('2d');ctx.imageSmoothingQuality='high'
  return ctx
}
export async function loadImage(src){
  const image=new Image()
  image.src=src
  await image.decode()
  return image
}
async function texture(c,id,base,clothing,extra){
  const size=512
  // Retain skeleton measurements and normalized UVs, double only the raster density.
  const rows=c.eye===8?1024:c.pants?800:extra.length?768:size
  const ctx=canvas(size*2,rows*2)
  ctx.scale(2,2)
  const symbols=[{id,frames:[]},{id:'hat_'+id,frames:[]}]
  for(let index=0;index<3;index++){
    const bounds=geom(c,index)
    for(let hat=0;hat<2;hat++){
      const bitmap=await loadImage(pickFrame(c,index,hat))
      const x=10+index*168, y=10+hat*168
      const {top,width,height}=bounds
      ctx.save()
      if(hat){
        ctx.beginPath()
        ctx.rect(x,y+Math.max(0,hatCut-top),width,height)
        ctx.clip()
      }
      ctx.drawImage(bitmap,x,y,width,height)
      ctx.restore()
      symbols[hat].frames.push({...bounds,x,y})
    }
  }
  if(clothing.length){
    const pieces=await Promise.all([0,1,2,3,4].map(i=>loadImage(garment(c,i))))
    for(const symbol of clothing){
      for(const f of symbol.frames)ctx.drawImage(fitGarment(pieces[f.part],f),f.x,f.y,f.width,f.height)
      symbols.push(symbol)
    }
  }
  const loaded=new Map()
  for(const group of extra){
    for(const f of group.frames){
      const src=partImage(c,f.kind,f.part)
      if(!loaded.has(src))loaded.set(src,await loadImage(src))
      ctx.drawImage(loaded.get(src),f.x,f.y,f.width,f.height)
    }
    symbols.push(group)
  }
  const blob=await new Promise(resolve=>ctx.canvas.toBlob(resolve,'image/png'))
  return {png:new Uint8Array(await blob.arrayBuffer()),build:buildFile(base,symbols,size,rows),anim:animFile()}
}
const quote=JSON.stringify
export async function assemble(project){
  verify(project)
  const files={}, people={}
  const add=(path,data)=>{ files[project.pack+'/'+path]=typeof data==='string'?strToU8(data):data }
  add('mod.yaml','title: '+quote(project.title)+'\ndescription: "角色扩展，需要复制人工坊 | Requires Duplicant Studio (OSC.DuplicantStudio)."\nstaticID: '+quote('OSC.'+project.pack)+'\n')
  add('mod_info.yaml','minimumSupportedBuild: 766861\nversion: 1.0.0\nAPIVersion: 2\n')
  const hashes=new Set()
  for(const c of project.crew){
    const key=keyFor(project,c),base=key.toLowerCase()+'_parts'
    // Stable IDs keep existing saves and outfits valid when the pack is upgraded.
    const suffix='_osc_'+(symbolID(key)>>>0).toString(16),id='hair'+suffix
    const clothing=c.outfit?bodySymbols(suffix,512,344):[]
    const extra=extraSymbols(c,suffix)
    for(const symbol of [key,id,'hat_'+id,base+'_kanim',...clothing.concat(extra).map(s=>s.id)]){
      if(hashes.has(symbolID(symbol)))throw Error(tr('部件 ID 冲突，请更换角色 ID',"Part ID conflict. Change the character ID."))
      hashes.add(symbolID(symbol))
    }
    people[key]={Name:c.en,NameZh:c.name,Description:c.desc,DescriptionZh:c.bio,
      Gender:c.sex,StressTrait:c.strain,JoyTrait:c.happy,Printable:c.printable,StartingMinion:c.printable&&c.starting,
      HeadShape:c.head,Eyes:c.eye===8?4:c.eye,EyeStyle:c.eye===8?'eyes'+suffix:undefined,Hair:id,Body:clothing[0]?.id??c.body,Anim:base,
      Face:c.face?'headshape'+suffix:undefined,Pants:c.pants?'pelvis'+suffix:undefined,
      FaceName:c.face&&c.face!==3?partNames.face[c.face]:undefined,
      PantsName:c.pants&&c.pants!==3?partNames.pants[c.pants]:undefined,
      HairName:styles[c.style]?.title??c.name+'的发型',
      BodyName:c.outfit?(c.outfit===3?c.name+'的上衣':outfits[c.outfit]):undefined}
    const {png,build,anim}=await texture(c,id,base,clothing,extra)
    const root='anim/assets/'+base+'/'+base
    add(root+'.png',png);add(root+'_build.bytes',build);add(root+'_anim.bytes',anim)
  }
  add('strings/duplicant-studio.json',JSON.stringify({Schema:1,Requires:'OSC.DuplicantStudio',Characters:people},null,2)+'\n')
  return zipSync(files,{level:4})
}
function addTrim(entries,c,kind){
  for(const [i,view] of ['front','back'].entries()){
    entries[kind+'-'+view+'.png']=Uint8Array.from(atob(partImage(c,kind,i).split(',')[1]),x=>x.charCodeAt(0))
  }
}
export function partTemplate(c,kind){
  const files=kind==='face'?faceFiles:pantsFiles,entries={}
  for(const [i,name] of files.entries()){
    const src=partImage(c[kind]?c:{...c,[kind]:2},kind,i)
    entries[name+'.png']=Uint8Array.from(atob(src.split(',')[1]),x=>x.charCodeAt(0))
  }
  if(kind==='pants'){
    addTrim(entries,c.pants?c:{...c,pants:2},'belt')
    if(hasFootwear(c))for(const [i,name] of footFiles.entries()){
      entries[name+'.png']=Uint8Array.from(atob(partImage(c,'foot',i).split(',')[1]),x=>x.charCodeAt(0))
    }
  }
  entries['README.txt']=strToU8(tr('0 正面，1 背面，2 朝右侧面。透明 PNG，保留画布和留白。','0 front, 1 back, 2 right. Keep the transparent canvas and margins. ')+
    (kind==='face'?tr('只画脸型和纹饰，眼睛和嘴由游戏提供。','Draw the head and markings only. The game animates eyes and mouth.'):
    tr('3 至 6 分别画四种姿势的裤腿。可选的腰带正反面图比例为 25∶16。配套鞋子使用相同姿势、相同画布的四张 foot- PNG。','3 to 6 are individual leg poses. Optional front and back belt PNGs use 25:16. Optional footwear uses four foot- PNGs with the same poses and margins as the legs.')))
  return zipSync(entries,{level:1})
}
export function coatTemplate(c){
  const entries={},target=c.outfit?c:{...c,outfit:1}
  addTrim(entries,target,'neck')
  for(const [i,name] of ['0-front','1-back','2-right','3-upper','4-lower'].entries()){
    entries[name+'.png']=Uint8Array.from(atob(garment(target,i).split(',')[1]),x=>x.charCodeAt(0))
  }
  entries['README.txt']=strToU8(tr('0 正面、1 背面、2 朝右侧面、3 上臂袖、4 前臂袖。\r\n保持各张画布比例和关节留白，使用透明 PNG。在外观里选择「导入上衣」并按顺序选择 5 张图。\r\n躯干采用 1:1，上臂袖 1:2，前臂袖 6:7。可选的领口正反面图比例为 25∶16。',"0 front, 1 back, 2 right side, 3 upper sleeve, 4 lower sleeve. Keep the template margins and transparency. Use square torso images, 1:2 upper sleeves and 6:7 lower sleeves. Optional front and back collar PNGs use 25:16. Go to Look > Import top to import these five files."))
  return zipSync(entries,{level:1})
}
export function hairTemplate(c){
  const entries={}
  const names=['0-front','1-back','2-right']
  if(c.style!==4||c.custom.length===6) names.push('3-hat-front','4-hat-back','5-hat-right')
  for(const [i,name] of names.entries()){
    const pixels=atob(pickFrame(c,i%3,i>=3).split(',')[1])
    entries[name+'.png']=Uint8Array.from(pixels,x=>x.charCodeAt(0))
  }
  entries['README.txt']=strToU8(tr('0 正面，1 背面，2 朝右侧面。保留透明背景，每张仅画发型。\r\n可另画 3、4、5 对应正、背、侧的帽下版，保持与各自的常规版同尺寸、同位置。\r\n在复制人工坊选择「导入 PNG」，按相应顺序选取图片，再用「发型校准」逐个方向试戴。没提供帽下版时会自动裁切。',"0 front, 1 back, 2 right side. Draw only the hair on a transparent canvas. Optional files 3, 4 and 5 are hat versions with the same dimensions. Use Look > Import PNG, then adjust each direction in Hair Fit. Without hat images, the editor clips hair at the brim."))
  return zipSync(entries,{level:1})
}

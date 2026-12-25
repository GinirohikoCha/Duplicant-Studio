import {styles,skin,shirts,eyes,stress,joy,gender,initial,duo,outfits,garment,verify,pickFrame,validID,hairTemplateBase,squareHairBase} from './model.js'
import {figure,features,prepareOutfit} from './figure.js'
import {canvas,loadImage,assemble,hairTemplate,coatTemplate} from './pack.js'
const $=id=>document.getElementById(id)
const symbols={
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9a3 3 0 1 1 5 2.3Q12 12 12 14M12 17h.1',
 folder:'M3 19V5H9L12 8H21V19ZM4 12H20',save:'M4 3H17L21 7V21H3V3ZM7 3V9H16V3M7 21V14H17V21',
 box:'M3 8V21H21V8M2 3H22V8H2ZM12 11V18M9 15L12 18L15 15',
 add:'M12 4V20M4 12H20',reset:'M4 5V11H10M4 10A8.5 8.5 0 1 1 5 17',
 hat:'M3 16A9 9 0 0 1 21 16M2 16H22V20H2ZM10 11V4H14V11',
 palette:'M12 3a9 9 0 1 0 0 18c4 0-1-6 4-6H18C24 15 22 3 12 3ZM7 12H7.3M10 8H10.3M15 8H15.3',
 profile:'M2 5H22V19H2ZM7 10a1.7 1.7 0 1 1 3 0a1.7 1.7 0 1 1 -3 0 M5.5 16Q8.5 11 11.5 16M15 10H19M15 14H18',
 adjust:'M3 6H8M12 6H21M3 17H13M17 17H21M8 3V9H12V3ZM13 14V20H17V14Z',
 close:'M5 5L19 19M5 19L19 5',pen:'M4 15L16 3L21 8L9 20L3 21ZM13 6L18 11',
 upload:'M4 16V21H20V16M12 16V3M6 9L12 3L18 9',copy:'M8 8H21V21H8ZM3 16V3H16'
}
const icon=k=>'<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[k]+'"/></svg>'
for(const el of document.querySelectorAll('[data-i]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.i))
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let project=duo(), index=0, view=0, pose=0, tab='look', hat=false, dirty=false, timer
const who=()=>project.crew[index]
const viewName=()=>['正面','背面','侧面'][view]
const number=i=>String(i+1).padStart(2,'0')
const pressed=(el,yes)=>el.setAttribute('aria-pressed',yes)
function status(value=true){
 dirty=value
 $('status').textContent=value?'未保存更改':'本地工程'
}
function notify(text){
 $('snack').hidden=false;$('snack').textContent=text
 clearTimeout(timer);timer=setTimeout(()=>$('snack').hidden=true,3700)
}
function saveFile(data,name,type){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function showDialog(title,body,ok,action){
 $('subject').textContent=title
 $('detail').innerHTML=body+'<div id="error" role="alert"></div>'
 $('ok').textContent=ok
 $('cancel').hidden=!action
 $('form').onsubmit=async e=>{
  e.preventDefault()
  try{
    $('ok').disabled=true
    if(action)await action()
    $('modal').close()
  }catch(error){$('error').textContent=error.message}
  finally{$('ok').disabled=false}
 }
 $('modal').showModal()
}
$('close').onclick=$('cancel').onclick=()=>$('modal').close()
function nameplate(){
 const c=who()
 $('name').textContent=c.name||'未命名';$('bio').textContent=c.bio;$('bio').title=c.bio
 $('project').innerHTML='<span>'+esc(project.title)+'</span>'+icon('pen')
}
function crew(){
 const y=$('crew').scrollTop,x=$('crew').scrollLeft
 $('count').textContent=number(project.crew.length-1)+' / 16'
 $('crew').innerHTML=project.crew.map((c,i)=>'<button class="person" data-crew="'+i+'" aria-pressed="'+(index===i)+'"><span class="portrait">'+figure(c,0,false,true)+'</span><span class="pname">'+esc(c.name||'未命名')+'<small>'+esc(c.en.toUpperCase())+'</small></span></button>').join('')
 $('crew').scrollTop=y;$('crew').scrollLeft=x
 $('add').disabled=project.crew.length===16
}
let previewRun=0
function stage(){
 nameplate()
 const c=who(),seq=++previewRun
 const paint=()=>{
   if(seq!==previewRun)return
   $('doll').innerHTML=figure(c,view,hat,false,pose)
   $('doll').removeAttribute('aria-busy')
 }
 if(c.outfit){
   $('doll').setAttribute('aria-busy','true')
   prepareOutfit(c,view).then(paint).catch(e=>{
     if(seq===previewRun){$('doll').replaceChildren();$('doll').removeAttribute('aria-busy');notify('预览失败 · '+e.message)}
   })
 }else paint()
 $('serial').textContent='NO. '+number(index)+'   /   '+viewName()
 for(const el of document.querySelectorAll('[data-view]'))pressed(el,+el.dataset.view===view)
 for(const b of document.querySelectorAll('[data-pose]')){
   pressed(b,+b.dataset.pose===pose)
   b.disabled=view===1
 }
 pressed($('hat'),hat)
}
const row=(label,extra='')=>'<div class="row"><h3>'+label+'</h3>'+extra+'</div>'
const tip=s=>'<span class="tip">'+s+'</span>'
const group=s=>'<section class="group">'+s+'</section>'
const btn=(action,content,cls='soft')=>'<button class="'+cls+'" data-action="'+action+'">'+content+'</button>'
function opt(field,n,label,html,style='',cls=''){
 return '<button class="option '+cls+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+((who()[field]??0)===n)+'" data-pick="'+field+'" data-val="'+n+'" style="'+style+'">'+html+'</button>'
}
function look(c){
 const hair=[5,6,0,1,2,3,...(c.custom?[4]:[])]
 const coat=group(row('上衣',btn('coatTemplate','下载模板')+btn('coatPNG',icon('upload')+'导入上衣'))+
   '<div class="picker coats">'+outfits.map((label,i)=>{
     if(i===3&&!c.clothes)return ''
     const pic=i?'<img alt="" src="'+garment({...c,outfit:i},0)+'">':'<svg viewBox="0 0 48 42"><path stroke="#161325" stroke-width="3" fill="'+shirts[c.body-1]+'" d="M17 4Q24 11 31 4L45 13L40 23L35 20L36 39H12L13 20L7 23L3 13Z"/></svg>'
     return opt('outfit',i,label,pic+label,'','hair')
   }).join('')+'</div>')
 const colors=(label,field,list)=>group(row(label,tip('原版 #0'+c[field]))+
  '<div class="colors">'+list.map((s,i)=>opt(field,i+1,label+(i+1),'','--color:'+s)).join('')+'</div>')
 return group(row('发型',btn('png',icon('upload')+'导入 PNG'))+
   '<div class="picker cuts">'+hair.map(i=>{const title=styles[i]?.title??'已导入';return opt('style',i,title,'<img alt="" src="'+pickFrame({...c,style:i},0)+'">'+title,'','hair')}).join('')+'</div>')+
   coat+(c.outfit?'':colors('工装颜色','body',shirts))+
   colors('肤色','head',skin)+
   group(row('眼睛',tip(eyes[c.eye-1]+' · #0'+c.eye))+'<div class="picker">'+eyes.map((t,i)=>opt('eye',i+1,t,'<svg viewBox="-39 -20 78 40">'+features(i+1)+'</svg>')).join('')+'</div>')
}
const input=(title,field,value,max,bind=true)=>'<label>'+title+'<input '+(bind?'data-bind="'+field+'"':'id="'+field+'"')+' maxlength="'+max+'" value="'+esc(value)+'" autocomplete="off" required></label>'
function select(label,k,dict){
 return '<label>'+label+'<select data-bind="'+k+'">'+Object.entries(dict).map(([v,t])=>'<option value="'+v+'" '+(who()[k]===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
}
function info(c){
 const checkbox=(key,label)=>'<label><input data-bind="'+key+'" type="checkbox" '+(c[key]?'checked':'')+' '+(key==='starting'&&!c.printable?'disabled':'')+'>'+label+'</label>'
 return group(row('身份',btn('clone',icon('copy')+'复制角色'))+
   '<div class="pair">'+input('中文名','name',c.name,20)+select('性别','sex',gender)+'</div>'+
   input('简介','bio',c.bio,180)+
   '<div class="pair">'+input('默认名称','en',c.en,40)+input('角色 ID','id',c.id,32)+'</div>'+
   input('默认简介（非中文环境）','desc',c.desc,300)+tip('角色 ID 用于存档，发布后请保持不变。'))+
   group(row('反应与打印')+'<div class="pair">'+select('压力反应','strain',stress)+select('喜悦反应','happy',joy)+'</div>'+
   '<div class="pair">'+checkbox('printable','加入打印池')+checkbox('starting','开局可选')+'</div>')+
   group('<div class="pair">'+btn('fresh','新建单人小队')+btn('remove','移除此人','soft danger')+'</div>')
}
function tune(c){
 return group(row(viewName()+'发型',btn('center',icon('reset')+'还原本角度'))+
   '<p class="note">切换正、侧、背面可分别调整发型。常规和帽下版共用定位，帽沿以上自动裁切。</p>'+
   ['左右位置','上下位置','大小'].map((label,i)=>{
     const n=c.adjust[view][i]
     return '<label>'+label+'　<output id="amount'+i+'">'+n+(i===2?'%':' px')+'</output><input type="range" data-slide="'+i+'" min="'+(i===2?60:-25)+'" max="'+(i===2?140:25)+'" value="'+n+'"></label>'
   }).join(''))+group(row('自绘素材',btn('png',icon('upload')+'导入 PNG'))+
     '<p class="note">准备透明底的发型图，每张只画一个角度，保留模板画布。背面为完整后脑，侧面朝右。正面请把脸部区域留空。</p>'+
     '<div class="pair">'+btn('template','下载发型模板')+(c.custom?btn('discard','移除导入素材','soft danger'):'')+'</div>')
}
function editor(){
 for(const b of document.querySelectorAll('[data-tab]'))pressed(b,b.dataset.tab===tab)
 const y=$('editor').scrollTop
 $('editor').innerHTML=({look,info,tune})[tab](who())
 $('editor').scrollTop=y
}
function refresh(){stage();crew();editor()}
function change(){status();refresh()}
function go(i){
 index=i;view=0;hat=false;pose=0;refresh()
 $('crew').children[index].scrollIntoView({block:'nearest',inline:'nearest'})
}
function add(copy){
 if(project.crew.length>=16)return notify('每个小队最多支持 16 人')
 const c=copy?structuredClone(who()):initial().crew[0]
 let n=1
 while(project.crew.find(x=>x.id.toUpperCase()==='NEW_'+n))n++
 c.id='NEW_'+n
 c.name=copy?c.name.slice(0,17)+'副本':'新人 '+n;c.en=copy?c.en.slice(0,32)+' Copy':'Rookie '+n
 if(!copy){c.bio='刚从打印舱里走出来。';c.desc='Fresh from the Printing Pod.'}
 project.crew.push(c);tab='info';status();go(project.crew.length-1);$('editor').scrollTop=0
}
$('crew').onclick=e=>{const b=e.target.closest('[data-crew]');if(b)go(+b.dataset.crew)}
$('add').onclick=()=>add(false)
$('hat').onclick=()=>{hat=!hat;stage()}
for(const el of document.querySelectorAll('[data-pose]'))el.onclick=()=>{pose=+el.dataset.pose;stage()}
for(const el of document.querySelectorAll('[data-view]'))el.onclick=()=>{view=+el.dataset.view;stage();if(tab==='tune')editor()}
for(const el of document.querySelectorAll('[data-tab]'))el.onclick=()=>{tab=el.dataset.tab;editor();$('editor').scrollTop=0}
$('editor').oninput=e=>{
 const el=e.target,c=who(),{bind,slide}=el.dataset
 if(bind){
  c[bind]=el.type==='checkbox'?el.checked:el.value
  if(bind==='printable')editor()
  nameplate()
  if(bind==='name'||bind==='en'){
   const target=$('crew').children[index].querySelector('.pname')
   target.innerHTML=esc(c.name||'未命名')+'<small>'+esc(c.en.toUpperCase())+'</small>'
  }
 }else if(slide!==undefined){
  c.adjust[view][slide]=+el.value
  $('amount'+slide).textContent=el.value+(slide==='2'?'%':' px');stage()
 }else return
 status()
}
$('editor').onchange=e=>{if(e.target.type==='range')crew()}
$('editor').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const c=who(),{pick,val,action}=b.dataset
 if(pick){
  if(pick==='style'&&c.style!==+val)c.adjust=initial().crew[0].adjust
  c[pick]=+val;if(pick==='eye'&&view===1)view=0;change()
 }else if(action==='center'){c.adjust[view]=[0,0,100];change()}
 else if(action==='png')pngDialog()
 else if(action==='coatPNG')coatDialog()
 else if(action==='coatTemplate')saveFile(coatTemplate(c),'outfit.zip','application/zip')
 else if(action==='template')saveFile(hairTemplate(c),'hair-views.zip','application/zip')
 else if(action==='clone')add(true)
 else if(action==='discard')showDialog('移除导入素材','<p>这会移除当前角色导入的所有发型图片。</p>','移除',()=>{
  c.custom=null;if(c.style===4){c.style=0;c.adjust=initial().crew[0].adjust}change()
 })
 else if(action==='fresh')fresh(false)
 else if(action==='remove'){
  if(project.crew.length===1)return notify('小队至少需要一名复制人')
  showDialog('从小队移除「'+c.name+'」？','<p>已发布的角色建议取消加入打印池并保留素材，以减少旧存档丢失部件的风险。</p>','移除',()=>{
   project.crew.splice(index,1);status();go(Math.min(index,project.crew.length-1))
  })
 }
}
function fresh(reset){
 showDialog(reset?'选择内置小队':'新建单人小队？',(reset?'<label>小队<select id="preset"><option value="duo">炭治郎与露西 · 2 人</option><option value="ember">星火小队 · 4 人</option></select></label>':'')+'<p>当前工程会被替换，需要保留时请先保存工程。</p>','继续',()=>{
  project=reset&&$('preset').value==='duo'?duo():initial()
  if(!reset){project.title='我的小队';project.pack='Crew_'+crypto.randomUUID().slice(0,7);project.crew.length=0;index=0;add(false)}
  else{tab='look';go(0)}
  status()
 })
}
$('reset').onclick=()=>fresh(true)
const imageLimit=512
async function pngSource(file,dimensions){
 if(!file||file.size>8*1024*1024)throw Error('每张 PNG 最大 8 MB')
 const buf=new DataView(await file.slice(0,24).arrayBuffer())
 if(buf.byteLength<24||buf.getUint32(0)!==0x89504e47||buf.getUint32(4)!==0x0d0a1a0a||Math.max(buf.getUint32(16),buf.getUint32(20))>4096)
  throw Error('请使用长边不超过 4096 像素的透明 PNG')
 const url=URL.createObjectURL(file)
 try{
  const img=await loadImage(url)
  if(dimensions)dimensions.push(img.width,img.height)
  const scale=Math.min(1,imageLimit/Math.max(img.width,img.height))
  const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale))
  const ctx=canvas(w,h);ctx.drawImage(img,0,0,w,h)
  const rgba=ctx.getImageData(0,0,w,h).data
  let clear=0,ink=0
  for(let i=3;i<rgba.length;i+=4){if(rgba[i]<12)clear++;if(rgba[i]>180)ink++}
  if(clear<16||ink<32)throw Error('素材必须有透明背景和可见图案')
  return ctx.canvas.toDataURL('image/png')
 }finally{URL.revokeObjectURL(url)}
}
function coatDialog(){
 const c=who(),labels=['正面','背面','朝右侧面','上臂袖','前臂袖']
 showDialog('导入自绘上衣','<p>按上衣模板准备 5 张透明 PNG。各方向沿用模板的比例和留白，衣袖会跟随手臂动作。每张最大 8 MB。</p>'+
  labels.map((t,i)=>'<label>'+t+'<input type="file" accept="image/png" id="coat'+i+'" required></label>').join(''),
  '应用上衣',async()=>{
   const clothes=[]
   for(const [i,label] of labels.entries()){
     const data=await pngSource($('coat'+i).files[0]),img=await loadImage(data)
     const ratio=i<3?1:i===3?.5:6/7
     if(Math.abs(img.width/img.height-ratio)>.01)throw Error(label+'的画布比例应与模板一致')
     clothes.push(data)
   }
   c.clothes=clothes;c.outfit=3;change()
  })
}
async function squarePad(uri){
 const im=await loadImage(uri)
 if(im.width===im.height)return uri
 const n=Math.max(im.width,im.height),ctx=canvas(n,n)
 ctx.drawImage(im,Math.floor((n-im.width)/2),Math.floor((n-im.height)/2))
 return ctx.canvas.toDataURL('image/png')
}
function pngDialog(){
 const c=who()
 showDialog('导入自绘发型','<p>保留模板的透明留白。工具按三视图画布识别尺寸，方图使用 116 × 116 的头部坐标。只选正面时会暂用于全部角度。</p>'+
 ['正面（必填）','背面（可选）','朝右侧面（可选）'].map((t,i)=>'<label>'+t+'<input type="file" accept="image/png" id="png'+i+'" '+(i===0?'required':'')+'></label>').join('')+
 '<details><summary>单独绘制帽下发型（可选）</summary><p>三张一起上传，每张与对应常规图使用相同画布。不上传时自动裁去帽沿上方。</p>'+
 ['正面戴帽','背面戴帽','朝右侧面戴帽'].map((t,i)=>'<label>'+t+'<input type="file" accept="image/png" id="png'+(i+3)+'"></label>').join('')+'</details>'+
 '<p>将替换当前角色的自绘素材。每张最大 8 MB，最长边 4096 像素。</p>','应用发型',async()=>{
   const files=[0,1,2].map(i=>$('png'+i).files[0])
   const caps=[3,4,5].map(i=>$('png'+i).files[0])
   if(caps.some(Boolean)&&(!caps.every(Boolean)||!files.every(Boolean)))throw Error('单独绘制帽下发型时，需同时选择三张常规图和三张帽下图')
   const sizes=files.map(f=>f?[]:null)
   const frames=await Promise.all(files.map((f,i)=>f?pngSource(f,sizes[i]):null))
   for(let i=1;i<3;i++)frames[i]??=frames[0]
   const base=hairTemplateBase(sizes)
   if(caps.every(Boolean)){
     for(let i=0;i<3;i++){
       const size=[],cap=await pngSource(caps[i],size)
       if(size[0]!==sizes[i][0]||size[1]!==sizes[i][1])throw Error('帽下图的画布尺寸与对应常规图不符')
       frames.push(cap)
     }
   }
   // Preserve the canvas on non-template art instead of squeezing it into
   // whichever stock hairstyle happened to be active before import.
   const source=base===null?await Promise.all(frames.map(squarePad)):frames
   const next=base??squareHairBase
   if(c.style!==4||c.customBase!==next||c.customVersion!==3)c.adjust=initial().crew[0].adjust
   c.customBase=next;c.customVersion=3;c.custom=source;c.style=4;view=0;hat=false;change()
   if(base===null)notify('已按原比例补齐透明画布，可在「发型校准」微调')
 })
}
$('open').onclick=()=>{$('file').value='';$('file').click()}
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return
 try{
  if(file.size>256*1024*1024)throw Error('工程文件过大')
  const p=JSON.parse(await file.text());verify(p)
  for(const c of p.crew)for(const src of [...(c.custom??[]),...(c.clothes??[])]){
   const h=atob(src.split(',')[1].slice(0,32))
   if(h.length!==24||h.charCodeAt(0)!==137||h.slice(1,4)!=='PNG')throw Error('PNG 头部无效')
   const v=new DataView(Uint8Array.from(h,t=>t.charCodeAt(0)).buffer)
   if(Math.max(v.getUint32(16),v.getUint32(20))>imageLimit)throw Error('工程图片尺寸超限')
   await loadImage(src)
  }
  const apply=()=>{project=p;tab='look';status(false);go(0);notify('已打开工程')}
  if(dirty)showDialog('打开新工程？','<p>未保存的修改将被替换。</p>','继续',apply)
  else apply()
 }catch(e){notify('打开失败 · '+e.message)}
}
$('save').onclick=()=>{
 try{verify(project);saveFile(JSON.stringify(project,null,2),project.pack+'.oni.json','application/json');status(false);notify('已下载工程文件，可用「打开」继续编辑')}
 catch(e){notify(e.message)}
}
function settings(exporting){
 const packId=exporting&&project.pack.toLowerCase()==='tanjirolucy'?'Crew_'+crypto.randomUUID().slice(0,7):project.pack
 const body=input('模组显示名','title',project.title,48,false)+input('模组 ID','pack',packId,32,false)+
 '<p>首次发布自己的作品，请设置独有的英文 ID。发布后请保留 ID，避免旧存档找不到部件。</p>'+
 (exporting?'<p>将导出 '+project.crew.length+' 名复制人。解压到 mods/Local，与「复制人工坊」一起启用。工坊必需物品选「复制人工坊」。内置双人组已随主模组提供，改编时请使用新 ID，导出后再保存工程。</p>':'')
 showDialog(exporting?'导出角色包':'工程设置',body,exporting?'下载 ZIP':'应用',async()=>{
  const title=$('title').value.trim(),pack=$('pack').value.trim()
  if(!title||!validID(pack))throw Error('请填写模组名与有效 ID，ID 以英文字母开头，仅限字母、数字和下划线')
  const p={...project,title,pack}
  verify(exporting?p:{...initial(),title,pack})
  if(exporting){
    if(/^(DuplicantStudio$|TanjiroLucy(?:_|$))/i.test(pack))throw Error('这是主模组保留的 ID，请为扩展包使用独立的 ID')
    const zip=await assemble(p)
    saveFile(zip,p.pack+'.zip','application/zip')
    notify('角色包已导出，点顶部问号查看安装方法')
  }
  if(title!==project.title||pack!==project.pack){project=p;nameplate();status()}
 })
}
$('export').onclick=()=>settings(true)
$('project').onclick=()=>settings(false)
$('help').onclick=()=>showDialog('安装与发布','<p><b>保存工程</b><br>导出后保存 .oni.json。下次打开该文件继续编辑，更新时保留模组 ID 和角色 ID。</p><p><b>游戏测试</b><br>把 ZIP 解压到文档下的 Klei / OxygenNotIncluded / mods / Local。启用「复制人工坊」和自己的角色包后重启，在角色图鉴按来源查看。</p><p><b>工坊发布</b><br>使用 Oxygen Not Included Uploader 上传自己的扩展目录，在必需物品中添加「复制人工坊 | Duplicant Studio」。不要附带主模组 DLL。自绘上衣包含躯干和两段衣袖，动作由游戏提供。公开前请确认素材使用权限。</p>','知道了')
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
refresh()

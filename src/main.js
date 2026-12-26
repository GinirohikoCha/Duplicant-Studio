import {bindLanguage,english,tr,word} from './i18n.js'
import {styles,skin,shirts,eyes,stress,joy,gender,initial,duo,outfits,garment,verify,pickFrame,validID,hairTemplateBase,squareHairBase,partNames} from './model.js'
import {figure,features,prepareOutfit} from './figure.js'
import {canvas,loadImage,assemble,hairTemplate,coatTemplate,partTemplate} from './pack.js'
import {partImage,faceFiles,pantsFiles,footFiles} from './parts.js'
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
bindLanguage(()=>{clearTimeout(timer);$('snack').hidden=true;status(dirty);refresh()})
for(const el of document.querySelectorAll('[data-i]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.i))
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let project=duo(), index=0, view=0, pose=0, tab='look', hat=false, dirty=false, timer
const who=()=>project.crew[index]
const displayName=c=>tr(c.name,c.en)||tr('未命名','Untitled')
const rosterLabel=c=>esc(displayName(c))+'<small>'+esc(english?c.id:c.en.toUpperCase())+'</small>'
const projectTitle=()=>['EmberCrew','TanjiroLucy'].includes(project.pack)?word(project.title):project.title
const viewName=()=>[tr('正面',"Front"),tr('背面',"Back"),tr('侧面',"Side")][view]
const number=i=>String(i+1).padStart(2,'0')
const pressed=(el,yes)=>el.setAttribute('aria-pressed',yes)
function status(value=true){
 dirty=value
 $('status').textContent=value?tr('未保存更改',"Unsaved changes"):tr('本地工程',"Local project")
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
 $('name').textContent=displayName(c);$('bio').textContent=tr(c.bio,c.desc);$('bio').title=tr(c.bio,c.desc)
 $('project').innerHTML='<span>'+esc(projectTitle())+'</span>'+icon('pen')
}
function crew(){
 const y=$('crew').scrollTop,x=$('crew').scrollLeft
 $('count').textContent=number(project.crew.length-1)+' / 16'
 $('crew').innerHTML=project.crew.map((c,i)=>'<button class="person" data-crew="'+i+'" aria-pressed="'+(index===i)+'"><span class="portrait">'+figure(c,0,false,true)+'</span><span class="pname">'+rosterLabel(c)+'</span></button>').join('')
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
     if(seq===previewRun){$('doll').replaceChildren();$('doll').removeAttribute('aria-busy');notify(tr('预览失败 · ',"Preview failed · ")+e.message)}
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
function partGroup(c,kind){
 const face=kind==='face'
 const title=face?tr('脸型','Face'):tr('裤子','Pants')
 const upload=face?tr('导入脸型','Import face'):tr('导入裤子','Import pants')
 return group(row(title,btn(kind+'Template',tr('下载模板','Templates'))+btn(kind+'PNG',icon('upload')+upload))+
  '<div class="picker coats">'+partNames[kind].map((label,i)=>{
    if(i===3&&!c[kind+'Art'])return ''
    const sample={...c,[kind]:i}
    const base='<svg viewBox="0 0 48 44"><path fill="#171221" d="M8 6H40L39 22L36 41H27L26 24H22L21 41H12Z"/></svg>'
    const art=face?figure(sample,0,false,true):i?'<img alt="" src="'+partImage(sample,kind,0)+'">':base
    return opt(kind,i,word(label),art+word(label),'','hair')
  }).join('')+'</div>')
}
function look(c){
 const hair=[5,6,0,1,2,3,...(c.custom?[4]:[])]
 const coat=group(row(tr('上衣',"Tops"),btn('coatTemplate',tr('下载模板',"Templates"))+btn('coatPNG',icon('upload')+tr('导入上衣',"Import top")))+
   '<div class="picker coats">'+outfits.map((label,i)=>{
     label=word(label)
     if(i===3&&!c.clothes)return ''
     const pic=i?'<img alt="" src="'+garment({...c,outfit:i},0)+'">':'<svg viewBox="0 0 48 42"><path stroke="#161325" stroke-width="3" fill="'+shirts[c.body-1]+'" d="M17 4Q24 11 31 4L45 13L40 23L35 20L36 39H12L13 20L7 23L3 13Z"/></svg>'
     return opt('outfit',i,label,pic+label,'','hair')
   }).join('')+'</div>')
 const colors=(label,field,list)=>group(row(label,tip(tr('原版 #0',"Base #0")+c[field]))+
  '<div class="colors">'+list.map((s,i)=>opt(field,i+1,label+(i+1),'','--color:'+s)).join('')+'</div>')
 return group(row(tr('发型',"Hair"),btn('png',icon('upload')+tr('导入 PNG',"Import PNG")))+
   '<div class="picker cuts">'+hair.map(i=>{const title=word(styles[i]?.title)??tr('已导入',"Custom");return opt('style',i,title,'<img alt="" src="'+pickFrame({...c,style:i},0)+'">'+title,'','hair')}).join('')+'</div>')+
   coat+(c.outfit?'':colors(tr('工装颜色',"Uniform color"),'body',shirts))+
   partGroup(c,'pants')+partGroup(c,'face')+
   (c.face?tip(tr('脸型自带颜色，选「原版」可更换肤色。','This face has its own color. Choose Base to change skin.')):colors(tr('肤色',"Skin"),'head',skin))+
   group(row(tr('眼睛',"Eyes"),tip(word(eyes[c.eye-1])+' · #0'+c.eye))+'<div class="picker">'+eyes.map((t,i)=>opt('eye',i+1,word(t),'<svg viewBox="-39 -20 78 40">'+features(i+1)+'</svg>')).join('')+'</div>')
}
const input=(title,field,value,max,bind=true)=>'<label>'+title+'<input '+(bind?'data-bind="'+field+'"':'id="'+field+'"')+' maxlength="'+max+'" value="'+esc(value)+'" autocomplete="off" required></label>'
function select(label,k,dict){
 return '<label>'+label+'<select data-bind="'+k+'">'+Object.entries(dict).map(([v,t])=>'<option value="'+v+'" '+(who()[k]===v?'selected':'')+'>'+word(t)+'</option>').join('')+'</select></label>'
}
function info(c){
 const checkbox=(key,label)=>'<label><input data-bind="'+key+'" type="checkbox" '+(c[key]?'checked':'')+' '+(key==='starting'&&!c.printable?'disabled':'')+'>'+label+'</label>'
 return group(row(tr('身份',"Identity"),btn('clone',icon('copy')+tr('复制角色',"Duplicate")))+
   (english?'<details><summary>Chinese translation</summary>'+input('Chinese name','name',c.name,20)+input('Chinese bio','bio',c.bio,180)+'</details>'+select('Gender','sex',gender):
   '<div class="pair">'+input(tr('中文名',"Chinese name"),'name',c.name,20)+select(tr('性别',"Gender"),'sex',gender)+'</div>'+
   input(tr('简介',"Chinese bio"),'bio',c.bio,180))+
   '<div class="pair">'+input(tr('默认名称',"Name"),'en',c.en,40)+input(tr('角色 ID',"Character ID"),'id',c.id,32)+'</div>'+
   input(tr('默认简介（非中文环境）',"Bio"),'desc',c.desc,300)+tip(tr('角色 ID 用于存档，发布后请保持不变。',"Keep the character ID after publishing. Saves use it to find your character.")))+
   group(row(tr('反应与打印',"Reactions and availability"))+'<div class="pair">'+select(tr('压力反应',"Stress response"),'strain',stress)+select(tr('喜悦反应',"Overjoy response"),'happy',joy)+'</div>'+
   '<div class="pair">'+checkbox('printable',tr('加入打印池',"Printing Pod"))+checkbox('starting',tr('开局可选',"Starting crew"))+'</div>')+
   group('<div class="pair">'+btn('fresh',tr('新建单人小队',"New solo crew"))+btn('remove',tr('移除此人',"Remove"),'soft danger')+'</div>')
}
function tune(c){
 return group(row(viewName()+tr('发型'," hair"),btn('center',icon('reset')+tr('还原本角度',"Reset view")))+
   tr('<p class="note">切换正、侧、背面可分别调整发型。常规和帽下版共用定位，帽沿以上自动裁切。</p>',"<p class=\"note\">Adjust each view separately. Hat and regular hair share the same position. Hair above the brim is clipped.</p>")+
   [tr('左右位置',"Horizontal"),tr('上下位置',"Vertical"),tr('大小',"Scale")].map((label,i)=>{
     const n=c.adjust[view][i]
     return '<label>'+label+'　<output id="amount'+i+'">'+n+(i===2?'%':' px')+'</output><input type="range" data-slide="'+i+'" min="'+(i===2?60:-25)+'" max="'+(i===2?140:25)+'" value="'+n+'"></label>'
   }).join(''))+group(row(tr('自绘素材',"Custom art"),btn('png',icon('upload')+tr('导入 PNG',"Import PNG")))+
     tr('<p class="note">准备透明底的发型图，每张只画一个角度，保留模板画布。背面为完整后脑，侧面朝右。正面请把脸部区域留空。</p>',"<p class=\"note\">Use one transparent PNG per view. Keep the template margins. Leave the face clear, draw the full back of the head and face right in the side view.</p>")+
     '<div class="pair">'+btn('template',tr('下载发型模板',"Hair templates"))+(c.custom?btn('discard',tr('移除导入素材',"Remove art"),'soft danger'):'')+'</div>')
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
 if(project.crew.length>=16)return notify(tr('每个小队最多支持 16 人',"A crew can have up to 16 Duplicants."))
 const c=copy?structuredClone(who()):initial().crew[0]
 let n=1
 while(project.crew.find(x=>x.id.toUpperCase()==='NEW_'+n))n++
 c.id='NEW_'+n
 c.name=copy?c.name.slice(0,english?15:17)+tr('副本'," Copy"):tr('新人 ',"Rookie ")+n;c.en=copy?c.en.slice(0,32)+' Copy':'Rookie '+n
 if(!copy){c.bio=tr('刚从打印舱里走出来。',"Fresh from the Printing Pod.");c.desc='Fresh from the Printing Pod.'}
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
   if(english&&bind==='en'&&c.name===c.en.slice(0,20))c.name=el.value.slice(0,20)
   if(english&&bind==='desc'&&c.bio===c.desc.slice(0,180))c.bio=el.value.slice(0,180)
  c[bind]=el.type==='checkbox'?el.checked:el.value
  if(bind==='printable')editor()
  nameplate()
  if(bind==='name'||bind==='en'||bind==='id'){
   const target=$('crew').children[index].querySelector('.pname')
   target.innerHTML=rosterLabel(c)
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
  c[pick]=+val;if((pick==='eye'||pick==='face')&&view===1)view=0;change()
 }else if(action==='center'){c.adjust[view]=[0,0,100];change()}
 else if(action==='png')pngDialog()
 else if(action==='coatPNG')coatDialog()
 else if(action==='facePNG'||action==='pantsPNG')partsDialog(action.slice(0,-3))
 else if(action==='faceTemplate'||action==='pantsTemplate'){
   const kind=action.slice(0,-8)
   saveFile(partTemplate(c,kind),kind+'.zip','application/zip')
 }
 else if(action==='coatTemplate')saveFile(coatTemplate(c),'outfit.zip','application/zip')
 else if(action==='template')saveFile(hairTemplate(c),'hair-views.zip','application/zip')
 else if(action==='clone')add(true)
 else if(action==='discard')showDialog(tr('移除导入素材',"Remove art"),tr('<p>这会移除当前角色导入的所有发型图片。</p>',"<p>Remove all imported hair images for this Duplicant?</p>"),tr('移除',"Remove"),()=>{
  c.custom=null;if(c.style===4){c.style=0;c.adjust=initial().crew[0].adjust}change()
 })
 else if(action==='fresh')fresh(false)
 else if(action==='remove'){
  if(project.crew.length===1)return notify(tr('小队至少需要一名复制人',"Keep at least one Duplicant in the crew."))
  showDialog(tr('从小队移除「',"Remove ")+displayName(c)+tr('」？',' from this crew?'),tr('<p>已发布的角色建议取消加入打印池并保留素材，以减少旧存档丢失部件的风险。</p>',"<p>For a published character, disable printing and keep the artwork so older saves can still find the parts.</p>"),tr('移除',"Remove"),()=>{
   project.crew.splice(index,1);status();go(Math.min(index,project.crew.length-1))
  })
 }
}
function fresh(reset){
 showDialog(reset?tr('选择内置小队',"Load a preset"):tr('新建单人小队？',"Start a new solo crew?"),(reset?tr('<label>小队<select id="preset"><option value="duo">炭治郎与露西 · 2 人</option><option value="ember">星火小队 · 4 人</option></select></label>',"<label>Crew<select id=\"preset\"><option value=\"duo\">Tanjiro and Lucy · 2</option><option value=\"ember\">Ember Crew · 4</option></select></label>"):'')+tr('<p>当前工程会被替换，需要保留时请先保存工程。</p>',"<p>This replaces your project. Save it first if you want to keep it.</p>"),tr('继续',"Continue"),()=>{
  project=reset&&$('preset').value==='duo'?duo():initial()
  if(!reset){project.title=tr('我的小队',"My Crew");project.pack='Crew_'+crypto.randomUUID().slice(0,7);project.crew.length=0;index=0;add(false)}
  else{tab='look';go(0)}
  status()
 })
}
$('reset').onclick=()=>fresh(true)
const imageLimit=512
async function pngSource(file,dimensions){
 if(!file||file.size>8*1024*1024)throw Error(tr('每张 PNG 最大 8 MB',"Each PNG must be 8 MB or smaller."))
 const buf=new DataView(await file.slice(0,24).arrayBuffer())
 if(buf.byteLength<24||buf.getUint32(0)!==0x89504e47||buf.getUint32(4)!==0x0d0a1a0a||Math.max(buf.getUint32(16),buf.getUint32(20))>4096)
  throw Error(tr('请使用长边不超过 4096 像素的透明 PNG',"Use a transparent PNG up to 4096 pixels on each side."))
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
  if(clear<16||ink<32)throw Error(tr('素材必须有透明背景和可见图案',"The PNG needs a transparent background and visible artwork."))
  return ctx.canvas.toDataURL('image/png')
 }finally{URL.revokeObjectURL(url)}
}
function trimInputs(kind){
 if(kind==='foot')return '<details><summary>'+tr('鞋子（可选，四张 2∶3）','Footwear (optional, four 2:3 PNGs)')+'</summary>'+
   footFiles.map((label,i)=>'<label>'+label+'.png<input type="file" accept="image/png" id="foot'+i+'"></label>').join('')+'</details>'
 const name=kind==='neck'?tr('领口','Collar'):tr('腰带','Belt')
 return '<details><summary>'+name+tr('（可选，25∶16）',' (optional, 25:16)')+'</summary>'+
   [tr('正面','Front'),tr('背面','Back')].map((label,i)=>'<label>'+label+'<input type="file" accept="image/png" id="'+kind+i+'"></label>').join('')+'</details>'
}
async function trimArt(kind){
 const foot=kind==='foot'
 const files=Array.from({length:foot?4:2},(_,i)=>$(kind+i).files[0])
 if(!files.some(Boolean))return undefined
 if(!files.every(Boolean))throw Error(foot?tr('鞋子需要四张动作 PNG。','Footwear needs four pose PNGs.'):tr('请同时选择正面和背面。','Choose both front and back.'))
 return Promise.all(files.map(async file=>{
   const dims=[],uri=await pngSource(file,dims)
   if(Math.abs(dims[0]/dims[1]-(foot?2/3:25/16))>.005)throw Error(foot?tr('鞋子的画布比例应为 2∶3。','Footwear images must be 2:3.'):tr('领口和腰带的画布比例应为 25∶16。','Collar and belt images must be 25:16.'))
   return uri
 }))
}
function partsDialog(kind){
 const c=who(),face=kind==='face',files=face?faceFiles:pantsFiles
 const labels=[tr('正面','Front'),tr('背面','Back'),tr('朝右侧面','Right side'),
   tr('裤腿','Leg'),tr('弯腿','Bent leg'),tr('屈膝','Folded leg'),tr('直腿','Straight leg')]
 const note=face?tr('三张正方形透明 PNG。只画脸型、肤色和纹饰，眼睛和嘴由游戏控制。',
   'Use three square transparent PNGs. Draw the head and markings only. The game animates the eyes and mouth.'):
   tr('腰胯三张正方形图，裤腿四张 2∶3 的图。可另画腰带和鞋子，鞋子沿用裤腿画布。',
   'Use three square hip PNGs and four 2:3 leg PNGs. The belt and shoes are optional. Draw shoes on the corresponding leg canvases.')
 showDialog(face?tr('导入脸型','Import face'):tr('导入裤子','Import pants'),'<p>'+note+'</p>'+
  files.map((name,i)=>'<label>'+labels[i]+' · '+name+'.png<input type="file" accept="image/png" id="'+kind+i+'" required></label>').join('')+(face?'':trimInputs('belt')+trimInputs('foot')),
  tr('应用','Apply'),async()=>{
   const images=[]
   for(const [i,name] of files.entries()){
     const dims=[]
     const uri=await pngSource($(kind+i).files[0],dims)
     const ratio=i<3?1:2/3
     if(Math.abs(dims[0]/dims[1]-ratio)>.005)throw Error(name+tr(' 的画布比例应与模板一致',' must use the template aspect ratio.'))
     images.push(uri)
   }
   if(!face){
     const [beltArt,footArt]=await Promise.all([trimArt('belt'),trimArt('foot')])
     Object.assign(c,{beltArt,footArt})
   }
   c[kind+'Art']=images;c[kind]=3;view=0;hat=false;change()
 })
}
function coatDialog(){
 const c=who(),labels=[tr('正面',"Front"),tr('背面',"Back"),tr('朝右侧面',"Right side"),tr('上臂袖',"Upper sleeve"),tr('前臂袖',"Lower sleeve")]
 showDialog(tr('导入自绘上衣',"Import a custom top"),tr('<p>按上衣模板准备 5 张透明 PNG。各方向沿用模板的比例和留白，衣袖会跟随手臂动作。每张最大 8 MB。</p>',"<p>Use five transparent PNGs, up to 8 MB each. Keep the template proportions and margins so the sleeves follow the arms.</p>")+
  labels.map((t,i)=>'<label>'+t+'<input type="file" accept="image/png" id="coat'+i+'" required></label>').join('')+trimInputs('neck'),
  tr('应用上衣',"Apply top"),async()=>{
   const clothes=[]
   for(const [i,label] of labels.entries()){
     const data=await pngSource($('coat'+i).files[0]),img=await loadImage(data)
     const ratio=i<3?1:i===3?.5:6/7
     if(Math.abs(img.width/img.height-ratio)>.01)throw Error(label+tr('的画布比例应与模板一致'," must use the template aspect ratio."))
     clothes.push(data)
   }
   c.neckArt=await trimArt('neck')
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
 showDialog(tr('导入自绘发型',"Import custom hair"),tr('<p>保留模板的透明留白。工具按三视图画布识别尺寸，方图使用 116 × 116 的头部坐标。只选正面时会暂用于全部角度。</p>',"<p>Keep the transparent margins. Canvas proportions determine the fit. Square images use a 116 × 116 grid. A front image alone will be used for all views.</p>")+
 [tr('正面（必填）',"Front (required)"),tr('背面（可选）',"Back (optional)"),tr('朝右侧面（可选）',"Right side (optional)")].map((t,i)=>'<label>'+t+'<input type="file" accept="image/png" id="png'+i+'" '+(i===0?'required':'')+'></label>').join('')+
 tr('<details><summary>单独绘制帽下发型（可选）</summary><p>三张一起上传，每张与对应常规图使用相同画布。不上传时自动裁去帽沿上方。</p>',"<details><summary>Custom hair under hats (optional)</summary><p>Supply all three hat images at the same sizes as their regular versions. Otherwise, the brim clips the hair automatically.</p>")+
 [tr('正面戴帽',"Hat · front"),tr('背面戴帽',"Hat · back"),tr('朝右侧面戴帽',"Hat · right side")].map((t,i)=>'<label>'+t+'<input type="file" accept="image/png" id="png'+(i+3)+'"></label>').join('')+'</details>'+
 tr('<p>将替换当前角色的自绘素材。每张最大 8 MB，最长边 4096 像素。</p>',"<p>Replaces the current hair images. Each PNG must be at most 8 MB and 4096 pixels per side.</p>"),tr('应用发型',"Apply hair"),async()=>{
   const files=[0,1,2].map(i=>$('png'+i).files[0])
   const caps=[3,4,5].map(i=>$('png'+i).files[0])
   if(caps.some(Boolean)&&(!caps.every(Boolean)||!files.every(Boolean)))throw Error(tr('单独绘制帽下发型时，需同时选择三张常规图和三张帽下图',"Select all three regular views and all three hat views."))
   const sizes=files.map(f=>f?[]:null)
   const frames=await Promise.all(files.map((f,i)=>f?pngSource(f,sizes[i]):null))
   for(let i=1;i<3;i++)frames[i]??=frames[0]
   const base=hairTemplateBase(sizes)
   if(caps.every(Boolean)){
     for(let i=0;i<3;i++){
       const size=[],cap=await pngSource(caps[i],size)
       if(size[0]!==sizes[i][0]||size[1]!==sizes[i][1])throw Error(tr('帽下图的画布尺寸与对应常规图不符',"Each hat image must match its regular canvas size."))
       frames.push(cap)
     }
   }
   // Preserve the canvas on non-template art instead of squeezing it into
   // whichever stock hairstyle happened to be active before import.
   const source=base===null?await Promise.all(frames.map(squarePad)):frames
   const next=base??squareHairBase
   if(c.style!==4||c.customBase!==next||c.customVersion!==3)c.adjust=initial().crew[0].adjust
   c.customBase=next;c.customVersion=3;c.custom=source;c.style=4;view=0;hat=false;change()
   if(base===null)notify(tr('已按原比例补齐透明画布，可在「发型校准」微调',"Added transparent padding without stretching. Adjust in Hair Fit."))
 })
}
$('open').onclick=()=>{$('file').value='';$('file').click()}
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return
 try{
  if(file.size>256*1024*1024)throw Error(tr('工程文件过大',"Project file too large"))
  const p=JSON.parse(await file.text());verify(p)
  for(const c of p.crew)for(const src of [...(c.custom??[]),...(c.clothes??[]),...(c.faceArt??[]),...(c.pantsArt??[]),...(c.neckArt??[]),...(c.beltArt??[]),...(c.footArt??[])]){
   const h=atob(src.split(',')[1].slice(0,32))
   if(h.length!==24||h.charCodeAt(0)!==137||h.slice(1,4)!=='PNG')throw Error(tr('PNG 头部无效',"Invalid PNG header"))
   const v=new DataView(Uint8Array.from(h,t=>t.charCodeAt(0)).buffer)
   if(Math.max(v.getUint32(16),v.getUint32(20))>imageLimit)throw Error(tr('工程图片尺寸超限',"Project image too large"))
   await loadImage(src)
  }
  const apply=()=>{project=p;tab='look';status(false);go(0);notify(tr('已打开工程',"Project opened"))}
  if(dirty)showDialog(tr('打开新工程？',"Open another project?"),tr('<p>未保存的修改将被替换。</p>',"<p>Unsaved changes will be lost.</p>"),tr('继续',"Continue"),apply)
  else apply()
 }catch(e){notify(tr('打开失败 · ',"Open failed · ")+e.message)}
}
$('save').onclick=()=>{
 try{verify(project);saveFile(JSON.stringify(project,null,2),project.pack+'.oni.json','application/json');status(false);notify(tr('已下载工程文件，可用「打开」继续编辑',"Project saved. Use Open to edit it again."))}
 catch(e){notify(e.message)}
}
function settings(exporting){
 const packId=exporting&&project.pack.toLowerCase()==='tanjirolucy'?'Crew_'+crypto.randomUUID().slice(0,7):project.pack
 const body=input(tr('模组显示名',"Pack title"),'title',projectTitle(),48,false)+input(tr('模组 ID',"Mod ID"),'pack',packId,32,false)+
 tr('<p>首次发布自己的作品，请设置独有的英文 ID。发布后请保留 ID，避免旧存档找不到部件。</p>',"<p>Choose a unique ID. Keep it when updating so existing saves can still find the parts.</p>")+
 (exporting?tr('<p>将导出 ',"<p>Duplicants in this pack: ")+project.crew.length+tr(' 名复制人。解压到 mods/Local，与「复制人工坊」一起启用。工坊必需物品选「复制人工坊」。内置双人组已随主模组提供，改编时请使用新 ID，导出后再保存工程。</p>',". Unzip into mods/Local and enable it with Duplicant Studio. Add Duplicant Studio as a required Workshop item. Use new IDs for remixes of built-in characters. Save your project after exporting.</p>"):'')
 showDialog(exporting?tr('导出角色包',"Export pack"):tr('工程设置',"Project settings"),body,exporting?tr('下载 ZIP',"Download ZIP"):tr('应用',"Apply"),async()=>{
  const title=$('title').value.trim(),pack=$('pack').value.trim()
  if(!title||!validID(pack))throw Error(tr('请填写模组名与有效 ID，ID 以英文字母开头，仅限字母、数字和下划线',"Enter a title and a valid ID. Start with a letter, then use letters, numbers or underscores."))
  const p={...project,title,pack}
  verify(exporting?p:{...initial(),title,pack})
  if(exporting){
    if(/^(DuplicantStudio$|TanjiroLucy(?:_|$))/i.test(pack))throw Error(tr('这是主模组保留的 ID，请为扩展包使用独立的 ID',"This ID is reserved for the main mod. Use a unique pack ID."))
    const zip=await assemble(p)
    saveFile(zip,p.pack+'.zip','application/zip')
    notify(tr('角色包已导出，点顶部问号查看安装方法',"Pack exported. Click the question mark for installation help."))
  }
  if(title!==project.title||pack!==project.pack){project=p;nameplate();status()}
 })
}
$('export').onclick=()=>settings(true)
$('project').onclick=()=>settings(false)
$('help').onclick=()=>showDialog(tr('安装与发布',"Install and publish"),tr('<p><b>保存工程</b><br>导出后保存 .oni.json。下次打开该文件继续编辑，更新时保留模组 ID 和角色 ID。</p><p><b>游戏测试</b><br>把 ZIP 解压到文档下的 Klei / OxygenNotIncluded / mods / Local。启用「复制人工坊」和自己的角色包后重启，在角色图鉴按来源查看。</p><p><b>工坊发布</b><br>使用 Oxygen Not Included Uploader 上传自己的扩展目录，在必需物品中添加「复制人工坊 | Duplicant Studio」。不要附带主模组 DLL。自绘上衣包含躯干和两段衣袖，动作由游戏提供。公开前请确认素材使用权限。</p>',"<p><b>Save your project</b><br>Save the .oni.json file after exporting. Reopen it to edit your work and keep the mod and character IDs for updates.</p><p><b>Test in game</b><br>Extract the ZIP into Documents / Klei / OxygenNotIncluded / mods / Local. Enable your pack and Duplicant Studio, then restart the game. Filter Characters by pack.</p><p><b>Publish on Steam</b><br>Upload only your pack folder with Oxygen Not Included Uploader. Add Duplicant Studio under Required Items. Leave out the main DLL. Tops use separate torso and sleeve images. Check your rights to the art before publishing.</p>"),tr('知道了',"Got it"))
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
refresh()

import {tr} from './i18n.js'
const oldStyles=[
  // sprite width, height, optical center offset x, top relative to head center (game pixels)
  {title:'熔火镜',frames:[[96,89,-2,-76],[92,95,-1,-76],[93,91,-6,-76]]},
  {title:'双星环',frames:[[99,74,0,-60],[99,80,0,-60],[85,76,-3,-60]]},
  {title:'向日葵',frames:[[95,98,1,-75],[86,103,0,-75],[87,100,-4,-75]]},
  {title:'积雨云',frames:[[95,82,0,-60],[92,84,0,-60],[91,85,-2,-60]]}
]
export const styles=[
  {title:'熔火镜',frames:[[102,80,-2,-66],[104,100,0,-65],[108,92,-2,-64]]},
  {title:'双星环',frames:[[112,86,-1,-66],[112,102,-1,-66],[110,96,-6,-66]]},
  {title:'向日葵',frames:[[110,98,-2,-69],[110,110,0,-69],[104,99,-3,-65]]},
  {title:'积雨云',frames:[[112,85,-1,-67],[114,102,0,-68],[114,96,-3,-66]]},
  null, // ID 4 belongs to imported artwork in existing projects.
  {title:'炭治郎',frames:[[116,116,0,-73],[116,116,0,-73],[116,116,-4,-73]]},
  {title:'露西',frames:[[106,116,0,-62],[106,116,0,-62],[110,116,-2,-62]]}
]
// Identify the canvas by its proportions before downsampling. The selected
// hairstyle belongs to the previous look and must not resize imported PNGs.
// A square canvas uses the full 116 x 116 head grid in all three views.
export const squareHairBase=5
export function hairTemplateBase(sizes){
  const matches=styles.flatMap((style,index)=>{
    if(!style)return []
    let score=0
    for(const [view,size] of sizes.entries()){
      if(!size)continue
      const [w,h]=style.frames[view], [width,height]=size
      const delta=Math.abs(width-height*w/h)
      if(delta>1)return []
      score+=delta/height
    }
    return [{index,score}]
  })
  return matches.sort((a,b)=>a.score-b.score)[0]?.index??null
}
export const skin=['#f6ed96','#ad874c','#daa968','#714736','#916557']
export const shirts=['#bb3e3d','#366abd','#c0a920','#28ad83','#704889']
export const eyes=['圆眼','短睫毛','圆粗眉','长睫毛','连眉','浓眉','机械单眼','渐彩眼']
export const stress={UglyCrier:'大哭',Aggressive:'毁坏',BingeEater:'狂吃',StressVomiter:'呕吐'}
export const joy={BalloonArtist:'气球艺术家',SparkleStreaker:'闪光飞奔者',StickerBomber:'贴纸炸弹人',SuperProductive:'超级生产力'}
export const gender={Female:'女',Male:'男',NB:'非二元'}
export const seeds=[
  ['EMBER','阿烬','Ember','他能凭声音判断金属的温度。麻烦的是，有时他听到的是午餐铃。','Ember can tell the temperature of metal by ear. Sometimes it is just the lunch bell.',3,1,1,'Male','UglyCrier','SuperProductive'],
  ['ORBIT','星环','Orbit','她给每颗小行星都起了名字，包括口袋里的两颗。','Orbit has named every asteroid, including the two in her pocket.',1,4,5,'Female','StressVomiter','SparkleStreaker'],
  ['PIP','豆苗','Pipkin','她喜欢给幼苗讲睡前故事。最近，幼苗开始点播了。','Pipkin reads bedtime stories to seedlings. Lately they have been making requests.',2,2,4,'Female','BingeEater','StickerBomber'],
  ['MIST','小霁','Nimbus','小霁每天都记录天气，哪怕预报始终是室内晴。','Nimbus keeps a weather diary, even when the forecast is always sunny indoors.',5,3,2,'NB','UglyCrier','BalloonArtist']
]
export function create(index){
  const [id,name,en,bio,desc,head,eye,body,sex,strain,happy]=seeds[index]
  return {id,name,en,bio,desc,head,eye,body,sex,strain,happy,style:index,custom:null,starting:true,printable:true,
    // per-view adjustments [dx, dy, scale as a percent]
    adjust:[[0,0,100],[0,0,100],[0,0,100]]}
}
export function initial(){
  return {v:1,pack:'EmberCrew',title:'星火小队',crew:seeds.map((_,i)=>create(i))}
}
export function duo(){
  return {v:1,pack:'TanjiroLucy',title:'炭治郎与露西',crew:[
    {...create(0),id:'TANJIRO',name:'灶门炭治郎',en:'Tanjiro Kamado',style:5,outfit:1,face:1,pants:1,
     bio:'炭治郎闻得出哪块煤烧得最旺，也闻得出是谁又把饭煮糊了。',
     desc:'Tanjiro can smell which lump of coal burns hottest, and who burned dinner again.'},
    {...create(1),id:'LUCY',name:'露西',en:'Lucy',style:6,outfit:2,face:2,pants:2,eye:8,
     bio:'露西只在乎火箭能不能去月球。工程师问她哪一颗，她愣了一下。',
     desc:'Lucy wants a rocket that can reach the moon. The engineer asked her which one.'}
  ]}
}
export const outfits=['原版','市松羽织','月白夹克','自绘']
export const partNames={face:['原版','额角疤痕','露西脸型','自绘'],pants:['原版','束腿长裤','夜城短裤','自绘']}
export const garment=(c,part)=>c.outfit===3?c.clothes[part]:CLOTHING[c.outfit-1][part]
const pngData=s=>typeof s==='string'&&s.length<1500000&&/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(s)
export const validID=s=>typeof s==='string' && /^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(s)
const plain=(s,max)=>typeof s==='string'&&s.length<=max&&s.trim().length&& !/[\u0000-\u001f\u007f-\u009f{}<>]/.test(s)
const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
export function verify(p){
  if(!p||p.v!==1||!Array.isArray(p.crew)||!num(p.crew.length,1,16))throw Error(tr('请选择本编辑器保存的工程文件，人数应为 1 至 16 人',"Choose a project saved in this editor with 1 to 16 Duplicants."))
  if(!validID(p.pack)||/^(con|prn|aux|nul|com\d|lpt\d|DuplicantStudio)$/i.test(p.pack))throw Error(tr('模组 ID 需以英文字母开头，仅含字母、数字、下划线，最长 32 位，且不能使用保留名',"Use a unique mod ID of up to 32 letters, digits or underscores, starting with a letter. Avoid reserved names."))
  if(!plain(p.title,48))throw Error(tr('请填写模组名，不能含换行或花括号',"Enter a pack title without line breaks or braces."))
  const keys=new Set()
  for(const c of p.crew){
    if(!validID(c?.id)||keys.has(c.id.toUpperCase()))throw Error(tr('角色 ID 无效或重复，请检查角色档案',"Invalid or duplicate character ID. Check Profile."))
    keys.add(c.id.toUpperCase())
    if(!plain(c.name,20)||!plain(c.en,40)||!plain(c.bio,180)||!plain(c.desc,300))throw Error(c.id+tr(' 的名字或简介无效，请检查空白、换行和花括号'," has an invalid name or bio. Check for empty fields, line breaks or braces."))
    if(![c.head,c.body].every(n=>num(n,1,5))||!num(c.eye,1,eyes.length)||!num(c.style,0,styles.length-1)||
      !Object.hasOwn(gender,c.sex)||!Object.hasOwn(stress,c.strain)||!Object.hasOwn(joy,c.happy)||
      !num(c.customBase??0,0,c.customVersion===3?styles.length-1:3)||c.customBase===4||typeof c.printable!=='boolean'||typeof c.starting!=='boolean'||![c.sex,c.strain,c.happy].every(t=>typeof t==='string'))
      throw Error(c.id+tr(' 的角色设置无效'," has invalid settings."))
    if(!Array.isArray(c.adjust)||c.adjust.length!==3||!c.adjust.every(a=>Array.isArray(a)&&a.length===3&&num(a[0],-25,25)&&num(a[1],-25,25)&&num(a[2],60,140)))throw Error(tr('发型位置超出范围',"Hair adjustment is out of range."))
    if(c.custom!==null && (!Array.isArray(c.custom)||![3,6].includes(c.custom.length)||!c.custom.every(pngData)))throw Error(tr('发型数据不是有效 PNG',"Invalid hair PNG."))
    if(!num(c.outfit??0,0,3)||(c.outfit===3&&!c.clothes)||
      (c.clothes!=null&&(!Array.isArray(c.clothes)||c.clothes.length!==5||!c.clothes.every(pngData))))throw Error(tr('上衣需要三张躯干和两张袖子 PNG',"A top needs three torso images and two sleeve PNGs."))
    if(c.style===4&&!c.custom)throw Error(tr('缺少导入的发型素材',"Imported hair is missing."))
    if(c.footArt!=null&&(!Array.isArray(c.footArt)||c.footArt.length!==4||!c.footArt.every(pngData)))
      throw Error(tr('鞋子需要四张动作 PNG。','Footwear needs four pose PNGs.'))
    for(const art of [c.neckArt,c.beltArt]){
      if(art!=null&&(!Array.isArray(art)||art.length!==2||!art.every(pngData)))
        throw Error(tr('领口和腰带需要正面和背面两张 PNG。','Collars and belts require front and back PNGs.'))
    }
    for(const [kind,count] of [['face',3],['pants',7]]){
      const art=c[kind+'Art']
      if(!num(c[kind]??0,0,3)||(c[kind]===3&&!art)||
         (art!=null&&(!Array.isArray(art)||art.length!==count||!art.every(pngData))))
        throw Error(kind==='face'?tr('脸型需要三张 PNG','A face needs three PNGs.'):tr('裤子需要三张腰胯图和四张裤腿图','Pants need three hip and four leg PNGs.'))
    }
  }
}
export function geom(c,view){
  const [x,y,scale]=c.adjust[view]
  const [w,h,cx,top]=(styles[c.style]||(c.customVersion===3?styles:oldStyles)[c.customBase??0]).frames[view]
  const width=Math.round(w*scale/100),height=Math.round(h*scale/100)
  return {left:Math.round(cx+x-width/2),top:Math.round(top+y-(height-h)*0.65),width,height}
}
export const pickFrame=(c,view,hat=false)=> c.style===4?
  c.custom[view+(hat&&c.custom.length===6?3:0)]:ATLAS[c.style][view+(hat?3:0)]
export const keyFor=(p,c)=>('OSC_'+p.pack+'_'+c.id).toUpperCase()
export const hatCut=-19

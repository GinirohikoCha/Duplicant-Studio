// Game launch sets a language fragment. Direct opens use the browser locale.
// Store no project data or preferences outside the open page.
export let english=typeof window!=='undefined'&&
  (location.hash==='#en'||(location.hash!=='#zh'&&!/^zh/i.test(navigator.language)))
export const tr=(zh,en)=>english?en:zh
const words={
 '渐彩眼':'Prism Eyes',
 '额角疤痕':'Scar','露西脸型':'Lucy','束腿长裤':'Tapered','夜城短裤':'Night City',
 '复制人工坊 · ONI Studio':'Duplicant Studio · Art Editor','复制人工坊':'Duplicant Studio',
 '编辑模组名称和 ID':'Edit pack title and ID','本地工程':'Local project','安装与发布':'Install and publish',
 '打开工程':'Open project','打开':'Open','保存工程':'Save','导出角色包':'Export ZIP','小队名单':'Crew',
 '新增复制人':'Add Duplicant','切换内置小队':'Load preset','试装预览':'Preview','预览表情':'Expressions',
 '待机':'Idle','大笑':'Laugh','惊讶':'Surprise','正面':'Front','侧面':'Side','背面':'Back',
 '切换戴帽示意':'Toggle hat preview','戴帽':'Hat','外观':'Look','角色档案':'Profile','发型校准':'Hair Fit',
 '正面预览待机姿势，侧面和背面预览爬梯姿势':'Front shows the idle pose. Side and back show ladder poses.',
 '角色包前置 · 复制人工坊':'Requires Duplicant Studio','关闭':'Close','取消':'Cancel','完成':'Done',
 '圆眼':'Round eyes','短睫毛':'Short lashes','圆粗眉':'Thick brows','长睫毛':'Long lashes','连眉':'Unibrow',
 '浓眉':'Bold brows','机械单眼':'Bionic eye','大哭':'Ugly Crier','毁坏':'Destructive','狂吃':'Binge Eater','呕吐':'Vomiter',
 '超级生产力':'Super Productive','气球艺术家':'Balloon Artist','闪光飞奔者':'Sparkle Streaker','贴纸炸弹人':'Sticker Bomber',
 '非二元':'Nonbinary','女':'Female','男':'Male','市松羽织':'Checkered Coat','月白夹克':'Moon Jacket','自绘':'Custom',
 '原版':'Base','熔火镜':'Goggles','双星环':'Twins','向日葵':'Sunny','积雨云':'Cloud','炭治郎':'Tanjiro','露西':'Lucy',
 '星火小队':'Ember Crew','炭治郎与露西':'Tanjiro & Lucy'
}
export const word=zh=>english&&Object.hasOwn(words,zh)?words[zh]:zh

// Register static UI text only, before dynamic or user-authored content exists.
export function bindLanguage(onSwitch){
 const updates=[]
 for(const el of document.querySelectorAll('title,body *:not(script):not(svg *)')){
   for(const n of el.childNodes){
     if(n.nodeType!==3)continue
     const value=n.data,key=value.trim()
     if(Object.hasOwn(words,key))updates.push(()=>{n.data=value.replace(key,word(key))})
   }
   for(const attr of ['title','aria-label']){
     const key=el.getAttribute(attr)
     if(key&&Object.hasOwn(words,key))updates.push(()=>el.setAttribute(attr,word(key)))
   }
 }
 const button=document.getElementById('language')
 const apply=()=>{
   document.documentElement.lang=tr('zh-CN','en')
   for(const update of updates)update()
   button.textContent=tr('EN','中文')
   button.title=tr('Switch to English','切换为中文')
   button.setAttribute('aria-label',button.title)
 }
 apply()
 button.onclick=()=>{english=!english;apply();onSwitch()}
}

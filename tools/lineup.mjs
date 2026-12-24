import {run} from './browser.mjs'
import {initial,duo} from '../src/model.js'
const looks=[
 ['正面',0,0,false],['侧面',2,0,false],['背面',1,0,false],
 ['正面戴帽',0,0,true],['侧面戴帽',2,0,true],['背面戴帽',1,0,true],
 ['大笑',0,1,false],['惊讶',0,2,false]
]
for(const team of [duo(),initial()])await run(async p=>{
 const {crew}=team,isDuo=crew.length===2
 if(!isDuo){await p.click('#reset');await p.selectOption('#preset','ember');await p.click('#ok')}
 const rows=[]
 for(const [i,c] of crew.entries()){
   await p.click('[data-crew="'+i+'"]')
   let cap=false
   const row=['<b>'+c.name.replace('灶门','')+'</b>']
   for(const [,v,pose,hat] of looks){
     await p.click('[data-view="'+v+'"]')
     if(v!==1)await p.click('[data-pose="'+pose+'"]')
     if(hat!==cap)await p.click('#hat')
     cap=hat
     row.push(await p.locator('#doll svg').evaluate(el=>el.outerHTML))
   }
   rows.push('<section>'+row.join('')+'</section>')
 }
 await p.setViewportSize({width:1432,height:56+205*crew.length})
 await p.setContent('<!doctype html><meta charset="utf-8"><style>'+
   'body{margin:0;background:#e1dfd9;font:15px "Microsoft YaHei";color:#28313c;text-align:center}header,section{display:grid;grid-template-columns:88px repeat(8,1fr);align-items:center}header{background:#333e58;color:white;height:56px}section{height:205px;background:linear-gradient(#f2f0eb,#ddd9d1);box-shadow:inset 0 1px #999}svg{width:100%;height:198px;border-left:1px solid #3b41441a}b{font-size:17px;color:#433d4f}</style>'+
   '<header><span>试装</span>'+looks.map(([t])=>'<span>'+t+'</span>').join('')+'</header>'+rows.join(''))
 await p.screenshot({path:isDuo?'dist/TanjiroLucy-views.png':'dist/views.png'})
})

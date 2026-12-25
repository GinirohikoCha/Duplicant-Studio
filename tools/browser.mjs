import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
export async function withPage(action,locale='zh-CN'){
  const browser=await chromium.launch(process.env.CHROME_PATH?
    {executablePath:process.env.CHROME_PATH}:existsSync(chromium.executablePath())?{}:{channel:'chrome'})
  try{
    const page=await browser.newPage({locale,viewport:{width:1380,height:860}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(8000)
    await action(page)
    if(errors.length)throw Error(errors.join('\n'))
  }finally{await browser.close()}
}
export function run(action){
 return withPage(async page=>{
   await page.goto(new URL('../dist/ONI-Studio.html',import.meta.url).href)
   await page.waitForSelector('#doll svg')
   await action(page)
 })
}
export async function download(page,selector){
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click(selector)])
 const stream=await dl.createReadStream()
 const chunks=[]
 for await(const bytes of stream)chunks.push(bytes)
 return Buffer.concat(chunks)
}

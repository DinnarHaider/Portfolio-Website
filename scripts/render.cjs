// Bake the exact live geometry into transparent stills for the static first paint.
const {chromium}=require('playwright')
const {readFileSync,writeFileSync}=require('node:fs')
const {stripTypeScriptTypes}=require('node:module')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 page.on('console',m=>console.log(m.text()))
 await page.route('http://render.local/**',route=>route.fulfill({contentType:'text/javascript',body:readFileSync('node_modules/three/build/'+new URL(route.request().url()).pathname),headers:{'Access-Control-Allow-Origin':'*'}}))
 await page.evaluate(async()=>{window.exports=await import('http://render.local/three.module.js')})
 const script=['geometry','material'].map(file=>stripTypeScriptTypes(readFileSync('src/components/art/'+file+'.ts','utf8')).replace(/import (.*?) from ['"]three['"];?/,'const $1=exports;').replaceAll('export ','')).join('\n')
 await page.addScriptTag({content:script})
 for(let k=0;k<4;k++){
 const data=await page.evaluate(index=>{
 const {WebGLRenderer,PerspectiveCamera,Mesh,Scene}=window.exports
 const renderer=new WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(1800,1800)
 const camera=new PerspectiveCamera(34,1,.1,100)
 camera.position.z=11
 const scene=new Scene()
 const mesh=new Mesh(sculpture('high'),paper(index))
 mesh.position.y=.14
 scene.add(mesh)
 renderer.render(scene,camera)
 const uri=renderer.domElement.toDataURL("image/webp",.95)
 renderer.dispose()
 return uri
 },k)
 writeFileSync('public/art/'+k+'.webp',Buffer.from(data.split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})()

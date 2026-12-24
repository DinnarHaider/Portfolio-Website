import * as T from 'three'
import {Studio,group,texture,surface,pi,rng,type Context} from './studio'
export function ink(c:Context,math=false){
 const rand=rng(72)
 c.fillStyle='#fae6bc';c.fillRect(0,0,512,640)
 c.strokeStyle='#96583f';c.lineWidth=2;c.strokeRect(23,24,466,590)
 c.fillStyle='#452e24';c.font="italic 31px Georgia";c.textAlign="center"
 c.fillText(math?"Geometric Studies":"Field notes",256,78)
 c.textAlign="left"
 if(math){
 c.strokeStyle='#4a5962';c.beginPath();c.arc(256,224,115,0,pi*2);c.stroke()
 for(let i=0;i<5;i++){c.beginPath();c.moveTo(256,108);c.lineTo(121+i*69,320);c.stroke()}
 c.beginPath();c.moveTo(85,320);c.lineTo(430,320);c.stroke()
 c.fillText('a² + b² = c²',170,385)
 }
 for(let y=math?428:137;y<580;y+=31){
 c.beginPath();c.strokeStyle='#766045'
 for(let x=52;x<399+54*rand();x+=5){
 if(rand()<.15)c.moveTo(x,y)
 else c.lineTo(x,y-18*rand())
 }c.stroke()
 }
}
export function pen(s:Studio,g:T.Group,x:number,y:number,z:number,yaw:number){
 const p=group(g,x,y,z,yaw)
 s.cyl(p,"#211b19",0,0,0,.019,.51).rotation.x=pi/2
 for(const a of [-.185,.03,.19])s.cyl(p,s.brass,0,0,a,.021,.018).rotation.x=pi/2
 s.cyl(p,s.brass,0,0,.292,.004,.084,.019).rotation.x=-pi/2
 s.rod(p,s.brass,[0,.021,-.228],[0,.023,-.069],.004)
}
export function papers(s:Studio,top:T.Group){
 const journal=group(top,-1.03,.032,.476,-.12)
 s.shade(journal,0,0,0,1.32,1.28)
 s.box(journal,"#57251b",0,.014,0,.699,.035,.865,.012)
 s.box(journal,"#e3c591",0,.069,0,.665,.083,.846,.01)
 const notes=surface(texture(512,640,ink))
 s.plane(journal,notes,0,.113,0,.663,.84,true)
 s.box(journal,"#872923",.186,.1,.468,.052,.006,.167)
 const spine=group(journal,-.347,.13,0)
 const cover=texture(512,640,c=>{
 c.fillStyle='#772932';c.fillRect(0,0,512,640)
 const rand=rng()
 for(let i=0;i<80000;i++){c.fillStyle=rand()>.5?'#fff0bf10':'#2d110840';c.fillRect(512*rand(),640*rand(),2,2)}
 c.strokeStyle=c.fillStyle='#ffd48a';c.lineWidth=3
 for(const x of [22,33])c.strokeRect(x,x,512-x*2,640-2*x)
 c.translate(256,320)
 for(let i=0;i<4;i++){
 c.strokeRect(175,240,42,42)
 c.beginPath();c.moveTo(0,113);c.lineTo(100,0);c.stroke();c.rotate(pi/2)
 }
 c.font="italic 68px Georgia";c.textAlign="center";c.fillText("DH",0,22)
 })
 s.box(spine,'f#753233',.347,0,0,.704,.046,.88,.02)
 s.plane(spine,surface(cover),.347,.024,0,.684,.854,true)
 s.plane(spine,notes,.347,-.024,0,.68,.85,true).rotation.z=pi
 s.cyl(journal,'#5d291c',-.34,.079,0,.056,.821).rotation.x=pi/2
 for(let i=-2;i<=2;i++)s.cyl(journal,s.brass,-.34,.079,i*.149,.058,.014).rotation.x=pi/2
 const leaf=group(journal,-.327,.115,0)
 s.plane(leaf,notes,.328,0,0,.66,.84,true)
 pen(s,journal,.47,.024,0,.29)
 const book=group(top,.573,.033,.603,.067)
 s.shade(book,0,0,0,1.96,1.12)
 s.box(book,'f#273f50',0,.018,0,1.373,.036,.844,.017)
 for(const side of [-1,1]){
 const page=group(book)
 page.rotation.z=-side*.071
 s.box(page,'#ebc796',side*.341,.085,0,.663,.103,.813,.025)
 const geo=new T.PlaneGeometry(.66,.81,32,1)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,.039*Math.cos(pos.getX(i)*pi/.66))
 geo.computeVertexNormals()
 s.mesh(page,geo,surface(texture(512,640,c=>ink(c,side===1))),side*.341,.139,0).rotation.x=-pi/2
 }
 s.box(book,'#862528',0,.148,.298,.028,.011,.446)
 const model=group(top,.993,.032,-.409)
 const verts=new T.IcosahedronGeometry(.283,0).getAttribute('position')
 const edges=new Set<string>()
 for(let i=0;i<verts.count;i+=3)for(let j=0;j<3;j++){
 const a=new T.Vector3().fromBufferAttribute(verts,i+j)
 const b=new T.Vector3().fromBufferAttribute(verts,i+(j+1)%3)
 const k=[a.toArray().join(),b.toArray().join()].sort().join('/')
 if(edges.has(k))continue
 edges.add(k)
 s.rod(model,s.brass,[a.x,a.y+.27,a.z],[b.x,b.y+.27,b.z],.011)
 }
 s.batch(model)
 const loose=group(top,-2.033,.023,.52,.27)
 s.shade(loose,0,-.019,0,1.21,1.29)
 for(let i=0;i<3;i++)s.box(loose,'#e6c994',0,i*.006,0,.642,.006,.764).rotation.y=-.35+i*.14
 s.plane(loose,notes,0,.019,0,.636,.751,true)
 for(const side of [-1,1]){
 s.ring(loose,s.brass,.16*side,.078,0,.135,.009,true)
 s.rod(loose,s.brass,[side*.29,.08,0],[side*.23,.041,.35],.008)
 }
 s.rod(loose,s.brass,[-.04,.078,0],[.04,.078,0],.009)
 return {journal,book,spine,leaf,model}
}

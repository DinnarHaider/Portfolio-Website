import * as T from "three"
import {group,pi,Studio,surface,texture,rng} from "./studio"
export function upholstery(s:Studio,g:T.Group){
 const wine="f#793042", welt="f#b06455"
 const back=group(g,0,1.42,-.64)
 back.rotation.x=-.18
 s.box(back,wine,0,-.055,-.071,1.91,1.71,.44,.212)
 const cushion=new T.PlaneGeometry(1.78,1.43,88,72),pos=cushion.attributes.position
 // The diamond quilting pulls the face back into the button holes.
 const shape=(x:number,y:number)=>{
 const u=x/.39,v=y/.34
 const fold=Math.abs(Math.sin((u+v)*pi)*Math.sin((u-v)*pi))
 const border=Math.max((Math.abs(x)/.89)**7,(Math.abs(y)/.715)**8)
 return .245+.053*fold**.53-.143*border+.15*x*x-.022*Math.cos(2*pi*u)*Math.cos(2*pi*v)
 }
 for(let i=0;i<pos.count;i++)pos.setZ(i,shape(pos.getX(i),pos.getY(i)))
 cushion.computeVertexNormals()
 s.mesh(back,cushion,"f#893644",0,0,0)
 for(let j=-1;j<=3;j++)for(let i=-3;i<=3;i++){
 if((i+j)%2)continue
 const x=i*.195,y=j*.17
 s.ball(back,"f#451923",x,y,shape(x,y)+.013,.032,.032,.018)
 }
 for(const sign of [-1,1]){
 const wing=group(back,.854*sign,-.012,.145,-sign*.36)
 s.box(wing,wine,0,0,0,.29,1.53,.456,.135)
 s.curve(wing,welt,[[-sign*.095,-.55,.22],[-sign*.097,.34,.22],[-sign*.09,.66,.2],[-sign*.066,.755,.034],[-sign*.06,.738,-.12]],.009)
 for(let i=0;i<11;i++)s.ball(g,s.brass,.853*sign,.565+i*.045,.866,.011)
 s.curve(g,welt,[[sign*.68,.81,-.53],[sign*.71,.81,.66],[sign*.61,.807,.873],[0,.794,.891]],.009)
 }
 const pillow=group(g,.213,1.235,-.062,-.31)
 pillow.rotation.x=-.38;pillow.rotation.z=-.187
 const cover=surface(texture(384,384,c=>{
 c.fillStyle="#af743c";c.fillRect(0,0,384,384)
 for(let j=0;j<10;j++)for(let k=0;k<10;k++){
 c.save();c.translate(j*43,k*43);c.rotate(pi/4);c.fillStyle="#613431";c.fillRect(-13,-13,26,26)
 c.fillStyle="#e7bc73";c.fillRect(-8,-8,16,16);c.restore()
 }
 const r=rng()
 for(let j=0;j<49000;j++){c.fillStyle=r()>.5?"#31160529":"#fff7c629";c.fillRect(r()*384,r()*384,1,2)}
 }),.97)
 for(const sign of [-1,1]){
 const geo=new T.PlaneGeometry(.805,.717,32,32),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 const u=p.getX(i)/.403,v=p.getY(i)/.359
 const t=Math.max(.00001,(1-u*u)*(1-v*v))
 p.setXYZ(i,p.getX(i)*(.95+.05*v*v),p.getY(i)*(.95+.05*u*u),sign*(.182*t**.46+.015*Math.sin(21*u+7*v)*v**6))
 }
 geo.computeVertexNormals();s.mesh(pillow,geo,cover,0,0,0)
 }
 const throwGeo=new T.PlaneGeometry(1,1,44,36),p=throwGeo.attributes.position
 const path=new T.CatmullRomCurve3([new T.Vector3(-.46,.97,0),new T.Vector3(-.64,1.05,0),new T.Vector3(-.75,1.27,0),new T.Vector3(-1,1.284,0),new T.Vector3(-1.11,1.1,0),new T.Vector3(-1.134,.49,0)])
 for(let i=0;i<p.count;i++){
 const u=p.getX(i)+.5,v=p.getY(i)+.5
 const q=path.getPoint(u)
 const crease=.026*Math.sin(v*24+u*3)+.016*Math.sin(v*52+u)
 p.setXYZ(i,q.x-crease*u,q.y+crease*(1-u)+.087*Math.sin(4*v)*u**8,.049+.675*v+.068*u)
 }
 throwGeo.computeVertexNormals()
 const plaid=surface(texture(512,512,c=>{
 c.fillStyle="#213f42";c.fillRect(0,0,512,512)
 for(let i=0;i<2;i++){for(let j=0;j<512;j+=64){
 c.fillStyle="#9a8b64a0";c.fillRect(j,0,14,512);c.fillStyle="#e2b977";c.fillRect(j+20,0,2,512)}
 c.translate(512,0);c.rotate(pi/2)}
 }),1)
 s.mesh(g,throwGeo,plaid,0,0,0)
}

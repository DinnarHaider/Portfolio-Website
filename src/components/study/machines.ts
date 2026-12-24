import * as T from 'three'
import {Studio,group,texture,basic,glow,surface,pi} from './studio'
import {pen} from './paper'
function desktop(){
 return basic(texture(768,480,c=>{
 const sky=c.createLinearGradient(0,0,0,480)
 sky.addColorStop(0,'#102336');sky.addColorStop(.54,'#255973');sky.addColorStop(1,'#569492')
 c.fillStyle=sky;c.fillRect(0,0,768,480)
 c.fillStyle='#eec87f';c.font="italic 54px Georgia";c.fillText("Projects",58,139)
 c.strokeStyle='#e8c481';c.lineWidth=1.5
 c.beginPath();c.moveTo(60,161);c.lineTo(243,161);c.stroke()
 c.fillStyle='#c7dadc';c.font='19px monospace';c.fillText('DH   /   WORKSPACE',58,68)
 for(let i=0;i<12;i++){
 c.beginPath();c.ellipse(533,232,125,165,i*.26,0,pi*2);c.stroke()
 }
 for(let j=0;j<3;j++){
 c.fillStyle='#0d293c';c.fillRect(57,196+j*59,210,45)
 c.fillStyle='#d5b374';c.fillRect(70,207+j*59,22,19)
 c.fillStyle='#7fabb5';c.fillRect(108,213+j*59,107-j*17,7)
 }
 c.fillStyle='#0d1927';c.fillRect(0,445,768,35)
 for(let i=0;i<7;i++){c.fillStyle=i%2?'#cc9670':'#638591';c.fillRect(298+i*25,454,15,15)}
 }))
}
export function machines(s:Studio,top:T.Group){
 const laptop=group(top,-.22,.031,-.414,.17)
 const alloy=new T.MeshStandardMaterial({color:"#778891",metalness:.5,roughness:.27})
 const black='#151820'
 s.shade(laptop,0,0,0,2.38,1.73)
 s.box(laptop,alloy,0,.038,0,1.478,.062,.916,.025)
 const keys=group(laptop)
 for(let i=0;i<5;i++)for(let j=0;j<15;j++){
 if(i===4&&j>4&&j<10&&j!==7)continue
 s.box(keys,black,(j-7)*.087,.076,-.321+i*.081,i===4&&j===7?.414:.076,.021,.07,.007)
 }
 s.batch(keys)
 s.box(laptop,"#545f64",0,.07,.221,.5,.005,.28)
 const screen=group(laptop,0,.067,-.433)
 screen.rotation.x=-.21
 s.box(screen,alloy,0,.482,0,1.483,.963,.033,.015)
 s.box(screen,black,0,.482,.018,1.478,.959,.011,.005)
 s.plane(screen,desktop(),0,.49,.026,1.404,.855)
 s.ball(screen,"#333844",0,.938,.028,.012)
 const cursor=s.plane(screen,glow('#defdfd'),-.196,.48,.028,.008,.042)
 const shine=new T.PointLight('#8ccaff',.29,1.68)
 shine.position.set(0,.54,.33);screen.add(shine)
 const writer=group(top,1.943,.008,-.284,-.125)
 const shell=new T.MeshStandardMaterial({color:'#163e38',metalness:.32,roughness:.27})
 s.shade(writer,0,0,0,1.99,1.58)
 s.box(writer,s.ebony,0,.071,0,1.17,.116,.92,.05)
 s.box(writer,shell,0,.249,-.224,1.14,.389,.493,.078)
 s.box(writer,black,0,.177,.189,1.063,.096,.513,.029)
 const deck=group(writer)
 const alphabet=["1234567890-","QWERTYUIOP/","ASDFGHJKL;:", "ZXCVBNM,.?!"]
 const caps=surface(texture(704,256,c=>{
 c.fillStyle="#1d2220";c.fillRect(0,0,704,256)
 c.fillStyle="#f6ddae";c.font="bold 38px Georgia";c.textAlign="center"
 alphabet.forEach((line,j)=>[...line].forEach((ch,i)=>c.fillText(ch,32+i*64,45+j*64)))
 }))
 for(let row=0;row<4;row++)for(let i=0;i<11;i++){
 const x=(i-5)*.087+(row%2)*.029,z=.043+row*.096,y=.358-.038*row
 s.cyl(deck,s.brass,x,y-.04,z,.015,.08)
 s.cyl(deck,s.brass,x,y,z,.039,.024)
 s.cyl(deck,'#1c2221',x,y+.015,z,.032,.009)
 const cap=new T.PlaneGeometry(.044,.044)
 const uv=cap.attributes.uv
 for(let j=0;j<4;j++)uv.setXY(j,(i+uv.getX(j))/11,(3-row+uv.getY(j))/4)
 s.mesh(deck,cap,caps,x,y+.0205,z).rotation.x=-pi/2
 }
 s.box(deck,s.brass,0,.215,.437,.687,.026,.073,.01)
 for(const i of [-1,1])s.box(deck,shell,.534*i,.214,.14,.089,.22,.63,.037).rotation.x=.28
 for(let i=-12;i<=12;i++)s.rod(deck,s.brass,[i*.016,.457,-.187],[i*.007,.509,-.29],.005)
 s.batch(deck)
 const carriage=group(writer,0,.511,-.328)
 s.cyl(carriage,black,0,0,0,.072,1.28).rotation.z=pi/2
 for(const i of [-1,1]){
 s.cyl(carriage,s.brass,.643*i,0,0,.084,.041).rotation.z=pi/2
 s.cyl(carriage,black,.695*i,0,0,.063,.089).rotation.z=pi/2
 }
 s.rod(carriage,s.brass,[-.561,.041,.075],[.561,.041,.075],.012)
 s.curve(carriage,s.brass,[[-.54,0,0],[-.613,.125,0],[-.773,.155,.024]],.018)
 const paper=group(carriage,0,.009,.014)
 paper.rotation.x=-.21
 const geo=new T.PlaneGeometry(.732,.78,12,12)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,.28*pos.getY(i)**2+.01*Math.cos(pos.getX(i)*10))
 geo.computeVertexNormals()
 s.mesh(paper,geo,surface(texture(512,512,c=>{
 c.fillStyle='#fff0ce';c.fillRect(0,0,512,512)
 c.fillStyle='#36251b';c.font="bold 32px monospace";c.fillText("Writing",192,102)
 c.font="18px monospace"
 const draft=["The rain begins at the far edge of","the city. From the window it looks","like a curtain drawn across the","hills, one fold at a time.","","A cup cools beside the keys. The","next sentence can wait a little.","","                         *  *  *"]
 draft.forEach((line,i)=>c.fillText(line,65,159+i*27))
 
 })),0,.261,0)
 const letters=group(top,1.95,.013,.635,.17)
 for(let i=0;i<4;i++)s.box(letters,'#edd09a',0,i*.008,0,.702,.007,.408).rotation.y=.07*i-.21
 for(const side of [-1,1])s.rod(letters,'#b19262',[0,.029,.036],[side*.343,.029,-.2],.004)
 s.cyl(letters,'#8f2c24',0,.038,.036,.063,.015)
 pen(s,letters,.39,.031,.013,.36)
 return {laptop,writer,carriage,paper,cursor}
}

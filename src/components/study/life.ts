import * as T from 'three'
import {Studio,group,pi,glow} from './studio'
export function clockTime(){
 const now=new Date()
 const hours=(now.getUTCHours()+5)%24
 return [hours,now.getUTCMinutes(),now.getUTCSeconds()]
}
export function life(s:Studio){
 const dust=group(s.root),rand=s.random
 const data=new Float32Array(330)
 for(let i=0;i<330;i+=3){
 data[i]=rand()*6-3;data[i+1]=rand()*2.2+1.6;data[i+2]=-2+rand()*3
 }
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.BufferAttribute(data,3))
 const points=new T.Points(motes,new T.PointsMaterial({color:'#ffe398',transparent:true,opacity:.29,depthWrite:false,size:.009}))
 dust.add(points)
 const leaf=s.ball(s.root,glow('#a18442'),0,0,0,.053,.019,.022)
 return (t:number,mode:number)=>{
 points.material.opacity=mode===2?.86:.23
 dust.position.y=.162*Math.sin(.34*t);dust.position.x=.18*Math.sin(.18*t)
 const fall=(t+17)%49
 leaf.visible=fall<5
 leaf.position.set(.5+Math.sin(fall*2.7)*.25,4.82-fall*.82,-4.2)
 leaf.rotation.z=fall*2.17
 }
}

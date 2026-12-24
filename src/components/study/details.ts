import * as T from 'three'
import {group,Studio,glow} from './studio'
import {illustration,starChart} from './walls'
import {stack} from './library'
export function details(s:Studio,top:T.Group,portrait?:HTMLImageElement){
 const frame=group(top,-1.295,.09,-.754,.12)
 frame.rotation.x=-.22
 illustration(s,frame,0,.279,0,.422,.514,c=>{
 if(!portrait){starChart(c);return}
 const ratio=.422/.514
 const h=Math.min(portrait.height,portrait.width/ratio),w=h*ratio
 c.drawImage(portrait,(portrait.width-w)/2,(portrait.height-h)/2,w,h,0,0,512,512)
 })
 s.box(frame,s.ebony,0,-.017,0,.531,.04,.21,.016)
 const cup=group(top,1.539,.038,.353,.21)
 const ceramic=new T.MeshStandardMaterial({color:'#f2e3ca',roughness:.21})
 s.shade(cup,0,-.018,0,.79,.671)
 s.cyl(cup,ceramic,0,.03,0,.19,.04,.224)
 s.cyl(cup,ceramic,0,.162,0,.105,.218,.164)
 s.cyl(cup,'#8c4824',0,.272,0,.152,.006)
 s.ring(cup,ceramic,0,.27,0,.16,.009,true)
 for(const i of [0,1])s.ring(cup,'#1d6267',0,.222-i*.019,0,.152-.005*i,.008,true)
 s.ring(cup,ceramic,.158,.164,0,.076,.019)
 const steam=Array.from({length:3},(_,i)=>s.curve(cup,glow('#f7e8d8',.23),[[0,.283,0],[.022,.36,0],[-.021,.46,0],[.015,.588,0]],.004+i*.001))
 const stationery=group(top,-2.397,0,-.177)
 s.cyl(stationery,"#173d35",0,.17,0,.123,.34)
 for(const y of [.02,.298,.324])s.cyl(stationery,s.brass,0,y,0,.127,.013)
 for(let i=-2;i<=2;i++){
 const m=group(stationery,i*.018,.18,s.random()*.12-.06)
 m.rotation.z=i*.148
 s.cyl(m,i%2?'#252729':'#d09935',0,.266,0,.017,.519)
 s.cyl(m,'#eed6b2',0,.543,0,.018,.047,.001)
 }
 s.batch(stationery)
 stack(s,top,-2.256,0,-.866,2,.577)
 return {cup,steam,frame}
}

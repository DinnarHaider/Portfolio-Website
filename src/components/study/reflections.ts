import * as T from "three"
import {texture,Studio} from "./studio"

// A small indoor radiance probe. The north window is split at the panorama seam.
export function reflections(s:Studio){
 const probe=texture(512,256,c=>{
 const bg=c.createLinearGradient(0,0,0,256)
 ;["#34271d","#746053","#2e2521","#4f3729","#171512"].forEach((v,i)=>bg.addColorStop(i/4,v))
 c.fillStyle=bg;c.fillRect(0,0,512,256)
 for(const x of [67,185,351,475]){
 c.fillStyle=x===351?"#ddf2ff":"#f6d4a0"
 const width=x===351?21:6
 for(let i=0;i<3;i++)c.fillRect(x+i*(width+2),91,width,42)
 }
 })
 probe.mapping=T.EquirectangularReflectionMapping
 const finishes=new Set<T.MeshStandardMaterial>()
 s.root.traverse(o=>{
 if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial&&o.material.roughness<=.53){
 o.material.envMap=probe;finishes.add(o.material)
 }})
 return {probe,adjust(scale:number){
 for(const m of finishes)m.envMapIntensity=scale*(m.metalness>.45?1.38:.68)
 }}
}

// Broad indirect shadows where furniture, paper, and the computer meet the desk.
export function occlusion(s:Studio,top:T.Group){
 const atlas=texture(1536,660,c=>{
 c.scale(280,280);c.translate(2.74,1.175)
 const shade=(x:number,y:number,w:number,h:number,a:number,blur:number,strength:number)=>{
 c.save();c.translate(x,y);c.rotate(-a)
 c.shadowColor="black";c.shadowBlur=blur;c.globalAlpha=strength
 c.fillStyle="#110d0d";c.beginPath();c.roundRect(-w/2,-h/2,w,h,.055);c.fill();c.restore()
 }
 for(const [x,z,w,d,yaw] of [[-.22,-.414,1.45,.89,.17],[1.943,-.284,1.13,.89,-.125],[-1.03,.476,.695,.85,-.12],[.568,.587,1.36,.796,.067],[-2.03,.52,.62,.74,.27],[1.95,.635,.693,.39,.17],[-1.87,-.43,.49,.36,.21],[-1.3,-.75,.48,.17,.12],[-2.4,-.18,.21,.21,0],[1.51,.34,.27,.24,.16]]){
 shade(x,z,w,d,yaw,35,.52)
 shade(x,z,w,d,yaw,9,.78)
 }
 })
 const mat=new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,opacity:.88})
 // Separate heights keep the broad shadow off the papers themselves.
 s.plane(top,mat,0,.002,0,5.48,2.35,true)
 const crop=atlas.clone()
 crop.repeat.set(2.9/5.48,1.73/2.35);crop.offset.set((2.74-1.46)/5.48,(1.175-.14-.865)/2.35)
 const leather=mat.clone();leather.map=crop
 s.plane(top,leather,-.01,.029,.14,2.9,1.73,true)
}

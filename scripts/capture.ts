import * as T from "three"
import {room} from "../src/components/study/room"
import {frame} from "../src/components/study/camera"
export function setup(){
 const scene=new T.Scene()
 const world=room()
 scene.add(world.s.root)
 const cam=new T.PerspectiveCamera(44,1,.045,48)
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.14
 return (w:number,h:number,mode:number,view:number)=>{
 gl.setSize(w,h)
 frame(cam,w/h)
 world.update(0,0,mode)
 gl.render(scene,cam)
 console.log(view,gl.info.render.calls,gl.info.render.triangles)
 return gl.domElement.toDataURL("image/webp",.94)
 }
}

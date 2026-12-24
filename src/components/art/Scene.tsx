import {Canvas,useFrame,useThree} from "@react-three/fiber"
import {useEffect,useMemo,useRef,useState,type RefObject} from 'react'
import {MathUtils,Mesh} from 'three'
import {gsap} from 'gsap'
import {site} from '@/config/site'
import {sculpture,type Tier} from './geometry'
import {paper} from './material'
type Props={index:number;drag:RefObject<{x:number;y:number;px:number;py:number}>;playing:boolean;onReady:(v:boolean)=>void;onFail:()=>void}
function Model({index,drag,onReady,onFail,tier}:{tier:Tier}&Props){
 const mesh=useRef<Mesh>(null!)
 const geo=useMemo(()=>sculpture(tier),[tier])
 const [material]=useState(()=>paper(index))
 const gl=useThree(s=>s.gl)
 const size=useThree(s=>s.size)
 const clock=useRef(0)
 useEffect(()=>()=>{geo.dispose();material.dispose()},[geo,material])
 useEffect(()=>{
 const el=gl.domElement
 el.addEventListener('webglcontextlost',onFail)
 return ()=>el.removeEventListener('webglcontextlost',onFail)
 },[gl,onFail])
 useEffect(()=>{
 const t=gsap.to(material.uniforms.weights.value,{x:+(index===0),y:+(index===1),z:+(index===2),w:+(index===3),duration:.9,ease:"power3.inOut"})
 return ()=>{t.kill()}
 },[index,material])
 useEffect(()=>{const id=requestAnimationFrame(()=>onReady(true));return ()=>{cancelAnimationFrame(id);onReady(false)}},[onReady])
 useFrame(({camera},dt)=>{
 const d=Math.min(.06,dt)
 clock.current+=d
 const r=mesh.current.rotation
 r.y=MathUtils.damp(r.y,drag.current.x+.29*drag.current.px+.13*Math.sin(.34*clock.current),5,d)
 r.x=MathUtils.damp(r.x,drag.current.y+.23*drag.current.py+.07*Math.sin(.46*clock.current),5,d)
 camera.position.z=11*Math.max(1,size.height/size.width)
 })
 return <mesh geometry={geo} material={material} ref={mesh} position={[0,.14,0]} frustumCulled={false}/>
}
function Budget(){
 const set=useThree(s=>s.setDpr)
 const samples=useRef({frames:0,time:0,ratio:Math.min(2,devicePixelRatio)})
 useFrame((_,dt)=>{
 const s=samples.current
 if(dt>.4)return
 s.time+=dt
 if(++s.frames>=55){
 if(s.time>1.55&&s.ratio>.75){s.ratio=Math.max(.75,s.ratio*.75);set(s.ratio)}
 s.frames=0;s.time=0
 }
 })
 return null
}
export default function Scene(props:Props){
 const [tier]=useState<Tier>(()=>site.quality==="low"||site.quality==="medium"||site.quality==="high"?site.quality:navigator.hardwareConcurrency<=4?"low":navigator.hardwareConcurrency<8?"medium":"high")
 return <Canvas className="render" camera={{fov:34,position:[0,0,11]}} dpr={[1,tier==="low"?1:2]} frameloop={props.playing?"always":"never"} gl={{alpha:true,antialias:true}}><Model {...props} tier={tier}/><Budget/></Canvas>
}

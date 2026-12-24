import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useMemo,useState,useRef,useEffect,type RefObject} from 'react'
import {gsap} from 'gsap'
import * as T from 'three'
import {site} from '@/config/site'
import {softwareRenderer} from '../Header'
import {room} from './room'
import {shot,place,project} from './camera'
export type Input={x:number;y:number;hover:number;spin:number;tea:number}
type Props={input:RefObject<Input>;view:number;mode:number;lamp:boolean;active:boolean;ready:(ready:boolean)=>void;failed:()=>void;align:(points:number[][])=>void}
// Three owns these mutable values. Keep the animation counters outside React renders.
function animateObject(world:ReturnType<typeof room>,renderer:T.WebGLRenderer,input:Input,dt:number,shadow:boolean){
 world.globe.rotation.y+=input.spin*dt
 input.spin*=Math.exp(-1.85*dt)
 input.tea*=Math.exp(-1.24*dt)
 if(shadow)renderer.shadowMap.needsUpdate=true
}
function World({input,view,mode,lamp,ready,failed,align,low,active,portrait}:Props&{low:boolean;portrait?:HTMLImageElement}){
 const [world]=useState(()=>room(low,site.calligraphy,portrait))
 const {size,gl,invalidate,setDpr,camera}=useThree()
 const aspect=size.width/size.height
 const end=useMemo(()=>shot(view,aspect),[view,aspect])
 const [state]=useState(()=>({eye:end.eye.slice(),look:end.look.slice(),shift:end.shift,lift:end.lift,fov:end.fov,open:+(view===1),raised:+(view===4)}))
 const tick=useRef({frames:0,elapsed:0,t:0,dx:0,dy:0,started:false,open:0,modeChange:false,light:0,mode:-1,lamp})
 useEffect(()=>{
 const el=gl.domElement
 el.addEventListener('webglcontextlost',failed)
 return ()=>el.removeEventListener('webglcontextlost',failed)
 },[gl,failed])
 useEffect(()=>{
 if(!active||!low||softwareRenderer)return
 const timer=window.setInterval(()=>invalidate(),50)
 return ()=>clearInterval(timer)
 },[active,low,invalidate])
 useEffect(()=>()=>{world.dispose();ready(false)},[world,ready])
 useEffect(()=>{
 if(softwareRenderer)return
 const timeline=gsap.timeline({defaults:{duration:1.17,ease:'power3.inOut'},onUpdate:()=>{invalidate()}})
 timeline.to(state.eye,{endArray:end.eye},0).to(state.look,{endArray:end.look},0)
 .to(state,{fov:end.fov,shift:end.shift,lift:end.lift,open:+(view===1),raised:+(view===4)},0)
 return ()=>{timeline.kill()}
 },[end,state,view,invalidate])
 // Software GL can take seconds per frame. Draw the requested view directly and
 // redraw on input, without accumulating a queue of obsolete camera poses.
 useEffect(()=>{
 if(!active||!softwareRenderer)return
 invalidate()
 const redraw=()=>invalidate()
 const interval=setInterval(redraw,60000)
 window.addEventListener("study-input",redraw)
 return ()=>{clearInterval(interval);window.removeEventListener("study-input",redraw)}
 },[active,mode,lamp,end,invalidate])
 useFrame((_,delta)=>{
 const i=input.current,k=tick.current
 const dt=Math.min(delta,softwareRenderer?.6:.12)
 k.t+=dt
 k.modeChange=k.mode!==mode||k.lamp!==lamp
 if(k.modeChange){k.light=k.started&&!softwareRenderer?1.35:0;k.mode=mode;k.lamp=lamp}
 k.light=Math.max(0,k.light-dt)
 if(!softwareRenderer&&delta<.5){
 k.elapsed+=delta
 if(++k.frames>45){
 if(k.elapsed>1.25&&gl.getPixelRatio()>.75)setDpr(Math.max(.75,gl.getPixelRatio()*.8))
 k.frames=0;k.elapsed=0
 }}
 k.dx=T.MathUtils.damp(k.dx,view?0:i.x*.19,4,dt)
 k.dy=T.MathUtils.damp(k.dy,view?0:i.y*.091,4,dt)
 const open=softwareRenderer?+(view===1):state.open
 const raised=softwareRenderer?+(view===4):state.raised
 place(camera as T.PerspectiveCamera,aspect,softwareRenderer?end:{...state,eye:state.eye as [number,number,number],look:state.look as [number,number,number]},k.dx,k.dy)
 world.update(k.t,dt,mode,lamp,k.light>0?1-Math.exp(-4.7*dt):1,open,raised,i.tea)
 animateObject(world,gl,i,dt,k.light>0||!k.started||k.open!==open||k.modeChange)
 k.open=open
 if(view===0){
 align(project(world.objects,camera))
 }

 const highlight=world.s.root.getObjectByName('highlight') as T.PointLight
 if(highlight){
 const hit=view===0&&i.hover>=0
 if(hit){world.objects[i.hover].getWorldPosition(highlight.position);highlight.position.y+=.4;highlight.position.z+=.23}
 highlight.intensity=T.MathUtils.damp(highlight.intensity,hit?.64:0,7,dt)
 }

 if(!k.started){k.started=true;ready(true)}
 })
 return <primitive object={world.s.root}/>
}
export default function Scene(props:Props){
 const low=site.quality==="low"||softwareRenderer||(site.quality==="auto"&&navigator.hardwareConcurrency<=4)
 const dpr=softwareRenderer?.92:low?1:site.quality==="medium"?1.18:1.65
 const [assets,loaded]=useState<{portrait?:HTMLImageElement}>()
 useEffect(()=>{
 const photo=new Image()
 if(site.photo)photo.src=site.photo
 const font=document.fonts.load('400 60px "Noto Nastaliq Urdu"',site.calligraphy)
 Promise.allSettled([font,site.photo?photo.decode():undefined]).then(()=>loaded({portrait:photo.naturalWidth?photo:undefined}))
 },[])
 if(!assets)return null
 return <Canvas className="live" frameloop={props.active?low?"demand":"always":"never"} gl={{alpha:false,antialias:!low||softwareRenderer,powerPreference:"high-performance"}} camera={{near:.045,far:48}} dpr={Math.min(dpr,devicePixelRatio)} shadows onCreated={({gl})=>{
 gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.14
 }}>
 <World {...props} low={low} portrait={assets.portrait}/>
 </Canvas>
}

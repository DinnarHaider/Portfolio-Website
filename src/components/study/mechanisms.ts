import * as T from "three"
import {group, pi, Studio} from "./studio"

// The Spanish opening after 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6.
const position=["RNBQK  R","PPPP PPP","     N  ","B   P   ","    p   ","p n  n  "," ppp ppp","r bqkb r"]
export function chess(s:Studio){
 const board=group(s.root,-3.48,1.124,.225,.22)
 s.cyl(board,s.ebony,0,-.59,0,.084,1.04,.139)
 s.cyl(board,s.walnut,0,-1.048,0,.409,.103,.26)
 s.cyl(board,s.walnut,0,-.094,0,.829,.113)
 s.shade(board,0,-1.108,0,1.6,1.6)
 s.box(board,s.ebony,0,-.017,0,1.135,.095,1.135,.022)
 const d=.127
 const pawn=group(board)
 const bodies=new Map<string,T.LatheGeometry>()
 position.forEach((line,j)=>[...line].forEach((piece,i)=>{
 const x=(i-3.5)*d,z=(3.5-j)*d
 s.box(board,(i+j)%2?"w#edc58c":"w#583023",x,.032,z,d,.008,d)
 if(piece===" ")return
 const type=piece.toLowerCase(),white=type!==piece
 const paint=white?"#f1daaa":"w#321b16"
 const tall=type==="p"?.091:type==="k"?.174:type==="q"?.15:.122
 const g=group(j===1&&i===3?pawn:board,x,.036,z)
 if(!bodies.has(type)){
 const r=type==="r"?.044:.03
 const profile=[[0,0],[.046,0],[.046,.012],[.035,.018],[.038,.023],[.023,.036],[.017,tall-.022],[r,tall-.015],[r,tall-.007],[.021,tall],[0,tall]]
 bodies.set(type,new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),12))
 }
 s.mesh(g,bodies.get(type)!,paint,0,0,0)
 if(type==="r")for(let k=0;k<4;k++)s.box(g,paint,.029*Math.cos(k*pi/2),tall,.029*Math.sin(k*pi/2),.022,.018,.022)
 else if(type==="n"){
  s.ball(g,paint,0,tall,0,.024,.043,.028).rotation.x=white?.34:-.34
  s.ball(g,paint,0,tall+.024,white?-.02:.02,.02,.018,.036)
 }else{
  s.ball(g,paint,0,tall+.013,0,.025,type==="b"?.04:.025,.025)
  if(type==="k"){s.box(g,paint,0,tall+.057,0,.011,.046,.01);s.box(g,paint,0,tall+.065,0,.034,.009,.009)}
 }
 }))
 board.remove(pawn);s.batch(board);board.add(pawn)
 let progress=0
 return {board,pawn,move(forward:boolean,dt:number){
 progress=T.MathUtils.clamp(progress+(forward?1:-1)*(dt>=.24?1:dt*1.35),0,1)
 const u=progress*progress*(3-2*progress)
 pawn.position.set(0,Math.sin(u*pi)*.062,-u*d)
 }}
}
export function cradle(s:Studio){
 const stand=group(s.root,-.718,1.345,-3.102,.06)
 s.box(stand,s.ebony,0,.034,0,.784,.064,.335,.018)
 for(const side of [-1,1]){
 const z=side*.13
 s.rod(stand,s.brass,[-.35,.618,z],[.35,.618,z],.012)
 for(const x of [-.35,.35])s.rod(stand,s.brass,[x,.065,z],[x,.618,z],.012)
 }
 const metal=new T.MeshStandardMaterial({color:"#ede2ce",roughness:.16,metalness:.82})
 const swings=Array.from({length:5},(_,i)=>{
 const hinge=group(stand,(i-2)*.098,.611,0)
 for(const z of [-.13,.13])s.rod(hinge,"#dcbd8b",[0,0,z],[0,-.402,0],.0023)
 s.ball(hinge,metal,0,-.427,0,.049)
 return hinge
 })
 let elapsed=100
 return {stand,swings,step(dt:number,release:boolean){
 if(release)elapsed=0
 elapsed+=dt
 // Each zero crossing transfers tangential speed to the opposite end.
 const angle=elapsed<.32?-.854*(1-Math.cos(pi*elapsed/.32))*.5:-.854*Math.cos((elapsed-.32)*5.14)*Math.exp(-.39*(elapsed-.32))
 swings[0].rotation.z=Math.min(0,angle);swings[4].rotation.z=Math.max(0,angle)
 }}
}

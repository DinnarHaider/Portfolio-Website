import {group,pi,Studio} from './studio'
import {carpet} from './textile'
export function architecture(s:Studio){
 const g=group(s.root),wall='f#236050',wood=s.ebony
 for(let i=0;i<24;i++){
 const z=i*.4-3.3
 for(let j=-2;j<3;j++){
 s.box(g,['w#a85f37','w#b8703d','w#96522f','w#a96130'][(i+j+8)%4],j*3.4+i%2*1.7,-.06,z,3.39,.12,.394)
 }}
 s.plane(g,carpet(),.2,.011,1.4,8.5,5.55,true)
 // True opening between the two wall piers
 for(const [x,w] of [[-3.35,3.7],[3.75,2.9]])s.box(g,wall,x,3,-3.6,w,6,.22)
 for(const [y,h] of [[.66,1.32],[5.22,1.56]])s.box(g,wall,.4,y,-3.6,3.8,h,.22)
 for(const side of [-1,1])s.box(g,wall,side*5.25,3,.9,.24,6,9)
 for(const [x,z,yaw] of [[0,-3.44,0],[-5.08,1,pi/2],[5.08,1,-pi/2]]){
 const panel=group(g,x,0,z,yaw)
 s.box(panel,wood,0,.58,0,10.25,1.16,.09)
 for(let i=-5;i<=5;i++){
 s.box(panel,s.walnut,i,.58,.06,.92,1,.06)
 s.box(panel,'w#683a25',i,.58,.1,.82,.87,.04)
 }
 for(const [y,h,d] of [[.11,.2,.24],[1.11,.085,.22],[1.18,.05,.26],[4.86,.07,.12],[5,.2,.3],[5.17,.18,.4]])s.box(panel,wood,0,y,.06,10.3,h,d,.017)
 }
 s.box(g,'w#76412e',0,5.35,0,10.5,.15,12)
 for(let x=-5;x<=5;x+=1.25)s.box(g,wood,x,5.22,0,.18,.25,12)
 // The window has a thick inner lining and thin mullions.
 const win=group(g,.4,2.88,-3.39)
 for(const side of [-1,1]){
 s.box(win,s.walnut,side*1.91,0,0,.21,3.43,.35,.025)
 s.box(win,wood,side*2.03,0,.08,.08,3.49,.21,.015)
 s.box(win,wood,0,side*1.59,0,4.1,.2,.34,.018)
 s.box(win,wood,side*.89,0,0,.065,3.11,.12,.009)
 }
 s.box(win,wood,0,0,0,.105,3.16,.16,.012)
 s.box(win,wood,0,.71,.02,3.77,.065,.14,.01)
 s.box(win,s.walnut,0,-1.61,.19,4.42,.12,.75,.024)
 s.box(win,s.ebony,0,1.67,.1,4.48,.12,.5,.024)
 s.batch(g)
}
export const deskY=1.34
export function desk(s:Studio){
 const g=group(s.root,0,0,1.08,-.05)
 const top=group(g,0,deskY,0)
 const wood=group(g)
 s.shade(wood,0,.012,0,8.4,4.5,.98)
 for(const side of [-1,1]){
 const x=side*1.95
 s.box(wood,s.ebony,x,.61,0,1.01,1.2,1.92,.04)
 s.box(wood,s.walnut,x,.13,0,1.105,.17,2,.025)
 for(const k of [-1,1]){
 s.box(wood,s.walnut,x+.48*k,.68,.98,.09,1.04,.12,.02)
 for(let i=-1;i<=1;i++)s.box(wood,s.ebony,x+.48*k+.022*i,.68,1.04,.009,.89,.01)
 }
 for(let i=0;i<3;i++){
 const y=.37+i*.325
 s.box(wood,'w#9b5932',x,y,.976,.83,.3,.08,.02)
 s.box(wood,'w#804525',x,y,1.018,.72,.215,.028,.017)
 s.ball(wood,s.brass,x,y,1.05,.105,.042,.025)
 s.curve(wood,s.brass,[[x-.09,y,1.055],[x-.1,y-.048,1.1],[x,y-.076,1.12],[x+.1,y-.048,1.1],[x+.09,y,1.055]],.014)
 }
 s.shade(wood,x,.013,.5,2.25,2.4)
 }
 s.box(wood,s.ebony,0,1.04,0,3,.29,2)
 for(let i=-1;i<=1;i++){
 s.box(wood,s.walnut,i*.9,1.04,1,.87,.24,.08,.017)
 s.ball(wood,s.brass,i*.9,1.04,1.065,.055,.045,.035)
 }
 s.box(wood,s.ebony,0,1.17,0,5.33,.13,2.23,.04)
 s.box(wood,'w#b1693a',0,1.275,0,5.48,.13,2.35,.047)
 s.box(wood,s.brass,0,1.21,0,5.39,.014,2.29)
 s.box(top,'f#274338',-.01,.013,.14,2.9,.026,1.73,.012)
 for(const i of [-1,1]){
 s.box(top,'#b08a4d',-.01,.027,.14+i*.821,2.79,.003,.008)
 s.box(top,'#b08a4d',-.01+1.39*i,.027,.14,.008,.003,1.65)
 }
 s.batch(wood)
 return top
}
export function chair(s:Studio){
 const g=group(s.root,3.32,0,-1.17,-.63)
 const fabric="f#933541",seam="#c77854"
 s.shade(g,0,.013,.18,3.8,3.2)
 for(const side of [-1,1]){
 for(const z of [-.6,.6])s.cyl(g,s.ebony,side*.76,.19,z,.069,.38,.101)
 s.box(g,fabric,side*.86,.82,.02,.34,.69,1.68,.16)
 s.box(g,fabric,side*.86,1.13,.02,.43,.27,1.68,.13)
 s.curve(g,seam,[[side*.72,1.16,-.66],[side*.72,1.16,.58],[side*.76,1.12,.84],[side*.98,1.12,.84],[side*1.04,1.16,.61]],.012)
 }
 s.box(g,fabric,0,.43,0,1.91,.38,1.6,.13)
 s.box(g,"f#b24842",0,.74,.13,1.49,.38,1.53,.17)
 const back=group(g,0,1.35,-.66);back.rotation.x=-.2
 s.box(back,fabric,0,0,0,1.93,1.71,.54,.25)
 for(let i=-2;i<=2;i++){
 s.ball(back,"f#a23b3e",i*.327,.12,.191,.235,.705,.14)
 s.ball(back,'#6f2628',i*.327,.11,.332,.035,.035,.018)
 }
 const pillow=group(g,.24,1.25,-.055,-.19);pillow.rotation.x=-.3;pillow.rotation.z=-.22
 s.box(pillow,"f#d89742",0,0,0,.78,.69,.28,.135)
 for(let i=-2;i<=2;i++)s.box(pillow,"f#973d30",i*.113,0,.142,.029,.49,.009).rotation.z=.23
 for(let i=0;i<14;i++){
 const z=.22+i*.042
 s.curve(g,i%5===0?'f#deb874':'f#32595c',[[-.6,.91,z],[-.66,1.25,z],[-.9,1.3+.013*Math.cos(i),z],[-1.12,1.22,z],[-1.14,.62+.04*Math.sin(i),z]],.033)
 }
 s.batch(g)
 const table=group(s.root,2,0,-1.48)
 s.cyl(table,s.ebony,0,.44,0,.1,.84,.064)
 s.cyl(table,s.walnut,0,.88,0,.46,.1)
 s.cyl(table,s.ebony,0,.064,0,.33,.12)
 s.shade(table,0,.01,0,1.4,1)
}
export function lantern(s:Studio){
 const g=group(s.root,-1.36,4.36,.32)
 s.cyl(g,s.brass,0,.625,0,.015,.9)
 s.cyl(g,s.brass,0,.177,0,.226,.187,.054,8)
 s.cyl(g,s.brass,0,-.34,0,.059,.136,.23,8)
 s.ball(g,s.brass,0,-.442,0,.045,.081,.045)
 s.cyl(g,"#e8aa53",0,-.099,0,.19,.381,.19,8)
 for(let i=0;i<8;i++){
 const side=group(g,0,-.097,0,pi*i/4)
 s.box(side,s.brass,.081,0,.195,.021,.408,.021)
 for(const j of [-1,1])s.rod(side,s.brass,[0,.145*j,.197],[.079,.03*j,.197],.008)
 s.box(side,s.ebony,0,.183,.191,.175,.026,.022)
 s.box(side,s.ebony,0,-.183,.191,.175,.026,.022)
 }
 s.halo(g,0,-.079,.234,1.24,'#ffab45',.55)
 s.batch(g)
}

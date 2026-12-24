import {Studio} from './studio'
import {architecture,desk,chair} from './furniture'
import {garden} from './outside'
import {lighting,lamps} from './lighting'
export function room(low=false){
 const s=new Studio()
 architecture(s);chair(s)
 const top=desk(s),out=garden(s),lamp=lamps(s,top)
 const light=lighting(s,out,lamp,low)
 return {s,top,light,update(t:number,dt:number,mode=0,on=true,mix=1){
 const wet=light.update(mode,on,mix);out.weather(t,dt,wet)
 }}
}

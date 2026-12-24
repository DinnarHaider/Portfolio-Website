import * as T from 'three'
import type {Point} from './studio'
export const home:Point=[1.55,3.96,6.47]
export const target:Point=[0,1.69,.1]
export function frame(cam:T.PerspectiveCamera,aspect:number){
 cam.aspect=aspect;cam.fov=44
 cam.position.set(...home);cam.lookAt(...target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}

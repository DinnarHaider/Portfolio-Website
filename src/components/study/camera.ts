import * as T from 'three'
import type {Point} from './studio'
export const home:Point=[1.95,4.08,6.96]
export const target:Point=[0,1.8,.1]
export function frame(cam:T.PerspectiveCamera,aspect:number){
 cam.aspect=aspect;cam.fov=44
 cam.position.set(...home);cam.lookAt(...target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}

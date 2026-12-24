import { DoubleSide, ShaderMaterial, Vector4 } from "three";
export function paper(index: number) {
  const weights = new Vector4(0, 0, 0, 0);
  weights.setComponent(index, 1);
  return new ShaderMaterial({
    uniforms: { weights: { value: weights } },
    side: DoubleSide,
    vertexShader: `
 uniform vec4 weights;
 attribute vec3 p0,p1,p2,p3,n0,n1,n2,n3;
 attribute float s0,s1,s2,s3;
 varying vec3 N;
 varying float shade;
 void main(){
 vec3 pos=p0*weights.x+p1*weights.y+p2*weights.z+p3*weights.w;
 N=normalMatrix*(n0*weights.x+n1*weights.y+n2*weights.z+n3*weights.w);
 shade=dot(weights,vec4(s0,s1,s2,s3));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }`,
    fragmentShader: `
 varying vec3 N;
 varying float shade;
 void main(){
 vec3 n=normalize(N);
 float key=max(dot(n,normalize(vec3(-.55,.78,.46))),0.);
 float fill=max(dot(n,normalize(vec3(.75,.2,.35))),0.);
 float rim=pow(1.-abs(n.z),3.);
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 vec3 color=vec3(1.,.924,.79)*(.024+1.52*key+.125*fill+.34*rim)*shade;
 color+=vec3(.002,.001,.001)+.006*grain;
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
  });
}

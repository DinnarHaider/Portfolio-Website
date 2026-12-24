import * as T from "three";
import { Studio, rng } from "./studio";
// A folded ridge surface with layered spatial frequencies, rather than a wall silhouette.
export function ridges(s: Studio, g: T.Group, sky: T.ShaderMaterial) {
  const hills = [];
  const r = rng(118);
  const noise = Array.from({ length: 1024 }, () => r() * 2 - 1);
  function sample(x: number) {
    const i = Math.floor(x),
      f = x - i;
    return T.MathUtils.lerp(
      noise[i & 1023],
      noise[(i + 1) & 1023],
      f * f * (3 - 2 * f),
    );
  }
  for (let layer = 0; layer < 5; layer++) {
    const geo = new T.PlaneGeometry(
        23,
        1,
        280,
        s.tier === "high" ? 14 : s.tier === "balanced" ? 7 : 4,
      ),
      v = geo.attributes.position;
    const tone = [];
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        u = 0.5 - v.getY(i);
      const q = x + layer * 31.37 + u * 0.49 * Math.sin(x * 1.35 + layer);
      let y =
        3.32 -
        layer * 0.469 +
        0.43 * Math.sin(q * 1.25 + layer * 3.13) +
        0.27 * sample(q * 0.83) +
        0.146 * sample(q * 2.62) +
        0.069 * sample(q * 6.75) +
        0.035 * sample(q * 27);
      y -= u * (2.83 + 0.47 * sample(q * 1.31));
      v.setXYZ(
        i,
        x,
        y,
        1.57 * u + 0.248 * sample(q * 2.4) + 0.12 * sample(q * 6.1),
      );
      const a = 0.83 + 0.17 * r() + 0.23 * sample(q * 5.8);
      tone.push(a, a, a);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(tone, 3));
    geo.computeVertexNormals();
    const color = new T.Color();
    const mat = new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      uniforms: {
        base: { value: color },
        fogTint: sky.uniforms.low,
        wet: sky.uniforms.wet,
        depthIndex: { value: (4 - layer) / 4 },
        warm: sky.uniforms.warm,
      },
      vertexShader: `varying float light;varying vec3 pos;
 void main(){pos=position;light=color.x*(.77+.52*dot(normal,normalize(vec3(.83,.22,.37))));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform vec3 base,fogTint;uniform float depthIndex,wet,warm;
 varying float light;varying vec3 pos;
 void main(){
 float valley=1.-smoothstep(.8,3.8,pos.y+.15*sin(3.*pos.x));
 float haze=.028+.26*depthIndex*depthIndex+(.12+.14*wet)*valley;
 vec3 tint=mix(base*light, fogTint,haze);
 tint+=warm*vec3(.18,.048,.009)*pow(clamp(light-.34,0.,1.),3.);
 gl_FragColor=vec4(tint,1.);
 #include <colorspace_fragment>
 }`,
    });
    const hill = s.mesh(g, geo, mat, 0, 0, -17.4 + layer * 1.91);
    hill.castShadow = false;
    hill.renderOrder = 8 - layer;
    hills.push({ color });
  }
  return hills;
}

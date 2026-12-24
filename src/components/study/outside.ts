import { ridges } from "./ridges";
import * as T from "three";
import { Studio, group, pi, texture, basic, glow, rng } from "./studio";
export function garden(s: Studio) {
  const g = group(s.root),
    rand = rng(444);
  const sky = new T.ShaderMaterial({
    uniforms: {
      wet: { value: 1 },
      warm: { value: 0 },
      night: { value: 0 },
      time: { value: 0 },
      high: { value: new T.Color() },
      low: { value: new T.Color() },
    },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform vec3 high,low;uniform float time,wet,warm,night;void main(){
 vec2 uv=v;
 vec3 backdrop=mix(low,high,smoothstep(.46,.591,uv.y));
 vec2 p=uv*vec2(44.,80.); p.x+=time*.012;
 float f=0.;float weight=.52;
 for(int k=0;k<5;k++){
 f+=weight*sin(p.y+sin(p.x*1.34)+sin(p.y*.76+p.x*.68));
 p=p*2.05+vec2(14.3,6.2);weight*=.54;
 }
 backdrop=mix(backdrop,mix(vec3(.97,.92,.86),vec3(.29,.39,.54),wet),smoothstep(-.3,1.,f)*(.15+.125*wet)*(1.-night));
 vec2 cell=floor(uv*vec2(430.,280.));
 float star=step(.971,fract(sin(dot(cell,vec2(132.,17.3)))*342.6));
 backdrop+=night*star*(1.-smoothstep(.018,.092,length(fract(uv*vec2(430.,280.))-.5)))*.76;
 float d=length((uv-vec2(.514,.535))*vec2(1.43,1.));
 backdrop+=vec3(1.,.54,.19)*warm*(.4*exp(-125.*d)+1.-smoothstep(.006,.007,d));
 gl_FragColor=vec4(backdrop,1.);
 #include <colorspace_fragment>
 }`,
  });
  // Render opaque foreground first so depth testing skips sky behind the room.
  s.plane(g, sky, 0, 3, -20, 40, 28).renderOrder = 12;
  const moonlight = basic(
    texture(256, 256, (c) => {
      const halo = c.createRadialGradient(128, 128, 30, 128, 128, 128);
      halo.addColorStop(0, "#9fcfff65");
      halo.addColorStop(1, "#9fcfff00");

      c.fillStyle = "#f9f3db";
      c.beginPath();
      c.arc(128, 128, 42, 0, pi * 2);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      c.beginPath();
      c.arc(145, 113, 40, 0, pi * 2);
      c.fill();
      c.globalCompositeOperation = "destination-over";
      c.fillStyle = halo;
      c.fillRect(0, 0, 256, 256);
    }),
  );
  moonlight.transparent = true;
  moonlight.depthWrite = false;
  s.plane(g, moonlight, -2.25, 4.07, -15, 1.69, 1.69);
  const hills = ridges(s, g, sky);
  const city = group(g, 0, 0, -8.7),
    lit = glow("#ffc589");
  const buildings = [glow("#193045"), glow("#395368"), glow("#203242")];
  for (let i = 0; i < 57; i++) {
    const x = rand() * 13 - 6.5,
      h = 0.65 + rand() ** 2 * 0.87,
      z = rand() * 1.76,
      w = 0.15 + rand() * 0.37;
    const paint = buildings[i % 3];
    s.box(city, paint, x, h / 2 - 1, z, w, h + 2, 0.35);
    s.box(city, paint, x, h + 0.04, z, w * 0.54, 0.09, 0.23);
    if (i % 5 === 0) s.cyl(city, paint, x, h + 0.15, z, 0.009, 0.31);
    for (let j = -1; j <= 1; j++)
      for (let y = 0.34; y < h - 0.074; y += 0.135)
        if (rand() > 0.69)
          s.plane(city, lit, x + j * w * 0.28, y, z + 0.18, 0.038, 0.032);
  }
  s.batch(city);
  const trees: T.Mesh[] = [];
  for (const i of [-1, 1]) {
    const mat = basic(
      texture(512, 768, (c) => {
        const r = rng(i * 938);
        function branch(
          x: number,
          y: number,
          l: number,
          angle: number,
          width: number,
          depth: number,
        ) {
          const a = x + Math.sin(angle) * l,
            b = y - Math.cos(angle) * l;
          c.lineWidth = width;
          c.strokeStyle = "#172435";
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(a, b);
          c.stroke();
          if (depth < 6)
            for (let j = 0; j < 19; j++) {
              c.fillStyle = [
                "#102834",
                "#214054",
                "#224955",
                "#152f34",
                "#2f5054",
              ][Math.floor(r() * 5)];
              c.beginPath();
              c.ellipse(
                a + r() * 52 - 26,
                b + r() * 46 - 23,
                2 + 6 * r(),
                3 + r() * 8,
                r() * pi,
                0,
                pi * 2,
              );
              c.fill();
            }
          if (depth > 0)
            for (const side of [-1, 1])
              branch(
                a,
                b,
                l * (0.68 + 0.23 * r()),
                angle + side * r() * 0.84,
                width * 0.74,
                depth - 1,
              );
        }
        for (let n = 0; n < 3; n++)
          branch(256 + n * 34, 770, 128 + r() * 43, r() * 0.5 - 0.25, 17, 9);
      }),
    );
    mat.transparent = true;
    mat.depthWrite = false;
    trees.push(s.plane(g, mat, i * 3.16 - 0.15, 1.26, -5.2, 3.55, 6.6));
  }
  const cloud = basic(
    texture(768, 256, (c) => {
      for (let j = 0; j < 260; j++) {
        const x = rand() * 760,
          y = rand() * 84 + 80;
        const grad = c.createRadialGradient(x, y, 0, x, y, 60);
        grad.addColorStop(0, "#ffffff11");
        grad.addColorStop(1, "#ffffff00");
        c.fillStyle = grad;
        c.fillRect(x - 60, y - 60, 120, 120);
      }
    }),
  );
  cloud.transparent = true;
  cloud.opacity = 0.13;
  cloud.depthWrite = false;
  const vapor = s.plane(g, cloud, 0, 4.8, -16, 18, 4);
  const droplets = basic(
    texture(1024, 768, (c) => {
      for (let i = 0; i < 1150; i++) {
        const x = rand() * 1024,
          y = rand() * 768,
          r = rand() * 1.7 + 0.45;
        c.fillStyle = "#1625386a";
        c.beginPath();
        c.ellipse(x, y, r, r * 1.38, 0, 0, pi * 2);
        c.fill();
        c.fillStyle = "#d9eeff90";
        c.fillRect(x - r * 0.7, y + 0.53 * r, r, 0.9);
        if (i % 20 === 0) {
          c.fillStyle = "#b7e2ff33";
          c.fillRect(x, y - 56, 1, 56);
        }
      }
    }),
  );
  droplets.transparent = true;
  droplets.depthWrite = false;
  const pane = s.plane(g, droplets, 0.4, 2.88, -3.55, 3.8, 3.15);
  const rainGeo = new T.BufferGeometry(),
    coords = new Float32Array(6 * 320);
  for (let i = 0; i < coords.length; i += 6) {
    coords[i] = rand() * 6 - 3;
    coords[i + 1] = rand() * 5;
    coords[i + 2] = rand() * -2 - 3.66;
    coords[i + 3] = coords[i] + 0.024;
    coords[i + 4] = coords[i + 1] + 0.109;
    coords[i + 5] = coords[i + 2];
  }
  rainGeo.setAttribute("position", new T.BufferAttribute(coords, 3));
  const drops = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({
      color: "#ccecff",
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
  );
  g.add(drops);
  const glint = basic(
    texture(512, 512, (c) => {
      for (const [x, y, r] of [
        [92, 243, 40],
        [465, 152, 63],
        [156, 260, 14],
      ]) {
        const a = c.createRadialGradient(x, y, 1, x, y, r);
        a.addColorStop(0, "#ffda9a");
        a.addColorStop(1, "#ffd59800");
        c.fillStyle = a;
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    }),
  );
  glint.transparent = true;
  glint.depthWrite = false;
  glint.blending = T.AdditiveBlending;
  s.plane(g, glint, 0.4, 2.88, -3.58, 3.8, 3.15);
  const birds = group(g);
  const wings: T.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    for (const side of [-1, 1]) {
      const wing = s.curve(
        birds,
        glow("#233743"),
        [
          [0, 0, 0],
          [side * 0.066, 0.039, 0],
          [side * 0.15, 0.028, 0],
        ],
        0.006,
      );
      wing.position.set(0.36 * i, 0.115 * Math.sin(i * 4), -10.2);
      wings.push(wing);
    }
  }
  const light = s.plane(g, glow("#ffe59a"), -0.33, 1.46, -6.5, 0.071, 0.075);
  return {
    moonlight,
    sky,
    hills,
    lit,
    buildings,
    pane,
    trees,
    weather(t: number, dt: number, wet: number) {
      sky.uniforms.time.value = t;
      glint.opacity = 0.105 * wet + 0.16 * sky.uniforms.night.value;
      const flight = (t + 21) % 61;
      birds.visible = flight < 10 && sky.uniforms.night.value < 0.3;
      birds.position.set(-6 + flight * 0.92, 3.23 + 0.057 * flight, 0);
      wings.forEach(
        (m, i) =>
          (m.rotation.z =
            (i % 2 ? 1 : -1) * 0.42 * Math.sin(t * 7 + Math.floor(i / 2))),
      );
      droplets.opacity = wet * 0.81;
      drops.material.opacity = wet * 0.22;
      light.visible = t % 34 < 23;
      vapor.position.x = 2 * Math.sin(t * 0.038);
      trees.forEach(
        (tree, i) => (tree.rotation.z = 0.016 * Math.sin(t * 0.93 + i * 0.6)),
      );
      if (wet < 0.01) return;
      for (let i = 0; i < coords.length; i += 6) {
        const shift = dt * (2.3 + (i % 7) * 0.36);
        coords[i + 1] -= shift;
        coords[i + 4] -= shift;
        if (coords[i + 1] < 0) {
          coords[i + 1] += 5;
          coords[i + 4] += 5;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;
    },
  };
}

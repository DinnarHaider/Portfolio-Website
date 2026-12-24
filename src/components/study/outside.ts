import * as T from "three";
import { Studio, group, pi, texture, basic, glow, rng } from "./studio";
export function garden(s: Studio) {
  const g = group(s.root),
    rand = rng(444);
  const sky = new T.ShaderMaterial({
    uniforms: { high: { value: new T.Color() }, low: { value: new T.Color() } },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform vec3 high,low;void main(){
 gl_FragColor=vec4(mix(low,high,smoothstep(.36,.68,v.y)),1.);
 #include <colorspace_fragment>
 }`,
  });
  s.plane(g, sky, 0, 3, -20, 40, 28);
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
  const hills = [];
  for (let i = 0; i < 3; i++) {
    const shape = new T.Shape();
    shape.moveTo(-16, -6);
    for (let x = -16; x <= 16; x += 0.08)
      shape.lineTo(
        x,
        2.84 -
          0.48 * i +
          0.39 * Math.sin(x * 0.77 + i * 0.9) +
          0.14 * Math.cos(x * 2.1 + i) +
          rand() * 0.07,
      );
    shape.lineTo(16, -6);
    const mat = glow("#263c5b");
    s.mesh(g, new T.ShapeGeometry(shape), mat, 0, 0, -13 + i * 2);
    hills.push(mat);
  }
  const city = group(g, 0, 0, -7.9),
    lit = glow("#ffcd79");
  const buildings = [glow("#1e384a"), glow("#203852"), glow("#284765")];
  for (let i = 0; i < 72; i++) {
    const x = rand() * 12 - 6,
      h = 0.25 + rand() * 1.54,
      z = rand() * 0.9;
    s.box(city, buildings[i % 3], x, h / 2, z, 0.33, h, 0.35);
    for (let j = -1; j <= 1; j++)
      for (let y = 0.3; y < h - 0.1; y += 0.14)
        if (rand() > 0.73)
          s.plane(city, lit, x + 0.09 * j, y, z + 0.18, 0.05, 0.042);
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
  cloud.opacity = 0.26;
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
    coords[i + 4] = coords[i + 1] + 0.16;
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
      droplets.opacity = wet * 0.87;
      drops.material.opacity = wet * 0.31;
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

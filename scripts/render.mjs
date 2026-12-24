// Bake the exact live geometry into transparent stills for the static first paint.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";
import sharp from "sharp";
function stripTypeScriptTypes(text) {
  return ts.transpileModule(text, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ESNext,
    },
  }).outputText;
}
async function render() {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => console.log(m.text()));
    await page.route("http://render.local/**", (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: readFileSync(
          "node_modules/three/build/" + new URL(route.request().url()).pathname,
        ),
        headers: { "Access-Control-Allow-Origin": "*" },
      }),
    );
    await page.evaluate(async () => {
      window.exports = await import("http://render.local/three.module.js");
    });
    const script = ["geometry", "material"]
      .map((file) =>
        stripTypeScriptTypes(
          readFileSync("src/components/art/" + file + ".ts", "utf8"),
        )
          .replace(/import (.*?) from ['"]three['"];?/, "const $1=exports;")
          .replaceAll("export ", ""),
      )
      .join("\n");
    await page.addScriptTag({ content: script });
    for (let k = 0; k < 4; k++) {
      const data = await page.evaluate((index) => {
        const { WebGLRenderer, PerspectiveCamera, Mesh, Scene } =
          window.exports;
        const renderer = new WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(1800, 1800);
        const camera = new PerspectiveCamera(34, 1, 0.1, 100);
        camera.position.z = 11;
        const scene = new Scene();
        const mesh = new Mesh(sculpture("high"), paper(index));
        mesh.position.y = 0.14;
        scene.add(mesh);
        renderer.render(scene, camera);
        const uri = renderer.domElement.toDataURL("image/webp", 0.95);
        renderer.dispose();
        return uri;
      }, k);
      writeFileSync(
        "public/art/" + k + ".webp",
        Buffer.from(data.split(",")[1], "base64"),
      );
    }
  } finally {
    await browser.close();
  }
  await variants();
}
async function variants() {
  for (let i = 0; i < 4; i++)
    for (const w of [640, 800, 1080])
      await sharp("public/art/" + i + ".webp")
        .resize(w)
        .webp({ quality: 86 })
        .toFile("public/art/" + i + "-" + w + ".webp");
}
if (process.argv.includes("--resize")) await variants();
else await render();

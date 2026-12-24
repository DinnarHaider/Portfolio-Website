import { softwareRenderer } from "../Header";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { MathUtils, Mesh } from "three";
import { gsap } from "gsap";
import { site } from "@/config/site";
import { sculpture, type Tier } from "./geometry";
import { paper } from "./material";
type Props = {
  index: number;
  drag: RefObject<{ x: number; y: number; px: number; py: number }>;
  playing: boolean;
  onReady: (v: boolean) => void;
  onFail: () => void;
};
function Model({ index, drag, onReady, onFail, tier }: { tier: Tier } & Props) {
  const mesh = useRef<Mesh>(null!);
  const geo = useMemo(() => sculpture(tier), [tier]);
  const [material] = useState(() => paper(index));
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const clock = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (tier !== "low") return;
    const container = gl.domElement.closest(".stage");
    function wake() {
      invalidate();
    }
    const events = ["pointermove", "pointerleave", "keydown"];
    events.forEach((e) => container?.addEventListener(e, wake));
    return () => events.forEach((e) => container?.removeEventListener(e, wake));
  }, [gl, invalidate, tier]);
  useEffect(
    () => () => {
      geo.dispose();
      material.dispose();
    },
    [geo, material],
  );
  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener("webglcontextlost", onFail);
    return () => el.removeEventListener("webglcontextlost", onFail);
  }, [gl, onFail]);
  useEffect(() => {
    const t = gsap.to(material.uniforms.weights.value, {
      x: +(index === 0),
      y: +(index === 1),
      z: +(index === 2),
      w: +(index === 3),
      duration: 0.9,
      ease: "power3.inOut",
      onUpdate: () => invalidate(),
    });
    return () => {
      t.kill();
    };
  }, [index, material, invalidate]);
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady(true));
    return () => {
      cancelAnimationFrame(id);
      onReady(false);
    };
  }, [onReady]);
  useFrame(({ camera }, dt) => {
    const d = Math.min(0.06, dt);
    if (tier !== "low") clock.current += d;
    const r = mesh.current.rotation;
    r.y = MathUtils.damp(
      r.y,
      drag.current.x +
        0.29 * drag.current.px +
        0.13 * Math.sin(0.34 * clock.current),
      5,
      d,
    );
    r.x = MathUtils.damp(
      r.x,
      drag.current.y +
        0.23 * drag.current.py +
        0.07 * Math.sin(0.46 * clock.current),
      5,
      d,
    );
    if (
      tier === "low" &&
      Math.abs(r.y - drag.current.x - 0.29 * drag.current.px) +
        Math.abs(r.x - drag.current.y - 0.23 * drag.current.py) >
        0.003
    )
      invalidate();
    camera.position.z = 11 * Math.max(1, size.height / size.width);
  });
  return (
    <mesh
      geometry={geo}
      material={material}
      ref={mesh}
      position={[0, 0.14, 0]}
      frustumCulled={false}
    />
  );
}
function Budget() {
  const set = useThree((s) => s.setDpr);
  const samples = useRef({
    frames: 0,
    time: 0,
    ratio: Math.min(2, devicePixelRatio),
  });
  useFrame((_, dt) => {
    const s = samples.current;
    if (dt > 0.4) return;
    s.time += dt;
    if (++s.frames >= 55) {
      if (s.time > 1.55 && s.ratio > 0.75) {
        s.ratio = Math.max(0.75, s.ratio * 0.75);
        set(s.ratio);
      }
      s.frames = 0;
      s.time = 0;
    }
  });
  return null;
}
export default function Scene(props: Props) {
  const [tier] = useState<Tier>(() =>
    site.quality === "low" ||
    site.quality === "medium" ||
    site.quality === "high"
      ? site.quality
      : softwareRenderer || navigator.hardwareConcurrency <= 4
        ? "low"
        : navigator.hardwareConcurrency < 8
          ? "medium"
          : "high",
  );
  return (
    <Canvas
      className="render"
      camera={{ fov: 34, position: [0, 0, 11] }}
      dpr={[1, tier === "low" ? 1 : 2]}
      frameloop={
        props.playing ? (tier === "low" ? "demand" : "always") : "never"
      }
      gl={{ alpha: true, antialias: true }}
    >
      <Model {...props} tier={tier} />
      {tier !== "low" && <Budget />}
    </Canvas>
  );
}

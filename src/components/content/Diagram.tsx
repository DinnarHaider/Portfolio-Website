import { Canvas } from "@react-three/fiber";
import { OrbitControls, Center, Gltf } from "@react-three/drei";
export default function Diagram({ src }: { src?: string }) {
  return (
    <div style={{ height: 320 }}>
      <Canvas frameloop="demand" camera={{ position: [3, 3, 4] }}>
        <ambientLight intensity={1.4} />
        <directionalLight position={[1, 4, 2]} intensity={2} />
        <Center>
          {src ? (
            <Gltf src={src} />
          ) : (
            <mesh>
              <boxGeometry args={[2, 2, 2]} />
              <meshStandardMaterial color="#e57d51" />
            </mesh>
          )}
        </Center>
        <OrbitControls enablePan={false} enableZoom={false} />
      </Canvas>
    </div>
  );
}

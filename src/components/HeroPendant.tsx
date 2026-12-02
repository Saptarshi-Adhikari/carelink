import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const modelUrl = "/models/carelink-emergency-pendant.glb";

function PendantAsset({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(modelUrl);
  const fittedScene = useMemo(() => {
    const model = scene.clone(true);
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    model.position.sub(center);

    const fittedRoot = new THREE.Group();
    fittedRoot.add(model);
    fittedRoot.scale.setScalar(2.15 / (size.y || 1));
    return fittedRoot;
  }, [scene]);

  useEffect(() => onReady(), [onReady]);
  return <primitive object={fittedScene} dispose={null} />;
}

export default function HeroPendant({ onReady }: { onReady: () => void }) {
  const [autoRotate, setAutoRotate] = useState(() => typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.1], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.35} />
      <directionalLight position={[2.8, 3.6, 4.5]} intensity={2.15} />
      <directionalLight position={[-3, 0.8, -2.5]} intensity={0.72} />
      <Suspense fallback={null}>
        <PendantAsset onReady={onReady} />
      </Suspense>
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={autoRotate}
        autoRotateSpeed={0.42}
        minPolarAngle={Math.PI * 0.29}
        maxPolarAngle={Math.PI * 0.71}
        onStart={() => setAutoRotate(false)}
      />
    </Canvas>
  );
}

useGLTF.preload(modelUrl);

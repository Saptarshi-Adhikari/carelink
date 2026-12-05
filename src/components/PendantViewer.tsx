import { Canvas, ThreeEvent, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Activity, ArrowDown, ArrowLeft, Box, Cuboid, Rotate3D, ScanLine, Volume2 } from "lucide-react";
import * as THREE from "three";
import { parts, type PendantPart } from "../data";
import WearableRig from "./wearable/WearableRig";
import ExperienceTransition, { type TransitionDirection } from "./wearable/ExperienceTransition";
import PartsTransition, { type PartsTransitionDirection } from "./wearable/PartsTransition";
import { WEARABLE_CONFIG } from "./wearable/wearableConfig";

type ExperienceStage = "wearable" | "device" | "parts";
type Viewpoint = "front" | "side" | "back" | "top";
type LibraryPart = { c: number[]; p: number[]; i: number[] };
type LibraryModel = { size: number[]; parts: LibraryPart[] };
type PartLibrary = Record<string, LibraryModel>;

const shellBinary = "/models/carelink-shell.bin";
const shellTexture = "/models/carelink-texture.jpg";
const partLibrary = "/models/carelink-parts.json";
const vertices = 206179;
const indices = 1030314;

let cachedPendantGeometry: THREE.BufferGeometry | null = null;
let pendingPendantGeometry: Promise<THREE.BufferGeometry> | null = null;

function loadPendantGeometry(): Promise<THREE.BufferGeometry> {
  if (cachedPendantGeometry) return Promise.resolve(cachedPendantGeometry);
  if (pendingPendantGeometry) return pendingPendantGeometry;

  pendingPendantGeometry = fetch(shellBinary)
    .then((response) => {
      if (!response.ok) throw new Error("Pendant scan unavailable");
      return response.arrayBuffer();
    })
    .then((buffer) => {
      const sourcePositions = new Int16Array(buffer, 4121256, vertices * 3);
      const sourceUvs = new Uint16Array(buffer, 5358330, vertices * 2);
      const sourceNormals = new Int8Array(buffer, 6183046, vertices * 3);
      const positions = new Float32Array(vertices * 3);
      const uvs = new Float32Array(vertices * 2);
      const normals = new Float32Array(vertices * 3);

      for (let index = 0; index < sourcePositions.length; index += 1) {
        positions[index] = (sourcePositions[index] / 32767) * 0.96;
        normals[index] = sourceNormals[index] / 127;
      }
      for (let index = 0; index < sourceUvs.length; index += 1) {
        uvs[index] = sourceUvs[index] / 65535;
      }

      const modelGeometry = new THREE.BufferGeometry();
      modelGeometry.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer, 0, indices), 1));
      modelGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      modelGeometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
      modelGeometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      modelGeometry.computeBoundingSphere();
      cachedPendantGeometry = modelGeometry;
      return modelGeometry;
    })
    .catch((error) => {
      pendingPendantGeometry = null;
      throw error;
    });

  return pendingPendantGeometry;
}

function usePendantGeometry() {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(() => cachedPendantGeometry);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (cachedPendantGeometry) {
      setGeometry(cachedPendantGeometry);
      return;
    }
    let alive = true;
    void loadPendantGeometry()
      .then((modelGeometry) => {
        if (alive) setGeometry(modelGeometry);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });

    return () => {
      alive = false;
    };
  }, []);

  return { geometry, failed };
}

function ScanMesh({ wireframe, onSelect, onStatus }: { wireframe: boolean; onSelect: (id: string) => void; onStatus: (ready: boolean, failed: boolean) => void }) {
  const { geometry, failed } = usePendantGeometry();
  const texture = useLoader(THREE.TextureLoader, shellTexture);
  const { gl } = useThree();

  useEffect(() => onStatus(Boolean(geometry), failed), [failed, geometry, onStatus]);

  useEffect(() => {
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
  }, [gl, texture]);

  const handleSelect = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect("loop");
  };

  if (!geometry) {
    if (failed) return <FallbackPendant onSelect={onSelect} />;
    return (
      <Html center>
        <div className="model-loading" role="status"><span className="loader-ring" />Loading scan</div>
      </Html>
    );
  }

  return (
    <mesh geometry={geometry} onClick={handleSelect} castShadow receiveShadow>
      <meshStandardMaterial map={texture} roughness={0.52} metalness={0.08} wireframe={wireframe} side={THREE.DoubleSide} />
    </mesh>
  );
}

function FallbackPendant({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <group onClick={(event) => { event.stopPropagation(); onSelect("loop"); }}>
      <RoundedBox args={[1.32, 1.7, 0.38]} radius={0.25} smoothness={5} castShadow>
        <meshStandardMaterial color="#e8eee6" roughness={0.42} metalness={0.08} />
      </RoundedBox>
      <mesh position={[0, 0.05, 0.205]}>
        <circleGeometry args={[0.36, 48]} />
        <meshStandardMaterial color="#df6657" roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.42, 0.206]}>
        <planeGeometry args={[0.55, 0.17]} />
        <meshBasicMaterial color="#b7d4c9" />
      </mesh>
    </group>
  );
}

function ShellGhost({ onSelect }: { onSelect: (id: string) => void }) {
  const { geometry, failed } = usePendantGeometry();
  const texture = useLoader(THREE.TextureLoader, shellTexture);
  const { gl } = useThree();
  useEffect(() => {
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
  }, [gl, texture]);

  if (!geometry) return failed ? null : null;
  return (
    <mesh geometry={geometry} onClick={(event) => { event.stopPropagation(); onSelect("loop"); }}>
      <meshStandardMaterial map={texture} roughness={0.62} metalness={0.02} transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function LibraryShapes({ model, color, highlight }: { model: LibraryModel; color: string; highlight: boolean }) {
  const geometries = useMemo(
    () => model.parts.map((part) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(part.p, 3));
      geometry.setIndex(part.i);
      geometry.computeVertexNormals();
      return geometry;
    }),
    [model],
  );

  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);

  return (
    <group>
      {model.parts.map((part, index) => {
        const base = new THREE.Color(part.c[0] ?? 0.8, part.c[1] ?? 0.8, part.c[2] ?? 0.8).convertSRGBToLinear();
        const partColor = highlight ? new THREE.Color("#fff0cf") : base;
        return (
          <mesh key={`${index}-${part.p.length}`} geometry={geometries[index]} castShadow receiveShadow>
            <meshStandardMaterial color={partColor} roughness={0.55} metalness={0.16} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      <mesh scale={1.02}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

const layout: Record<string, { position: [number, number, number]; spread: number }> = {
  sos: { position: [0, -0.45, 0.17], spread: 1.35 },
  oled: { position: [0, 0.2, 0.1], spread: 0.75 },
  esp32: { position: [0, 0.12, 0.05], spread: 0.4 },
  max: { position: [0, -0.22, 0], spread: 0.1 },
  mpu: { position: [0.3, 0.5, 0], spread: 0.1 },
  speaker: { position: [-0.33, 0.55, -0.06], spread: -0.2 },
  battery: { position: [0, -0.05, -0.14], spread: -0.55 },
  usbc: { position: [0, -0.93, -0.28], spread: -1.0 },
};

function PartStandIn({ part, position, selected }: { part: PendantPart; position: [number, number, number]; selected: boolean }) {
  if (part.id === "speaker") {
    return <mesh position={position} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[0.13, 0.13, 0.06, 32]} /><meshStandardMaterial color={selected ? "#fff0cf" : part.color} metalness={0.22} roughness={0.5} /></mesh>;
  }
  return (
    <RoundedBox position={position} args={part.id === "sos" ? [0.42, 0.16, 0.12] : [part.id === "battery" ? 0.8 : 0.58, part.id === "battery" ? 0.58 : 0.34, 0.1]} radius={part.id === "sos" ? 0.08 : 0.045} smoothness={3} castShadow receiveShadow>
      <meshStandardMaterial color={selected ? "#fff0cf" : part.color} roughness={0.48} metalness={part.id === "battery" ? 0.08 : 0.2} />
    </RoundedBox>
  );
}

function AnimatedPartGroup({
  index,
  targetPosition,
  partsProgressRef,
  onClick,
  children,
}: {
  index: number;
  targetPosition: [number, number, number];
  partsProgressRef: RefObject<number>;
  onClick: (event: ThreeEvent<MouseEvent>) => void;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const raw = partsProgressRef.current;
    const stagger = Math.min(0.28, index * 0.035);
    const localT = THREE.MathUtils.clamp((raw - stagger) / (1 - stagger), 0, 1);
    const eased = localT * localT * (3 - 2 * localT);
    group.position.set(
      targetPosition[0] * eased,
      targetPosition[1] * eased,
      targetPosition[2] * eased,
    );
    group.scale.setScalar(0.7 + 0.3 * eased);
  });

  return (
    <group
      ref={groupRef}
      onClick={onClick}
      onPointerOver={() => { document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}
    >
      {children}
    </group>
  );
}

function ExplodedParts({
  spread,
  selected,
  library,
  partsProgressRef,
  onSelect,
}: {
  spread: number;
  selected: string | null;
  library: PartLibrary | null;
  partsProgressRef: RefObject<number>;
  onSelect: (id: string) => void;
}) {
  return (
    <group>
      <ShellGhost onSelect={onSelect} />
      {parts.filter((part) => part.id !== "loop").map((part, index) => {
        const item = layout[part.id];
        const position: [number, number, number] = [item.position[0], item.position[1], item.position[2] + item.spread * spread];
        const handleClick = (event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onSelect(part.id);
        };
        const model = library?.[part.id];
        const fit: Record<string, number> = { esp32: 0.85, oled: 0.8, speaker: 0.3, mpu: 0.24 };
        const scale = model ? (fit[part.id] ?? 0.7) / Math.max(model.size[0] || 1, model.size[1] || 1) : 1;

        return (
          <AnimatedPartGroup
            key={part.id}
            index={index}
            targetPosition={position}
            partsProgressRef={partsProgressRef}
            onClick={handleClick}
          >
            {model ? (
              <group scale={scale}>
                <LibraryShapes model={model} color={part.color} highlight={selected === part.id} />
              </group>
            ) : part.id === "usbc" ? (
              <mesh castShadow receiveShadow><boxGeometry args={[0.2, 0.06, 0.1]} /><meshStandardMaterial color={part.color} metalness={0.5} roughness={0.35} /></mesh>
            ) : (
              <PartStandIn part={part} position={[0, 0, 0]} selected={selected === part.id} />
            )}
            <mesh position={[0, 0, 0]} visible={false}><sphereGeometry args={[0.42, 12, 12]} /><meshBasicMaterial transparent opacity={0} /></mesh>
          </AnimatedPartGroup>
        );
      })}
    </group>
  );
}

function KeyLight() {
  return (
    <>
      <ambientLight intensity={0.95} />
      <hemisphereLight args={["#fbfaf5", "#8ba89c", 0.95]} />
      <directionalLight position={[2.8, 3.8, 4.2]} intensity={2.15} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <directionalLight position={[-3.5, 1.4, -2.5]} intensity={1.15} color="#c7dfd5" />
      <directionalLight position={[0.5, 2.4, -3.5]} intensity={0.75} color="#f2eee4" />
      <pointLight position={[0, 1.8, 2.2]} intensity={0.4} color="#fff3dc" />
    </>
  );
}

function StageControls({
  controlsRef,
  view,
  stage,
  isTransitioning,
}: {
  controlsRef: RefObject<OrbitControlsImpl | null>;
  view: Viewpoint;
  stage: ExperienceStage;
  isTransitioning: boolean;
}) {
  const { camera } = useThree();
  useEffect(() => {
    if (!controlsRef.current || isTransitioning) return;
    if (stage === "wearable") {
      camera.up.set(0, 1, 0);
      camera.position.set(...WEARABLE_CONFIG.camera.wearable.position);
      controlsRef.current.target.set(...WEARABLE_CONFIG.camera.wearable.target);
      controlsRef.current.update();
      return;
    }
    const directions: Record<Viewpoint, [number, number, number]> = {
      front: [0, 0, 3.8],
      side: [3.7, 0.2, 0.55],
      back: [0, 0, -3.8],
      top: [0.1, 3.8, 0.25],
    };
    camera.up.set(0, view === "top" ? 0 : 1, view === "top" ? 1 : 0);
    camera.position.set(...directions[view]);
    controlsRef.current.target.set(...WEARABLE_CONFIG.camera.device.target);
    controlsRef.current.update();
  }, [camera, controlsRef, isTransitioning, stage, view]);

  return null;
}

const hotspots = [
  { id: "loop", label: "Wearable shell", position: [0, 0.88, 0] as [number, number, number] },
  { id: "oled", label: "OLED display", position: [0, 0.2, 0.3] as [number, number, number] },
  { id: "sos", label: "Manual SOS", position: [0, -0.45, 0.3] as [number, number, number] },
  { id: "speaker", label: "Audio prompts", position: [0.52, 0.1, 0.05] as [number, number, number] },
];

function HotspotLayer({ onSelect, selectedId }: { onSelect: (id: string) => void; selectedId: string | null }) {
  return (
    <group>
      {hotspots.map((point) => (
        <Html key={point.id} position={point.position} center distanceFactor={4} zIndexRange={[5, 0]} occlude>
          <button
            className={`model-hotspot ${selectedId === point.id ? "is-selected" : ""}`}
            onClick={(event) => { event.stopPropagation(); onSelect(point.id); }}
            onPointerDown={(event) => event.stopPropagation()}
            aria-label={`Explore ${point.label}`}
            aria-pressed={selectedId === point.id}
            title={point.label}
          ><span>+</span><small>{point.label}</small></button>
        </Html>
      ))}
    </group>
  );
}

export default function PendantViewer() {
  const [stage, setStage] = useState<ExperienceStage>("wearable");
  const [transitionDirection, setTransitionDirection] = useState<TransitionDirection>("idle");
  const [partsTransitionDirection, setPartsTransitionDirection] = useState<PartsTransitionDirection>("idle");
  const [view, setView] = useState<Viewpoint>("front");
  const [autoRotate, setAutoRotate] = useState(() => typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [wireframe, setWireframe] = useState(false);
  const [spread, setSpread] = useState(0.72);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [library, setLibrary] = useState<PartLibrary | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const wearableRigRef = useRef<THREE.Group | null>(null);
  const pendantGroupRef = useRef<THREE.Group | null>(null);
  const wearableGroupRef = useRef<THREE.Group | null>(null);
  const pendingSelectionRef = useRef<string | null>(null);
  const pendingWearableReturnRef = useRef(false);
  const partsProgressRef = useRef(0);
  const isTransitioning = transitionDirection !== "idle" || partsTransitionDirection !== "idle";

  const setPendantGroupRef = useCallback((node: THREE.Group | null) => {
    pendantGroupRef.current = node;
    if (node && transitionDirection === "idle" && stage !== "parts") {
      const isWearable = stage === "wearable";
      if (isWearable) {
        node.position.set(...WEARABLE_CONFIG.pendant.position);
      } else {
        node.position.set(0, 0, 0);
      }
      node.rotation.set(
        isWearable ? WEARABLE_CONFIG.pendant.rotation[0] : 0,
        isWearable ? WEARABLE_CONFIG.pendant.rotation[1] : 0,
        isWearable ? WEARABLE_CONFIG.pendant.rotation[2] : 0,
      );
      node.scale.setScalar(
        isWearable ? WEARABLE_CONFIG.pendant.wearableScale : WEARABLE_CONFIG.pendant.deviceScale,
      );
    }
  }, [stage, transitionDirection]);
  const selectedPart = parts.find((part) => part.id === selectedId) ?? null;
  const onModelStatus = useCallback((ready: boolean, failed: boolean) => { setModelReady(ready); setModelFailed(failed); }, []);

  useEffect(() => {
    let alive = true;
    void fetch(partLibrary)
      .then((response) => {
        if (!response.ok) throw new Error("Part library unavailable");
        return response.json() as Promise<PartLibrary>;
      })
      .then((value) => { if (alive) setLibrary(value); })
      .catch(() => { if (alive) setLibrary(null); });
    return () => { alive = false; };
  }, []);

  const enterDeviceStage = useCallback(() => {
    if (isTransitioning || stage === "device") return;
    setSelectedId(null);
    setAutoRotate(false);
    setTransitionDirection("to-device");
  }, [isTransitioning, stage]);

  const enterPartsStage = useCallback(() => {
    if (isTransitioning || stage === "parts") return;
    setAutoRotate(false);
    setWireframe(false);
    partsProgressRef.current = 0;
    setStage("parts");
    setPartsTransitionDirection("to-parts");
  }, [isTransitioning, stage]);

  const exitPartsStage = useCallback(() => {
    if (isTransitioning || stage !== "parts") return;
    setAutoRotate(false);
    setSelectedId(null);
    setPartsTransitionDirection("to-device");
  }, [isTransitioning, stage]);

  const enterWearableStage = useCallback(() => {
    if (isTransitioning || stage === "wearable") return;
    pendingSelectionRef.current = null;
    setSelectedId(null);
    setWireframe(false);
    setAutoRotate(false);
    if (stage === "parts") {
      pendingWearableReturnRef.current = true;
      setPartsTransitionDirection("to-device");
      return;
    }
    setTransitionDirection("to-wearable");
  }, [isTransitioning, stage]);

  const handlePartsTransitionComplete = useCallback((target: "device" | "parts") => {
    setPartsTransitionDirection("idle");
    setStage(target);
    if (target === "device" && pendingWearableReturnRef.current) {
      pendingWearableReturnRef.current = false;
      setTransitionDirection("to-wearable");
    }
  }, []);

  const handleTransitionComplete = useCallback((target: "wearable" | "device") => {
    setTransitionDirection("idle");
    const pendingId = pendingSelectionRef.current;
    pendingSelectionRef.current = null;

    if (target === "device" && pendingId) {
      const part = parts.find((item) => item.id === pendingId);
      setSelectedId(pendingId);
      if (part?.group === "inside") {
        partsProgressRef.current = 0;
        setStage("parts");
        setPartsTransitionDirection("to-parts");
      } else {
        setStage("device");
        setView("front");
      }
      return;
    }

    setStage(target);
    if (target === "device") setView("front");
  }, []);

  const handleSelect = useCallback((id: string) => {
    if (isTransitioning) return;
    if (stage === "wearable") {
      pendingSelectionRef.current = id;
      enterDeviceStage();
      return;
    }
    setAutoRotate(false);
    if (stage === "parts") {
      setSelectedId((prev) => (prev === id ? null : id));
      return;
    }
    setSelectedId((prev) => (prev === id ? null : id));
    const part = parts.find((item) => item.id === id);
    if (part?.group === "inside") {
      partsProgressRef.current = 0;
      setStage("parts");
      setPartsTransitionDirection("to-parts");
    }
  }, [enterDeviceStage, isTransitioning, stage]);

  const navigateToStage = useCallback((target: ExperienceStage) => {
    if (isTransitioning || target === stage) return;
    if (target === "wearable") {
      enterWearableStage();
      return;
    }
    if (target === "device") {
      if (stage === "wearable") {
        enterDeviceStage();
      } else {
        exitPartsStage();
      }
      return;
    }
    // target === "parts"
    if (stage === "wearable") {
      pendingSelectionRef.current = "esp32";
      enterDeviceStage();
    } else {
      enterPartsStage();
    }
  }, [enterDeviceStage, enterPartsStage, enterWearableStage, exitPartsStage, isTransitioning, stage]);

  const goToView = (next: Viewpoint) => {
    if (isTransitioning) return;
    setView(next);
    setAutoRotate(false);
  };

  const toggleMode = (next: "device" | "parts") => {
    if (isTransitioning || next === stage) return;
    setSelectedId(null);
    if (next === "parts") {
      enterPartsStage();
    } else {
      exitPartsStage();
    }
  };

  const controls = [
    { key: "front" as const, label: "Front" },
    { key: "side" as const, label: "Side" },
    { key: "back" as const, label: "Back" },
    { key: "top" as const, label: "Top" },
  ];

  return (
    <section className="explorer-section" id="explore" aria-labelledby="explorer-title">
      <div className="section-heading explorer-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> A closer look</p>
          <h2 id="explorer-title">Small by design.<br /><em>Thoughtful by nature.</em></h2>
        </div>
        <p className="section-intro">A little piece of care you can hold onto. Drag to turn the pendant, or explore the parts inside.</p>
      </div>

      <div className="explorer-shell">
        <div className="explorer-main">
          <div className="viewer-topline">
            <span className="model-label"><span className="live-pulse" /> CARELINK / DEVICE 01</span>
            <div className="stage-nav" role="navigation" aria-label="Product experience stages">
              <button type="button" className={`stage-pill ${stage === "wearable" ? "is-active" : ""}`} onClick={() => navigateToStage("wearable")} disabled={isTransitioning} aria-current={stage === "wearable" ? "step" : undefined}>01 — WEARABLE</button>
              <button type="button" className={`stage-pill ${stage === "device" ? "is-active" : ""}`} onClick={() => navigateToStage("device")} disabled={isTransitioning} aria-current={stage === "device" ? "step" : undefined}>02 — DEVICE</button>
              <button type="button" className={`stage-pill ${stage === "parts" ? "is-active" : ""}`} onClick={() => navigateToStage("parts")} disabled={isTransitioning} aria-current={stage === "parts" ? "step" : undefined}>03 — INSIDE</button>
            </div>
            <span className="scan-tag"><ScanLine size={13} /> SUPPLIED 3D SCAN</span>
          </div>
          <div className="viewer-stage" aria-label="Interactive three-dimensional CareLink pendant model">
            <div className="stage-halo" />
            <Canvas shadows dpr={[1, 1.5]} camera={{ position: WEARABLE_CONFIG.camera.wearable.position, fov: 35 }} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); }}>
              <KeyLight />
              <Suspense fallback={null}>
                {stage !== "parts" ? (
                  <WearableRig
                    wearableRigRef={wearableRigRef}
                    wearableGroupRef={wearableGroupRef}
                    setPendantGroupRef={setPendantGroupRef}
                    pendantGroupRef={pendantGroupRef}
                    showWearable={stage === "wearable" || isTransitioning}
                    showPendant={true}
                    interactive={!isTransitioning}
                    physicsActive={stage === "wearable" && !isTransitioning}
                    onExplorePendant={enterDeviceStage}
                  >
                    <ScanMesh wireframe={wireframe} onSelect={handleSelect} onStatus={onModelStatus} />
                  </WearableRig>
                ) : (
                  <ExplodedParts spread={spread} selected={selectedId} library={library} partsProgressRef={partsProgressRef} onSelect={handleSelect} />
                )}
              </Suspense>
              {stage === "device" && !isTransitioning && <HotspotLayer onSelect={handleSelect} selectedId={selectedId} />}
              <OrbitControls
                ref={controlsRef}
                enabled={!isTransitioning}
                enableDamping
                dampingFactor={0.065}
                minDistance={stage === "wearable" ? 2.1 : 1.7}
                maxDistance={7}
                autoRotate={autoRotate && !selectedId && stage !== "wearable" && !isTransitioning}
                autoRotateSpeed={1.15}
                onStart={() => setAutoRotate(false)}
              />
              <StageControls controlsRef={controlsRef} view={view} stage={stage} isTransitioning={isTransitioning} />
              <ExperienceTransition
                direction={transitionDirection}
                stage={stage}
                pendantGroupRef={pendantGroupRef}
                wearableGroupRef={wearableGroupRef}
                controlsRef={controlsRef}
                onComplete={handleTransitionComplete}
              />
              <PartsTransition
                direction={partsTransitionDirection}
                partsProgressRef={partsProgressRef}
                controlsRef={controlsRef}
                onComplete={handlePartsTransitionComplete}
              />
            </Canvas>
            {stage === "wearable" && !isTransitioning && (
              <div className="wearable-intro">
                <span className="overline">01 — THE WEARABLE</span>
                <h3>Designed to stay close.</h3>
                <p>A wearable companion designed around safety, accessibility and everyday reassurance.</p>
                <button type="button" className="wearable-explore-btn" onClick={enterDeviceStage}>
                  Explore the CareLink pendant ↗
                </button>
              </div>
            )}
            {stage === "device" && !isTransitioning && !selectedId && (
              <div className="wearable-intro inside-intro">
                <span className="overline">02 — THE DEVICE</span>
                <h3>Meet CareLink.</h3>
                <p>A compact wearable designed to keep essential support within reach.</p>
              </div>
            )}
            {stage === "parts" && !isTransitioning && (
              <div className="wearable-intro inside-intro">
                <span className="overline">03 — INSIDE THE CARELINK PENDANT</span>
                <h3>Every component has a purpose.</h3>
                <p>Explore the internal technology behind the CareLink wearable.</p>
              </div>
            )}
            <div className="viewer-note"><Box size={14} /><span>{modelReady ? "Prototype scan loaded" : modelFailed ? "Illustrative 3D view" : "Preparing the supplied scan"}</span></div>
            <div className="model-dimensions"><strong>60 × 40 × 18</strong><span>mm · indicative</span></div>
          </div>
          <div className="viewer-controls" aria-label="3D model controls">
            {stage === "wearable" ? (
              <div className="viewer-actions">
                <button type="button" className="control-pill is-active" onClick={enterDeviceStage} disabled={isTransitioning}>
                  Explore device ↗
                </button>
              </div>
            ) : (
              <>
                <div className="view-buttons" role="group" aria-label="Choose model viewpoint">
                  {controls.map((item) => <button key={item.key} className={view === item.key ? "is-active" : ""} onClick={() => goToView(item.key)} aria-pressed={view === item.key} disabled={isTransitioning}>{item.label}</button>)}
                </div>
                <div className="viewer-actions">
                  <button type="button" className="control-pill" onClick={enterWearableStage} disabled={isTransitioning}>
                    <ArrowLeft size={15} /> Back to wearable
                  </button>
                  <button className={autoRotate ? "control-pill is-active" : "control-pill"} onClick={() => { setAutoRotate((value) => !value); setSelectedId(null); }} aria-pressed={autoRotate} disabled={isTransitioning}><Rotate3D size={15} /> Auto</button>
                  {stage === "device" && (
                    <>
                      <button className={wireframe ? "control-pill is-active" : "control-pill"} onClick={() => setWireframe((value) => !value)} aria-pressed={wireframe} disabled={isTransitioning}><Cuboid size={15} /> Wireframe</button>
                      <button type="button" className="control-pill is-active" onClick={() => toggleMode("parts")} disabled={isTransitioning}><Box size={15} /> Explore internal components</button>
                    </>
                  )}
                  {stage === "parts" && (
                    <>
                      <button type="button" className="control-pill" onClick={() => toggleMode("device")} disabled={isTransitioning}><Activity size={15} /> Assemble device</button>
                      <label className="explode-control"><ArrowDown size={14} /><span>Explode</span><input type="range" min="0" max="1" step="0.01" value={spread} onChange={(event) => setSpread(Number(event.target.value))} aria-label="Explode distance" disabled={isTransitioning} /><small className="explode-pct">{Math.round(spread * 100)}%</small></label>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <aside className="explorer-aside" aria-label="Pendant component guide">
          <div className="mode-switch" role="group" aria-label="Model view">
            <button onClick={() => toggleMode("device")} aria-pressed={stage === "device"} disabled={isTransitioning}><Activity size={15} /> Assembled</button>
            <button onClick={() => toggleMode("parts")} aria-pressed={stage === "parts"} disabled={isTransitioning}><Box size={15} /> Parts</button>
          </div>
          <div className="part-title">
            <span className="overline">COMPONENT GUIDE</span>
            <span className="part-count">{String(parts.length).padStart(2, "0")} PARTS</span>
          </div>
          <div className="part-list" role="listbox" aria-label="Select a pendant component">
            {parts.map((part) => (
              <button className={`part-row ${selectedId === part.id ? "is-active" : ""}`} key={part.id} onClick={() => handleSelect(part.id)} role="option" aria-selected={selectedId === part.id}>
                <span className="part-swatch" style={{ "--part-color": part.color } as CSSProperties} />
                <span className="part-row-copy"><strong>{part.name}</strong><small>{part.group === "outside" ? "On the outside" : "Inside the housing"}</small></span>
                <span className="part-chevron">↗</span>
              </button>
            ))}
          </div>
          <div className="part-detail" aria-live="polite">
            <div className="detail-accent" style={{ "--part-color": selectedPart?.color ?? "#df6657" } as CSSProperties} />
            <span className="overline">{selectedPart ? selectedPart.short : "MADE TO BE UNDERSTOOD"}</span>
            <h3>{selectedPart?.name ?? "Care, made tangible."}</h3>
            <p>{selectedPart?.detail ?? "Choose a part on the list or the model. We believe the technology that looks after us should be simple to understand."}</p>
            <small className="model-footnote">{selectedPart?.note ?? "Prototype geometry and component layout are illustrative."}</small>
          </div>
          <div className="accessibility-callout"><Volume2 size={17} /><p><strong>Designed around voice.</strong> Clear prompts and familiar language help care stay within reach.</p></div>
        </aside>
      </div>
      <p className="viewer-disclaimer"><ScanLine size={13} /> The assembled view uses the supplied scan. Selected breakout parts use library geometry; scale and layout are illustrative, not manufacturing specifications.</p>
    </section>
  );
}

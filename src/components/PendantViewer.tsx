import { Canvas, ThreeEvent, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox, useGLTF } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Activity, ArrowDown, ArrowLeft, Box, Cuboid, Rotate3D, ScanLine, Volume2 } from "lucide-react";
import * as THREE from "three";
import { parts } from "../data";
import { useLanguage } from "../context/LanguageContext";
import { useReducedMotion } from "../hooks/useReducedMotion";
import WearableRig from "./wearable/WearableRig";
import ExperienceTransition, { type TransitionDirection } from "./wearable/ExperienceTransition";
import PartsTransition, { type PartsTransitionDirection } from "./wearable/PartsTransition";
import GLBPart from "./wearable/GLBPart";
import { PART_ASSET_REGISTRY } from "./wearable/partAssetRegistry";
import { WEARABLE_CONFIG } from "./wearable/wearableConfig";

type ExperienceStage = "wearable" | "device" | "parts";
type Viewpoint = "front" | "side" | "back" | "top";
const shellBinary = "/models/carelink-shell.bin";
const shellTexture = "/models/carelink-texture.jpg";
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



function ExplodedParts({
  spread,
  selected,
  partsProgressRef,
  onSelect,
}: {
  spread: number;
  selected: string | null;
  partsProgressRef: RefObject<number>;
  onSelect: (id: string) => void;
}) {
  return (
    <Suspense
      fallback={
        <Html center>
          <div className="model-loading" role="status"><span className="loader-ring" />Loading hardware models</div>
        </Html>
      }
    >
      <group>
        {PART_ASSET_REGISTRY.map((asset, index) => (
          <GLBPart
            key={asset.id}
            asset={asset}
            index={index}
            spread={spread}
            selected={selected !== null && asset.selectionIds.includes(selected)}
            hasSelection={selected !== null}
            partsProgressRef={partsProgressRef}
            onSelect={onSelect}
          />
        ))}
      </group>
    </Suspense>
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
  const reducedMotion = useReducedMotion();
  const animatingRef = useRef(false);
  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());

  useEffect(() => {
    if (!controlsRef.current || isTransitioning) return;
    if (stage === "wearable") {
      camera.up.set(0, 1, 0);
      targetPosRef.current.set(...WEARABLE_CONFIG.camera.wearable.position);
      targetLookRef.current.set(...WEARABLE_CONFIG.camera.wearable.target);
    } else {
      const directions: Record<Viewpoint, [number, number, number]> = {
        front: [0, 0, 3.8],
        side: [3.7, 0.2, 0.55],
        back: [0, 0, -3.8],
        top: [0.1, 3.8, 0.25],
      };
      camera.up.set(0, view === "top" ? 0 : 1, view === "top" ? 1 : 0);
      targetPosRef.current.set(...directions[view]);
      targetLookRef.current.set(...WEARABLE_CONFIG.camera.device.target);
    }

    if (reducedMotion) {
      camera.position.copy(targetPosRef.current);
      controlsRef.current.target.copy(targetLookRef.current);
      controlsRef.current.update();
      animatingRef.current = false;
    } else {
      animatingRef.current = true;
    }
  }, [camera, controlsRef, isTransitioning, reducedMotion, stage, view]);

  useFrame((_, delta) => {
    if (!animatingRef.current || isTransitioning || !controlsRef.current) return;
    const alpha = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    camera.position.lerp(targetPosRef.current, alpha);
    controlsRef.current.target.lerp(targetLookRef.current, alpha);
    controlsRef.current.update();
    if (camera.position.distanceTo(targetPosRef.current) < 0.015) {
      camera.position.copy(targetPosRef.current);
      controlsRef.current.target.copy(targetLookRef.current);
      controlsRef.current.update();
      animatingRef.current = false;
    }
  });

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
  const { t } = useLanguage();
  const [stage, setStage] = useState<ExperienceStage>("wearable");
  const [transitionDirection, setTransitionDirection] = useState<TransitionDirection>("idle");
  const [partsTransitionDirection, setPartsTransitionDirection] = useState<PartsTransitionDirection>("idle");
  const [view, setView] = useState<Viewpoint>("front");
  const [autoRotate, setAutoRotate] = useState(() => typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [wireframe, setWireframe] = useState(false);
  const [spread, setSpread] = useState(0.72);
  const [selectedId, setSelectedId] = useState<string | null>(null);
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
    if (stage !== "device") return undefined;
    const preload = () => {
      for (const asset of PART_ASSET_REGISTRY) {
        useGLTF.preload(asset.url);
      }
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(preload, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = globalThis.setTimeout(preload, 300);
    return () => globalThis.clearTimeout(timer);
  }, [stage]);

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

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && selectedId) {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId]);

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
              <button type="button" className={`stage-pill ${stage === "wearable" ? "is-active" : ""}`} onClick={() => navigateToStage("wearable")} disabled={isTransitioning} aria-current={stage === "wearable" ? "step" : undefined}>{t.stageWearable}</button>
              <button type="button" className={`stage-pill ${stage === "device" ? "is-active" : ""}`} onClick={() => navigateToStage("device")} disabled={isTransitioning} aria-current={stage === "device" ? "step" : undefined}>{t.stageDevice}</button>
              <button type="button" className={`stage-pill ${stage === "parts" ? "is-active" : ""}`} onClick={() => navigateToStage("parts")} disabled={isTransitioning} aria-current={stage === "parts" ? "step" : undefined}>{t.stageInside}</button>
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
                  <ExplodedParts spread={spread} selected={selectedId} partsProgressRef={partsProgressRef} onSelect={handleSelect} />
                )}
              </Suspense>
              {stage === "device" && !isTransitioning && <HotspotLayer onSelect={handleSelect} selectedId={selectedId} />}
              <OrbitControls
                ref={controlsRef}
                enabled={!isTransitioning}
                enablePan={false}
                enableDamping
                dampingFactor={0.065}
                minDistance={stage === "wearable" ? 2.1 : 1.7}
                maxDistance={7}
                minPolarAngle={Math.PI * 0.12}
                maxPolarAngle={Math.PI * 0.88}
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
            {parts.map((part) => {
              const isSensorGroup = part.id === "esp32" || part.id === "max";
              const isSelected =
                selectedId === part.id ||
                (isSensorGroup && (selectedId === "esp32" || selectedId === "max"));
              return (
                <button className={`part-row ${isSelected ? "is-active" : ""}`} key={part.id} onClick={() => handleSelect(part.id)} role="option" aria-selected={isSelected}>
                  <span className="part-swatch" style={{ "--part-color": part.color } as CSSProperties} />
                  <span className="part-row-copy"><strong>{part.name}</strong><small>{part.group === "outside" ? "On the outside" : "Inside the housing"}</small></span>
                  <span className="part-chevron">↗</span>
                </button>
              );
            })}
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

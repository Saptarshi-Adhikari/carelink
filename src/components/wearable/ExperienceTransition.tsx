import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { WEARABLE_CONFIG } from "./wearableConfig";

export type TransitionDirection = "idle" | "to-device" | "to-wearable";

export interface ExperienceTransitionProps {
  direction: TransitionDirection;
  stage: "wearable" | "device" | "parts";
  pendantGroupRef: RefObject<THREE.Group | null>;
  wearableGroupRef: RefObject<THREE.Group | null>;
  controlsRef: RefObject<OrbitControlsImpl | null>;
  onComplete: (target: "wearable" | "device") => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const wearablePos = new THREE.Vector3(...WEARABLE_CONFIG.pendant.position);
const devicePos = new THREE.Vector3(0, 0, 0);
const wearableCamPos = new THREE.Vector3(...WEARABLE_CONFIG.camera.wearable.position);
const deviceCamPos = new THREE.Vector3(...WEARABLE_CONFIG.camera.device.position);
const wearableTarget = new THREE.Vector3(...WEARABLE_CONFIG.camera.wearable.target);
const deviceTarget = new THREE.Vector3(...WEARABLE_CONFIG.camera.device.target);

function collectMaterials(group: THREE.Group): THREE.MeshStandardMaterial[] {
  const materials: THREE.MeshStandardMaterial[] = [];
  group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
      materials.push(child.material);
    }
  });
  return materials;
}

function applyCachedOpacity(
  group: THREE.Group,
  materials: THREE.MeshStandardMaterial[],
  opacity: number,
) {
  const isTransparent = opacity < 0.999;
  group.visible = opacity > 0.01;
  for (let i = 0; i < materials.length; i += 1) {
    const mat = materials[i];
    mat.transparent = isTransparent;
    mat.opacity = opacity;
    mat.depthWrite = !isTransparent;
  }
}

export default function ExperienceTransition({
  direction,
  stage,
  pendantGroupRef,
  wearableGroupRef,
  controlsRef,
  onComplete,
}: ExperienceTransitionProps) {
  const { camera } = useThree();
  const progressRef = useRef(0);
  const activeDirRef = useRef<TransitionDirection>("idle");
  const startCamPosRef = useRef(new THREE.Vector3());
  const startTargetRef = useRef(new THREE.Vector3());
  const cachedMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const lastAppliedIdleStageRef = useRef<string | null>(null);

  useEffect(() => {
    if (wearableGroupRef.current) {
      cachedMaterialsRef.current = collectMaterials(wearableGroupRef.current);
    }
  }, [wearableGroupRef, direction, stage]);

  useEffect(() => {
    if (direction === "idle") {
      activeDirRef.current = "idle";
      if (pendantGroupRef.current && stage !== "parts") {
        const isWearable = stage === "wearable";
        pendantGroupRef.current.position.copy(isWearable ? wearablePos : devicePos);
        pendantGroupRef.current.rotation.set(
          isWearable ? WEARABLE_CONFIG.pendant.rotation[0] : 0,
          isWearable ? WEARABLE_CONFIG.pendant.rotation[1] : 0,
          isWearable ? WEARABLE_CONFIG.pendant.rotation[2] : 0,
        );
        pendantGroupRef.current.scale.setScalar(
          isWearable ? WEARABLE_CONFIG.pendant.wearableScale : WEARABLE_CONFIG.pendant.deviceScale,
        );
      }
      if (wearableGroupRef.current) {
        if (cachedMaterialsRef.current.length === 0) {
          cachedMaterialsRef.current = collectMaterials(wearableGroupRef.current);
        }
        applyCachedOpacity(
          wearableGroupRef.current,
          cachedMaterialsRef.current,
          stage === "wearable" ? 1 : 0,
        );
      }
      return;
    }

    activeDirRef.current = direction;
    progressRef.current = direction === "to-device" ? 0 : 1;
    startCamPosRef.current.copy(camera.position);

    if (controlsRef.current) {
      startTargetRef.current.copy(controlsRef.current.target);
      controlsRef.current.enabled = false;
      controlsRef.current.enableDamping = false;
    } else {
      startTargetRef.current.copy(direction === "to-device" ? wearableTarget : deviceTarget);
    }

    camera.up.set(0, 1, 0);
  }, [camera, controlsRef, direction]);

  useFrame((_, delta) => {
    const dir = activeDirRef.current;
    if (dir === "idle") {
      if (pendantGroupRef.current && stage !== "parts" && lastAppliedIdleStageRef.current !== stage) {
        const isWearable = stage === "wearable";
        pendantGroupRef.current.position.copy(isWearable ? wearablePos : devicePos);
        pendantGroupRef.current.rotation.set(
          isWearable ? WEARABLE_CONFIG.pendant.rotation[0] : 0,
          isWearable ? WEARABLE_CONFIG.pendant.rotation[1] : 0,
          isWearable ? WEARABLE_CONFIG.pendant.rotation[2] : 0,
        );
        pendantGroupRef.current.scale.setScalar(
          isWearable ? WEARABLE_CONFIG.pendant.wearableScale : WEARABLE_CONFIG.pendant.deviceScale,
        );
        lastAppliedIdleStageRef.current = stage;
      }
      return;
    }
    lastAppliedIdleStageRef.current = null;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion
      ? WEARABLE_CONFIG.transition.reducedMotionDurationSeconds
      : WEARABLE_CONFIG.transition.durationSeconds;

    const step = Math.min(delta, 0.05) / Math.max(0.01, duration);
    if (dir === "to-device") {
      progressRef.current = Math.min(1, progressRef.current + step);
    } else {
      progressRef.current = Math.max(0, progressRef.current - step);
    }

    const p = progressRef.current;
    const eased = easeInOutCubic(p);

    if (pendantGroupRef.current) {
      pendantGroupRef.current.position.lerpVectors(wearablePos, devicePos, eased);
      pendantGroupRef.current.rotation.set(
        THREE.MathUtils.lerp(WEARABLE_CONFIG.pendant.rotation[0], 0, eased),
        THREE.MathUtils.lerp(WEARABLE_CONFIG.pendant.rotation[1], 0, eased),
        THREE.MathUtils.lerp(WEARABLE_CONFIG.pendant.rotation[2], 0, eased),
      );
      pendantGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(
          WEARABLE_CONFIG.pendant.wearableScale,
          WEARABLE_CONFIG.pendant.deviceScale,
          eased,
        ),
      );
    }

    if (wearableGroupRef.current) {
      applyCachedOpacity(wearableGroupRef.current, cachedMaterialsRef.current, 1 - eased);
    }

    const camT = dir === "to-device" ? eased : 1 - eased;
    const endCam = dir === "to-device" ? deviceCamPos : wearableCamPos;
    const endTarget = dir === "to-device" ? deviceTarget : wearableTarget;

    camera.position.lerpVectors(startCamPosRef.current, endCam, camT);
    if (controlsRef.current) {
      controlsRef.current.target.lerpVectors(startTargetRef.current, endTarget, camT);
    }

    const finished = (dir === "to-device" && p >= 1) || (dir === "to-wearable" && p <= 0);
    if (finished) {
      activeDirRef.current = "idle";
      if (controlsRef.current) {
        controlsRef.current.enabled = true;
        controlsRef.current.enableDamping = true;
        controlsRef.current.update();
      }
      onComplete(dir === "to-device" ? "device" : "wearable");
    }
  });

  return null;
}

import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { WEARABLE_CONFIG } from "./wearableConfig";

export type PartsTransitionDirection = "idle" | "to-parts" | "to-device";

export interface PartsTransitionProps {
  direction: PartsTransitionDirection;
  partsProgressRef: RefObject<number>;
  controlsRef: RefObject<OrbitControlsImpl | null>;
  onComplete: (target: "device" | "parts") => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const partsCamPos = new THREE.Vector3(0.35, 0.12, 4.15);
const partsTarget = new THREE.Vector3(0, 0, 0);

export default function PartsTransition({
  direction,
  partsProgressRef,
  controlsRef,
  onComplete,
}: PartsTransitionProps) {
  const { camera } = useThree();
  const activeDirRef = useRef<PartsTransitionDirection>("idle");
  const rawProgressRef = useRef(0);
  const startCamPosRef = useRef(new THREE.Vector3());
  const startTargetRef = useRef(new THREE.Vector3());
  const savedDeviceCamPosRef = useRef(new THREE.Vector3(...WEARABLE_CONFIG.camera.device.position));
  const savedDeviceTargetRef = useRef(new THREE.Vector3(...WEARABLE_CONFIG.camera.device.target));

  useEffect(() => {
    if (direction === "idle") {
      activeDirRef.current = "idle";
      return;
    }

    activeDirRef.current = direction;
    rawProgressRef.current = direction === "to-parts" ? 0 : 1;
    startCamPosRef.current.copy(camera.position);

    if (controlsRef.current) {
      startTargetRef.current.copy(controlsRef.current.target);
      if (direction === "to-parts") {
        savedDeviceCamPosRef.current.copy(camera.position);
        savedDeviceTargetRef.current.copy(controlsRef.current.target);
      }
      controlsRef.current.enabled = false;
      controlsRef.current.enableDamping = false;
    }

    camera.up.set(0, 1, 0);
  }, [camera, controlsRef, direction]);

  useFrame((_, delta) => {
    const dir = activeDirRef.current;
    if (dir === "idle") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion
      ? WEARABLE_CONFIG.partsTransition.reducedMotionDurationSeconds
      : WEARABLE_CONFIG.partsTransition.durationSeconds;

    const step = Math.min(delta, 0.05) / Math.max(0.01, duration);
    if (dir === "to-parts") {
      rawProgressRef.current = Math.min(1, rawProgressRef.current + step);
    } else {
      rawProgressRef.current = Math.max(0, rawProgressRef.current - step);
    }

    const p = rawProgressRef.current;
    const eased = easeInOutCubic(p);
    partsProgressRef.current = eased;

    const camT = dir === "to-parts" ? eased : 1 - eased;
    const endCam = dir === "to-parts" ? partsCamPos : savedDeviceCamPosRef.current;
    const endTarget = dir === "to-parts" ? partsTarget : savedDeviceTargetRef.current;

    camera.position.lerpVectors(startCamPosRef.current, endCam, camT);
    if (controlsRef.current) {
      controlsRef.current.target.lerpVectors(startTargetRef.current, endTarget, camT);
    }

    const finished = (dir === "to-parts" && p >= 1) || (dir === "to-device" && p <= 0);
    if (finished) {
      activeDirRef.current = "idle";
      partsProgressRef.current = dir === "to-parts" ? 1 : 0;
      if (controlsRef.current) {
        controlsRef.current.enabled = true;
        controlsRef.current.enableDamping = true;
        controlsRef.current.update();
      }
      onComplete(dir === "to-parts" ? "parts" : "device");
    }
  });

  return null;
}

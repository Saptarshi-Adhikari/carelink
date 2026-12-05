import { useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WEARABLE_CONFIG } from "./wearableConfig";

export interface PendantSuspensionProps {
  active: boolean;
  wearableRigRef: RefObject<THREE.Group | null>;
  children: ReactNode;
}

/**
 * Suspends the CareLink pendant from a top-bail pivot and applies a subtle
 * damped pendulum swing in response to wearableRigRef movement.
 */
export default function PendantSuspension({
  active,
  wearableRigRef,
  children,
}: PendantSuspensionProps) {
  const pivotRef = useRef<THREE.Group | null>(null);
  const angleXRef = useRef(0);
  const angleZRef = useRef(0);
  const velXRef = useRef(0);
  const velZRef = useRef(0);
  const prevRigPosRef = useRef(new THREE.Vector3());
  const hasPrevPosRef = useRef(false);
  const currRigPosRef = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const pivot = pivotRef.current;
    if (!pivot) return;

    if (!active) {
      angleXRef.current = 0;
      angleZRef.current = 0;
      velXRef.current = 0;
      velZRef.current = 0;
      hasPrevPosRef.current = false;
      pivot.rotation.set(0, 0, 0);
      return;
    }

    const dt = Math.min(delta, 0.033);
    if (dt <= 0) return;

    let accelX = 0;
    let accelZ = 0;
    if (wearableRigRef.current) {
      wearableRigRef.current.getWorldPosition(currRigPosRef.current);
      if (hasPrevPosRef.current) {
        const dx = currRigPosRef.current.x - prevRigPosRef.current.x;
        const dz = currRigPosRef.current.z - prevRigPosRef.current.z;
        accelZ = -dx * 12;
        accelX = dz * 12;
      }
      prevRigPosRef.current.copy(currRigPosRef.current);
      hasPrevPosRef.current = true;
    }

    const { stiffness, damping, maxSwingAngle } = WEARABLE_CONFIG.suspension;

    velXRef.current = (velXRef.current + (-stiffness * angleXRef.current + accelX) * dt) * damping;
    velZRef.current = (velZRef.current + (-stiffness * angleZRef.current + accelZ) * dt) * damping;

    angleXRef.current = THREE.MathUtils.clamp(angleXRef.current + velXRef.current * dt, -maxSwingAngle, maxSwingAngle);
    angleZRef.current = THREE.MathUtils.clamp(angleZRef.current + velZRef.current * dt, -maxSwingAngle, maxSwingAngle);

    pivot.rotation.set(angleXRef.current, 0, angleZRef.current);
  });

  const pivotY = WEARABLE_CONFIG.suspension.pivotOffsetY;

  return (
    <group position={[0, pivotY, 0]} ref={pivotRef}>
      <group position={[0, -pivotY, 0]}>
        {children}
      </group>
    </group>
  );
}

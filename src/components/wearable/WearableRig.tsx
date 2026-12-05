import type { ReactNode, RefObject } from "react";
import * as THREE from "three";
import WearableStage from "./WearableStage";
import PendantSuspension from "./PendantSuspension";

export interface WearableRigProps {
  wearableRigRef: RefObject<THREE.Group | null>;
  wearableGroupRef: RefObject<THREE.Group | null>;
  setPendantGroupRef: (node: THREE.Group | null) => void;
  pendantGroupRef: RefObject<THREE.Group | null>;
  showWearable: boolean;
  showPendant: boolean;
  interactive: boolean;
  physicsActive: boolean;
  onExplorePendant: () => void;
  children: ReactNode;
}

/**
 * Shared wearable assembly root coordinating the procedural mannequin,
 * Verlet necklace physics, pendant suspension pivot, and CareLink ScanMesh.
 */
export default function WearableRig({
  wearableRigRef,
  wearableGroupRef,
  setPendantGroupRef,
  pendantGroupRef,
  showWearable,
  showPendant,
  interactive,
  physicsActive,
  onExplorePendant,
  children,
}: WearableRigProps) {
  return (
    <group ref={wearableRigRef}>
      {showWearable && (
        <group ref={wearableGroupRef}>
          <WearableStage
            interactive={interactive}
            physicsActive={physicsActive}
            wearableRigRef={wearableRigRef}
            pendantGroupRef={pendantGroupRef}
            onExplorePendant={onExplorePendant}
          />
        </group>
      )}
      {showPendant && (
        <group ref={setPendantGroupRef}>
          <PendantSuspension active={physicsActive} wearableRigRef={wearableRigRef}>
            {children}
          </PendantSuspension>
        </group>
      )}
    </group>
  );
}

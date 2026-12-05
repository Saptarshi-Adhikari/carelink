import { useState, type RefObject } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type * as THREE from "three";
import ProceduralMannequin from "./ProceduralMannequin";
import NecklaceStrap from "./NecklaceStrap";
import { WEARABLE_CONFIG } from "./wearableConfig";

export interface WearableStageProps {
  visible?: boolean;
  opacity?: number;
  interactive?: boolean;
  physicsActive?: boolean;
  wearableRigRef?: RefObject<THREE.Group | null>;
  pendantGroupRef?: RefObject<THREE.Group | null>;
  onExplorePendant: () => void;
}

export default function WearableStage({
  visible = true,
  opacity = 1,
  interactive = true,
  physicsActive = true,
  wearableRigRef,
  pendantGroupRef,
  onExplorePendant,
}: WearableStageProps) {
  const [hovered, setHovered] = useState(false);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    event.stopPropagation();
    document.body.style.cursor = "";
    onExplorePendant();
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    event.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = "";
  };

  return (
    <group visible={visible}>
      <ProceduralMannequin opacity={opacity} visible={visible} />
      <NecklaceStrap
        active={physicsActive}
        wearableRigRef={wearableRigRef}
        pendantGroupRef={pendantGroupRef}
        opacity={opacity}
        visible={visible}
      />

      {/* Larger invisible hit target around the pendant for comfortable desktop & mobile tapping */}
      <group position={WEARABLE_CONFIG.pendant.position}>
        <mesh
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <sphereGeometry args={[WEARABLE_CONFIG.pendant.hitTargetRadius, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Subtle hover ring invitation */}
        {hovered && (
          <mesh rotation={[WEARABLE_CONFIG.pendant.rotation[0], 0, 0]}>
            <ringGeometry args={[0.25, 0.275, 48]} />
            <meshBasicMaterial color="#3c8872" transparent opacity={0.55} />
          </mesh>
        )}
      </group>
    </group>
  );
}

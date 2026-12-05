import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { PartAssetConfig } from "./partAssetRegistry";

export interface GLBPartProps {
  asset: PartAssetConfig;
  index: number;
  spread: number;
  selected: boolean;
  partsProgressRef: RefObject<number>;
  onSelect: (id: string) => void;
}

const highlightEmissive = new THREE.Color("#2a6f5b");
const zeroEmissive = new THREE.Color("#000000");

export default function GLBPart({
  asset,
  index,
  spread,
  selected,
  partsProgressRef,
  onSelect,
}: GLBPartProps) {
  const { scene } = useGLTF(asset.url);
  const groupRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState(false);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          const mat = Array.isArray(child.material)
            ? child.material.map((m) => m.clone())
            : child.material.clone();
          child.material = mat;
        }
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.material) return;
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (asset.renderMode === "transparent") {
            mat.transparent = true;
            mat.opacity = 0.38;
            mat.depthWrite = false;
            mat.roughness = 0.15;
          }
          if (selected || hovered) {
            mat.emissive.copy(highlightEmissive);
            mat.emissiveIntensity = selected ? 0.35 : 0.18;
          } else {
            mat.emissive.copy(zeroEmissive);
            mat.emissiveIntensity = 0;
          }
        }
      }
    });
  }, [asset.renderMode, clonedScene, hovered, selected]);

  useEffect(() => {
    return () => {
      clonedScene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          for (const mat of materials) {
            mat.dispose();
          }
        }
      });
    };
  }, [clonedScene]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const raw = partsProgressRef.current;
    const stagger = Math.min(0.26, index * 0.025);
    const localT = THREE.MathUtils.clamp((raw - stagger) / (1 - stagger), 0, 1);
    const eased = localT * localT * (3 - 2 * localT);
    const factor = eased * spread;

    group.position.set(
      THREE.MathUtils.lerp(asset.assembledPosition[0], asset.explodedPosition[0], factor),
      THREE.MathUtils.lerp(asset.assembledPosition[1], asset.explodedPosition[1], factor),
      THREE.MathUtils.lerp(asset.assembledPosition[2], asset.explodedPosition[2], factor),
    );
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(asset.selectionIds[0]);
  };

  return (
    <group
      ref={groupRef}
      rotation={asset.rotation}
      scale={asset.scale}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
    >
      <primitive object={clonedScene} dispose={null} />
    </group>
  );
}


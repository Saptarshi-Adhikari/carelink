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
  selectedId: string | null;
  hasSelection: boolean;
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
  selectedId,
  hasSelection,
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
          const cloned = Array.isArray(child.material)
            ? child.material.map((m) => m.clone())
            : child.material.clone();
          const list = Array.isArray(cloned) ? cloned : [cloned];
          for (const mat of list) {
            if (asset.renderMode === "transparent" && mat instanceof THREE.MeshStandardMaterial) {
              mat.transparent = true;
              mat.opacity = 0.38;
              mat.depthWrite = false;
              mat.roughness = 0.15;
            }
            mat.userData.__carelinkOrig = {
              transparent: mat.transparent,
              opacity: mat.opacity,
              depthWrite: mat.depthWrite,
              emissive: mat instanceof THREE.MeshStandardMaterial ? mat.emissive.clone() : null,
              emissiveIntensity: mat instanceof THREE.MeshStandardMaterial ? mat.emissiveIntensity : 0,
            };
          }
          child.material = cloned;
        }
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    const dimmed = hasSelection && !selected;
    clonedScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.material) return;
      const isMaxMesh = child.name.toLowerCase().includes("max30102");
      const subDimmed =
        asset.id === "esp32_max" &&
        ((selectedId === "esp32" && isMaxMesh) || (selectedId === "max" && !isMaxMesh));
      const meshSelected = selected && !subDimmed;
      const meshDimmed = dimmed || subDimmed;

      const materials = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of materials) {
        const orig = mat.userData.__carelinkOrig as
          | {
              transparent: boolean;
              opacity: number;
              depthWrite: boolean;
              emissive: THREE.Color | null;
              emissiveIntensity: number;
            }
          | undefined;

        if (meshSelected) {
          mat.transparent = orig ? orig.transparent && asset.renderMode === "transparent" : false;
          mat.opacity = 1;
          mat.depthWrite = true;
        } else if (meshDimmed) {
          mat.transparent = true;
          mat.opacity = 0.2;
          mat.depthWrite = false;
        } else if (orig) {
          mat.transparent = orig.transparent;
          mat.opacity = orig.opacity;
          mat.depthWrite = orig.depthWrite;
        }

        if (mat instanceof THREE.MeshStandardMaterial) {
          if (meshSelected || hovered) {
            mat.emissive.copy(highlightEmissive);
            mat.emissiveIntensity = meshSelected ? 0.32 : 0.16;
          } else if (orig?.emissive) {
            mat.emissive.copy(orig.emissive);
            mat.emissiveIntensity = orig.emissiveIntensity;
          } else {
            mat.emissive.copy(zeroEmissive);
            mat.emissiveIntensity = 0;
          }
        }
        mat.needsUpdate = true;
      }
    });
  }, [asset.id, asset.renderMode, clonedScene, hasSelection, hovered, selected, selectedId]);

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


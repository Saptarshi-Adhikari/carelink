import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { WEARABLE_CONFIG, type Vector3Tuple } from "./wearableConfig";

export interface NecklaceStrapProps {
  points?: Vector3Tuple[];
  radius?: number;
  color?: string;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  visible?: boolean;
}

export default function NecklaceStrap({
  points = WEARABLE_CONFIG.strap.points,
  radius = WEARABLE_CONFIG.strap.radius,
  color = WEARABLE_CONFIG.strap.color,
  roughness = WEARABLE_CONFIG.strap.roughness,
  metalness = WEARABLE_CONFIG.strap.metalness,
  opacity = 1,
  visible = true,
}: NecklaceStrapProps) {
  const geometry = useMemo(() => {
    const vectors = points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(vectors, false, "catmullrom", 0.5);
    return new THREE.TubeGeometry(curve, 72, radius, 12, false);
  }, [points, radius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const isTransparent = opacity < 0.999;

  return (
    <mesh geometry={geometry} visible={visible} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        transparent={isTransparent}
        opacity={opacity}
        depthWrite={!isTransparent}
      />
    </mesh>
  );
}

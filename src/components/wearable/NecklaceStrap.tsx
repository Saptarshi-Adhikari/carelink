import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useNecklacePhysics } from "./useNecklacePhysics";
import { WEARABLE_CONFIG } from "./wearableConfig";

export interface NecklaceStrapProps {
  active?: boolean;
  wearableRigRef?: RefObject<THREE.Group | null>;
  pendantGroupRef?: RefObject<THREE.Group | null>;
  radius?: number;
  color?: string;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  visible?: boolean;
}

const TUBULAR_SEGMENTS = 56;
const RADIAL_SEGMENTS = 10;

function updateTubePositions(
  geometry: THREE.BufferGeometry,
  particles: THREE.Vector3[],
  radius: number,
  tangent: THREE.Vector3,
  normal: THREE.Vector3,
  binormal: THREE.Vector3,
  up: THREE.Vector3,
  point: THREE.Vector3,
) {
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const normAttr = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const n = particles.length;

  for (let i = 0; i <= TUBULAR_SEGMENTS; i += 1) {
    const u = (i / TUBULAR_SEGMENTS) * (n - 1);
    const idx = Math.min(Math.floor(u), n - 2);
    const frac = u - idx;

    point.lerpVectors(particles[idx], particles[idx + 1], frac);

    const prevIdx = Math.max(0, idx - 1);
    const nextIdx = Math.min(n - 1, idx + 2);
    tangent.subVectors(particles[nextIdx], particles[prevIdx]).normalize();
    if (tangent.lengthSq() < 1e-6) tangent.set(1, 0, 0);

    up.set(0, 1, 0);
    if (Math.abs(tangent.dot(up)) > 0.95) up.set(0, 0, 1);
    binormal.crossVectors(tangent, up).normalize();
    normal.crossVectors(binormal, tangent).normalize();

    for (let j = 0; j <= RADIAL_SEGMENTS; j += 1) {
      const v = (j / RADIAL_SEGMENTS) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);

      const nx = cos * normal.x + sin * binormal.x;
      const ny = cos * normal.y + sin * binormal.y;
      const nz = cos * normal.z + sin * binormal.z;

      const vertexIndex = i * (RADIAL_SEGMENTS + 1) + j;
      posAttr.setXYZ(vertexIndex, point.x + radius * nx, point.y + radius * ny, point.z + radius * nz);
      normAttr.setXYZ(vertexIndex, nx, ny, nz);
    }
  }

  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
}

export default function NecklaceStrap({
  active = true,
  wearableRigRef,
  pendantGroupRef,
  radius = WEARABLE_CONFIG.rope.radius,
  color = WEARABLE_CONFIG.strap.color,
  roughness = WEARABLE_CONFIG.strap.roughness,
  metalness = WEARABLE_CONFIG.strap.metalness,
  opacity = 1,
  visible = true,
}: NecklaceStrapProps) {
  const physics = useNecklacePhysics();

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(physics.particles, false, "catmullrom", 0.5);
    return new THREE.TubeGeometry(curve, TUBULAR_SEGMENTS, radius, RADIAL_SEGMENTS, false);
  }, [physics, radius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const prevRigPosRef = useRef(new THREE.Vector3());
  const hasPrevRigRef = useRef(false);
  const currRigPosRef = useRef(new THREE.Vector3());
  const rigDeltaRef = useRef(new THREE.Vector3());
  const leftAnchorRef = useRef(new THREE.Vector3());
  const rightAnchorRef = useRef(new THREE.Vector3());

  const tempTangent = useRef(new THREE.Vector3());
  const tempNormal = useRef(new THREE.Vector3());
  const tempBinormal = useRef(new THREE.Vector3());
  const tempUp = useRef(new THREE.Vector3());
  const tempPoint = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (!active) return;

    rigDeltaRef.current.set(0, 0, 0);
    if (wearableRigRef?.current) {
      wearableRigRef.current.getWorldPosition(currRigPosRef.current);
      if (hasPrevRigRef.current) {
        rigDeltaRef.current.subVectors(currRigPosRef.current, prevRigPosRef.current);
      }
      prevRigPosRef.current.copy(currRigPosRef.current);
      hasPrevRigRef.current = true;
    }

    if (pendantGroupRef?.current) {
      leftAnchorRef.current.set(...WEARABLE_CONFIG.rope.leftAttachmentOffset);
      rightAnchorRef.current.set(...WEARABLE_CONFIG.rope.rightAttachmentOffset);
      pendantGroupRef.current.localToWorld(leftAnchorRef.current);
      pendantGroupRef.current.localToWorld(rightAnchorRef.current);
      if (wearableRigRef?.current) {
        wearableRigRef.current.worldToLocal(leftAnchorRef.current);
        wearableRigRef.current.worldToLocal(rightAnchorRef.current);
      }
    } else {
      leftAnchorRef.current.set(...WEARABLE_CONFIG.strap.points[0]);
      rightAnchorRef.current.set(...WEARABLE_CONFIG.strap.points[WEARABLE_CONFIG.strap.points.length - 1]);
    }

    physics.step(delta, rigDeltaRef.current, leftAnchorRef.current, rightAnchorRef.current);

    updateTubePositions(
      geometry,
      physics.particles,
      radius,
      tempTangent.current,
      tempNormal.current,
      tempBinormal.current,
      tempUp.current,
      tempPoint.current,
    );
  });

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

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { WEARABLE_CONFIG, type Vector3Tuple } from "./wearableConfig";

export interface ProceduralMannequinProps {
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  scale?: number;
  opacity?: number;
  visible?: boolean;
  color?: string;
  roughness?: number;
  metalness?: number;
}

interface ProfileKeypoint {
  y: number;
  rx: number;
  rzFront: number;
  rzBack: number;
  zOffset: number;
  /** Subtle chest/pectoral contour factor on front (+Z) */
  chestContour?: number;
  /** Subtle jaw/chin protrusion on front (+Z) */
  jawContour?: number;
}

const BUST_KEYPOINTS: ProfileKeypoint[] = [
  // Clean lower-bust cutoff
  { y: -0.92, rx: 0.35, rzFront: 0.19, rzBack: 0.17, zOffset: 0.0 },
  { y: -0.72, rx: 0.39, rzFront: 0.22, rzBack: 0.19, zOffset: 0.01, chestContour: 0.02 },
  // Mid-to-upper chest
  { y: -0.45, rx: 0.45, rzFront: 0.26, rzBack: 0.21, zOffset: 0.025, chestContour: 0.04 },
  { y: -0.22, rx: 0.53, rzFront: 0.25, rzBack: 0.22, zOffset: 0.02, chestContour: 0.03 },
  // Broadest shoulder / deltoid line
  { y: -0.08, rx: 0.54, rzFront: 0.21, rzBack: 0.21, zOffset: 0.01 },
  // Sloping trapezius
  { y: 0.06, rx: 0.38, rzFront: 0.17, rzBack: 0.18, zOffset: 0.0 },
  // Base of neck / collarbone
  { y: 0.18, rx: 0.165, rzFront: 0.145, rzBack: 0.145, zOffset: -0.01 },
  // Mid neck (short, proportionate)
  { y: 0.31, rx: 0.142, rzFront: 0.132, rzBack: 0.135, zOffset: -0.015 },
  // Neck-to-jaw transition
  { y: 0.42, rx: 0.155, rzFront: 0.175, rzBack: 0.145, zOffset: 0.01, jawContour: 0.035 },
  // Lower jaw / chin level
  { y: 0.53, rx: 0.18, rzFront: 0.21, rzBack: 0.17, zOffset: 0.025, jawContour: 0.02 },
  // Cheekbone / mid-head (max width ~0.39)
  { y: 0.67, rx: 0.195, rzFront: 0.215, rzBack: 0.205, zOffset: 0.015 },
  // Upper cranium
  { y: 0.81, rx: 0.175, rzFront: 0.19, rzBack: 0.195, zOffset: 0.0 },
  // Crown taper
  { y: 0.90, rx: 0.11, rzFront: 0.12, rzBack: 0.125, zOffset: -0.01 },
  { y: 0.94, rx: 0.035, rzFront: 0.038, rzBack: 0.04, zOffset: -0.01 },
];

const BUST_MIN_Y = BUST_KEYPOINTS[0].y;
const BUST_MAX_Y = BUST_KEYPOINTS[BUST_KEYPOINTS.length - 1].y;

export interface BustProfileSample {
  rx: number;
  rzFront: number;
  rzBack: number;
  zOffset: number;
  chestContour: number;
  jawContour: number;
}

/**
 * Samples the exact mannequin cross-section at height `y` (in mannequin-local space)
 * using linear interpolation over `BUST_KEYPOINTS`.
 */
export function getBustProfileAtHeight(y: number): BustProfileSample {
  const clampedY = THREE.MathUtils.clamp(y, BUST_MIN_Y, BUST_MAX_Y);
  let i = 0;
  while (i < BUST_KEYPOINTS.length - 2 && BUST_KEYPOINTS[i + 1].y < clampedY) {
    i += 1;
  }
  const a = BUST_KEYPOINTS[i];
  const b = BUST_KEYPOINTS[i + 1];
  const span = b.y - a.y || 1;
  const t = THREE.MathUtils.clamp((clampedY - a.y) / span, 0, 1);

  return {
    rx: THREE.MathUtils.lerp(a.rx, b.rx, t),
    rzFront: THREE.MathUtils.lerp(a.rzFront, b.rzFront, t),
    rzBack: THREE.MathUtils.lerp(a.rzBack, b.rzBack, t),
    zOffset: THREE.MathUtils.lerp(a.zOffset, b.zOffset, t),
    chestContour: THREE.MathUtils.lerp(a.chestContour ?? 0, b.chestContour ?? 0, t),
    jawContour: THREE.MathUtils.lerp(a.jawContour ?? 0, b.jawContour ?? 0, t),
  };
}

/**
 * Projects `point` (in mannequin-local space) outside the bust surface
 * by at least `clearance` if it lies inside or too close to the mesh.
 */
export function projectPointOutsideBust(
  point: THREE.Vector3,
  clearance: number,
  out: THREE.Vector3 = point,
): THREE.Vector3 {
  out.copy(point);
  if (out.y < BUST_MIN_Y || out.y > BUST_MAX_Y) {
    return out;
  }

  const profile = getBustProfileAtHeight(out.y);
  const dx = out.x;
  const dz = out.z - profile.zOffset;
  const theta = Math.atan2(dz, dx);
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);

  const baseRz = sin >= 0 ? profile.rzFront : profile.rzBack;
  const frontWeight = Math.max(0, sin);
  const pectoral = profile.chestContour * Math.pow(frontWeight, 1.5) * (0.65 + 0.35 * Math.cos(cos * Math.PI));
  const chin = profile.jawContour * Math.pow(frontWeight, 2.5);

  const surfX = cos * profile.rx;
  const surfZ = sin * baseRz + pectoral + chin;
  const surfR = Math.hypot(surfX, surfZ);
  const dist = Math.hypot(dx, dz);

  const minR = surfR + clearance;
  if (dist < minR) {
    const scale = dist > 1e-5 ? minR / dist : 1;
    out.x = dx * scale;
    out.z = profile.zOffset + dz * scale;
  }
  return out;
}

/**
 * Builds a single continuous, watertight BufferGeometry for the entire
 * faceless human bust (lower torso -> chest -> shoulders -> trapezius -> neck -> jaw -> cranium -> crown)
 * using Catmull-Rom spline interpolation across vertical keypoints.
 */
function createContinuousBustGeometry(): THREE.BufferGeometry {
  const rings = 96;
  const segments = 72;

  const yCurve = new THREE.SplineCurve(
    BUST_KEYPOINTS.map((k, i) => new THREE.Vector2(i / (BUST_KEYPOINTS.length - 1), k.y)),
  );
  const rxCurve = new THREE.SplineCurve(
    BUST_KEYPOINTS.map((k, i) => new THREE.Vector2(i / (BUST_KEYPOINTS.length - 1), k.rx)),
  );
  const rzFrontCurve = new THREE.SplineCurve(
    BUST_KEYPOINTS.map((k, i) => new THREE.Vector2(i / (BUST_KEYPOINTS.length - 1), k.rzFront)),
  );
  const rzBackCurve = new THREE.SplineCurve(
    BUST_KEYPOINTS.map((k, i) => new THREE.Vector2(i / (BUST_KEYPOINTS.length - 1), k.rzBack)),
  );
  const zOffsetCurve = new THREE.SplineCurve(
    BUST_KEYPOINTS.map((k, i) => new THREE.Vector2(i / (BUST_KEYPOINTS.length - 1), k.zOffset)),
  );
  const chestCurve = new THREE.SplineCurve(
    BUST_KEYPOINTS.map((k, i) => new THREE.Vector2(i / (BUST_KEYPOINTS.length - 1), k.chestContour ?? 0)),
  );
  const jawCurve = new THREE.SplineCurve(
    BUST_KEYPOINTS.map((k, i) => new THREE.Vector2(i / (BUST_KEYPOINTS.length - 1), k.jawContour ?? 0)),
  );

  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= rings; i += 1) {
    const t = i / rings;
    const y = yCurve.getPoint(t).y;
    const rx = Math.max(0.002, rxCurve.getPoint(t).y);
    const rzFront = Math.max(0.002, rzFrontCurve.getPoint(t).y);
    const rzBack = Math.max(0.002, rzBackCurve.getPoint(t).y);
    const zOffset = zOffsetCurve.getPoint(t).y;
    const chest = chestCurve.getPoint(t).y;
    const jaw = jawCurve.getPoint(t).y;

    for (let j = 0; j <= segments; j += 1) {
      const theta = (j / segments) * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      const x = cos * rx;
      const baseRz = sin >= 0 ? rzFront : rzBack;

      // Subtle anatomical sculpting on the front (+Z)
      const frontWeight = Math.max(0, sin);
      const pectoral = chest * Math.pow(frontWeight, 1.5) * (0.65 + 0.35 * Math.cos(cos * Math.PI));
      const chin = jaw * Math.pow(frontWeight, 2.5);

      const z = sin * baseRz + zOffset + pectoral + chin;
      positions.push(x, y, z);
    }
  }

  const stride = segments + 1;
  for (let i = 0; i < rings; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      const a = i * stride + j;
      const b = a + stride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Cap the bottom and crown cleanly
  const bottomCenterIndex = positions.length / 3;
  positions.push(0, BUST_KEYPOINTS[0].y, BUST_KEYPOINTS[0].zOffset);
  for (let j = 0; j < segments; j += 1) {
    indices.push(bottomCenterIndex, j + 1, j);
  }

  const topCenterIndex = positions.length / 3;
  const lastKp = BUST_KEYPOINTS[BUST_KEYPOINTS.length - 1];
  positions.push(0, lastKp.y + 0.006, lastKp.zOffset);
  const topRingStart = rings * stride;
  for (let j = 0; j < segments; j += 1) {
    indices.push(topCenterIndex, topRingStart + j, topRingStart + j + 1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export default function ProceduralMannequin({
  position = WEARABLE_CONFIG.mannequin.position,
  rotation = WEARABLE_CONFIG.mannequin.rotation,
  scale = WEARABLE_CONFIG.mannequin.scale,
  opacity = 1,
  visible = true,
  color = WEARABLE_CONFIG.mannequin.materialColor,
  roughness = WEARABLE_CONFIG.mannequin.roughness,
  metalness = WEARABLE_CONFIG.mannequin.metalness,
}: ProceduralMannequinProps) {
  const bustGeometry = useMemo(() => createContinuousBustGeometry(), []);

  useEffect(() => {
    return () => {
      bustGeometry.dispose();
    };
  }, [bustGeometry]);

  const isTransparent = opacity < 0.999;

  return (
    <group position={position} rotation={rotation} scale={scale} visible={visible}>
      <mesh geometry={bustGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          transparent={isTransparent}
          opacity={opacity}
          depthWrite={!isTransparent}
        />
      </mesh>
    </group>
  );
}

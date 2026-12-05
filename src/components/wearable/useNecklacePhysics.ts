import { useMemo, useRef } from "react";
import * as THREE from "three";
import { projectPointOutsideBust } from "./ProceduralMannequin";
import { WEARABLE_CONFIG } from "./wearableConfig";

export interface NecklacePhysicsState {
  particles: THREE.Vector3[];
  step: (
    delta: number,
    rigDeltaLocal: THREE.Vector3,
    leftAnchor: THREE.Vector3,
    rightAnchor: THREE.Vector3,
  ) => void;
  reset: () => void;
}

function buildInitialParticles(count: number, clearance: number): THREE.Vector3[] {
  const controlVectors = WEARABLE_CONFIG.strap.points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(controlVectors, false, "centripetal");
  const particles: THREE.Vector3[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const pt = curve.getPoint(t);
    projectPointOutsideBust(pt, clearance, pt);
    particles.push(pt);
  }
  return particles;
}

/**
 * Lightweight Verlet rope simulation for the CareLink necklace.
 * All particles live in mannequin/rig-local space and collide against
 * the exact procedural bust profile.
 */
export function useNecklacePhysics(): NecklacePhysicsState {
  const { particleCount, radius, damping, iterations, bendingStiffness, gravity, clearance, guides } = WEARABLE_CONFIG.rope;
  const totalClearance = radius + clearance;
  const leftNeckIdx = Math.round((particleCount - 1) * 0.34);
  const rearNapeIdx = Math.round((particleCount - 1) * 0.5);
  const rightNeckIdx = Math.round((particleCount - 1) * 0.66);

  const stateRef = useRef<{
    curr: THREE.Vector3[];
    prev: THREE.Vector3[];
    restLengths: number[];
    bendRestLengths: number[];
    tempDelta: THREE.Vector3;
    tempLeft: THREE.Vector3;
    tempRight: THREE.Vector3;
  } | null>(null);

  if (!stateRef.current) {
    const curr = buildInitialParticles(particleCount, totalClearance);
    const prev = curr.map((p) => p.clone());
    const restLengths: number[] = [];
    const bendRestLengths: number[] = [];
    for (let i = 0; i < curr.length - 1; i += 1) {
      restLengths.push(curr[i].distanceTo(curr[i + 1]));
    }
    for (let i = 0; i < curr.length - 2; i += 1) {
      bendRestLengths.push(curr[i].distanceTo(curr[i + 2]));
    }
    stateRef.current = {
      curr,
      prev,
      restLengths,
      bendRestLengths,
      tempDelta: new THREE.Vector3(),
      tempLeft: new THREE.Vector3(),
      tempRight: new THREE.Vector3(),
    };
  }

  return useMemo<NecklacePhysicsState>(() => {
    const s = stateRef.current!;

    const reset = () => {
      const fresh = buildInitialParticles(particleCount, totalClearance);
      for (let i = 0; i < particleCount; i += 1) {
        s.curr[i].copy(fresh[i]);
        s.prev[i].copy(fresh[i]);
      }
    };

    const step = (
      delta: number,
      rigDeltaLocal: THREE.Vector3,
      leftAnchor: THREE.Vector3,
      rightAnchor: THREE.Vector3,
    ) => {
      const dt = Math.min(delta, 0.033);
      if (dt <= 0) return;
      const dtSq = dt * dt;
      const n = s.curr.length;

      // Verlet integration + inertial response to rig movement
      for (let i = 1; i < n - 1; i += 1) {
        const c = s.curr[i];
        const p = s.prev[i];

        const vx = (c.x - p.x) * damping - rigDeltaLocal.x * 0.45;
        const vy = (c.y - p.y) * damping - rigDeltaLocal.y * 0.45;
        const vz = (c.z - p.z) * damping - rigDeltaLocal.z * 0.45;

        p.copy(c);
        c.x += vx;
        c.y += vy + gravity * dtSq;
        c.z += vz;
      }

      // Pin endpoints to pendant attachment anchors
      s.curr[0].copy(leftAnchor);
      s.prev[0].copy(leftAnchor);
      s.curr[n - 1].copy(rightAnchor);
      s.prev[n - 1].copy(rightAnchor);

      // Constraint solver + bust collision projection
      for (let iter = 0; iter < iterations; iter += 1) {
        for (let i = 0; i < n - 1; i += 1) {
          const a = s.curr[i];
          const b = s.curr[i + 1];
          s.tempDelta.subVectors(b, a);
          const dist = s.tempDelta.length();
          if (dist < 1e-6) continue;
          const diff = (dist - s.restLengths[i]) / dist;

          const pinA = i === 0;
          const pinB = i + 1 === n - 1;
          if (pinA && pinB) continue;
          if (pinA) {
            b.addScaledVector(s.tempDelta, -diff);
          } else if (pinB) {
            a.addScaledVector(s.tempDelta, diff);
          } else {
            a.addScaledVector(s.tempDelta, diff * 0.5);
            b.addScaledVector(s.tempDelta, -diff * 0.5);
          }
        }

        // Second-neighbor bending constraints prevent sharp angular kinks
        for (let i = 0; i < n - 2; i += 1) {
          const a = s.curr[i];
          const b = s.curr[i + 2];
          s.tempDelta.subVectors(b, a);
          const dist = s.tempDelta.length();
          if (dist < 1e-6) continue;
          const diff = ((dist - s.bendRestLengths[i]) / dist) * bendingStiffness;
          const pinA = i === 0;
          const pinB = i + 2 === n - 1;
          if (pinA && pinB) continue;
          if (pinA) {
            b.addScaledVector(s.tempDelta, -diff);
          } else if (pinB) {
            a.addScaledVector(s.tempDelta, diff);
          } else {
            a.addScaledVector(s.tempDelta, diff * 0.5);
            b.addScaledVector(s.tempDelta, -diff * 0.5);
          }
        }

        for (let i = 1; i < n - 1; i += 1) {
          projectPointOutsideBust(s.curr[i], totalClearance, s.curr[i]);
        }

        // Neck-guide constraints keep the rear loop around mid-neck
        // while allowing the front chest strands to drape dynamically.
        s.curr[rearNapeIdx].lerp(s.tempDelta.set(...guides.rearNape), 0.65);
        s.curr[leftNeckIdx].lerp(s.tempDelta.set(...guides.leftNeck), 0.35);
        s.curr[rightNeckIdx].lerp(s.tempDelta.set(...guides.rightNeck), 0.35);
      }
    };

    return {
      particles: s.curr,
      step,
      reset,
    };
  }, [damping, gravity, iterations, particleCount, totalClearance]);
}

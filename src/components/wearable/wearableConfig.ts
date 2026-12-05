export type Vector3Tuple = [number, number, number];

export interface WearableConfig {
  mannequin: {
    position: Vector3Tuple;
    rotation: Vector3Tuple;
    scale: number;
    materialColor: string;
    roughness: number;
    metalness: number;
  };
  pendant: {
    position: Vector3Tuple;
    rotation: Vector3Tuple;
    wearableScale: number;
    deviceScale: number;
    hitTargetRadius: number;
  };
  strap: {
    radius: number;
    color: string;
    roughness: number;
    metalness: number;
    points: Vector3Tuple[];
  };
  camera: {
    wearable: {
      position: Vector3Tuple;
      target: Vector3Tuple;
    };
    device: {
      position: Vector3Tuple;
      target: Vector3Tuple;
    };
  };
  transition: {
    durationSeconds: number;
    reducedMotionDurationSeconds: number;
  };
  partsTransition: {
    durationSeconds: number;
    reducedMotionDurationSeconds: number;
  };
  rope: {
    particleCount: number;
    radius: number;
    damping: number;
    iterations: number;
    bendingStiffness: number;
    gravity: number;
    clearance: number;
    leftAttachmentOffset: Vector3Tuple;
    rightAttachmentOffset: Vector3Tuple;
    guides: {
      leftNeck: Vector3Tuple;
      rearNape: Vector3Tuple;
      rightNeck: Vector3Tuple;
    };
  };
  suspension: {
    pivotOffsetY: number;
    maxSwingAngle: number;
    damping: number;
    stiffness: number;
    gravity: number;
  };
}

/**
 * Central configuration for the wearable mannequin, necklace strap,
 * CareLink pendant placement, and stage camera presets.
 *
 * ScanMesh is ~1.7 units tall; wearableScale (0.21) yields ~0.36 units,
 * matching a ~60 mm pendant against a ~1.6-unit (~420 mm) shoulder span.
 */
export const WEARABLE_CONFIG: WearableConfig = {
  mannequin: {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1,
    materialColor: "#ebe5dc",
    roughness: 0.72,
    metalness: 0.03,
  },
  pendant: {
    position: [0, -0.35, 0.305],
    rotation: [0.1, 0, 0],
    wearableScale: 0.18,
    deviceScale: 1,
    hitTargetRadius: 0.32,
  },
  strap: {
    radius: 0.011,
    color: "#3f5352",
    roughness: 0.65,
    metalness: 0.08,
    points: [
      [-0.022, -0.205, 0.295],
      [-0.095, -0.05, 0.255],
      [-0.135, 0.11, 0.17],
      [-0.165, 0.27, -0.03],
      [0, 0.30, -0.175],
      [0.165, 0.27, -0.03],
      [0.135, 0.11, 0.17],
      [0.095, -0.05, 0.255],
      [0.022, -0.205, 0.295],
    ],
  },
  camera: {
    wearable: {
      position: [0.18, 0.05, 3.25],
      target: [0, -0.02, 0.05],
    },
    device: {
      position: [0, 0, 3.8],
      target: [0, 0, 0],
    },
  },
  transition: {
    durationSeconds: 1.4,
    reducedMotionDurationSeconds: 0.08,
  },
  partsTransition: {
    durationSeconds: 1.05,
    reducedMotionDurationSeconds: 0.08,
  },
  rope: {
    particleCount: 36,
    radius: 0.0095,
    damping: 0.92,
    iterations: 6,
    bendingStiffness: 0.25,
    gravity: -1.6,
    clearance: 0.011,
    leftAttachmentOffset: [-0.022, 0.145, 0.01],
    rightAttachmentOffset: [0.022, 0.145, 0.01],
    guides: {
      leftNeck: [-0.165, 0.27, -0.03],
      rearNape: [0, 0.30, -0.175],
      rightNeck: [0.165, 0.27, -0.03],
    },
  },
  suspension: {
    pivotOffsetY: 0.145,
    maxSwingAngle: 0.18,
    damping: 0.9,
    stiffness: 16,
    gravity: 9.8,
  },
};

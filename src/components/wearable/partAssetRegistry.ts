export type PartRenderMode = "opaque" | "transparent";

export interface PartAssetConfig {
  id: string;
  name: string;
  url: string;
  scale: number;
  rotation: [number, number, number];
  assembledPosition: [number, number, number];
  explodedPosition: [number, number, number];
  selectionIds: string[];
  renderMode?: PartRenderMode;
}

/**
 * Uniformly scales meter-authored CAD/GLB parts (casing height 0.0785 m)
 * to match the ~1.73-unit CareLink device presentation frame.
 */
const UNIFORM_MODEL_SCALE = 22;

export const PART_ASSET_REGISTRY: PartAssetConfig[] = [
  {
    id: "front_shell",
    name: "Front white enclosure",
    url: "/models/casing_front_white.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0, 0, 0.055],
    explodedPosition: [0, 0, 1.35],
    selectionIds: ["front_shell", "loop"],
    renderMode: "opaque",
  },
  {
    id: "clear_cover",
    name: "Clear display cover",
    url: "/models/casing_clear.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0, 0, 0.035],
    explodedPosition: [0, 0, 0.95],
    selectionIds: ["clear_cover"],
    renderMode: "transparent",
  },
  {
    id: "oled",
    name: "OLED display",
    url: "/models/oled_display.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0, 0.18, 0.02],
    explodedPosition: [0, 0.22, 0.62],
    selectionIds: ["oled"],
    renderMode: "opaque",
  },
  {
    id: "sos",
    name: "SOS button",
    url: "/models/CareLink_SOS_Button.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0, -0.42, 0.025],
    explodedPosition: [0, -0.46, 0.68],
    selectionIds: ["sos"],
    renderMode: "opaque",
  },
  {
    id: "esp32_max",
    name: "ESP32 + MAX30102 assembly",
    url: "/models/CareLink_ESP32_MAX30102_Assembly.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0, 0.06, -0.025],
    explodedPosition: [0, 0.06, 0.12],
    selectionIds: ["esp32", "max"],
    renderMode: "opaque",
  },
  {
    id: "mpu",
    name: "MPU6050 motion sensor",
    url: "/models/CareLink_MPU6050_Breakout.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0.2, 0.24, -0.01],
    explodedPosition: [0.58, 0.44, -0.14],
    selectionIds: ["mpu"],
    renderMode: "opaque",
  },
  {
    id: "speaker",
    name: "Buzzer & audio module",
    url: "/models/CareLink_Buzzer.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [-0.22, 0.14, -0.01],
    explodedPosition: [-0.58, 0.44, -0.14],
    selectionIds: ["speaker"],
    renderMode: "opaque",
  },
  {
    id: "battery",
    name: "LiPo battery (3.7V 320mAh)",
    url: "/models/CareLink_LiPo_Battery_3V7_320mAh.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0, -0.04, -0.035],
    explodedPosition: [0, -0.08, -0.55],
    selectionIds: ["battery"],
    renderMode: "opaque",
  },
  {
    id: "usbc",
    name: "USB-C charging board",
    url: "/models/usb_c_board.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, 0, 0],
    assembledPosition: [0, -0.64, -0.015],
    explodedPosition: [0, -0.88, -0.72],
    selectionIds: ["usbc"],
    renderMode: "opaque",
  },
  {
    id: "rear_shell",
    name: "Rear white enclosure",
    url: "/models/casing_back_white.glb",
    scale: UNIFORM_MODEL_SCALE,
    rotation: [0, Math.PI, 0],
    assembledPosition: [0, 0, -0.055],
    explodedPosition: [0, 0, -1.25],
    selectionIds: ["rear_shell"],
    renderMode: "opaque",
  },
];


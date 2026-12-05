import type {
  HealthEvent,
  LaboratoryResult,
  SimulationScenarioId,
  VirtualDeviceState,
  VitalReading,
} from "./types";

export interface ScenarioDefinition {
  id: SimulationScenarioId;
  label: string;
  description: string;
  baseHr: number;
  baseSpo2: number;
  motionIndex: number;
  sensorQuality: VirtualDeviceState["sensorQuality"];
  labResult?: Omit<LaboratoryResult, "id" | "patientId" | "recordedAt">;
  eventType: HealthEvent["type"];
  urgent: boolean;
}

export const SCENARIO_DEFINITIONS: Record<SimulationScenarioId, ScenarioDefinition> = {
  "normal-day": {
    id: "normal-day",
    label: "Normal baseline",
    description: "Steady resting heart rate, normal SpO2, and light daily movement.",
    baseHr: 72,
    baseSpo2: 98,
    motionIndex: 1.2,
    sensorQuality: "good",
    eventType: "normal_reading",
    urgent: false,
  },
  "elevated-hr": {
    id: "elevated-hr",
    label: "Elevated heart rate",
    description: "Synthetic sustained heart rate around 112 bpm for clinician review.",
    baseHr: 112,
    baseSpo2: 96,
    motionIndex: 1.8,
    sensorQuality: "good",
    eventType: "suspected_anomaly",
    urgent: true,
  },
  "low-spo2": {
    id: "low-spo2",
    label: "Low SpO2",
    description: "Synthetic SpO2 dip to 90% with fair optical signal quality.",
    baseHr: 94,
    baseSpo2: 90,
    motionIndex: 0.9,
    sensorQuality: "fair",
    eventType: "suspected_anomaly",
    urgent: true,
  },
  "suspected-fall": {
    id: "suspected-fall",
    label: "Suspected fall",
    description: "Sudden motion spike followed by stillness; triggers patient confirmation.",
    baseHr: 104,
    baseSpo2: 95,
    motionIndex: 4.6,
    sensorQuality: "good",
    eventType: "suspected_fall",
    urgent: true,
  },
  "manual-sos": {
    id: "manual-sos",
    label: "Manual SOS",
    description: "Physical SOS button pressed on the virtual CareLink pendant.",
    baseHr: 108,
    baseSpo2: 95,
    motionIndex: 1.5,
    sensorQuality: "good",
    eventType: "manual_sos",
    urgent: true,
  },
  "missed-medication": {
    id: "missed-medication",
    label: "Missed medication",
    description: "Scheduled morning dose marked missed in the patient reminder timeline.",
    baseHr: 76,
    baseSpo2: 97,
    motionIndex: 1.1,
    sensorQuality: "good",
    eventType: "medication_event",
    urgent: false,
  },
  "high-glucose-lab": {
    id: "high-glucose-lab",
    label: "High-glucose lab",
    description: "Independently entered simulated laboratory fasting glucose (not from wearable).",
    baseHr: 75,
    baseSpo2: 98,
    motionIndex: 1.0,
    sensorQuality: "good",
    labResult: {
      metric: "fasting_glucose",
      value: 148,
      unit: "mg/dL",
      referenceRange: "70–99 mg/dL",
      source: "simulated_lab",
      isSimulated: true,
    },
    eventType: "lab_entry",
    urgent: false,
  },
};

export function generateScenarioTick(
  patientId: string,
  scenarioId: SimulationScenarioId,
  tickIndex: number,
  nowIso: string = new Date().toISOString(),
): {
  vitals: VitalReading[];
  event: HealthEvent;
  lab?: LaboratoryResult;
} {
  const def = SCENARIO_DEFINITIONS[scenarioId];
  const wave = Math.round(Math.sin(tickIndex * 0.8) * 2);
  const hr = def.baseHr + wave;
  const spo2 = Math.min(100, Math.max(85, def.baseSpo2 + (tickIndex % 3 === 0 ? 0 : 1)));

  const vitals: VitalReading[] = [
    {
      id: `vital-hr-${tickIndex}-${Date.now()}`,
      patientId,
      metric: "heart_rate",
      value: hr,
      unit: "bpm",
      source: "virtual_wearable",
      isSimulated: true,
      recordedAt: nowIso,
      scenarioId,
    },
    {
      id: `vital-spo2-${tickIndex}-${Date.now()}`,
      patientId,
      metric: "spo2",
      value: spo2,
      unit: "%",
      source: "virtual_wearable",
      isSimulated: true,
      recordedAt: nowIso,
      scenarioId,
    },
  ];

  const event: HealthEvent = {
    id: `evt-${tickIndex}-${Date.now()}`,
    patientId,
    type: def.eventType,
    title: `${def.label} (Simulated)`,
    detail: def.description,
    urgent: def.urgent,
    source: def.labResult ? "simulated_lab" : "virtual_wearable",
    isSimulated: true,
    recordedAt: nowIso,
  };

  const lab: LaboratoryResult | undefined = def.labResult
    ? {
        ...def.labResult,
        id: `lab-${tickIndex}-${Date.now()}`,
        patientId,
        recordedAt: nowIso,
      }
    : undefined;

  return { vitals, event, lab };
}

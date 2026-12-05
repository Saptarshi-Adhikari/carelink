export type DataSource =
  | "virtual_wearable"
  | "simulated_lab"
  | "clinician_demo"
  | "patient_demo";

export type DashboardRole = "patient" | "caregiver" | "doctor";

export type SimulationScenarioId =
  | "normal-day"
  | "elevated-hr"
  | "low-spo2"
  | "suspected-fall"
  | "manual-sos"
  | "missed-medication"
  | "high-glucose-lab";

export type SensorQuality = "good" | "fair" | "poor";

export interface VirtualDeviceState {
  deviceId: string;
  online: boolean;
  batteryPercent: number;
  sensorQuality: SensorQuality;
  scenarioId: SimulationScenarioId;
  isRunning: boolean;
  speedMultiplier: number;
  simulatedTimeIso: string;
  isSimulated: true;
}

export interface PatientProfile {
  id: string;
  name: string;
  age: number;
  preferredLanguage: "en" | "bn" | "hi";
  conditions: string[];
  caregiverName: string;
  doctorName: string;
  isSimulated: true;
}

export interface VitalReading {
  id: string;
  patientId: string;
  metric: "heart_rate" | "spo2" | "motion_index";
  value: number;
  unit: string;
  source: "virtual_wearable";
  isSimulated: true;
  recordedAt: string;
  scenarioId: SimulationScenarioId;
}

export interface LaboratoryResult {
  id: string;
  patientId: string;
  metric: "fasting_glucose" | "hba1c" | "blood_pressure_systolic" | "weight";
  value: number;
  unit: string;
  referenceRange: string;
  source: "simulated_lab";
  isSimulated: true;
  recordedAt: string;
}

export interface HealthEvent {
  id: string;
  patientId: string;
  type: "normal_reading" | "suspected_anomaly" | "suspected_fall" | "manual_sos" | "medication_event" | "lab_entry";
  title: string;
  detail: string;
  urgent: boolean;
  source: DataSource;
  isSimulated: true;
  recordedAt: string;
}

export interface PrescriptionItem {
  id: string;
  medicineName: string;
  dosage: string;
  route: string;
  frequency: string;
  timing: string;
  instructions: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  clinicianName: string;
  status: "draft" | "approved";
  startDate: string;
  endDate: string;
  items: PrescriptionItem[];
  isSimulated: true;
  createdAt: string;
}

export interface MedicationReminder {
  id: string;
  patientId: string;
  prescriptionId: string;
  medicineName: string;
  dosage: string;
  scheduledTime: string;
  status: "pending" | "taken" | "missed" | "snoozed";
  updatedAt: string;
  isSimulated: true;
}

export interface AlertAcknowledgement {
  caregiverName: string;
  acknowledgedAt: string;
  note?: string;
}

export interface Alert {
  id: string;
  patientId: string;
  reason: string;
  severity: "info" | "warning" | "critical";
  status: "open" | "acknowledged" | "resolved";
  channelsSimulated: ("dashboard" | "sms_demo" | "whatsapp_demo" | "112_consent_gate_demo")[];
  acknowledgement?: AlertAcknowledgement;
  createdAt: string;
  isSimulated: true;
}

export interface AIInsight {
  id: string;
  patientId: string;
  audience: DashboardRole;
  summary: string;
  highlights: string[];
  citedRecordIds: string[];
  cautionNote: string;
  generatedAt: string;
  isDemoGenerated: true;
}

export interface PatientDataset {
  profile: PatientProfile;
  vitals: VitalReading[];
  labs: LaboratoryResult[];
  events: HealthEvent[];
  prescriptions: Prescription[];
  reminders: MedicationReminder[];
  alerts: Alert[];
}

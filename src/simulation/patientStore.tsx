import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { generateScenarioTick } from "./scenarioEngine";
import type {
  Alert,
  DashboardRole,
  MedicationReminder,
  PatientDataset,
  Prescription,
  SimulationScenarioId,
  VirtualDeviceState,
} from "./types";

const STORAGE_KEY = "carelink-simulation-store-v1";

function createSeedDatasets(): PatientDataset[] {
  const now = new Date().toISOString();
  return [
    {
      profile: {
        id: "patient-001",
        name: "Radha Das",
        age: 72,
        preferredLanguage: "bn",
        conditions: ["Hypertension", "Type 2 diabetes"],
        caregiverName: "Meera Das",
        doctorName: "Dr. Ananya Sen",
        isSimulated: true,
      },
      vitals: [
        {
          id: "v-seed-1",
          patientId: "patient-001",
          metric: "heart_rate",
          value: 72,
          unit: "bpm",
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
          scenarioId: "normal-day",
        },
        {
          id: "v-seed-2",
          patientId: "patient-001",
          metric: "spo2",
          value: 98,
          unit: "%",
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
          scenarioId: "normal-day",
        },
      ],
      labs: [
        {
          id: "lab-seed-1",
          patientId: "patient-001",
          metric: "fasting_glucose",
          value: 105,
          unit: "mg/dL",
          referenceRange: "70–99 mg/dL",
          source: "simulated_lab",
          isSimulated: true,
          recordedAt: now,
        },
        {
          id: "lab-seed-2",
          patientId: "patient-001",
          metric: "hba1c",
          value: 6.4,
          unit: "%",
          referenceRange: "< 6.5%",
          source: "simulated_lab",
          isSimulated: true,
          recordedAt: now,
        },
      ],
      events: [
        {
          id: "evt-seed-1",
          patientId: "patient-001",
          type: "normal_reading",
          title: "Morning baseline check (Simulated)",
          detail: "Resting vitals within sample baseline.",
          urgent: false,
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
        },
      ],
      prescriptions: [
        {
          id: "rx-seed-1",
          patientId: "patient-001",
          clinicianName: "Dr. Ananya Sen",
          status: "approved",
          startDate: "2026-12-01",
          endDate: "2026-12-31",
          isSimulated: true,
          createdAt: now,
          items: [
            {
              id: "rx-item-1",
              medicineName: "Sample Amlodipine",
              dosage: "5 mg",
              route: "Oral",
              frequency: "Once daily",
              timing: "08:00 AM",
              instructions: "Take after breakfast (sample demo schedule).",
            },
            {
              id: "rx-item-2",
              medicineName: "Sample Metformin",
              dosage: "500 mg",
              route: "Oral",
              frequency: "Once daily",
              timing: "08:00 PM",
              instructions: "Take with dinner (sample demo schedule).",
            },
          ],
        },
      ],
      reminders: [
        {
          id: "rem-seed-1",
          patientId: "patient-001",
          prescriptionId: "rx-seed-1",
          medicineName: "Sample Amlodipine",
          dosage: "5 mg",
          scheduledTime: "08:00 AM",
          status: "taken",
          updatedAt: now,
          isSimulated: true,
        },
        {
          id: "rem-seed-2",
          patientId: "patient-001",
          prescriptionId: "rx-seed-1",
          medicineName: "Sample Metformin",
          dosage: "500 mg",
          scheduledTime: "08:00 PM",
          status: "pending",
          updatedAt: now,
          isSimulated: true,
        },
      ],
      alerts: [],
    },
    {
      profile: {
        id: "patient-002",
        name: "Arjun Sen",
        age: 76,
        preferredLanguage: "en",
        conditions: ["Coronary artery disease", "Mild arrhythmia"],
        caregiverName: "Priya Sen",
        doctorName: "Dr. Ananya Sen",
        isSimulated: true,
      },
      vitals: [
        {
          id: "v-seed-201",
          patientId: "patient-002",
          metric: "heart_rate",
          value: 78,
          unit: "bpm",
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
          scenarioId: "normal-day",
        },
        {
          id: "v-seed-202",
          patientId: "patient-002",
          metric: "spo2",
          value: 97,
          unit: "%",
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
          scenarioId: "normal-day",
        },
      ],
      labs: [
        {
          id: "lab-seed-201",
          patientId: "patient-002",
          metric: "blood_pressure_systolic",
          value: 132,
          unit: "mmHg",
          referenceRange: "< 130 mmHg",
          source: "simulated_lab",
          isSimulated: true,
          recordedAt: now,
        },
      ],
      events: [
        {
          id: "evt-seed-201",
          patientId: "patient-002",
          type: "normal_reading",
          title: "Morning baseline check (Simulated)",
          detail: "Resting vitals within sample baseline.",
          urgent: false,
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
        },
      ],
      prescriptions: [],
      reminders: [
        {
          id: "rem-seed-201",
          patientId: "patient-002",
          prescriptionId: "rx-seed-201",
          medicineName: "Sample Atorvastatin",
          dosage: "10 mg",
          scheduledTime: "09:00 PM",
          status: "pending",
          updatedAt: now,
          isSimulated: true,
        },
      ],
      alerts: [],
    },
    {
      profile: {
        id: "patient-003",
        name: "Lakshmi Devi",
        age: 69,
        preferredLanguage: "hi",
        conditions: ["Osteoarthritis", "Mild hypertension"],
        caregiverName: "Rohan Verma",
        doctorName: "Dr. Vikram Rao",
        isSimulated: true,
      },
      vitals: [
        {
          id: "v-seed-301",
          patientId: "patient-003",
          metric: "heart_rate",
          value: 70,
          unit: "bpm",
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
          scenarioId: "normal-day",
        },
        {
          id: "v-seed-302",
          patientId: "patient-003",
          metric: "spo2",
          value: 98,
          unit: "%",
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
          scenarioId: "normal-day",
        },
      ],
      labs: [
        {
          id: "lab-seed-301",
          patientId: "patient-003",
          metric: "weight",
          value: 58,
          unit: "kg",
          referenceRange: "Sample baseline",
          source: "simulated_lab",
          isSimulated: true,
          recordedAt: now,
        },
      ],
      events: [
        {
          id: "evt-seed-301",
          patientId: "patient-003",
          type: "normal_reading",
          title: "Morning baseline check (Simulated)",
          detail: "Resting vitals within sample baseline.",
          urgent: false,
          source: "virtual_wearable",
          isSimulated: true,
          recordedAt: now,
        },
      ],
      prescriptions: [],
      reminders: [
        {
          id: "rem-seed-301",
          patientId: "patient-003",
          prescriptionId: "rx-seed-301",
          medicineName: "Sample Calcium + D3",
          dosage: "500 mg",
          scheduledTime: "08:30 AM",
          status: "taken",
          updatedAt: now,
          isSimulated: true,
        },
      ],
      alerts: [],
    },
  ];
}

interface StorePayload {
  patients: PatientDataset[];
  activePatientId: string;
  activeRole: DashboardRole;
  device: VirtualDeviceState;
}

function loadInitialStore(): StorePayload {
  const fallback: StorePayload = {
    patients: createSeedDatasets(),
    activePatientId: "patient-001",
    activeRole: "patient",
    device: {
      deviceId: "CARELINK-SIM-01",
      online: true,
      batteryPercent: 86,
      sensorQuality: "good",
      scenarioId: "normal-day",
      isRunning: false,
      speedMultiplier: 1,
      simulatedTimeIso: new Date().toISOString(),
      isSimulated: true,
    },
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as StorePayload;
    if (!Array.isArray(parsed.patients) || parsed.patients.length === 0) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

interface PatientStoreContextValue {
  patients: PatientDataset[];
  activePatient: PatientDataset;
  activeRole: DashboardRole;
  device: VirtualDeviceState;
  setActiveRole: (role: DashboardRole) => void;
  setActivePatientId: (id: string) => void;
  triggerScenario: (scenarioId: SimulationScenarioId) => void;
  toggleSimulation: () => void;
  setSpeedMultiplier: (speed: 1 | 5 | 10) => void;
  acknowledgeAlert: (alertId: string) => void;
  updateReminderStatus: (reminderId: string, status: MedicationReminder["status"]) => void;
  addPrescription: (rx: Omit<Prescription, "id" | "createdAt" | "isSimulated">) => void;
  resetStore: () => void;
}

const PatientStoreContext = createContext<PatientStoreContextValue | null>(null);

export function PatientStoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StorePayload>(loadInitialStore);
  const [tickCount, setTickCount] = useState(1);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [store]);

  const setActiveRole = useCallback((role: DashboardRole) => {
    setStore((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const toggleSimulation = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      device: { ...prev.device, isRunning: !prev.device.isRunning },
    }));
  }, []);

  const setSpeedMultiplier = useCallback((speed: 1 | 5 | 10) => {
    setStore((prev) => ({
      ...prev,
      device: { ...prev.device, speedMultiplier: speed },
    }));
  }, []);

  const triggerScenario = useCallback(
    (scenarioId: SimulationScenarioId) => {
      const nextTick = tickCount + 1;
      setTickCount(nextTick);
      const nowIso = new Date().toISOString();

      setStore((prev) => {
        const { vitals, event, lab } = generateScenarioTick(
          prev.activePatientId,
          scenarioId,
          nextTick,
          nowIso,
        );
        const patients = prev.patients.map((p) => {
          if (p.profile.id !== prev.activePatientId) return p;
          const newAlert: Alert | null = event.urgent
            ? {
                id: `alert-${nextTick}-${Date.now()}`,
                patientId: p.profile.id,
                reason: event.title,
                severity: scenarioId === "manual-sos" || scenarioId === "suspected-fall" ? "critical" : "warning",
                status: "open",
                channelsSimulated: ["dashboard", "sms_demo", "whatsapp_demo", "112_consent_gate_demo"],
                createdAt: nowIso,
                isSimulated: true,
              }
            : null;
          return {
            ...p,
            vitals: [...vitals, ...p.vitals].slice(0, 20),
            labs: lab ? [lab, ...p.labs].slice(0, 12) : p.labs,
            events: [event, ...p.events].slice(0, 20),
            alerts: newAlert ? [newAlert, ...p.alerts].slice(0, 10) : p.alerts,
          };
        });
        return {
          ...prev,
          patients,
          device: {
            ...prev.device,
            scenarioId,
            simulatedTimeIso: nowIso,
          },
        };
      });
    },
    [tickCount],
  );

  useEffect(() => {
    if (!store.device.isRunning) return undefined;
    const intervalMs = Math.max(400, Math.round(2500 / store.device.speedMultiplier));
    const timer = window.setInterval(() => {
      triggerScenario(store.device.scenarioId);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [store.device.isRunning, store.device.scenarioId, store.device.speedMultiplier, triggerScenario]);

  const acknowledgeAlert = useCallback((alertId: string) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => {
        if (p.profile.id !== prev.activePatientId) return p;
        return {
          ...p,
          alerts: p.alerts.map((a) =>
            a.id === alertId
              ? {
                  ...a,
                  status: "acknowledged",
                  acknowledgement: {
                    caregiverName: `${p.profile.caregiverName} (Demo Caregiver)`,
                    acknowledgedAt: nowIso,
                  },
                }
              : a,
          ),
        };
      }),
    }));
  }, []);

  const updateReminderStatus = useCallback(
    (reminderId: string, status: MedicationReminder["status"]) => {
      const nowIso = new Date().toISOString();
      setStore((prev) => ({
        ...prev,
        patients: prev.patients.map((p) => {
          if (p.profile.id !== prev.activePatientId) return p;
          return {
            ...p,
            reminders: p.reminders.map((r) =>
              r.id === reminderId ? { ...r, status, updatedAt: nowIso } : r,
            ),
          };
        }),
      }));
    },
    [],
  );

  const addPrescription = useCallback(
    (rx: Omit<Prescription, "id" | "createdAt" | "isSimulated">) => {
      const nowIso = new Date().toISOString();
      const newRx: Prescription = {
        ...rx,
        id: `rx-${Date.now()}`,
        createdAt: nowIso,
        isSimulated: true,
      };
      setStore((prev) => ({
        ...prev,
        patients: prev.patients.map((p) => {
          if (p.profile.id !== prev.activePatientId) return p;
          const newReminders: MedicationReminder[] = rx.items.map((item) => ({
            id: `rem-${Date.now()}-${item.id}`,
            patientId: p.profile.id,
            prescriptionId: newRx.id,
            medicineName: item.medicineName,
            dosage: item.dosage,
            scheduledTime: item.timing,
            status: "pending",
            updatedAt: nowIso,
            isSimulated: true,
          }));
          return {
            ...p,
            prescriptions: [newRx, ...p.prescriptions],
            reminders: [...newReminders, ...p.reminders],
          };
        }),
      }));
    },
    [],
  );

  const resetStore = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setStore(loadInitialStore());
  }, []);

  const value = useMemo<PatientStoreContextValue>(() => {
    const activePatient =
      store.patients.find((p) => p.profile.id === store.activePatientId) ?? store.patients[0];
    return {
      patients: store.patients,
      activePatient,
      activeRole: store.activeRole,
      device: store.device,
      setActiveRole,
      setActivePatientId: (id: string) => setStore((prev) => ({ ...prev, activePatientId: id })),
      triggerScenario,
      toggleSimulation,
      setSpeedMultiplier,
      acknowledgeAlert,
      updateReminderStatus,
      addPrescription,
      resetStore,
    };
  }, [
    acknowledgeAlert,
    addPrescription,
    resetStore,
    setSpeedMultiplier,
    store,
    toggleSimulation,
    triggerScenario,
    updateReminderStatus,
  ]);

  return <PatientStoreContext.Provider value={value}>{children}</PatientStoreContext.Provider>;
}

export function usePatientStore(): PatientStoreContextValue {
  const ctx = useContext(PatientStoreContext);
  if (!ctx) throw new Error("usePatientStore must be used within PatientStoreProvider");
  return ctx;
}

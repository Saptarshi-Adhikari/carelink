import type { AIInsight, DashboardRole, PatientDataset } from "./types";

/**
 * Deterministic demo AI insights engine.
 * Strictly non-diagnostic: never chooses medicines, invents dosages,
 * or replaces clinician judgement.
 */
export function generateAIInsight(
  patient: PatientDataset,
  audience: DashboardRole,
): AIInsight {
  const latestHr = patient.vitals.find((v) => v.metric === "heart_rate");
  const latestSpo2 = patient.vitals.find((v) => v.metric === "spo2");
  const latestLab = patient.labs[0];
  const openAlerts = patient.alerts.filter((a) => a.status === "open");
  const takenCount = patient.reminders.filter((r) => r.status === "taken").length;
  const totalReminders = patient.reminders.length;

  const citedRecordIds: string[] = [];
  if (latestHr) citedRecordIds.push(latestHr.id);
  if (latestSpo2) citedRecordIds.push(latestSpo2.id);
  if (latestLab) citedRecordIds.push(latestLab.id);
  for (const a of openAlerts) citedRecordIds.push(a.id);

  const highlights: string[] = [];
  if (latestHr) {
    highlights.push(
      `Virtual wearable HR: ${latestHr.value} ${latestHr.unit}${latestHr.value > 100 ? " (elevated in simulation — suggest clinician review)" : " (within sample baseline)"}.`,
    );
  }
  if (latestSpo2) {
    highlights.push(
      `Virtual wearable SpO2: ${latestSpo2.value}${latestSpo2.unit}${latestSpo2.value < 93 ? " (low in simulation — suggest clinician review)" : ""}.`,
    );
  }
  if (latestLab) {
    highlights.push(
      `Simulated lab (${latestLab.metric.replace("_", " ")}): ${latestLab.value} ${latestLab.unit} (ref ${latestLab.referenceRange}, not measured by wearable).`,
    );
  }
  highlights.push(
    `Sample medication adherence: ${takenCount} of ${totalReminders} scheduled reminders marked taken.`,
  );

  let summary = "";
  if (audience === "patient") {
    summary =
      openAlerts.length > 0
        ? `There ${openAlerts.length === 1 ? "is" : "are"} ${openAlerts.length} open simulated alert(s) for ${patient.profile.name}. Your approved sample schedule has ${takenCount}/${totalReminders} doses marked taken.`
        : `${patient.profile.name}'s simulated wearable readings look steady. ${takenCount} of ${totalReminders} sample medication reminders are marked taken.`;
  } else if (audience === "caregiver") {
    summary =
      openAlerts.length > 0
        ? `Attention: ${openAlerts.length} open simulated alert(s) require caregiver acknowledgement. Latest sample HR is ${latestHr?.value ?? 72} bpm.`
        : `No open simulated alerts. ${takenCount}/${totalReminders} sample medication reminders completed.`;
  } else {
    summary = `Clinician review summary for ${patient.profile.name}: ${openAlerts.length} open simulated alert(s), latest virtual HR ${latestHr?.value ?? 72} bpm, SpO2 ${latestSpo2?.value ?? 98}%, and ${patient.labs.length} simulated lab entry(s).`;
  }

  return {
    id: `ai-${audience}-${Date.now()}`,
    patientId: patient.profile.id,
    audience,
    summary,
    highlights,
    citedRecordIds,
    cautionNote:
      "Demo-generated insight only. Does not diagnose conditions, choose medicines, or invent dosages.",
    generatedAt: new Date().toISOString(),
    isDemoGenerated: true,
  };
}

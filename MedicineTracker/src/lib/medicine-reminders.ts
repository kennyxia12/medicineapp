import { Platform } from "react-native";

import type { ReminderDraft } from "@/components/reminder-settings";
import { showAlert } from "@/lib/alert";
import {
  cancelReminders,
  requestPermission,
  scheduleReminders,
} from "@/lib/reminders";
import {
  isSaved,
  loadSaved,
  newMedicine,
  writeSaved,
} from "@/lib/saved-medicines";

export type SaveResult = "saved" | "denied" | "error";

export async function ensurePermission(
  reminders: ReminderDraft
): Promise<boolean> {
  return reminders.frequency === null || (await requestPermission());
}

// Nothing is saved if permission is refused or scheduling fails.
export async function saveMedicineReminders(
  name: string,
  reminders: ReminderDraft
): Promise<SaveResult> {
  let newIds: string[] = [];
  try {
    // Browsers only prompt soon after a click.
    if (!(await ensurePermission(reminders))) return "denied";

    const saved = await loadSaved();
    const existing = isSaved(saved, name) ? saved[name] : newMedicine();
    newIds = await scheduleReminders(name, { ...newMedicine(), ...reminders });
    await writeSaved({
      ...saved,
      [name]: { ...existing, ...reminders, notificationIds: newIds },
    });

    // Only cancel the old ones once the new ones are saved.
    await cancelReminders(existing.notificationIds).catch(console.error);
    return "saved";
  } catch (err) {
    console.error(err);
    await cancelReminders(newIds).catch(console.error);
    return "error";
  }
}

export async function deleteMedicine(name: string) {
  const saved = await loadSaved();
  if (!isSaved(saved, name)) return;
  await cancelReminders(saved[name].notificationIds).catch(console.error);
  delete saved[name];
  await writeSaved(saved);
}

export function alertSaveFailed(result: Exclude<SaveResult, "saved">) {
  if (result === "denied") {
    showAlert(
      "Notifications are off",
      Platform.OS === "web"
        ? "Allow notifications for this site in your browser settings, or choose 'No reminders'."
        : "Allow notifications for this app in your phone's settings, or choose 'No reminders'."
    );
  } else {
    showAlert(
      "Couldn't schedule reminders",
      "Your changes weren't saved. Please try again."
    );
  }
}

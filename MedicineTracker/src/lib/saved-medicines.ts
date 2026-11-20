import AsyncStorage from "@react-native-async-storage/async-storage";

const SAVED_KEY = "savedMedicines";

export type Frequency =
  | "once_daily"
  | "twice_daily"
  | "once_weekly"
  | "every_other_day";

export type Medicine = {
  frequency: Frequency | null; // null until the user sets up reminders
  times: string[]; // "HH:MM", one per dose
  weekday?: number; // once_weekly only: 1 = Sunday ... 7 = Saturday
  notificationIds: string[]; // scheduled notifications, so they can be cancelled
};

// Keyed by medicine name, so names stay unique like the old Set.
export type SavedMedicines = Record<string, Medicine>;

export function newMedicine(): Medicine {
  return { frequency: null, times: [], notificationIds: [] };
}

export function isSaved(saved: SavedMedicines, name: string) {
  // Own keys only, so names like "constructor" aren't mistaken for saved medicines.
  return Object.prototype.hasOwnProperty.call(saved, name);
}

export async function loadSaved(): Promise<SavedMedicines> {
  const json = await AsyncStorage.getItem(SAVED_KEY);
  if (!json) return {};
  const data = JSON.parse(json);
  // Older versions stored a plain array of names; convert those to records.
  if (Array.isArray(data)) {
    return Object.fromEntries(
      data.map((name: string) => [name, newMedicine()])
    );
  }
  return data;
}

export async function writeSaved(saved: SavedMedicines) {
  await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(saved));
}

import AsyncStorage from "@react-native-async-storage/async-storage";

const SAVED_KEY = "savedMedicines";

export type Frequency =
  | "once_daily"
  | "twice_daily"
  | "once_weekly"
  | "every_other_day";

export type Medicine = {
  frequency: Frequency | null; // null means no reminders
  times: string[]; // "HH:MM", one per dose
  weekday?: number; // 1 = Sunday ... 7 = Saturday
  notificationIds: string[];
};

export type SavedMedicines = Record<string, Medicine>;

export function newMedicine(): Medicine {
  return { frequency: null, times: [], notificationIds: [] };
}

export function isSaved(saved: SavedMedicines, name: string) {
  // Own keys only, so "constructor" and similar don't count.
  return Object.prototype.hasOwnProperty.call(saved, name);
}

export async function loadSaved(): Promise<SavedMedicines> {
  const json = await AsyncStorage.getItem(SAVED_KEY);
  if (!json) return {};
  const data = JSON.parse(json);
  // The old format was an array of names.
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

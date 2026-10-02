import AsyncStorage from "@react-native-async-storage/async-storage";

const SAVED_KEY = "savedMedicines";

// Stored as a JSON array since Sets don't serialize.
export async function loadSaved(): Promise<Set<string>> {
  const json = await AsyncStorage.getItem(SAVED_KEY);
  return new Set(json ? JSON.parse(json) : []);
}

export async function writeSaved(names: Set<string>) {
  await AsyncStorage.setItem(SAVED_KEY, JSON.stringify([...names]));
}

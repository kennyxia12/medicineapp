import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = 3000;

function getApiUrl() {
  // Override, e.g. for a deployed backend.
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;

  // The backend runs on the same computer as the Expo dev server.
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host?.endsWith(".exp.direct")) {
    // Tunnel mode doesn't forward the backend.
    console.warn(
      "Tunnel mode can't reach the backend; set EXPO_PUBLIC_API_URL or use LAN mode"
    );
  } else if (host && host !== "localhost" && host !== "127.0.0.1") {
    return `http://${host}:${API_PORT}`;
  }

  // The Android emulator's address for this computer.
  if (Platform.OS === "android") return `http://10.0.2.2:${API_PORT}`;
  return `http://localhost:${API_PORT}`;
}

export const API_URL = getApiUrl();

if (__DEV__) console.log("API_URL:", API_URL);

import { Alert, Platform } from "react-native";

// Alert.alert does nothing on web.
export function showAlert(title: string, message: string) {
  if (Platform.OS === "web") window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

import { StyleSheet } from "react-native";

// Caps widths on wide screens like web. Phones are narrower than these.
export const layout = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  controls: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
});

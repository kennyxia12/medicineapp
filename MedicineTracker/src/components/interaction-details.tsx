import { StyleSheet, Text } from "react-native";

import type { Interaction } from "@/lib/interactions";

// Clinical effect and safer alternative, each hidden when the backend has no value.
export default function InteractionDetails({ r }: { r: Interaction }) {
  return (
    <>
      {r.clinicalEffect && (
        <Text>
          <Text style={styles.label}>Clinical effect: </Text>
          {r.clinicalEffect}
        </Text>
      )}
      {r.saferAlternative && (
        <Text>
          <Text style={styles.label}>Safer alternative: </Text>
          {r.saferAlternative}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: "600",
  },
});

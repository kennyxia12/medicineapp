import { StyleSheet, Text } from "react-native";

import type { Interaction } from "@/lib/interactions";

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

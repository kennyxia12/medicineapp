import { Button, Modal, ScrollView, StyleSheet, Text, View } from "react-native";

import InteractionDetails from "@/components/interaction-details";
import type { Interaction } from "@/lib/interactions";

type Props = {
  name: string | null;
  interactions: Interaction[];
  onAddAnyway: (name: string) => void;
  onCancel: () => void;
};

const RED = "#d32f2f";
const AMBER = "#f9a825";

// Overlay card shown over the whole screen while `name` is set.
// `listed` results conflict with a saved medicine; the rest are foods or
// supplements that interact with the new medicine and get a lighter warning.
export default function Warning({
  name,
  interactions,
  onAddAnyway,
  onCancel,
}: Props) {
  const conflicts = interactions.filter((r) => r.listed);
  const foods = interactions.filter(
    (r) => !r.listed && r.foodOrSupplement.length > 0
  );
  const hasConflicts = conflicts.length > 0;

  return (
    <Modal
      visible={name !== null}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View
          style={[styles.card, { borderTopColor: hasConflicts ? RED : AMBER }]}
        >
          <ScrollView contentContainerStyle={styles.content}>
            {conflicts.map((r, i) => (
              <View key={i} style={styles.interaction}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.center}>
                  conflicts with a medicine you are already taking
                </Text>
                <Text style={styles.name}>{r.interactsWith}</Text>
                <Text style={[styles.severity, { color: RED }]}>
                  Severity: {r.severity}
                </Text>
                <InteractionDetails r={r} />
              </View>
            ))}
            {foods.length > 0 && (
              <View style={styles.foodSection}>
                <Text style={styles.foodTitle}>Be careful</Text>
                <Text style={styles.center}>
                  {name} can interact with these foods or supplements. Take
                  care when having them while on this medicine.
                </Text>
                {foods.map((r, i) => (
                  <View key={i} style={styles.interaction}>
                    <Text style={styles.foodName}>
                      {r.interactsWith} ({r.foodOrSupplement.join(", ")})
                    </Text>
                    <Text style={styles.severity}>Severity: {r.severity}</Text>
                    <InteractionDetails r={r} />
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
          <Button
            title={hasConflicts ? "Add Anyway" : "Add"}
            color={hasConflicts ? RED : undefined}
            onPress={() => name && onAddAnyway(name)}
          />
          <Button title="Cancel" onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  card: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "80%",
    gap: 12,
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderTopWidth: 6,
  },
  content: {
    gap: 20,
  },
  interaction: {
    gap: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  center: {
    textAlign: "center",
  },
  severity: {
    fontWeight: "600",
    textAlign: "center",
  },
  foodSection: {
    gap: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff8e1",
    borderLeftWidth: 4,
    borderLeftColor: AMBER,
  },
  foodTitle: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  foodName: {
    fontWeight: "600",
    textAlign: "center",
  },
});

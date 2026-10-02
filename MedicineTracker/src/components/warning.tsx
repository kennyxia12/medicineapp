import { Button, Modal, ScrollView, StyleSheet, Text, View } from "react-native";

// Matches the Interaction type returned by POST /interactions/check in the backend.
export type Interaction = {
  drug: string;
  interactsWith: string;
  severity: string | null;
  mechanism: string | null;
  clinicalEffect: string | null;
  saferAlternative: string | null;
  clinicalManagement: string | null;
  reference: string | null;
};

type Props = {
  name: string | null;
  interactions: Interaction[];
  onAddAnyway: (name: string) => void;
  onCancel: () => void;
};

// Overlay card shown over the whole screen while `name` is set.
export default function Warning({
  name,
  interactions,
  onAddAnyway,
  onCancel,
}: Props) {
  return (
    <Modal
      visible={name !== null}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <ScrollView contentContainerStyle={styles.content}>
            {interactions.map((r, i) => (
              <View key={i} style={styles.interaction}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.center}>
                  conflicts with a medicine you are already taking
                </Text>
                <Text style={styles.name}>{r.interactsWith}</Text>
                <Text style={styles.severity}>Severity: {r.severity}</Text>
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
              </View>
            ))}
          </ScrollView>
          <Button
            title="Add Anyway"
            color="#d32f2f"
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
    borderTopColor: "#d32f2f",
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
    color: "#d32f2f",
    textAlign: "center",
  },
  label: {
    fontWeight: "600",
  },
});

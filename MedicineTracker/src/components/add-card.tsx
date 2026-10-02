import { Button, Modal, StyleSheet, Text, View } from "react-native";

type Props = {
  name: string | null;
  onAdd: (name: string) => void;
  onCancel: () => void;
};

// Overlay card shown over the whole screen while `name` is set.
export default function AddCard({ name, onAdd, onCancel }: Props) {
  return (
    <Modal
      visible={name !== null}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.name}>{name}</Text>
          <Button title="Add" onPress={() => name && onAdd(name)} />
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
    alignItems: "center",
    gap: 12,
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});

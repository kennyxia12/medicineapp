import { Button, Modal, StyleSheet, Text, View } from "react-native";

import { loadSaved, writeSaved } from "@/lib/saved-medicines";

type Props = {
  name: string | null;
  onClose: () => void;
};

// Overlay card shown over the whole screen while `name` is set.
export default function DisplayCard({ name, onClose }: Props) {
  // Deletes straight from storage; the parent reloads the list in onClose.
  const handleDelete = async () => {
    if (name === null) return;
    try {
      const saved = await loadSaved();
      delete saved[name];
      await writeSaved(saved);
    } catch (err) {
      console.error(err);
    }
    onClose();
  };

  return (
    <Modal
      visible={name !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.name}>{name}</Text>
          <Button title="Delete" color="#d32f2f" onPress={handleDelete} />
          <Button title="Close" onPress={onClose} />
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

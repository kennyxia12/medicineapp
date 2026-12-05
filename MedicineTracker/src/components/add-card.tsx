import { useEffect, useState } from "react";
import { Button, Modal, StyleSheet, Text, View } from "react-native";

import ReminderSettings, {
  noReminders,
  type ReminderDraft,
} from "@/components/reminder-settings";

type Props = {
  name: string | null;
  onAdd: (name: string, reminders: ReminderDraft) => void;
  onCancel: () => void;
};

export default function AddCard({ name, onAdd, onCancel }: Props) {
  const [reminders, setReminders] = useState<ReminderDraft>(noReminders());
  useEffect(() => {
    setReminders(noReminders());
  }, [name]);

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
          <ReminderSettings value={reminders} onChange={setReminders} />
          <Button title="Add" onPress={() => name && onAdd(name, reminders)} />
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

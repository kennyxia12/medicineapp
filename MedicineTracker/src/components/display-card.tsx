import { useEffect, useState } from "react";
import { Button, Modal, StyleSheet, Text, View } from "react-native";

import ReminderSettings, {
  type ReminderDraft,
} from "@/components/reminder-settings";
import {
  alertSaveFailed,
  deleteMedicine,
  saveMedicineReminders,
} from "@/lib/medicine-reminders";
import type { Medicine } from "@/lib/saved-medicines";

type Props = {
  name: string | null;
  medicine: Medicine | null;
  onClose: () => void;
};

function toDraft(medicine: Medicine | null): ReminderDraft {
  return {
    frequency: medicine?.frequency ?? null,
    times: medicine?.times ?? [],
    weekday: medicine?.weekday,
  };
}

export default function DisplayCard({ name, medicine, onClose }: Props) {
  const [draft, setDraft] = useState<ReminderDraft>(toDraft(medicine));
  useEffect(() => {
    setDraft(toDraft(medicine));
  }, [name, medicine]);

  const handleSave = async () => {
    if (name === null) return;
    const result = await saveMedicineReminders(name, draft);
    if (result === "saved") onClose();
    else alertSaveFailed(result);
  };

  const handleDelete = async () => {
    if (name === null) return;
    try {
      await deleteMedicine(name);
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
          <ReminderSettings value={draft} onChange={setDraft} />
          <Button title="Save" onPress={handleSave} />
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

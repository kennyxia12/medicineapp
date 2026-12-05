import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Button,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import AddCard from "@/components/add-card";
import { noReminders, type ReminderDraft } from "@/components/reminder-settings";
import Warning from "@/components/warning";
import { showAlert } from "@/lib/alert";
import { API_URL } from "@/lib/api";
import { layout } from "@/lib/layout";
import type { Interaction } from "@/lib/interactions";
import {
  alertSaveFailed,
  ensurePermission,
  saveMedicineReminders,
} from "@/lib/medicine-reminders";
import { isSaved, loadSaved } from "@/lib/saved-medicines";

export default function AddMedicine() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [names, setNames] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [warningName, setWarningName] = useState<string | null>(null);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  // Held while the warning is open.
  const [pendingReminders, setPendingReminders] =
    useState<ReminderDraft>(noReminders());

  const saveAndGoBack = async (name: string, reminders: ReminderDraft) => {
    const result = await saveMedicineReminders(name, reminders);
    if (result !== "saved") {
      alertSaveFailed(result);
      return;
    }
    setSelected(null);
    setWarningName(null);
    router.back();
  };

  // Warns before saving if anything interacts. A failed check still saves.
  const addSaved = async (name: string, reminders: ReminderDraft) => {
    // Ask now while it still counts as the user's tap, which browsers need.
    try {
      if (!(await ensurePermission(reminders))) {
        alertSaveFailed("denied");
        return;
      }
    } catch (err) {
      console.error(err);
      alertSaveFailed("error");
      return;
    }
    try {
      const saved = await loadSaved();
      if (!isSaved(saved, name)) {
        const res = await fetch(`${API_URL}/interactions/check`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ drug: name, drugs: Object.keys(saved) }),
        });
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          console.log(data);
          setSelected(null);
          setPendingReminders(reminders);
          setInteractions(data);
          setWarningName(name);
          return;
        }
      }
    } catch (err) {
      console.error(err);
    }
    await saveAndGoBack(name, reminders);
  };

  const handleSelect = async (name: string) => {
    try {
      if (isSaved(await loadSaved(), name)) {
        showAlert(
          "Already saved",
          `${name} is already in your saved list. To change its reminders, tap it in your saved list on the home page.`
        );
        return;
      }
    } catch (err) {
      console.error(err);
    }
    setSelected(name);
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch(
        `${API_URL}/medicines/search?q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      console.log(data);
      setNames(
        Array.isArray(data)
          ? data.map((m: { name: string }) => m.name)
          : []
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[layout.controls, styles.column]}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search medicine"
          onSubmitEditing={handleSubmit}
        />
        <Button title="Submit" onPress={handleSubmit} />
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {names.map((name, i) => (
            <Button key={i} title={name} onPress={() => handleSelect(name)} />
          ))}
        </ScrollView>
      </View>
      <AddCard
        name={selected}
        onAdd={addSaved}
        onCancel={() => setSelected(null)}
      />
      <Warning
        name={warningName}
        interactions={interactions}
        onAddAnyway={(name) => saveAndGoBack(name, pendingReminders)}
        onCancel={() => setWarningName(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  column: {
    flexShrink: 1,
    gap: 12,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
  },
  list: {
    width: "100%",
    flexGrow: 0,
  },
  listContent: {
    alignItems: "center",
    gap: 12,
  },
});

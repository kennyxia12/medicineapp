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
import Warning from "@/components/warning";
import { API_URL } from "@/lib/api";
import type { Interaction } from "@/lib/interactions";
import {
  isSaved,
  loadSaved,
  newMedicine,
  writeSaved,
} from "@/lib/saved-medicines";

export default function AddMedicine() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [names, setNames] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [warningName, setWarningName] = useState<string | null>(null);
  const [interactions, setInteractions] = useState<Interaction[]>([]);

  // Write before going back so the index page sees the new name when it reloads on focus.
  const saveAndGoBack = async (name: string) => {
    try {
      const saved = await loadSaved();
      if (!isSaved(saved, name)) {
        await writeSaved({ ...saved, [name]: newMedicine() });
      }
    } catch (err) {
      console.error(err);
    }
    setSelected(null);
    setWarningName(null);
    router.back();
  };

  // Check the new medicine against everything already saved (and against foods
  // and supplements). If anything comes back, show the warning instead of
  // saving; a failed check still saves.
  const addSaved = async (name: string) => {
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
          setInteractions(data);
          setWarningName(name);
          return;
        }
      }
    } catch (err) {
      console.error(err);
    }
    await saveAndGoBack(name);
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
          <Button key={i} title={name} onPress={() => setSelected(name)} />
        ))}
      </ScrollView>
      <AddCard
        name={selected}
        onAdd={addSaved}
        onCancel={() => setSelected(null)}
      />
      <Warning
        name={warningName}
        interactions={interactions}
        onAddAnyway={saveAndGoBack}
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

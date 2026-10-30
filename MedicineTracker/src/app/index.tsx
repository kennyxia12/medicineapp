import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Button, StyleSheet, View } from "react-native";

import DisplayCard from "@/components/display-card";
import SavedMedicines from "@/components/saved-medicines";
import { loadSaved } from "@/lib/saved-medicines";

export default function Index() {
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);

  const reload = useCallback(() => {
    loadSaved().then(setSaved).catch(console.error);
  }, []);

  // Reload whenever this screen regains focus so additions from the add page show up.
  useFocusEffect(reload);

  // The card may have deleted the medicine, so re-read storage after it closes.
  const handleClose = () => {
    setSelected(null);
    reload();
  };

  return (
    <View style={styles.container}>
      <SavedMedicines names={saved} onSelect={setSelected} />
      <Button
        title="Add Medicine"
        onPress={() => router.push("/add-medicine")}
      />
      <Button title="My Conflicts" onPress={() => router.push("/conflicts")} />
      <DisplayCard name={selected} onClose={handleClose} />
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
});

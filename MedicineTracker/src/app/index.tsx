import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Button, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DisplayCard from "@/components/display-card";
import SavedMedicinesList from "@/components/saved-medicines";
import {
  remindersSupported,
  requestPermission,
  sendTestNotification,
} from "@/lib/reminders";
import { layout } from "@/lib/layout";
import { loadSaved, type SavedMedicines } from "@/lib/saved-medicines";

export default function Index() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [saved, setSaved] = useState<SavedMedicines>({});
  const [selected, setSelected] = useState<string | null>(null);

  const reload = useCallback(() => {
    loadSaved().then(setSaved).catch(console.error);
  }, []);

  useFocusEffect(reload);

  const handleClose = () => {
    setSelected(null);
    reload();
  };

  // TEMPORARY: remove with sendTestNotification.
  const handleTestNotification = async () => {
    try {
      if (!(await requestPermission())) {
        Alert.alert(
          "Notifications are off",
          "Allow notifications for this app in your phone's settings."
        );
        return;
      }
      await sendTestNotification(10);
      Alert.alert("Test scheduled", "A notification will arrive in 10 seconds.");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          Object.keys(saved).length === 0 && styles.listEmpty,
        ]}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={layout.content}>
          <SavedMedicinesList medicines={saved} onSelect={setSelected} />
        </View>
      </ScrollView>
      <View style={[styles.buttons, { paddingBottom: 16 + insets.bottom }]}>
        <View style={[layout.controls, styles.buttonColumn]}>
          <Button
            title="Add Medicine"
            onPress={() => router.push("/add-medicine")}
          />
          <Button title="My Conflicts" onPress={() => router.push("/conflicts")} />
          {remindersSupported && (
            <Button title="Test Notification" onPress={handleTestNotification} />
          )}
        </View>
      </View>
      <DisplayCard
        name={selected}
        medicine={selected ? saved[selected] ?? null : null}
        onClose={handleClose}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  listEmpty: {
    flexGrow: 1,
    justifyContent: "center",
  },
  buttons: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
  },
  buttonColumn: {
    gap: 12,
  },
});

import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Button, StyleSheet, View } from "react-native";

import DisplayCard from "@/components/display-card";
import SavedMedicinesList from "@/components/saved-medicines";
import {
  remindersSupported,
  requestPermission,
  sendTestNotification,
} from "@/lib/reminders";
import { loadSaved, type SavedMedicines } from "@/lib/saved-medicines";

export default function Index() {
  const router = useRouter();
  const [saved, setSaved] = useState<SavedMedicines>({});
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

  // TEMPORARY (reminders step 3): remove with sendTestNotification.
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
      <SavedMedicinesList medicines={saved} onSelect={setSelected} />
      <Button
        title="Add Medicine"
        onPress={() => router.push("/add-medicine")}
      />
      <Button title="My Conflicts" onPress={() => router.push("/conflicts")} />
      {remindersSupported && (
        <Button title="Test Notification" onPress={handleTestNotification} />
      )}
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

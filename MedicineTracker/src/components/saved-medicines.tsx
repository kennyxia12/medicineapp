import { Pressable, StyleSheet, Text, View } from "react-native";

import { describeReminders } from "@/components/reminder-settings";
import type { SavedMedicines } from "@/lib/saved-medicines";

type Props = {
  medicines: SavedMedicines;
  onSelect: (name: string) => void;
};

export default function SavedMedicinesList({ medicines, onSelect }: Props) {
  const names = Object.keys(medicines);
  if (names.length === 0) {
    return <Text style={styles.empty}>No medicines saved.</Text>;
  }

  return (
    <View style={styles.list}>
      {names.map((name) => (
        <Pressable
          key={name}
          style={styles.card}
          onPress={() => onSelect(name)}
          accessibilityRole="button"
        >
          <View style={styles.text}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.reminders}>
              {describeReminders(medicines[name])}
            </Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
  },
  text: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  reminders: {
    fontSize: 14,
    color: "#666",
  },
  arrow: {
    fontSize: 24,
    color: "#999",
    marginLeft: 8,
  },
  empty: {
    textAlign: "center",
    color: "#666",
  },
});

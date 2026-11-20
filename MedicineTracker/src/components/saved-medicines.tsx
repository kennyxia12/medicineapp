import { Pressable, StyleSheet, Text, View } from "react-native";

import type { SavedMedicines } from "@/lib/saved-medicines";

type Props = {
  medicines: SavedMedicines;
  onSelect: (name: string) => void;
};

export default function SavedMedicinesList({ medicines, onSelect }: Props) {
  return (
    <View style={styles.container}>
      {Object.keys(medicines).map((name) => (
        <Pressable key={name} onPress={() => onSelect(name)}>
          <Text>{name}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 4,
  },
});

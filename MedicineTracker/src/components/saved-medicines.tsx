import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  names: Set<string>;
  onSelect: (name: string) => void;
};

export default function SavedMedicines({ names, onSelect }: Props) {
  return (
    <View style={styles.container}>
      {[...names].map((name) => (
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

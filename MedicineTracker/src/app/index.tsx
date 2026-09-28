import { useState } from "react";
import { Button, StyleSheet, TextInput, View } from "react-native";

// Use your computer's LAN IP on a physical device, or http://10.0.2.2:3000 on the Android emulator.
const API_URL = "http://localhost:3000";

export default function Index() {
  const [query, setQuery] = useState("");

  const handleSubmit = async () => {
    try {
      const res = await fetch(
        `${API_URL}/medicines/search?q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      console.log(data);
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
});

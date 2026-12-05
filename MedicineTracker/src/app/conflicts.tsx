import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Button,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import InteractionDetails from "@/components/interaction-details";
import { API_URL } from "@/lib/api";
import { layout } from "@/lib/layout";
import type { Interaction } from "@/lib/interactions";
import { loadSaved } from "@/lib/saved-medicines";

const RED = "#d32f2f";
const AMBER = "#f9a825";

export default function Conflicts() {
  const router = useRouter();
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        setError(false);
        try {
          const saved = await loadSaved();
          let data: Interaction[] = [];
          const drugs = Object.keys(saved);
          if (drugs.length > 0) {
            const res = await fetch(`${API_URL}/interactions/list`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ drugs }),
            });
            const json = await res.json();
            if (!Array.isArray(json)) throw new Error(json?.error);
            data = json;
          }
          if (active) setInteractions(data);
        } catch (err) {
          console.error(err);
          if (active) setError(true);
        } finally {
          if (active) setLoading(false);
        }
      })();
      // Ignore responses after leaving the page.
      return () => {
        active = false;
      };
    }, [])
  );

  const conflicts = interactions.filter((r) => r.listed);
  const foods = interactions.filter(
    (r) => !r.listed && r.foodOrSupplement.length > 0
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.list}
        // Keeps content out from under the transparent iOS header.
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[layout.content, styles.content]}>
          {loading ? (
            <ActivityIndicator />
          ) : error ? (
            <Text style={styles.center}>Couldn't load your conflicts.</Text>
          ) : conflicts.length === 0 && foods.length === 0 ? (
            <Text style={styles.center}>No conflicts found.</Text>
          ) : (
            <>
              {conflicts.map((r, i) => (
                <View key={i} style={[styles.item, { borderLeftColor: RED }]}>
                  <Text style={styles.name}>
                    {r.drug} conflicts with {r.interactsWith}
                  </Text>
                  <Text style={[styles.severity, { color: RED }]}>
                    Severity: {r.severity}
                  </Text>
                  <InteractionDetails r={r} />
                </View>
              ))}
              {foods.length > 0 && (
                <View style={styles.foodSection}>
                  <Text style={styles.foodTitle}>Be careful</Text>
                  <Text style={styles.center}>
                    These foods or supplements can interact with your medicines.
                  </Text>
                  {foods.map((r, i) => (
                    <View key={i} style={styles.foodItem}>
                      <Text style={styles.foodName}>
                        {r.drug} with {r.interactsWith} (
                        {r.foodOrSupplement.join(", ")})
                      </Text>
                      <Text style={styles.severity}>Severity: {r.severity}</Text>
                      <InteractionDetails r={r} />
                    </View>
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
      <View style={layout.controls}>
        <Button title="Back to Home" onPress={() => router.dismissTo("/")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  list: {
    flex: 1,
  },
  content: {
    gap: 16,
  },
  center: {
    textAlign: "center",
  },
  item: {
    gap: 6,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderLeftWidth: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  severity: {
    fontWeight: "600",
  },
  foodSection: {
    gap: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff8e1",
    borderLeftWidth: 4,
    borderLeftColor: AMBER,
  },
  foodTitle: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  foodItem: {
    gap: 6,
  },
  foodName: {
    fontWeight: "600",
  },
});

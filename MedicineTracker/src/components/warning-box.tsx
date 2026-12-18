import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

const VARIANTS = {
  conflict: { header: "#d32f2f", body: "#fdecea", border: "#f5c2c0" },
  food: { header: "#b26a00", body: "#fff8e1", border: "#ffe08a" },
};

type Props = {
  title: string;
  variant: keyof typeof VARIANTS;
  gap?: number;
  children: ReactNode;
};

export default function WarningBox({ title, variant, gap = 6, children }: Props) {
  const colors = VARIANTS[variant];
  return (
    <View
      style={[
        styles.box,
        { backgroundColor: colors.body, borderColor: colors.border },
      ]}
    >
      <View style={[styles.header, { backgroundColor: colors.header }]}>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={[styles.body, { gap }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  title: {
    color: "#fff",
    fontWeight: "600",
    textAlign: "center",
  },
  body: {
    padding: 12,
  },
});

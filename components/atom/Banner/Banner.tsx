import { Text } from "@/components/ui/text";
import React from "react";
import { StyleSheet, View } from "react-native";

const BANNER_TONES = {
  info: { bg: "#e0f2fe", border: "#bae6fd", color: "#0369a1" },
  success: { bg: "#dcfce7", border: "#bbf7d0", color: "#15803d" },
  warning: { bg: "#fef3c7", border: "#fde68a", color: "#92400e" },
  danger: { bg: "#fee2e2", border: "#fecaca", color: "#b91c1c" },
};

export const Banner = ({
  tone,
  icon,
  children,
}: {
  tone: keyof typeof BANNER_TONES;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) => {
  const t = BANNER_TONES[tone];
  return (
    <View style={[styles.banner, { backgroundColor: t.bg, borderColor: t.border }]}>
      {icon}
      <Text style={[styles.text, { color: t.color }]}>{children}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  text: { flex: 1, fontSize: 13, fontWeight: "500" },
});

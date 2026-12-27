import { Text } from "@/components/ui/text";
import { SUBSCRIPTION_STATUS } from "@/src/utils/billingFormat/billingFormat";
import { StyleSheet, View } from "react-native";

const FALLBACK = { label: "Sin suscripción", bg: "#f3f4f6", color: "#4b5563" };

export const SubscriptionStatusBadge = ({ status }: { status?: string | null }) => {
  const cfg =
    (status && SUBSCRIPTION_STATUS[status as keyof typeof SUBSCRIPTION_STATUS]) || FALLBACK;
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.text, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: "flex-start" },
  text: { fontSize: 12, fontWeight: "600" },
});

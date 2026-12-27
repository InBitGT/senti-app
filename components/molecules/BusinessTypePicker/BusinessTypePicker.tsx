import { Text } from "@/components/ui/text";
import { BusinessType } from "@/src/types/onboarding/onboarding.types";
import { getIcon } from "@/src/utils/getIcon";
import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

interface Props {
  options: BusinessType[];
  value?: number | null;
  onChange: (id: number) => void;
  errorMessage?: string;
}

export const BusinessTypePicker = ({ options, value, onChange, errorMessage }: Props) => (
  <View style={{ gap: 8 }}>
    <View style={styles.grid}>
      {[...options]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((bt) => {
          const selected = bt.id === value;
          const Icon = getIcon(bt.icon || "store");
          return (
            <Pressable
              key={bt.id}
              onPress={() => onChange(bt.id)}
              style={[styles.card, selected && styles.cardSelected]}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
            >
              <View style={[styles.icon, selected && styles.iconSelected]}>
                <Icon size={22} color={selected ? "#ffffff" : "#534AB7"} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{bt.name}</Text>
                {!!bt.description && (
                  <Text style={styles.description} numberOfLines={2}>
                    {bt.description}
                  </Text>
                )}
              </View>
              {selected && <Check size={18} color="#534AB7" />}
            </Pressable>
          );
        })}
    </View>
    {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
  </View>
);

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  card: {
    flexGrow: 1,
    flexBasis: 220,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#ffffff",
  },
  cardSelected: { borderColor: "#534AB7", borderWidth: 2, backgroundColor: "#faf9ff" },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eeedfe",
  },
  iconSelected: { backgroundColor: "#534AB7" },
  name: { fontSize: 14, fontWeight: "600", color: "#111827" },
  description: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  error: { fontSize: 12, color: "#ef4444" },
});

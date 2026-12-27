import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Text } from "@/components/ui/text";
import { useAuthStore } from "@/src/store";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { CircleCheck, CircleX } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const CheckoutResultScreen = ({ outcome }: { outcome: "success" | "cancel" }) => {
  const claims = useAuthStore((s) => s.claims);
  const queryClient = useQueryClient();
  const isSuccess = outcome === "success";

  useEffect(() => {
    if (!claims) return;
    queryClient.invalidateQueries({ queryKey: ["current-subscription"] });
    queryClient.invalidateQueries({ queryKey: ["subscription-addons"] });
    queryClient.invalidateQueries({ queryKey: ["tenant-menu"] });
    queryClient.invalidateQueries({ queryKey: ["workspaces"] });
  }, [claims, queryClient]);

  const Icon = isSuccess ? CircleCheck : CircleX;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.card}>
        <View style={[styles.iconWrap, { backgroundColor: isSuccess ? "#dcfce7" : "#fee2e2" }]}>
          <Icon size={36} color={isSuccess ? "#16a34a" : "#dc2626"} />
        </View>
        <Text style={styles.title}>{isSuccess ? "¡Pago recibido!" : "Pago cancelado"}</Text>
        <Text style={styles.subtitle}>
          {isSuccess
            ? "Estamos activando tu suscripción. En unos segundos tendrás acceso a todos los módulos de tu plan."
            : "No se realizó ningún cobro. Puedes intentarlo de nuevo cuando quieras."}
        </Text>
        <View style={{ width: "100%", gap: 10, marginTop: 8 }}>
          {claims ? (
            <>
              <AppButton
                label="Ver mi suscripción"
                onPress={() => router.replace("/(drawer)/(config)/subscription")}
              />
              <AppButton
                label="Ir al inicio"
                outline
                outlineBorderColor="#d1d5db"
                outlineTextColor="#374151"
                onPress={() => router.replace("/(drawer)/dashboard")}
              />
            </>
          ) : (
            <AppButton label="Iniciar sesión" onPress={() => router.replace("/(auth)/Login")} />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center", padding: 16 },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    gap: 12,
  },
  iconWrap: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "800", color: "#0f172a", textAlign: "center" },
  subtitle: { fontSize: 14, color: "#64748b", textAlign: "center" },
});

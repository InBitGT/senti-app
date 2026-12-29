import { AppButton } from "@/components/atom/AppButton/AppButton";
import { DesktopScrollView } from "@/components/atom/DesktopScrollView/DesktopScrollView";
import { SubscriptionStatusBadge } from "@/components/atom/SubscriptionStatusBadge/SubscriptionStatusBadge";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useLogin } from "@/src/hooks/useLogin/useLogin";
import { useSwitchWorkspace } from "@/src/hooks/useWorkspaceGate/useSwitchWorkspace";
import { myWorkspacesFn } from "@/src/service/workspace/workspace.services";
import { useAuthStore, useWorkspaceSessionStore } from "@/src/store";
import { useQuery } from "@tanstack/react-query";
import { Href, router } from "expo-router";
import { Building2, Check, ChevronRight, Crown } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function SelectWorkspaceScreen() {
  const claims = useAuthStore((s) => s.claims);
  const clearClaims = useAuthStore((s) => s.clearClaims);
  const setDefault = useWorkspaceSessionStore((s) => s.setDefault);
  const { logout } = useLogin();
  const { showToast } = useCustomToast();
  const switchWorkspace = useSwitchWorkspace();
  const [remember, setRemember] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);

  const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: myWorkspacesFn, enabled: !!claims });
  const list = workspaces.data ?? [];

  const choose = (tenantId: number) => {
    if (!claims || switchWorkspace.isPending) return;
    setSelected(tenantId);
    switchWorkspace.mutate(tenantId, {
      onSuccess: () => {
        if (remember) setDefault(claims.sub, tenantId);
        router.replace("/(drawer)/dashboard" as Href);
      },
      onError: (e: Error) => {
        setSelected(null);
        showToast({ message: e.message, type: "error" });
      },
    });
  };

  const handleLogout = async () => {
    if (claims?.sub) {
      try {
        await logout.mutateAsync(claims.sub);
      } catch {}
    }
    clearClaims();
    router.dismissAll();
    router.replace("/(auth)/Login");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <DesktopScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>¿A qué empresa quieres entrar?</Text>
          <Text style={styles.subtitle}>
            {claims?.username ? `Hola ${claims.username}, ` : ""}tienes acceso a varias empresas.
          </Text>

          {workspaces.isLoading ? (
            <ActivityIndicator style={{ marginVertical: 32 }} size="large" />
          ) : workspaces.isError ? (
            <View style={{ marginTop: 20, gap: 12 }}>
              <Text style={styles.muted}>{workspaces.error.message}</Text>
              <AppButton label="Reintentar" onPress={() => workspaces.refetch()} />
            </View>
          ) : (
            <View style={styles.list}>
              {list.map((w) => {
                const busy = switchWorkspace.isPending && selected === w.tenant_id;
                return (
                  <Pressable
                    key={w.tenant_id}
                    style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                    disabled={switchWorkspace.isPending}
                    onPress={() => choose(w.tenant_id)}
                    accessibilityRole="button"
                  >
                    {w.picture ? (
                      <Image source={{ uri: w.picture }} style={styles.avatar} />
                    ) : (
                      <View style={[styles.avatar, styles.avatarFallback]}>
                        <Building2 size={20} color="#534AB7" />
                      </View>
                    )}
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={styles.titleRow}>
                        <Text style={styles.name}>{w.name}</Text>
                        {w.is_owner && <Crown size={14} color="#d97706" />}
                      </View>
                      <Text style={styles.muted}>{w.role_name}</Text>
                    </View>
                    <SubscriptionStatusBadge status={w.subscription_status} />
                    {busy ? <ActivityIndicator size="small" /> : <ChevronRight size={18} color="#9ca3af" />}
                  </Pressable>
                );
              })}
            </View>
          )}

          <Pressable
            style={styles.remember}
            onPress={() => setRemember((r) => !r)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: remember }}
          >
            <View style={[styles.checkbox, remember && styles.checkboxOn]}>
              {remember && <Check size={14} color="#ffffff" />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rememberLabel}>Recordar como predeterminada</Text>
              <Text style={styles.muted}>No te volveremos a preguntar en este dispositivo. Puedes cambiarla en Empresas.</Text>
            </View>
          </Pressable>

          <View style={{ marginTop: 20 }}>
            <AppButton label="Cerrar sesión" outline onPress={handleLogout} />
          </View>
        </View>
      </DesktopScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f1f5f9" },
  container: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 16, paddingVertical: 32 },
  card: { width: "100%", maxWidth: 560, backgroundColor: "#ffffff", borderRadius: 20, paddingVertical: 28, paddingHorizontal: 24 },
  title: { fontSize: 22, fontWeight: "800", color: "#0f172a" },
  subtitle: { fontSize: 14, color: "#64748b", marginTop: 4 },
  list: { marginTop: 20, gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  rowPressed: { backgroundColor: "#f8fafc" },
  avatar: { width: 44, height: 44, borderRadius: 12 },
  avatarFallback: { backgroundColor: "#eeedfe", alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { fontSize: 15, fontWeight: "600", color: "#111827" },
  muted: { fontSize: 12, color: "#6b7280" },
  remember: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginTop: 20 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxOn: { backgroundColor: "#534AB7", borderColor: "#534AB7" },
  rememberLabel: { fontSize: 14, fontWeight: "600", color: "#111827" },
});

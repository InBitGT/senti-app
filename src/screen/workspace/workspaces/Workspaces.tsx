import { AppButton } from "@/components/atom/AppButton/AppButton";
import { EmptyHint } from "@/components/atom/EmptyHint/EmptyHint";
import { Card, CardHeader, PageScroll } from "@/components/atom/PageLayout/PageLayout";
import { SubscriptionStatusBadge } from "@/components/atom/SubscriptionStatusBadge/SubscriptionStatusBadge";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useSwitchWorkspace } from "@/src/hooks/useWorkspaceGate/useSwitchWorkspace";
import { myWorkspacesFn } from "@/src/service/workspace/workspace.services";
import { useAuthStore, useWorkspaceSessionStore } from "@/src/store";
import { Workspace } from "@/src/types/workspace/workspace.types";
import { formatDate } from "@/src/utils/billingFormat/billingFormat";
import { useQuery } from "@tanstack/react-query";
import { Href, router } from "expo-router";
import {
  AlertTriangle,
  Building2,
  ChevronRight,
  Crown,
  LayoutList,
  LucideIcon,
  Plus,
  Puzzle,
  Receipt,
  Star,
  Users,
} from "lucide-react-native";
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from "react-native";

const QUICK_LINKS: { label: string; description: string; icon: LucideIcon; href: Href; ownerOnly?: boolean }[] = [
  {
    label: "Miembros",
    description: "Invita usuarios y asigna roles",
    icon: Users,
    href: "/(drawer)/(config)/members",
  },
  {
    label: "Suscripción",
    description: "Plan, pagos y uso",
    icon: Receipt,
    href: "/(drawer)/(config)/subscription",
    ownerOnly: true,
  },
  {
    label: "Add-ons",
    description: "Módulos y capacidad extra",
    icon: Puzzle,
    href: "/(drawer)/(config)/addons",
    ownerOnly: true,
  },
  {
    label: "Menú de módulos",
    description: "Ordena y oculta módulos",
    icon: LayoutList,
    href: "/(drawer)/(config)/modules",
  },
];

export const WorkspacesScreen = () => {
  const claims = useAuthStore((s) => s.claims);
  const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: myWorkspacesFn });
  const defaultTenant = useWorkspaceSessionStore((s) => (claims ? s.defaults[String(claims.sub)] : undefined));
  const setDefault = useWorkspaceSessionStore((s) => s.setDefault);
  const switchWorkspace = useSwitchWorkspace();
  const { showToast } = useCustomToast();

  const toggleDefault = (w: Workspace) => {
    if (!claims) return;
    const isDefault = defaultTenant === w.tenant_id;
    setDefault(claims.sub, isDefault ? null : w.tenant_id);
    showToast({
      message: isDefault
        ? "Te preguntaremos a qué empresa entrar al iniciar sesión."
        : `${w.name} es ahora tu empresa predeterminada.`,
      type: "success",
    });
  };

  const enter = (w: Workspace) => {
    if (switchWorkspace.isPending) return;
    switchWorkspace.mutate(w.tenant_id, {
      onSuccess: () => {
        showToast({ message: `Entraste a ${w.name}.`, type: "success" });
        router.replace("/(drawer)/dashboard");
      },
      onError: (e: Error) => showToast({ message: e.message, type: "error" }),
    });
  };

  if (workspaces.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (workspaces.isError) {
    return (
      <PageScroll>
        <EmptyHint icon={AlertTriangle} label="No se pudieron cargar tus empresas" description={workspaces.error.message}>
          <AppButton label="Reintentar" fullWidth={false} onPress={() => workspaces.refetch()} />
        </EmptyHint>
      </PageScroll>
    );
  }

  const list = workspaces.data ?? [];
  const current = list.find((w) => w.tenant_id === claims?.tenant_id);
  const others = list.filter((w) => w.tenant_id !== claims?.tenant_id);

  return (
    <PageScroll refreshing={workspaces.isRefetching} onRefresh={() => workspaces.refetch()}>
      {current && (
        <Card>
          <CardHeader title="Empresa actual" />
          <WorkspaceRow
            workspace={current}
            isDefault={defaultTenant === current.tenant_id}
            onToggleDefault={list.length > 1 ? () => toggleDefault(current) : undefined}
          />
          <View style={styles.links}>
            {QUICK_LINKS.filter((l) => !l.ownerOnly || current.is_owner).map((link) => (
              <Pressable
                key={link.label}
                style={styles.link}
                onPress={() => router.navigate(link.href)}
              >
                <View style={styles.linkIcon}>
                  <link.icon size={18} color="#534AB7" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.linkLabel}>{link.label}</Text>
                  <Text style={styles.muted}>{link.description}</Text>
                </View>
                <ChevronRight size={18} color="#9ca3af" />
              </Pressable>
            ))}
          </View>
        </Card>
      )}

      <Card>
        <CardHeader
          title="Mis empresas"
          subtitle="Empresas a las que tienes acceso"
          right={
            <AppButton
              label="Nueva empresa"
              icon={Plus}
              fullWidth={false}
              shrinkOnMobile
              onPress={() => router.navigate("/(drawer)/(config)/(form)/workspace_form")}
            />
          }
        />
        {others.length === 0 ? (
          <Text style={styles.muted}>No perteneces a otras empresas.</Text>
        ) : (
          <View style={{ gap: 4 }}>
            {others.map((w) => (
              <WorkspaceRow
                key={w.tenant_id}
                workspace={w}
                isDefault={defaultTenant === w.tenant_id}
                onToggleDefault={() => toggleDefault(w)}
                onEnter={() => enter(w)}
                entering={switchWorkspace.isPending && switchWorkspace.variables === w.tenant_id}
              />
            ))}
          </View>
        )}
      </Card>
    </PageScroll>
  );
};

type WorkspaceRowProps = {
  workspace: Workspace;
  isDefault?: boolean;
  onToggleDefault?: () => void;
  onEnter?: () => void;
  entering?: boolean;
};

const WorkspaceRow = ({ workspace, isDefault, onToggleDefault, onEnter, entering }: WorkspaceRowProps) => (
  <View style={styles.row}>
    {workspace.picture ? (
      <Image source={{ uri: workspace.picture }} style={styles.avatar} />
    ) : (
      <View style={[styles.avatar, styles.avatarFallback]}>
        <Building2 size={20} color="#534AB7" />
      </View>
    )}
    <View style={{ flex: 1, gap: 2 }}>
      <View style={styles.titleRow}>
        <Text style={styles.name}>{workspace.name}</Text>
        {workspace.is_owner && <Crown size={14} color="#d97706" />}
      </View>
      <Text style={styles.muted}>
        {workspace.role_name}
        {workspace.last_access_at ? ` · Último acceso ${formatDate(workspace.last_access_at)}` : ""}
      </Text>
    </View>
    <SubscriptionStatusBadge status={workspace.subscription_status} />
    {onToggleDefault && (
      <Pressable
        onPress={onToggleDefault}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={isDefault ? "Quitar como predeterminada" : "Usar como predeterminada"}
      >
        <Star size={18} color={isDefault ? "#d97706" : "#cbd5e1"} fill={isDefault ? "#d97706" : "transparent"} />
      </Pressable>
    )}
    {onEnter && (
      <AppButton label="Entrar" fullWidth={false} outline isLoading={entering} onPress={onEnter} />
    )}
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f5f5f5" },
  muted: { fontSize: 12, color: "#6b7280" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  avatar: { width: 44, height: 44, borderRadius: 12 },
  avatarFallback: { backgroundColor: "#eeedfe", alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { fontSize: 15, fontWeight: "600", color: "#111827" },
  links: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 },
  link: {
    flexGrow: 1,
    flexBasis: 220,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  linkIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#eeedfe",
    alignItems: "center",
    justifyContent: "center",
  },
  linkLabel: { fontSize: 14, fontWeight: "600", color: "#111827" },
});

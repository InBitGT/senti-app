import { AppButton } from "@/components/atom/AppButton/AppButton";
import { AppInput } from "@/components/atom/AppInput/AppInput";
import { EmptyHint } from "@/components/atom/EmptyHint/EmptyHint";
import { Card, CardHeader, PageScroll } from "@/components/atom/PageLayout/PageLayout";
import { ConfirmModal } from "@/components/molecules/ConfirmModal/ConfirmModal";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useWorkspace } from "@/src/hooks/useWorkspace/useWorkspace";
import { rolesFn } from "@/src/service/user/user.services";
import { useAuthStore } from "@/src/store";
import { TransferOwnerRequest, WorkspaceMember } from "@/src/types/workspace/workspace.types";
import { formatDate } from "@/src/utils/billingFormat/billingFormat";
import { getInitials } from "@/src/utils/getInitials";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { AlertTriangle, Crown, Shield, Trash2, UserPlus, Users } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Dialog =
  | { kind: "add" }
  | { kind: "role"; member: WorkspaceMember }
  | { kind: "remove"; member: WorkspaceMember }
  | { kind: "transfer"; member: WorkspaceMember }
  | null;

export const MembersScreen = () => {
  const { showToast } = useCustomToast();
  const claims = useAuthStore((s) => s.claims);
  const { members, addMember, updateMemberRole, removeMember, transferOwner } = useWorkspace();
  const roles = useQuery({ queryKey: ["role"], queryFn: rolesFn });

  const [dialog, setDialog] = useState<Dialog>(null);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [roleId, setRoleId] = useState<number | null>(null);
  const [billing, setBilling] = useState<TransferOwnerRequest["billing"]>("keep");

  const list = members.data ?? [];
  const me = list.find((m) => m.user_id === claims?.sub);
  const iAmOwner = !!me?.is_owner;

  const close = () => {
    setDialog(null);
    setEmail("");
    setEmailError(undefined);
    setRoleId(null);
    setBilling("keep");
  };

  const onError = (e: Error) => {
    const isLimit = /l[ií]mite|limit/i.test(e.message);
    showToast({
      message: isLimit
        ? `${e.message}. Amplía la capacidad desde Add-ons.`
        : e.message,
      type: "error",
      duration: isLimit ? 5000 : 3000,
    });
  };

  const openRole = (member: WorkspaceMember) => {
    setRoleId(member.role_id);
    setDialog({ kind: "role", member });
  };

  const handleConfirm = () => {
    if (!dialog) return;
    const done = (message: string) => () => {
      showToast({ message, type: "success" });
      close();
    };
    switch (dialog.kind) {
      case "add": {
        const value = email.trim();
        if (!EMAIL_RE.test(value)) {
          setEmailError("Ingresa un correo válido.");
          return;
        }
        if (!roleId) return;
        addMember.mutate(
          { email: value, role_id: roleId },
          {
            onSuccess: (member) =>
              done(
                member?.invited
                  ? `Le enviamos un correo a ${value} con su contraseña temporal.`
                  : "Miembro agregado.",
              )(),
            onError,
          },
        );
        return;
      }
      case "role":
        if (!roleId) return;
        updateMemberRole.mutate(
          { userId: dialog.member.user_id, roleId },
          { onSuccess: done("Rol actualizado."), onError },
        );
        return;
      case "remove":
        removeMember.mutate(dialog.member.user_id, {
          onSuccess: done("Miembro removido."),
          onError,
        });
        return;
      case "transfer":
        transferOwner.mutate(
          { new_owner_user_id: dialog.member.user_id, billing },
          { onSuccess: done(`${displayName(dialog.member)} ahora es el propietario.`), onError },
        );
        return;
    }
  };

  if (members.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (members.isError) {
    return (
      <PageScroll>
        <EmptyHint icon={AlertTriangle} label="No se pudieron cargar los miembros" description={members.error.message}>
          <AppButton label="Reintentar" fullWidth={false} onPress={() => members.refetch()} />
        </EmptyHint>
      </PageScroll>
    );
  }

  const isPending =
    addMember.isPending ||
    updateMemberRole.isPending ||
    removeMember.isPending ||
    transferOwner.isPending;

  return (
    <PageScroll refreshing={members.isRefetching} onRefresh={() => members.refetch()}>
      <Card>
        <CardHeader
          title="Miembros"
          subtitle={`${list.length} ${list.length === 1 ? "persona" : "personas"} con acceso a ${claims?.tenant_name ?? "la empresa"}`}
          right={
            <AppButton
              label="Agregar miembro"
              icon={UserPlus}
              fullWidth={false}
              shrinkOnMobile
              onPress={() => setDialog({ kind: "add" })}
            />
          }
        />

        {list.length === 0 ? (
          <EmptyHint icon={Users} label="Aún no hay miembros" />
        ) : (
          list.map((m) => {
            const isMe = m.user_id === claims?.sub;
            const canManage = !m.is_owner && !isMe;
            return (
              <View key={m.user_id} style={styles.row}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{getInitials(displayName(m))}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.titleRow}>
                    <Text style={styles.name} numberOfLines={1}>
                      {displayName(m)}
                      {isMe ? " (tú)" : ""}
                    </Text>
                    {m.is_owner && (
                      <View style={[styles.tag, { backgroundColor: "#fef3c7" }]}>
                        <Crown size={12} color="#b45309" />
                        <Text style={[styles.tagText, { color: "#b45309" }]}>Propietario</Text>
                      </View>
                    )}
                    {!m.is_active && (
                      <View style={[styles.tag, { backgroundColor: "#f3f4f6" }]}>
                        <Text style={[styles.tagText, { color: "#4b5563" }]}>Inactivo</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.muted} numberOfLines={1}>
                    {m.email} · {m.role_name}
                    {m.last_access_at ? ` · ${formatDate(m.last_access_at)}` : ""}
                  </Text>
                </View>
                {canManage && (
                  <View style={styles.actions}>
                    <IconAction label="Cambiar rol" onPress={() => openRole(m)}>
                      <Shield size={18} color="#374151" />
                    </IconAction>
                    {iAmOwner && (
                      <IconAction label="Transferir propiedad" onPress={() => setDialog({ kind: "transfer", member: m })}>
                        <Crown size={18} color="#b45309" />
                      </IconAction>
                    )}
                    <IconAction label="Quitar miembro" onPress={() => setDialog({ kind: "remove", member: m })}>
                      <Trash2 size={18} color="#dc2626" />
                    </IconAction>
                  </View>
                )}
              </View>
            );
          })
        )}
      </Card>

      <ConfirmModal
        isOpen={dialog?.kind === "add" || dialog?.kind === "role"}
        title={dialog?.kind === "add" ? "Agregar miembro" : `Rol de ${dialog && "member" in dialog ? displayName(dialog.member) : ""}`}
        description={
          dialog?.kind === "add"
            ? "Si el correo ya tiene cuenta en Senti, se le dará acceso a esta empresa."
            : undefined
        }
        confirmLabel={dialog?.kind === "add" ? "Agregar" : "Guardar"}
        isLoading={isPending}
        isConfirmDisabled={!roleId}
        onClose={close}
        onConfirm={handleConfirm}
      >
        <View style={{ gap: 12 }}>
          {dialog?.kind === "add" && (
            <AppInput
              label="Correo electrónico"
              placeholder="correo@ejemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setEmailError(undefined);
              }}
              errorMessage={emailError}
            />
          )}
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Rol</Text>
            {roles.isLoading ? (
              <ActivityIndicator />
            ) : (
              <View style={styles.chips}>
                {(roles.data ?? []).map((r) => (
                  <Pressable
                    key={r.id}
                    onPress={() => setRoleId(r.id)}
                    style={[styles.chip, roleId === r.id && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, roleId === r.id && styles.chipTextActive]}>
                      {r.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>
      </ConfirmModal>

      <ConfirmModal
        isOpen={dialog?.kind === "remove"}
        title="Quitar miembro"
        description={
          dialog?.kind === "remove"
            ? `${displayName(dialog.member)} perderá el acceso a esta empresa.`
            : undefined
        }
        confirmLabel="Quitar"
        danger
        isLoading={isPending}
        onClose={close}
        onConfirm={handleConfirm}
      />

      <ConfirmModal
        isOpen={dialog?.kind === "transfer"}
        title="Transferir propiedad"
        description={
          dialog?.kind === "transfer"
            ? `${displayName(dialog.member)} será el nuevo propietario de la empresa. Tú seguirás como miembro.`
            : undefined
        }
        confirmLabel="Transferir"
        danger
        isLoading={isPending}
        onClose={close}
        onConfirm={handleConfirm}
      >
        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Facturación</Text>
          <BillingOption
            selected={billing === "keep"}
            title="Mantener mi método de pago"
            description="La suscripción se seguirá cobrando a tu tarjeta."
            onPress={() => setBilling("keep")}
          />
          <BillingOption
            selected={billing === "switch"}
            title="Pasar el cobro al nuevo propietario"
            description="El nuevo propietario deberá registrar su tarjeta."
            onPress={() => setBilling("switch")}
          />
        </View>
      </ConfirmModal>

      {!iAmOwner && (
        <Text style={[styles.muted, { textAlign: "center" }]}>
          Solo el propietario puede transferir la empresa.{" "}
          <Text style={styles.link} onPress={() => router.navigate("/(drawer)/(config)/workspaces")}>
            Ver mis empresas
          </Text>
        </Text>
      )}
    </PageScroll>
  );
};

const displayName = (m: WorkspaceMember) =>
  [m.first_name, m.last_name].filter(Boolean).join(" ") || m.username || m.email;

const IconAction = ({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
}) => (
  <Pressable onPress={onPress} hitSlop={6} style={styles.iconBtn} accessibilityLabel={label}>
    {children}
  </Pressable>
);

const BillingOption = ({
  selected,
  title,
  description,
  onPress,
}: {
  selected: boolean;
  title: string;
  description: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.option, selected && styles.optionActive]}
    accessibilityRole="radio"
    accessibilityState={{ selected }}
  >
    <View style={[styles.radio, selected && styles.radioActive]}>
      {selected && <View style={styles.radioDot} />}
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.name}>{title}</Text>
      <Text style={styles.muted}>{description}</Text>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f5f5f5" },
  muted: { fontSize: 12, color: "#6b7280" },
  link: { fontSize: 12, color: "#534AB7", fontWeight: "600" },
  label: { fontSize: 13, fontWeight: "600", color: "#374151" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#eeedfe",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 14, fontWeight: "700", color: "#534AB7" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  name: { fontSize: 14, fontWeight: "600", color: "#111827", flexShrink: 1 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tagText: { fontSize: 11, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 2 },
  iconBtn: { padding: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#fff",
  },
  chipActive: { backgroundColor: "#111827", borderColor: "#111827" },
  chipText: { fontSize: 13, color: "#374151" },
  chipTextActive: { color: "#fff", fontWeight: "600" },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  optionActive: { borderColor: "#534AB7", backgroundColor: "#faf9ff" },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: { borderColor: "#534AB7" },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#534AB7" },
});

import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Banner } from "@/components/atom/Banner/Banner";
import { EmptyHint } from "@/components/atom/EmptyHint/EmptyHint";
import { InfoRow } from "@/components/atom/InfoRow/InfoRow";
import { Card, CardHeader, PageScroll } from "@/components/atom/PageLayout/PageLayout";
import { ConfirmModal } from "@/components/molecules/ConfirmModal/ConfirmModal";
import { Text } from "@/components/ui/text";
import { useAddon } from "@/src/hooks/useAddon/useAddon";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { currentSubscriptionFn } from "@/src/service/billing/billing.services";
import { AvailableAddon, SubscriptionAddon } from "@/src/types/billing/billing.types";
import {
  formatCents,
  intervalLabel,
  LIMIT_LABELS,
} from "@/src/utils/billingFormat/billingFormat";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Minus, Plus, Puzzle, Sparkles, Trash2 } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

const ADDON_STATUS: Record<SubscriptionAddon["addon_status"], { label: string; bg: string; color: string }> = {
  pending: { label: "Activando…", bg: "#fef3c7", color: "#b45309" },
  active: { label: "Activo", bg: "#dcfce7", color: "#16a34a" },
  removing: { label: "Se quitará", bg: "#f3f4f6", color: "#4b5563" },
  removed: { label: "Quitado", bg: "#f3f4f6", color: "#4b5563" },
  failed: { label: "Error", bg: "#fee2e2", color: "#dc2626" },
};

const capacityText = (limitKey: string | null, units: number) =>
  limitKey ? `+${units} ${LIMIT_LABELS[limitKey as keyof typeof LIMIT_LABELS].toLowerCase()}` : "";

export const AddonsScreen = () => {
  const { showToast } = useCustomToast();
  const current = useQuery({ queryKey: ["current-subscription"], queryFn: currentSubscriptionFn });
  const sub = current.data;
  const { available, owned, preview, add, changeQuantity, remove } = useAddon(sub?.id);

  const [adding, setAdding] = useState<AvailableAddon | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [removing, setRemoving] = useState<SubscriptionAddon | null>(null);

  const isActive = sub?.subscription_status === "active";
  const onError = (e: Error) => showToast({ message: e.message, type: "error" });

  const ownedVisible = useMemo(
    () => (owned.data ?? []).filter((a) => a.addon_status !== "removed"),
    [owned.data],
  );

  const availableVisible = useMemo(() => {
    const ownedIds = new Set(ownedVisible.map((a) => a.addon_id));
    return (available.data ?? [])
      .filter((a) => !ownedIds.has(a.addon.id))
      .sort(
        (a, b) =>
          Number(b.is_recommended) - Number(a.is_recommended) ||
          a.addon.sort_order - b.addon.sort_order,
      );
  }, [available.data, ownedVisible]);

  useEffect(() => {
    if (!adding || !sub) return;
    preview.mutate({ subscriptionId: sub.id, addonPriceId: adding.price.id, quantity });
  }, [adding?.price.id, quantity, sub?.id]);

  const openAdd = (item: AvailableAddon) => {
    preview.reset();
    setQuantity(1);
    setAdding(item);
  };

  const handleAdd = () => {
    if (!adding || !sub) return;
    add.mutate(
      { subscriptionId: sub.id, addonPriceId: adding.price.id, quantity },
      {
        onSuccess: () => {
          showToast({ message: `${adding.addon.name} agregado.`, type: "success" });
          setAdding(null);
        },
        onError,
      },
    );
  };

  const handleQuantity = (item: SubscriptionAddon, next: number) => {
    if (!sub || next < 1) return;
    changeQuantity.mutate(
      { subscriptionId: sub.id, addonId: item.addon_id, quantity: next },
      { onError },
    );
  };

  const handleRemove = () => {
    if (!removing || !sub) return;
    remove.mutate(
      { subscriptionId: sub.id, addonId: removing.addon_id },
      {
        onSuccess: () => {
          showToast({ message: "El add-on se quitará al final del periodo.", type: "success" });
          setRemoving(null);
        },
        onError,
      },
    );
  };

  if (current.isLoading || available.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!sub) {
    return (
      <PageScroll>
        <Card>
          <EmptyHint
            icon={Puzzle}
            label="Necesitas una suscripción activa"
            description="Contrata un plan para poder agregar módulos y capacidad extra."
          >
            <AppButton
              label="Ver planes"
              fullWidth={false}
              onPress={() => router.navigate("/(drawer)/(config)/plans")}
            />
          </EmptyHint>
        </Card>
      </PageScroll>
    );
  }

  return (
    <PageScroll
      refreshing={owned.isRefetching || available.isRefetching}
      onRefresh={() => {
        owned.refetch();
        available.refetch();
      }}
    >
      {!isActive && (
        <Banner tone="warning">
          Tu suscripción no está activa. Podrás agregar add-ons cuando se active.
        </Banner>
      )}

      <Card>
        <CardHeader title="Mis add-ons" subtitle="Se cobran junto con tu plan" />
        {owned.isLoading ? (
          <ActivityIndicator />
        ) : ownedVisible.length === 0 ? (
          <Text style={styles.muted}>Aún no tienes add-ons contratados.</Text>
        ) : (
          <View style={{ gap: 10 }}>
            {ownedVisible.map((item) => {
              const st = ADDON_STATUS[item.addon_status];
              const isCapacity = item.addon?.addon_kind === "capacity";
              const editable = item.addon_status === "active" && isActive;
              return (
                <View key={item.id} style={styles.row}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.rowTitle}>
                      <Text style={styles.name}>{item.addon?.name ?? `Add-on #${item.addon_id}`}</Text>
                      <View style={[styles.badge, { backgroundColor: st.bg }]}>
                        <Text style={[styles.badgeText, { color: st.color }]}>{st.label}</Text>
                      </View>
                    </View>
                    {item.addon_price && (
                      <Text style={styles.muted}>
                        {formatCents(item.addon_price.amount_in_cents * item.quantity, item.addon_price.currency)}{" "}
                        {intervalLabel(item.addon_price.billing_interval, item.addon_price.billing_interval_count)}
                        {isCapacity && item.addon
                          ? ` · ${capacityText(item.addon.limit_key, item.addon.unit_size * item.quantity)}`
                          : ""}
                      </Text>
                    )}
                    {item.addon_status === "failed" && !!item.last_error && (
                      <Text style={styles.error}>{item.last_error}</Text>
                    )}
                  </View>

                  {isCapacity && (
                    <Stepper
                      value={item.quantity}
                      disabled={!editable || changeQuantity.isPending}
                      onChange={(n) => handleQuantity(item, n)}
                    />
                  )}
                  {editable && (
                    <Pressable
                      onPress={() => setRemoving(item)}
                      hitSlop={8}
                      style={styles.iconBtn}
                      accessibilityLabel="Quitar add-on"
                    >
                      <Trash2 size={18} color="#dc2626" />
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </Card>

      <Card>
        <CardHeader title="Disponibles" subtitle="Amplía tu plan con módulos o capacidad" />
        {availableVisible.length === 0 ? (
          <Text style={styles.muted}>No hay más add-ons disponibles para tu plan.</Text>
        ) : (
          <View style={styles.grid}>
            {availableVisible.map((item) => (
              <View key={item.addon.id} style={styles.availableCard}>
                <View style={styles.rowTitle}>
                  <Text style={styles.name}>{item.addon.name}</Text>
                  {item.is_recommended && (
                    <View style={[styles.badge, { backgroundColor: "#eeedfe", flexDirection: "row", gap: 4 }]}>
                      <Sparkles size={12} color="#534AB7" />
                      <Text style={[styles.badgeText, { color: "#534AB7" }]}>Recomendado</Text>
                    </View>
                  )}
                </View>
                {!!item.addon.description && <Text style={styles.muted}>{item.addon.description}</Text>}
                <Text style={styles.price}>
                  {formatCents(item.price.amount_in_cents, item.price.currency)}{" "}
                  <Text style={styles.muted}>
                    {intervalLabel(item.price.billing_interval, item.price.billing_interval_count)}
                    {item.addon.addon_kind === "capacity"
                      ? ` · ${capacityText(item.addon.limit_key, item.addon.unit_size)}`
                      : ""}
                  </Text>
                </Text>
                <View style={{ marginTop: 8 }}>
                  <AppButton
                    label="Agregar"
                    icon={Plus}
                    variant="primary"
                    isDisabled={!isActive}
                    onPress={() => openAdd(item)}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>

      <ConfirmModal
        isOpen={!!adding}
        title={`Agregar ${adding?.addon.name ?? ""}`}
        confirmLabel={
          preview.data && preview.data.amount_due_now_in_cents > 0
            ? `Pagar ${formatCents(preview.data.amount_due_now_in_cents, preview.data.currency)}`
            : "Agregar"
        }
        isLoading={add.isPending}
        isConfirmDisabled={preview.isPending || preview.isError}
        onClose={() => setAdding(null)}
        onConfirm={handleAdd}
      >
        {adding && (
          <View style={{ gap: 8 }}>
            {adding.addon.addon_kind === "capacity" && (
              <View style={styles.qtyRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>Cantidad</Text>
                  <Text style={styles.muted}>
                    {capacityText(adding.addon.limit_key, adding.addon.unit_size * quantity)}
                  </Text>
                </View>
                <Stepper value={quantity} onChange={(n) => n >= 1 && setQuantity(n)} />
              </View>
            )}
            {preview.isPending ? (
              <ActivityIndicator />
            ) : preview.isError ? (
              <Text style={styles.error}>{preview.error.message}</Text>
            ) : preview.data ? (
              <>
                <InfoRow
                  label="A pagar hoy (prorrateado)"
                  value={formatCents(preview.data.amount_due_now_in_cents, preview.data.currency)}
                />
                <InfoRow
                  label="Recurrente"
                  value={`${formatCents(preview.data.recurring_in_cents, preview.data.currency)} ${intervalLabel(
                    adding.price.billing_interval,
                    adding.price.billing_interval_count,
                  )}`}
                />
              </>
            ) : null}
          </View>
        )}
      </ConfirmModal>

      <ConfirmModal
        isOpen={!!removing}
        title="Quitar add-on"
        description={`${removing?.addon?.name ?? "Este add-on"} seguirá disponible hasta el final del periodo actual y después dejará de cobrarse.`}
        confirmLabel="Quitar"
        danger
        isLoading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={handleRemove}
      />
    </PageScroll>
  );
};

const Stepper = ({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}) => (
  <View style={[styles.stepper, disabled && { opacity: 0.5 }]}>
    <Pressable
      disabled={disabled || value <= 1}
      onPress={() => onChange(value - 1)}
      style={styles.stepBtn}
      accessibilityLabel="Disminuir"
    >
      <Minus size={16} color="#111827" />
    </Pressable>
    <Text style={styles.stepValue}>{value}</Text>
    <Pressable
      disabled={disabled}
      onPress={() => onChange(value + 1)}
      style={styles.stepBtn}
      accessibilityLabel="Aumentar"
    >
      <Plus size={16} color="#111827" />
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f5f5f5" },
  muted: { fontSize: 13, color: "#6b7280" },
  error: { fontSize: 12, color: "#dc2626" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  rowTitle: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  name: { fontSize: 14, fontWeight: "600", color: "#111827" },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, alignItems: "center" },
  badgeText: { fontSize: 11, fontWeight: "600" },
  iconBtn: { padding: 6 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  availableCard: {
    flexGrow: 1,
    flexBasis: 240,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  price: { fontSize: 16, fontWeight: "700", color: "#111827", marginTop: 4 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 4 },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
  },
  stepBtn: { paddingHorizontal: 10, paddingVertical: 8 },
  stepValue: { minWidth: 28, textAlign: "center", fontSize: 14, fontWeight: "600", color: "#111827" },
});

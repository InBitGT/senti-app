import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Banner } from "@/components/atom/Banner/Banner";
import { EmptyHint } from "@/components/atom/EmptyHint/EmptyHint";
import { InfoRow } from "@/components/atom/InfoRow/InfoRow";
import { Card, PageScroll } from "@/components/atom/PageLayout/PageLayout";
import { ConfirmModal } from "@/components/molecules/ConfirmModal/ConfirmModal";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useSubscription } from "@/src/hooks/useSubscription/useSubscription";
import { myWorkspacesFn } from "@/src/service/workspace/workspace.services";
import { useAuthStore } from "@/src/store";
import {
  BillingInterval,
  ChangePlanPreview,
  PlanPrice,
  PublicPlan,
} from "@/src/types/billing/billing.types";
import {
  formatCents,
  formatDate,
  intervalLabel,
  intervalTabLabel,
  LIMIT_LABELS,
  trialLabel,
} from "@/src/utils/billingFormat/billingFormat";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { AlertTriangle, Check, Layers } from "lucide-react-native";
import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

const INTERVAL_ORDER: BillingInterval[] = ["month", "year", "week"];
const NEEDS_CHECKOUT = ["canceled", "expired", "incomplete"];

export const PlansScreen = () => {
  const { showToast } = useCustomToast();
  const claims = useAuthStore((s) => s.claims);

  const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: myWorkspacesFn });
  const businessTypeId =
    workspaces.data?.find((w) => w.tenant_id === claims?.tenant_id)?.business_type_id ?? undefined;

  const { plans, current, checkout, changePlanPreview, changePlan } =
    useSubscription(businessTypeId);

  const [interval, setInterval] = useState<BillingInterval | null>(null);
  const [preview, setPreview] = useState<{ data: ChangePlanPreview; plan: PublicPlan } | null>(
    null,
  );
  const [busyPriceId, setBusyPriceId] = useState<number | null>(null);

  const sub = current.data;
  const needsCheckout = !sub || NEEDS_CHECKOUT.includes(sub.subscription_status);

  const sortedPlans = useMemo(
    () => [...(plans.data ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [plans.data],
  );

  const intervals = useMemo(() => {
    const set = new Set<BillingInterval>();
    sortedPlans.forEach((p) =>
      p.prices.filter((pr) => pr.is_sellable).forEach((pr) => set.add(pr.billing_interval)),
    );
    return INTERVAL_ORDER.filter((i) => set.has(i));
  }, [sortedPlans]);

  const activeInterval = interval ?? intervals[0] ?? "month";

  const priceFor = (plan: PublicPlan): PlanPrice | undefined =>
    plan.prices.find((p) => p.is_sellable && p.billing_interval === activeInterval);

  const onError = (error: Error) => {
    setBusyPriceId(null);
    showToast({ message: error.message, type: "error" });
  };

  const handleSelect = (plan: PublicPlan, price: PlanPrice) => {
    setBusyPriceId(price.id);
    if (needsCheckout) {
      checkout.mutate(price.id, {
        onSuccess: ({ outcome }) => {
          setBusyPriceId(null);
          if (outcome === "success") {
            showToast({ message: "Pago recibido. Activando tu plan…", type: "success" });
            router.navigate("/(drawer)/(config)/subscription");
          } else if (outcome === "cancel") {
            showToast({ message: "El pago fue cancelado.", type: "info" });
          }
        },
        onError,
      });
      return;
    }
    changePlanPreview.mutate(
      { subscriptionId: sub.id, planPriceId: price.id },
      {
        onSuccess: (data) => {
          setBusyPriceId(null);
          if (data) setPreview({ data, plan });
        },
        onError,
      },
    );
  };

  const handleConfirmChange = () => {
    if (!preview || !sub) return;
    changePlan.mutate(
      { subscriptionId: sub.id, planPriceId: preview.data.to_plan_price_id },
      {
        onSuccess: () => {
          showToast({
            message:
              preview.data.mode === "next_cycle"
                ? "El cambio se aplicará en tu próximo ciclo."
                : "¡Plan actualizado!",
            type: "success",
          });
          setPreview(null);
          router.navigate("/(drawer)/(config)/subscription");
        },
        onError: (e) => showToast({ message: e.message, type: "error" }),
      },
    );
  };

  if (plans.isLoading || current.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (plans.isError) {
    return (
      <PageScroll>
        <EmptyHint icon={AlertTriangle} label="No se pudieron cargar los planes" description={plans.error.message}>
          <AppButton label="Reintentar" fullWidth={false} onPress={() => plans.refetch()} />
        </EmptyHint>
      </PageScroll>
    );
  }

  return (
    <PageScroll refreshing={plans.isRefetching} onRefresh={() => plans.refetch()}>
      <View>
        <Text style={styles.title}>Elige tu plan</Text>
        <Text style={styles.subtitle}>
          {needsCheckout
            ? "Selecciona un plan para activar tu empresa. Serás redirigido a la pasarela de pago."
            : "Los upgrades se cobran de inmediato de forma prorrateada; los downgrades aplican en el siguiente ciclo."}
        </Text>
      </View>

      {intervals.length > 1 && (
        <View style={styles.tabs}>
          {intervals.map((i) => (
            <Pressable
              key={i}
              onPress={() => setInterval(i)}
              style={[styles.tab, activeInterval === i && styles.tabActive]}
            >
              <Text style={[styles.tabText, activeInterval === i && styles.tabTextActive]}>
                {intervalTabLabel(i)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {sortedPlans.length === 0 ? (
        <Card>
          <EmptyHint icon={Layers} label="No hay planes disponibles para tu tipo de negocio" />
        </Card>
      ) : (
        <View style={styles.grid}>
          {sortedPlans.map((plan) => {
            const price = priceFor(plan);
            const isCurrent =
              !needsCheckout && !!price && sub?.plan_price_id === price.id;
            const isScheduled = !!price && sub?.scheduled_plan_price_id === price.id;
            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                price={price}
                isCurrent={isCurrent}
                isScheduled={isScheduled}
                isLoading={busyPriceId === price?.id}
                isDisabled={busyPriceId !== null}
                ctaLabel={needsCheckout ? "Contratar" : "Cambiar a este plan"}
                onSelect={() => price && handleSelect(plan, price)}
              />
            );
          })}
        </View>
      )}

      <ConfirmModal
        isOpen={!!preview}
        title={
          preview?.data.direction === "upgrade"
            ? `Mejorar a ${preview?.plan.name}`
            : `Cambiar a ${preview?.plan.name}`
        }
        confirmLabel={
          preview && preview.data.amount_due_now_in_cents > 0
            ? `Pagar ${formatCents(preview.data.amount_due_now_in_cents, preview.data.currency)}`
            : "Confirmar cambio"
        }
        isLoading={changePlan.isPending}
        onClose={() => setPreview(null)}
        onConfirm={handleConfirmChange}
      >
        {preview && <PreviewSummary preview={preview.data} />}
      </ConfirmModal>
    </PageScroll>
  );
};

const PlanCard = ({
  plan,
  price,
  isCurrent,
  isScheduled,
  isLoading,
  isDisabled,
  ctaLabel,
  onSelect,
}: {
  plan: PublicPlan;
  price?: PlanPrice;
  isCurrent: boolean;
  isScheduled: boolean;
  isLoading: boolean;
  isDisabled: boolean;
  ctaLabel: string;
  onSelect: () => void;
}) => (
  <Card style={[styles.planCard, isCurrent && styles.planCardCurrent]}>
    <View style={styles.planHeader}>
      <Text style={styles.planName}>{plan.name}</Text>
      {isCurrent && <Tag label="Plan actual" bg="#eeedfe" color="#534AB7" />}
      {isScheduled && <Tag label="Programado" bg="#fef3c7" color="#b45309" />}
    </View>
    {!!plan.description && <Text style={styles.planDescription}>{plan.description}</Text>}

    {price ? (
      <>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatCents(price.amount_in_cents, price.currency)}</Text>
          <Text style={styles.priceInterval}>
            {intervalLabel(price.billing_interval, price.billing_interval_count)}
          </Text>
        </View>
        {!!price.free_trial_interval && !!price.free_trial_interval_count && (
          <Text style={styles.trial}>
            {trialLabel(price.free_trial_interval, price.free_trial_interval_count)}
          </Text>
        )}
      </>
    ) : (
      <Text style={styles.planDescription}>No disponible en esta modalidad.</Text>
    )}

    <View style={styles.limits}>
      {plan.limits.map((l) => (
        <View key={l.id} style={styles.limitRow}>
          <Check size={16} color="#16a34a" />
          <Text style={styles.limitText}>
            {l.max_value === null ? "Ilimitados" : l.max_value} {LIMIT_LABELS[l.limit_key].toLowerCase()}
          </Text>
        </View>
      ))}
    </View>

    <View style={{ marginTop: "auto" }}>
      <AppButton
        label={isCurrent ? "Plan actual" : ctaLabel}
        variant={isCurrent ? "black" : "primary"}
        outline={isCurrent}
        isDisabled={!price || isCurrent || isScheduled || isDisabled}
        isLoading={isLoading}
        onPress={onSelect}
      />
    </View>
  </Card>
);

const PreviewSummary = ({ preview }: { preview: ChangePlanPreview }) => (
  <View style={{ gap: 8 }}>
    {preview.mode === "next_cycle" ? (
      <Banner tone="info">
        El cambio se aplicará al inicio de tu próximo ciclo
        {preview.next_payment_at ? ` (${formatDate(preview.next_payment_at)})` : ""}. No se te
        cobrará nada hoy.
      </Banner>
    ) : (
      <Banner tone="success">El nuevo plan se activa de inmediato.</Banner>
    )}
    <InfoRow
      label="A pagar hoy"
      value={formatCents(preview.amount_due_now_in_cents, preview.currency)}
    />
    {!!preview.next_payment_at && (
      <InfoRow label="Próximo cobro" value={formatDate(preview.next_payment_at)} />
    )}
    {preview.addons_to_remove.length > 0 && (
      <View style={{ marginTop: 4 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: "#b91c1c", marginBottom: 4 }}>
          Se quitarán estos add-ons:
        </Text>
        {preview.addons_to_remove.map((a) => (
          <Text key={a.addon_id} style={{ fontSize: 13, color: "#374151" }}>
            • {a.name} — {a.reason}
          </Text>
        ))}
      </View>
    )}
  </View>
);

const Tag = ({ label, bg, color }: { label: string; bg: string; color: string }) => (
  <View style={{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 }}>
    <Text style={{ color, fontSize: 11, fontWeight: "600" }}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f5f5f5" },
  title: { fontSize: 22, fontWeight: "800", color: "#111827" },
  subtitle: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  tabs: {
    flexDirection: "row",
    alignSelf: "flex-start",
    backgroundColor: "#e5e7eb",
    borderRadius: 10,
    padding: 3,
  },
  tab: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 8 },
  tabActive: { backgroundColor: "#ffffff" },
  tabText: { fontSize: 13, color: "#6b7280", fontWeight: "500" },
  tabTextActive: { color: "#111827", fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  planCard: { flexGrow: 1, flexBasis: 260, minWidth: 240, gap: 4 },
  planCardCurrent: { borderColor: "#534AB7", borderWidth: 2 },
  planHeader: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  planName: { fontSize: 18, fontWeight: "700", color: "#111827" },
  planDescription: { fontSize: 13, color: "#6b7280" },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 6, marginTop: 8 },
  price: { fontSize: 26, fontWeight: "800", color: "#111827" },
  priceInterval: { fontSize: 13, color: "#6b7280" },
  trial: { fontSize: 12, color: "#16a34a", fontWeight: "600" },
  limits: { gap: 6, marginVertical: 12 },
  limitRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  limitText: { fontSize: 13, color: "#374151" },
});

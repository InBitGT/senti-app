import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Banner } from "@/components/atom/Banner/Banner";
import { AppInput } from "@/components/atom/AppInput/AppInput";
import { EmptyHint } from "@/components/atom/EmptyHint/EmptyHint";
import { InfoRow } from "@/components/atom/InfoRow/InfoRow";
import { Card, CardHeader, PageScroll } from "@/components/atom/PageLayout/PageLayout";
import { SubscriptionStatusBadge } from "@/components/atom/SubscriptionStatusBadge/SubscriptionStatusBadge";
import { UsageBar } from "@/components/atom/UsageBar/UsageBar";
import { ConfirmModal } from "@/components/molecules/ConfirmModal/ConfirmModal";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useSubscription } from "@/src/hooks/useSubscription/useSubscription";
import {
  formatCents,
  formatDate,
  intervalLabel,
  LIMIT_LABELS,
} from "@/src/utils/billingFormat/billingFormat";
import { router } from "expo-router";
import {
  AlertTriangle,
  CreditCard,
  Layers,
  Pause,
  Play,
  Puzzle,
  Receipt,
  XCircle,
} from "lucide-react-native";
import { useState } from "react";
import { PaymentBilling } from "./PaymentBilling";
import { ActivityIndicator, StyleSheet, View } from "react-native";

type PendingAction = "pause" | "resume" | "cancel" | null;

export const SubscriptionScreen = () => {
  const { showToast } = useCustomToast();
  const {
    current,
    usage,
    isWaitingPayment,
    checkout,
    updateCard,
    billingProfile,
    updateBillingProfile,
    pause,
    resume,
    cancel,
  } = useSubscription();
  const [pending, setPending] = useState<PendingAction>(null);
  const [cancelReason, setCancelReason] = useState("");

  const sub = current.data;
  const price = sub?.plan_price;

  const onError = (error: Error) => showToast({ message: error.message, type: "error" });

  const handleCompletePayment = () => {
    if (!sub?.plan_price_id) return;
    checkout.mutate(sub.plan_price_id, {
      onSuccess: ({ outcome }) => {
        if (outcome === "success") {
          showToast({ message: "Pago recibido. Activando tu suscripción…", type: "success" });
        } else if (outcome === "cancel") {
          showToast({ message: "El pago fue cancelado.", type: "info" });
        }
      },
      onError,
    });
  };

  const handleConfirm = () => {
    if (!sub) return;
    const done = (message: string) => () => {
      setPending(null);
      setCancelReason("");
      showToast({ message, type: "success" });
    };
    if (pending === "pause") {
      pause.mutate({ subscriptionId: sub.id }, { onSuccess: done("Suscripción pausada."), onError });
    } else if (pending === "resume") {
      resume.mutate(sub.id, { onSuccess: done("Suscripción reanudada."), onError });
    } else if (pending === "cancel") {
      cancel.mutate(
        { subscriptionId: sub.id, reason: cancelReason.trim() || undefined },
        { onSuccess: done("Tu suscripción se cancelará al final del periodo."), onError },
      );
    }
  };

  if (current.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (current.isError) {
    return (
      <PageScroll>
        <EmptyHint
          icon={AlertTriangle}
          label="No se pudo cargar tu suscripción"
          description={current.error.message}
        >
          <AppButton label="Reintentar" fullWidth={false} onPress={() => current.refetch()} />
        </EmptyHint>
      </PageScroll>
    );
  }

  if (!sub) {
    return (
      <PageScroll>
        <Card>
          <EmptyHint
            icon={Receipt}
            label="Aún no tienes una suscripción"
            description="Registra tu tarjeta y elige un plan para activar todos los módulos de tu empresa."
          >
            <AppButton
              label="Ver planes"
              fullWidth={false}
              onPress={() => router.navigate("/(drawer)/(config)/plans")}
            />
          </EmptyHint>
        </Card>
        <PaymentBilling
          showChoosePlan={false}
          updateCard={updateCard}
          billingProfile={billingProfile}
          updateBillingProfile={updateBillingProfile}
        />
      </PageScroll>
    );
  }

  const status = sub.subscription_status;
  const canPause = status === "active" && !sub.cancel_at_period_end;
  const canResume = status === "paused";
  const canCancel = (status === "active" || status === "past_due" || status === "paused") && !sub.cancel_at_period_end;
  const isMutating = pause.isPending || resume.isPending || cancel.isPending;
  const isLegacy = !sub.plan_price_id;

  return (
    <PageScroll refreshing={current.isRefetching} onRefresh={() => current.refetch()}>
      {isWaitingPayment && (
        <Banner tone="info" icon={<ActivityIndicator size="small" color="#0369a1" />}>
          Estamos confirmando tu pago. Esto puede tardar unos segundos.
        </Banner>
      )}
      {status === "past_due" && (
        <Banner tone="danger" icon={<AlertTriangle size={18} color="#b91c1c" />}>
          No pudimos cobrar tu última factura
          {sub.past_due_since ? ` (desde ${formatDate(sub.past_due_since)})` : ""}. Actualiza tu
          tarjeta para evitar la suspensión del servicio.
        </Banner>
      )}
      {status === "incomplete" && !isWaitingPayment && (
        <Banner tone="warning" icon={<AlertTriangle size={18} color="#b45309" />}>
          Tu suscripción está pendiente de pago.
        </Banner>
      )}
      {isLegacy && (
        <Banner tone="warning" icon={<CreditCard size={18} color="#b45309" />}>
          Tu cuenta aún no tiene un método de pago. Registra tu tarjeta y elige un plan para
          mantener activos tus módulos.
        </Banner>
      )}
      {sub.cancel_at_period_end && (
        <Banner tone="warning" icon={<XCircle size={18} color="#b45309" />}>
          Tu suscripción se cancelará el {formatDate(sub.end_at ?? sub.renew_at)}.
        </Banner>
      )}

      <Card>
        <CardHeader
          title={sub.plan?.name ?? "Plan actual"}
          subtitle={sub.plan?.description}
          right={<SubscriptionStatusBadge status={status} />}
        />
        {price && (
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatCents(price.amount_in_cents, price.currency)}</Text>
            <Text style={styles.priceInterval}>
              {intervalLabel(price.billing_interval, price.billing_interval_count)}
            </Text>
          </View>
        )}
        <InfoRow label="Inicio" value={formatDate(sub.astarted_at)} />
        {!!sub.trial_ends_at && <InfoRow label="Fin de prueba" value={formatDate(sub.trial_ends_at)} />}
        <InfoRow
          label="Próximo cobro"
          value={formatDate(sub.next_payment_attempt_at ?? sub.renew_at)}
        />
        {!!sub.scheduled_plan_price_id && (
          <Text style={styles.note}>Tienes un cambio de plan programado para el próximo ciclo.</Text>
        )}

        <View style={styles.actions}>
          {status === "incomplete" ? (
            <AppButton
              label="Completar pago"
              icon={CreditCard}
              isLoading={checkout.isPending}
              onPress={handleCompletePayment}
            />
          ) : (
            <AppButton
              label="Cambiar plan"
              icon={Layers}
              onPress={() => router.navigate("/(drawer)/(config)/plans")}
            />
          )}
          <AppButton
            label="Add-ons"
            icon={Puzzle}
            outline
            outlineBorderColor="#d1d5db"
            outlineTextColor="#111827"
            onPress={() => router.navigate("/(drawer)/(config)/addons")}
          />
        </View>
      </Card>

      <PaymentBilling
        gatewayBrand={sub.gateway?.card_brand}
        gatewayLast4={sub.gateway?.card_last4}
        showChoosePlan={isLegacy}
        updateCard={updateCard}
        billingProfile={billingProfile}
        updateBillingProfile={updateBillingProfile}
      />

      <Card>
        <CardHeader title="Uso del plan" subtitle="Incluye la capacidad extra de tus add-ons" />
        {usage.isLoading ? (
          <ActivityIndicator />
        ) : (usage.data ?? []).length === 0 ? (
          <Text style={styles.note}>Sin límites configurados.</Text>
        ) : (
          (usage.data ?? []).map((item) => (
            <View key={item.limit_key} style={{ marginBottom: 12 }}>
              <View style={styles.usageHeader}>
                <Text style={styles.usageLabel}>{LIMIT_LABELS[item.limit_key]}</Text>
                <Text style={styles.usageValue}>
                  {item.unlimited ? `${item.used} · Ilimitado` : `${item.used} / ${item.max_value}`}
                </Text>
              </View>
              {!item.unlimited && <UsageBar used={item.used} limit={item.max_value} />}
              {item.extra > 0 && (
                <Text style={styles.note}>+{item.extra} por add-ons</Text>
              )}
            </View>
          ))
        )}
      </Card>

      {(canPause || canResume || canCancel) && (
        <Card>
          <CardHeader title="Administrar suscripción" />
          <View style={{ gap: 10 }}>
            {canPause && (
              <AppButton
                label="Pausar suscripción"
                icon={Pause}
                outline
                outlineBorderColor="#d1d5db"
                outlineTextColor="#374151"
                onPress={() => setPending("pause")}
              />
            )}
            {canResume && (
              <AppButton label="Reanudar suscripción" icon={Play} onPress={() => setPending("resume")} />
            )}
            {canCancel && (
              <AppButton
                label="Cancelar suscripción"
                icon={XCircle}
                outline
                outlineBorderColor="#fecaca"
                outlineTextColor="#dc2626"
                onPress={() => setPending("cancel")}
              />
            )}
          </View>
        </Card>
      )}

      <ConfirmModal
        isOpen={pending !== null}
        title={
          pending === "pause"
            ? "Pausar suscripción"
            : pending === "resume"
              ? "Reanudar suscripción"
              : "Cancelar suscripción"
        }
        description={
          pending === "pause"
            ? "Mientras esté pausada no se realizarán cobros y los módulos del plan quedarán inactivos."
            : pending === "resume"
              ? "Se reactivará tu plan y se reanudarán los cobros."
              : "Conservarás el acceso hasta el final del periodo actual. Después no se realizarán más cobros."
        }
        confirmLabel={pending === "cancel" ? "Cancelar suscripción" : "Confirmar"}
        cancelLabel="Volver"
        danger={pending === "cancel"}
        isLoading={isMutating}
        onClose={() => setPending(null)}
        onConfirm={handleConfirm}
      >
        {pending === "cancel" && (
          <AppInput
            label="Motivo (opcional)"
            placeholder="Cuéntanos por qué cancelas"
            multiline
            textareaHeight={80}
            value={cancelReason}
            onChangeText={setCancelReason}
          />
        )}
      </ConfirmModal>
    </PageScroll>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f5f5f5" },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 6, marginBottom: 8 },
  price: { fontSize: 28, fontWeight: "800", color: "#111827" },
  priceInterval: { fontSize: 14, color: "#6b7280" },
  note: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  actions: { gap: 10, marginTop: 16 },
  usageHeader: { flexDirection: "row", justifyContent: "space-between" },
  usageLabel: { fontSize: 14, fontWeight: "600", color: "#111827" },
  usageValue: { fontSize: 13, color: "#374151" },
});

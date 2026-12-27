import { AppButton } from "@/components/atom/AppButton/AppButton";
import { AppInput } from "@/components/atom/AppInput/AppInput";
import { InfoRow } from "@/components/atom/InfoRow/InfoRow";
import { Card, CardHeader } from "@/components/atom/PageLayout/PageLayout";
import { ConfirmModal } from "@/components/molecules/ConfirmModal/ConfirmModal";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useSubscription } from "@/src/hooks/useSubscription/useSubscription";
import { router } from "expo-router";
import { CreditCard, FileText, Layers } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

type Billing = ReturnType<typeof useSubscription>;

type ProfileForm = { email: string; full_name: string; nit: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface PaymentBillingProps {
  gatewayBrand?: string;
  gatewayLast4?: string;
  showChoosePlan: boolean;
  updateCard: Billing["updateCard"];
  billingProfile: Billing["billingProfile"];
  updateBillingProfile: Billing["updateBillingProfile"];
}

export const PaymentBilling = ({
  gatewayBrand,
  gatewayLast4,
  showChoosePlan,
  updateCard,
  billingProfile,
  updateBillingProfile,
}: PaymentBillingProps) => {
  const { showToast } = useCustomToast();
  const [form, setForm] = useState<ProfileForm | null>(null);

  const profile = billingProfile.data;
  const cardBrand = gatewayBrand ?? profile?.card_brand;
  const cardLast4 = gatewayLast4 ?? profile?.card_last4;
  const emailValid = !!form && EMAIL_RE.test(form.email.trim());

  const onError = (error: Error) => showToast({ message: error.message, type: "error" });

  const handleCard = () => {
    updateCard.mutate(undefined, {
      onSuccess: ({ outcome }) => {
        if (outcome === "success") {
          showToast({ message: "Tarjeta registrada. Puede tardar unos segundos en aparecer.", type: "success" });
        }
      },
      onError,
    });
  };

  const openForm = () => {
    setForm({
      email: profile?.email ?? "",
      full_name: profile?.full_name ?? "",
      nit: profile?.nit ?? "",
    });
  };

  const handleSave = () => {
    if (!form || !emailValid) return;
    updateBillingProfile.mutate(
      { email: form.email.trim(), full_name: form.full_name.trim(), nit: form.nit.trim() },
      {
        onSuccess: () => {
          setForm(null);
          showToast({ message: "Datos de facturación actualizados.", type: "success" });
        },
        onError,
      },
    );
  };

  return (
    <>
      <Card>
        <CardHeader title="Método de pago" />
        <View style={styles.cardRow}>
          <View style={styles.cardIcon}>
            <CreditCard size={20} color="#534AB7" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardText}>
              {cardLast4
                ? `${(cardBrand ?? "Tarjeta").toUpperCase()} •••• ${cardLast4}`
                : "Sin tarjeta registrada"}
            </Text>
          </View>
        </View>
        <View style={styles.actions}>
          {cardLast4 ? (
            <AppButton
              label="Cambiar tarjeta"
              outline
              outlineBorderColor="#d1d5db"
              outlineTextColor="#111827"
              isLoading={updateCard.isPending}
              onPress={handleCard}
            />
          ) : (
            <AppButton
              label="Agregar tarjeta"
              icon={CreditCard}
              isLoading={updateCard.isPending}
              onPress={handleCard}
            />
          )}
          {showChoosePlan && (
            <AppButton
              label="Elegir plan"
              icon={Layers}
              outline
              outlineBorderColor="#d1d5db"
              outlineTextColor="#111827"
              onPress={() => router.navigate("/(drawer)/(config)/plans")}
            />
          )}
        </View>
      </Card>

      <Card>
        <CardHeader title="Datos de facturación" subtitle="Se usan en tus cobros y facturas" />
        {billingProfile.isLoading ? (
          <ActivityIndicator />
        ) : billingProfile.isError ? (
          <Text style={styles.note}>{billingProfile.error.message}</Text>
        ) : (
          <>
            <InfoRow label="Nombre" value={profile?.full_name || "—"} />
            <InfoRow label="Correo" value={profile?.email || "—"} />
            <InfoRow label="NIT" value={profile?.nit || "CF"} />
          </>
        )}
        <View style={{ marginTop: 12 }}>
          <AppButton
            label="Editar datos"
            icon={FileText}
            outline
            outlineBorderColor="#d1d5db"
            outlineTextColor="#111827"
            isDisabled={billingProfile.isLoading}
            onPress={openForm}
          />
        </View>
      </Card>

      <ConfirmModal
        isOpen={form !== null}
        title="Datos de facturación"
        description={
          profile?.email_locked
            ? "El correo ya está registrado en la pasarela de pago y no se puede cambiar."
            : undefined
        }
        confirmLabel="Guardar"
        cancelLabel="Volver"
        isLoading={updateBillingProfile.isPending}
        isConfirmDisabled={!emailValid}
        onClose={() => setForm(null)}
        onConfirm={handleSave}
      >
        {form && (
          <View style={{ gap: 12 }}>
            <AppInput
              label="Nombre"
              placeholder="Nombre o razón social"
              value={form.full_name}
              onChangeText={(full_name) => setForm({ ...form, full_name })}
            />
            <AppInput
              label="Correo"
              placeholder="facturacion@empresa.com"
              keyboardType="email-address"
              autoCapitalize="none"
              isDisabled={profile?.email_locked}
              errorMessage={emailValid ? undefined : "Ingresa un correo válido"}
              value={form.email}
              onChangeText={(email) => setForm({ ...form, email })}
            />
            <AppInput
              label="NIT"
              placeholder="CF"
              autoCapitalize="characters"
              value={form.nit}
              onChangeText={(nit) => setForm({ ...form, nit })}
            />
          </View>
        )}
      </ConfirmModal>
    </>
  );
};

const styles = StyleSheet.create({
  note: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  actions: { gap: 10, marginTop: 12 },
  cardRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#eeedfe",
    alignItems: "center",
    justifyContent: "center",
  },
  cardText: { fontSize: 14, fontWeight: "600", color: "#111827" },
});

import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Banner } from "@/components/atom/Banner/Banner";
import { DesktopScrollView } from "@/components/atom/DesktopScrollView/DesktopScrollView";
import { EmptyHint } from "@/components/atom/EmptyHint/EmptyHint";
import { BusinessTypePicker } from "@/components/molecules/BusinessTypePicker/BusinessTypePicker";
import { FormInput } from "@/components/molecules/FormInput/FormInput";
import { Text } from "@/components/ui/text";
import { ONBOARDING_ADMIN_ROLE_ID } from "@/const/Roles";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useOnboarding } from "@/src/hooks/useOnboarding/useOnboarding";
import { publicPlansFn } from "@/src/service/billing/billing.services";
import { BillingInterval, PublicPlan } from "@/src/types/billing/billing.types";
import {
  formatCents,
  intervalLabel,
  intervalTabLabel,
  LIMIT_LABELS,
  trialLabel,
} from "@/src/utils/billingFormat/billingFormat";
import { useQuery } from "@tanstack/react-query";
import { Link, router } from "expo-router";
import { ArrowLeft, Check, Eye, EyeOff, Layers } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Controller, FieldPath, useForm, useWatch } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FormValues = {
  business_type_id: number | null;
  plan_price_id: number | null;
  tenant_name: string;
  nit: string;
  tenant_phone: string;
  tenant_email: string;
  line1: string;
  city: string;
  state: string;
  country: string;
  branch_name: string;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
};

const STEPS: { title: string; subtitle: string; fields: FieldPath<FormValues>[] }[] = [
  { title: "Tu negocio", subtitle: "¿Qué tipo de negocio tienes?", fields: ["business_type_id"] },
  { title: "Plan", subtitle: "Elige el plan que mejor se adapte", fields: ["plan_price_id"] },
  {
    title: "Empresa",
    subtitle: "Datos de tu empresa y sucursal principal",
    fields: ["tenant_name", "tenant_email", "line1", "branch_name"],
  },
  {
    title: "Administrador",
    subtitle: "Crea la cuenta con la que vas a ingresar",
    fields: ["first_name", "last_name", "username", "email", "password", "confirm"],
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INTERVAL_ORDER: BillingInterval[] = ["month", "year", "week"];

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

export const RegisterScreen = () => {
  const { showToast } = useCustomToast();
  const { businessTypes, register } = useOnboarding();
  const { width } = useWindowDimensions();
  const row = width >= 640 ? styles.row : undefined;
  const half = width >= 640 ? styles.half : undefined;

  const [step, setStep] = useState(0);
  const [interval, setInterval] = useState<BillingInterval | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, trigger, setValue, getValues, getFieldState } = useForm<FormValues>({
    defaultValues: {
      business_type_id: null,
      plan_price_id: null,
      tenant_name: "",
      nit: "",
      tenant_phone: "",
      tenant_email: "",
      line1: "",
      city: "",
      state: "",
      country: "Guatemala",
      branch_name: "Principal",
      first_name: "",
      last_name: "",
      username: "",
      email: "",
      phone: "",
      password: "",
      confirm: "",
    },
  });

  const businessTypeId = useWatch({ control, name: "business_type_id" });
  const planPriceId = useWatch({ control, name: "plan_price_id" });

  const plans = useQuery({
    queryKey: ["public-plans", businessTypeId],
    queryFn: () => publicPlansFn(businessTypeId ?? undefined),
    enabled: !!businessTypeId,
  });

  const sortedPlans = useMemo(
    () => [...(plans.data ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [plans.data],
  );
  const intervals = useMemo(() => {
    const set = new Set<BillingInterval>();
    sortedPlans.forEach((p) => p.prices.forEach((pr) => pr.is_sellable && set.add(pr.billing_interval)));
    return INTERVAL_ORDER.filter((i) => set.has(i));
  }, [sortedPlans]);
  const activeInterval = interval ?? intervals[0] ?? "month";

  const selectedPlan = (() => {
    for (const plan of sortedPlans) {
      const price = plan.prices.find((p) => p.id === planPriceId);
      if (price) return { plan, price };
    }
    return null;
  })();

  const goNext = async () => {
    const ok = await trigger(STEPS[step].fields);
    if (!ok) {
      const invalid = STEPS[step].fields.filter((f) => getFieldState(f).invalid);
      console.warn(`[onboarding] paso ${step + 1} (${STEPS[step].title}) con errores:`, invalid);
      return;
    }
    console.info(`[onboarding] paso ${step + 1} (${STEPS[step].title}) OK → paso ${step + 2}`, step === 1 ? { plan_price_id: getValues("plan_price_id") } : step === 0 ? { business_type_id: getValues("business_type_id") } : {});
    if (step === 2 && !getValues("email")) {
      setValue("email", getValues("tenant_email"));
    }
    setStep((s) => s + 1);
  };

  const goBack = () => {
    if (step === 0) {
      router.back();
      return;
    }
    setStep((s) => s - 1);
  };

  const onInvalid = (errors: Record<string, unknown>) =>
    console.warn("[onboarding] envío bloqueado por campos inválidos:", Object.keys(errors));

  const onSubmit = (v: FormValues) => {
    if (!v.business_type_id || !v.plan_price_id) {
      console.warn("[onboarding] envío cancelado: falta business_type_id o plan_price_id", {
        business_type_id: v.business_type_id,
        plan_price_id: v.plan_price_id,
      });
      return;
    }
    console.info("[onboarding] enviando registro", {
      tenant_code: slugify(v.tenant_name),
      business_type_id: v.business_type_id,
      plan_price_id: v.plan_price_id,
      username: v.username.trim(),
    });
    register.mutate(
      {
        plan_price_id: v.plan_price_id,
        tenant: {
          code: slugify(v.tenant_name),
          name: v.tenant_name.trim(),
          nit: v.nit.trim() || undefined,
          phone: v.tenant_phone.trim() || undefined,
          email: v.tenant_email.trim() || undefined,
          business_type_id: v.business_type_id,
        },
        user: {
          username: v.username.trim(),
          email: v.email.trim(),
          password: v.password,
          phone: v.phone.trim() || undefined,
          first_name: v.first_name.trim(),
          last_name: v.last_name.trim(),
          role_id: ONBOARDING_ADMIN_ROLE_ID,
        },
        address: {
          line1: v.line1.trim(),
          city: v.city.trim() || undefined,
          state: v.state.trim() || undefined,
          country: v.country.trim() || undefined,
        },
        branch: { name: v.branch_name.trim() },
      },
      {
        onSuccess: ({ outcome, tenant_id, subscription_id }) => {
          console.info("[onboarding] terminado", { outcome, tenant_id, subscription_id });
          showToast(
            outcome === "success"
              ? { message: "¡Cuenta creada! Inicia sesión para comenzar.", type: "success", duration: 5000 }
              : {
                  message: "Tu cuenta fue creada, pero el pago quedó pendiente. Inicia sesión para completarlo.",
                  type: "info",
                  duration: 6000,
                },
          );
          router.replace("/(auth)/Login");
        },
        onError: (e) => {
          console.error("[onboarding] falló:", e.message);
          showToast({ message: e.message, type: "error" });
        },
      },
    );
  };

  const isLast = step === STEPS.length - 1;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <DesktopScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Pressable onPress={goBack} style={styles.back} disabled={register.isPending}>
              <ArrowLeft size={20} color="#111827" />
              <Text style={{ color: "#111827", fontSize: 14 }}>
                {step === 0 ? "Volver al inicio de sesión" : "Anterior"}
              </Text>
            </Pressable>

            <Stepper step={step} />

            <View style={{ marginBottom: 20 }}>
              <Text style={styles.title}>{STEPS[step].title}</Text>
              <Text style={styles.subtitle}>{STEPS[step].subtitle}</Text>
            </View>

            {step === 0 &&
              (businessTypes.isLoading ? (
                <ActivityIndicator />
              ) : businessTypes.isError ? (
                <EmptyHint label="No se pudieron cargar los tipos de negocio" description={businessTypes.error.message}>
                  <AppButton label="Reintentar" fullWidth={false} onPress={() => businessTypes.refetch()} />
                </EmptyHint>
              ) : (
                <Controller
                  control={control}
                  name="business_type_id"
                  rules={{ required: "Selecciona un tipo de negocio." }}
                  render={({ field: { value, onChange }, fieldState: { error } }) => (
                    <BusinessTypePicker
                      options={businessTypes.data ?? []}
                      value={value}
                      onChange={(id) => {
                        if (id !== value) setValue("plan_price_id", null);
                        onChange(id);
                      }}
                      errorMessage={error?.message}
                    />
                  )}
                />
              ))}

            {step === 1 && (
              <View style={{ gap: 12 }}>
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
                {plans.isLoading ? (
                  <ActivityIndicator />
                ) : sortedPlans.length === 0 ? (
                  <EmptyHint icon={Layers} label="No hay planes disponibles para este tipo de negocio" />
                ) : (
                  <Controller
                    control={control}
                    name="plan_price_id"
                    rules={{ required: "Selecciona un plan." }}
                    render={({ field: { value, onChange }, fieldState: { error } }) => (
                      <View style={{ gap: 10 }}>
                        {sortedPlans.map((plan) => (
                          <PlanOption
                            key={plan.id}
                            plan={plan}
                            interval={activeInterval}
                            selectedPriceId={value}
                            onSelect={onChange}
                          />
                        ))}
                        {!!error && <Text style={styles.error}>{error.message}</Text>}
                      </View>
                    )}
                  />
                )}
              </View>
            )}

            {step === 2 && (
              <View style={{ gap: 14 }}>
                <FormInput
                  control={control}
                  name="tenant_name"
                  label="Nombre de la empresa"
                  placeholder="Ej. Café Central"
                  rules={{ required: "El nombre es obligatorio." }}
                />
                <View style={row}>
                  <View style={half}>
                    <FormInput control={control} name="nit" label="NIT (opcional)" placeholder="CF" />
                  </View>
                  <View style={half}>
                    <FormInput control={control} name="tenant_phone" label="Teléfono (opcional)" keyboardType="phone-pad" />
                  </View>
                </View>
                <FormInput
                  control={control}
                  name="tenant_email"
                  label="Correo de la empresa (opcional)"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  rules={{ validate: (v) => !v || EMAIL_RE.test(String(v)) || "Ingresa un correo válido." }}
                />
                <FormInput
                  control={control}
                  name="line1"
                  label="Dirección"
                  placeholder="Calle, número, zona"
                  rules={{ required: "La dirección es obligatoria." }}
                />
                <View style={row}>
                  <View style={half}>
                    <FormInput control={control} name="city" label="Ciudad" />
                  </View>
                  <View style={half}>
                    <FormInput control={control} name="state" label="Departamento" />
                  </View>
                </View>
                <FormInput control={control} name="country" label="País" />
                <FormInput
                  control={control}
                  name="branch_name"
                  label="Nombre de la sucursal principal"
                  rules={{ required: "El nombre de la sucursal es obligatorio." }}
                />
              </View>
            )}

            {step === 3 && (
              <View style={{ gap: 14 }}>
                <View style={row}>
                  <View style={half}>
                    <FormInput control={control} name="first_name" label="Nombre" rules={{ required: "El nombre es obligatorio." }} />
                  </View>
                  <View style={half}>
                    <FormInput control={control} name="last_name" label="Apellido" rules={{ required: "El apellido es obligatorio." }} />
                  </View>
                </View>
                <View style={row}>
                  <View style={half}>
                    <FormInput
                      control={control}
                      name="username"
                      label="Usuario"
                      autoCapitalize="none"
                      rules={{ required: "El usuario es obligatorio." }}
                    />
                  </View>
                  <View style={half}>
                    <FormInput control={control} name="phone" label="Teléfono (opcional)" keyboardType="phone-pad" />
                  </View>
                </View>
                <FormInput
                  control={control}
                  name="email"
                  label="Correo electrónico"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  rules={{
                    required: "El correo es obligatorio.",
                    pattern: { value: EMAIL_RE, message: "Ingresa un correo válido." },
                  }}
                />
                <FormInput
                  control={control}
                  name="password"
                  label="Contraseña"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  clearable={false}
                  rules={{
                    required: "La contraseña es obligatoria.",
                    minLength: { value: 8, message: "Se requieren al menos 8 caracteres." },
                  }}
                  rightIcon={
                    <Pressable onPress={() => setShowPassword((p) => !p)} hitSlop={8}>
                      {showPassword ? <Eye size={20} color="#6b7280" /> : <EyeOff size={20} color="#6b7280" />}
                    </Pressable>
                  }
                />
                <FormInput
                  control={control}
                  name="confirm"
                  label="Confirmar contraseña"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  clearable={false}
                  rules={{
                    validate: (v) => v === getValues("password") || "Las contraseñas no coinciden.",
                  }}
                />

                {selectedPlan && (
                  <Banner tone="info">
                    Plan {selectedPlan.plan.name}:{" "}
                    {formatCents(selectedPlan.price.amount_in_cents, selectedPlan.price.currency)}{" "}
                    {intervalLabel(selectedPlan.price.billing_interval, selectedPlan.price.billing_interval_count)}. Al
                    continuar te llevaremos a la pasarela de pago segura.
                  </Banner>
                )}
              </View>
            )}

            <View style={{ marginTop: 24 }}>
              <AppButton
                label={isLast ? "Crear cuenta y pagar" : "Continuar"}
                isLoading={register.isPending}
                isDisabled={(step === 1 && sortedPlans.length === 0) || (step === 0 && businessTypes.isLoading)}
                onPress={isLast ? handleSubmit(onSubmit, onInvalid) : goNext}
              />
            </View>

            {step === 0 && (
              <View style={styles.footerRow}>
                <Text style={styles.footer}>¿Ya tienes cuenta?</Text>
                <Link href="/(auth)/Login" dismissTo accessibilityRole="link" style={styles.link}>
                  Inicia sesión
                </Link>
              </View>
            )}
          </View>
        </DesktopScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const Stepper = ({ step }: { step: number }) => (
  <View style={styles.stepper}>
    {STEPS.map((s, i) => (
      <View key={s.title} style={{ flex: 1, gap: 6 }}>
        <View style={[styles.stepBar, i <= step && styles.stepBarActive]} />
        <Text style={[styles.stepLabel, i === step && styles.stepLabelActive]} numberOfLines={1}>
          {s.title}
        </Text>
      </View>
    ))}
  </View>
);

const PlanOption = ({
  plan,
  interval,
  selectedPriceId,
  onSelect,
}: {
  plan: PublicPlan;
  interval: BillingInterval;
  selectedPriceId: number | null;
  onSelect: (id: number) => void;
}) => {
  const price = plan.prices.find((p) => p.is_sellable && p.billing_interval === interval);
  if (!price) return null;
  const selected = price.id === selectedPriceId;
  return (
    <Pressable
      onPress={() => onSelect(price.id)}
      style={[styles.plan, selected && styles.planSelected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.planName}>{plan.name}</Text>
        {!!plan.description && <Text style={styles.muted}>{plan.description}</Text>}
        <View style={styles.limits}>
          {plan.limits.map((l) => (
            <Text key={l.id} style={styles.limit}>
              {l.max_value === null ? "Ilimitados" : l.max_value} {LIMIT_LABELS[l.limit_key].toLowerCase()}
            </Text>
          ))}
        </View>
        {!!price.free_trial_interval && !!price.free_trial_interval_count && (
          <Text style={styles.trial}>{trialLabel(price.free_trial_interval, price.free_trial_interval_count)}</Text>
        )}
      </View>
      <View style={{ alignItems: "flex-end", gap: 6 }}>
        <Text style={styles.planPrice}>{formatCents(price.amount_in_cents, price.currency)}</Text>
        <Text style={styles.muted}>{intervalLabel(price.billing_interval, price.billing_interval_count)}</Text>
        <View style={[styles.check, selected && styles.checkActive]}>
          {selected && <Check size={14} color="#fff" />}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f1f5f9" },
  container: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 16, paddingVertical: 32 },
  card: {
    width: "100%",
    maxWidth: 640,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 24,
  },
  back: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 20, alignSelf: "flex-start" },
  title: { fontSize: 24, fontWeight: "800", color: "#0f172a" },
  subtitle: { fontSize: 14, color: "#64748b", marginTop: 2 },
  error: { fontSize: 12, color: "#ef4444" },
  muted: { fontSize: 12, color: "#6b7280" },
  row: { flexDirection: "row", gap: 14 },
  half: { flex: 1, minWidth: 0 },
  stepper: { flexDirection: "row", gap: 8, marginBottom: 24 },
  stepBar: { height: 4, borderRadius: 2, backgroundColor: "#e5e7eb" },
  stepBarActive: { backgroundColor: "#534AB7" },
  stepLabel: { fontSize: 11, color: "#9ca3af" },
  stepLabelActive: { color: "#534AB7", fontWeight: "700" },
  tabs: { flexDirection: "row", alignSelf: "flex-start", backgroundColor: "#e5e7eb", borderRadius: 10, padding: 3 },
  tab: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 8 },
  tabActive: { backgroundColor: "#ffffff" },
  tabText: { fontSize: 13, color: "#6b7280", fontWeight: "500" },
  tabTextActive: { color: "#111827", fontWeight: "700" },
  plan: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  planSelected: { borderColor: "#534AB7", borderWidth: 2, backgroundColor: "#faf9ff" },
  planName: { fontSize: 16, fontWeight: "700", color: "#111827" },
  planPrice: { fontSize: 18, fontWeight: "800", color: "#111827" },
  limits: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  limit: {
    fontSize: 11,
    color: "#374151",
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: "hidden",
  },
  trial: { fontSize: 12, color: "#16a34a", fontWeight: "600" },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
  },
  checkActive: { backgroundColor: "#534AB7", borderColor: "#534AB7" },
  footerRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 4, marginTop: 16 },
  footer: { textAlign: "center", fontSize: 13, color: "#64748b" },
  link: { color: "#534AB7", fontWeight: "600", fontSize: 13 },
});

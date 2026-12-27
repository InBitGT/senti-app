import { AppButton } from "@/components/atom/AppButton/AppButton";
import { Card, PageScroll } from "@/components/atom/PageLayout/PageLayout";
import { BusinessTypePicker } from "@/components/molecules/BusinessTypePicker/BusinessTypePicker";
import { FormInput } from "@/components/molecules/FormInput/FormInput";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useOnboarding } from "@/src/hooks/useOnboarding/useOnboarding";
import { useWorkspace } from "@/src/hooks/useWorkspace/useWorkspace";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

type FormValues = {
  name: string;
  nit: string;
  phone: string;
  email: string;
  business_type_id: number | null;
  line1: string;
  city: string;
  state: string;
  country: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const WorkspaceForm = () => {
  const { showToast } = useCustomToast();
  const { create } = useWorkspace();
  const { businessTypes } = useOnboarding();
  const { width } = useWindowDimensions();
  const row = width >= 768 ? styles.row : undefined;
  const half = width >= 768 ? styles.half : undefined;

  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: {
      name: "",
      nit: "",
      phone: "",
      email: "",
      business_type_id: null,
      line1: "",
      city: "",
      state: "",
      country: "Guatemala",
    },
  });

  const onSubmit = (v: FormValues) => {
    if (!v.business_type_id) return;
    create.mutate(
      {
        name: v.name.trim(),
        nit: v.nit.trim() || undefined,
        phone: v.phone.trim() || undefined,
        email: v.email.trim() || undefined,
        business_type_id: v.business_type_id,
        address: v.line1.trim()
          ? {
              line1: v.line1.trim(),
              city: v.city.trim() || undefined,
              state: v.state.trim() || undefined,
              country: v.country.trim() || undefined,
            }
          : undefined,
      },
      {
        onSuccess: () => {
          showToast({ message: "Empresa creada.", type: "success" });
          router.back();
        },
        onError: (e) => showToast({ message: e.message, type: "error" }),
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <PageScroll>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <ArrowLeft size={22} color="#000" />
          <Text style={{ color: "#000", fontSize: 16 }}>Regresar</Text>
        </Pressable>

        <Card style={{ padding: 24, gap: 16 }}>
          <View>
            <Text style={styles.title}>Nueva empresa</Text>
            <Text style={styles.subtitle}>
              Crea otro espacio de trabajo. Tendrá su propia suscripción, usuarios e inventario.
            </Text>
          </View>

          <Text style={styles.section}>DATOS DE LA EMPRESA</Text>
          <FormInput
            control={control}
            name="name"
            label="Nombre comercial"
            placeholder="Ej. Café Central"
            rules={{ required: "El nombre es obligatorio." }}
          />
          <View style={row}>
            <View style={half}>
              <FormInput control={control} name="nit" label="NIT (opcional)" placeholder="CF" />
            </View>
            <View style={half}>
              <FormInput
                control={control}
                name="phone"
                label="Teléfono (opcional)"
                keyboardType="phone-pad"
              />
            </View>
          </View>
          <FormInput
            control={control}
            name="email"
            label="Correo (opcional)"
            keyboardType="email-address"
            autoCapitalize="none"
            rules={{
              validate: (v) => !v || EMAIL_RE.test(String(v)) || "Ingresa un correo válido.",
            }}
          />

          <Text style={styles.section}>TIPO DE NEGOCIO</Text>
          {businessTypes.isLoading ? (
            <ActivityIndicator />
          ) : (
            <Controller
              control={control}
              name="business_type_id"
              rules={{ required: "Selecciona un tipo de negocio." }}
              render={({ field: { value, onChange }, fieldState: { error } }) => (
                <BusinessTypePicker
                  options={businessTypes.data ?? []}
                  value={value}
                  onChange={onChange}
                  errorMessage={error?.message}
                />
              )}
            />
          )}

          <Text style={styles.section}>DIRECCIÓN (OPCIONAL)</Text>
          <FormInput control={control} name="line1" label="Dirección" placeholder="Calle, número, zona" />
          <View style={row}>
            <View style={half}>
              <FormInput control={control} name="city" label="Ciudad" />
            </View>
            <View style={half}>
              <FormInput control={control} name="state" label="Departamento" />
            </View>
          </View>
          <FormInput control={control} name="country" label="País" />

          <AppButton
            label="Crear empresa"
            isLoading={create.isPending}
            onPress={handleSubmit(onSubmit)}
          />
        </Card>
      </PageScroll>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 22, fontWeight: "800", color: "#111827" },
  subtitle: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  section: { fontSize: 12, fontWeight: "700", color: "#9ca3af", letterSpacing: 0.5 },
  row: { flexDirection: "row", gap: 16 },
  half: { flex: 1, minWidth: 0 },
});

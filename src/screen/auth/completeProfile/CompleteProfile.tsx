import { AppButton } from "@/components/atom/AppButton/AppButton";
import { DesktopScrollView } from "@/components/atom/DesktopScrollView/DesktopScrollView";
import { FormInput } from "@/components/molecules/FormInput/FormInput";
import { Text } from "@/components/ui/text";
import { useCustomToast } from "@/src/hooks/useCustomToast";
import { useLogin } from "@/src/hooks/useLogin/useLogin";
import { profileGateKey } from "@/src/hooks/useProfileGate/useProfileGate";
import { completeProfileFn, profileUserInfoFn } from "@/src/service/profile/profile.services";
import { useAuthStore } from "@/src/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Href, router } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FormValues = {
  first_name: string;
  last_name: string;
  username: string;
  phone: string;
  password: string;
  confirm: string;
  line1: string;
  city: string;
  state: string;
  country: string;
};

const USERNAME_RE = /^[a-zA-Z0-9._-]{3,}$/;

export function CompleteProfileScreen() {
  const claims = useAuthStore((s) => s.claims);
  const clearClaims = useAuthStore((s) => s.clearClaims);
  const { logout } = useLogin();
  const queryClient = useQueryClient();
  const { showToast } = useCustomToast();
  const [showPassword, setShowPassword] = useState(false);

  const info = useQuery({
    queryKey: profileGateKey(claims?.sub),
    queryFn: () => profileUserInfoFn(claims!.sub),
    enabled: !!claims?.sub,
  });

  const { control, handleSubmit, getValues, reset } = useForm<FormValues>({
    defaultValues: {
      first_name: "",
      last_name: "",
      username: "",
      phone: "",
      password: "",
      confirm: "",
      line1: "",
      city: "",
      state: "",
      country: "Guatemala",
    },
  });

  const user = info.data;

  useEffect(() => {
    if (!user) return;
    if (!user.must_complete_profile) {
      router.replace("/(drawer)/dashboard" as Href);
      return;
    }
    reset({
      first_name: user.first_name ?? "",
      last_name: user.last_name ?? "",
      username: user.username ?? "",
      phone: user.phone ?? "",
      password: "",
      confirm: "",
      line1: user.address?.line1 ?? "",
      city: user.address?.city ?? "",
      state: user.address?.state ?? "",
      country: user.address?.country || "Guatemala",
    });
  }, [user, reset]);

  const complete = useMutation({
    mutationFn: completeProfileFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileGateKey(claims?.sub) });
      showToast({ message: "¡Listo! Tu perfil quedó completo.", type: "success" });
      router.replace("/(drawer)/dashboard" as Href);
    },
    onError: (e: Error) => showToast({ message: e.message, type: "error" }),
  });

  const onSubmit = (v: FormValues) => {
    complete.mutate({
      first_name: v.first_name.trim(),
      last_name: v.last_name.trim(),
      username: v.username.trim() || undefined,
      phone: v.phone.trim() || undefined,
      password: v.password,
      line1: v.line1.trim() || undefined,
      city: v.city.trim() || undefined,
      state: v.state.trim() || undefined,
      country: v.country.trim() || undefined,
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

  const eye = (
    <Pressable onPress={() => setShowPassword((p) => !p)} hitSlop={8}>
      {showPassword ? <Eye size={20} color="#6b7280" /> : <EyeOff size={20} color="#6b7280" />}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <DesktopScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.title}>Completa tus datos</Text>
            <Text style={styles.subtitle}>
              {claims?.tenant_name ? `Te invitaron a ${claims.tenant_name}. ` : ""}
              Antes de empezar, cuéntanos quién eres y crea tu propia contraseña.
            </Text>

            <View style={styles.form}>
              <Text style={styles.section}>Tus datos</Text>
              <View style={styles.row}>
                <View style={styles.half}>
                  <FormInput
                    control={control}
                    name="first_name"
                    label="Nombre"
                    rules={{ validate: (v) => !!String(v).trim() || "El nombre es obligatorio." }}
                  />
                </View>
                <View style={styles.half}>
                  <FormInput
                    control={control}
                    name="last_name"
                    label="Apellido"
                    rules={{ validate: (v) => !!String(v).trim() || "El apellido es obligatorio." }}
                  />
                </View>
              </View>
              <FormInput
                control={control}
                name="username"
                label="Usuario"
                autoCapitalize="none"
                rules={{
                  validate: (v) =>
                    !String(v).trim() ||
                    USERNAME_RE.test(String(v).trim()) ||
                    "Usa al menos 3 caracteres: letras, números, punto, guion o guion bajo.",
                }}
              />
              <FormInput control={control} name="phone" label="Teléfono (opcional)" keyboardType="phone-pad" />

              <Text style={styles.section}>Nueva contraseña</Text>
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
                rightIcon={eye}
              />
              <FormInput
                control={control}
                name="confirm"
                label="Confirmar contraseña"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                clearable={false}
                rules={{ validate: (v) => v === getValues("password") || "Las contraseñas no coinciden." }}
              />

              <Text style={styles.section}>Dirección (opcional)</Text>
              <FormInput control={control} name="line1" label="Dirección" placeholder="Calle, número, zona" />
              <View style={styles.row}>
                <View style={styles.half}>
                  <FormInput control={control} name="city" label="Ciudad" />
                </View>
                <View style={styles.half}>
                  <FormInput control={control} name="state" label="Departamento" />
                </View>
              </View>
              <FormInput control={control} name="country" label="País" />
            </View>

            <View style={{ marginTop: 24, gap: 10 }}>
              <AppButton
                label="Guardar y continuar"
                isLoading={complete.isPending}
                isDisabled={info.isLoading}
                onPress={handleSubmit(onSubmit)}
              />
              <AppButton label="Cerrar sesión" outline onPress={handleLogout} />
            </View>
          </View>
        </DesktopScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
  title: { fontSize: 24, fontWeight: "800", color: "#0f172a" },
  subtitle: { fontSize: 14, color: "#64748b", marginTop: 4 },
  form: { marginTop: 20, gap: 12 },
  section: { fontSize: 13, fontWeight: "700", color: "#334155", marginTop: 8, textTransform: "uppercase" },
  row: { flexDirection: "row", gap: 14 },
  half: { flex: 1, minWidth: 0 },
});

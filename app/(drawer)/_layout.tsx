import { HeaderRight } from "@/components/molecules/HeaderRight";
import { AnnouncementModal } from "@/components/organisms/AnnouncementModal";
import { DrawerContent } from "@/components/organisms/DrawerContent";
import { useDrawer } from "@/src/hooks";
import { useAccessGate } from "@/src/hooks/useAccessGate/useAccessGate";
import { useProfileGate } from "@/src/hooks/useProfileGate/useProfileGate";
import { useWorkspaceGate } from "@/src/hooks/useWorkspaceGate/useWorkspaceGate";
import { useAuthStore } from "@/src/store";
import { getGroupTitle } from "@/src/utils";
import { useSegments } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function DrawerLayout() {
  const { drawer } = useDrawer();
  const { pending } = useWorkspaceGate();
  useAccessGate(pending);
  useProfileGate();
  const claims = useAuthStore((s) => s.claims);

  const segments = useSegments();
  const isForm = segments.some((s) => s.includes("(form)"));

  useEffect(() => {
    if (pending) return;
    if (claims?.role_id) {
      drawer.mutate(claims.role_id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, claims?.tenant_id, claims?.role_id]);

  if (pending) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f1f5f9" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        initialRouteName="dashboard"
        drawerContent={(props) => (
          <DrawerContent
            claims={claims}
            {...props}
            modules={drawer.data ?? []}
          />
        )}
        screenOptions={{
          headerShown: true,
          drawerType: "front",
          headerRight: () => (
            <HeaderRight name={claims?.tenant_name ?? "Mi Empresa"} />
          ),
        }}
      >
        <Drawer.Screen name="dashboard" options={{ title: "Dashboard" }} />
        <Drawer.Screen name="order" options={{ title: "Orden" }} />
        <Drawer.Screen
          name="[...unmatched]"
          options={{ title: "En mantenimiento" }}
        />
        <Drawer.Screen
          name="(inventory)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(inventory)", route, "Inventario"),
          })}
        />
        <Drawer.Screen
          name="(kitchen)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(kitchen)", route, "Cocina"),
          })}
        />
        <Drawer.Screen
          name="(config)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(config)", route, "Configuraciones"),
          })}
        />
        <Drawer.Screen
          name="(menu)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(menu)", route, "Menú"),
          })}
        />
        <Drawer.Screen
          name="(pos)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(pos)", route, "Punto de Venta"),
          })}
        />
        <Drawer.Screen
          name="(pos_form)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(pos_form)", route, "Punto de Venta"),
          })}
        />
        <Drawer.Screen
          name="(portfolio)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(portfolio)", route, "Cartera"),
          })}
        />
        <Drawer.Screen
          name="(foodprep)"
          options={({ route }) => ({
            headerShown: !isForm,
            title: getGroupTitle("(portfolio)", route, "Cartera"),
          })}
        />
      </Drawer>
      <AnnouncementModal />
    </GestureHandlerRootView>
  );
}

import { connectSockets, disconnectSockets } from "@/apis/socket";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import "@/global.css";
import { useAuthStore } from "@/src/store/useAuthStore";
import "@/src/store/useWorkspaceSessionStore";
import { ToastProvider } from "@gluestack-ui/core/toast/creator";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SplashScreen, Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { LogBox, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { MD3LightTheme, PaperProvider } from "react-native-paper";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

const queryClient = new QueryClient();

const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    background: "transparent",
    surface: "#ffffff",
    surfaceVariant: "transparent",
    elevation: {
      level0: "transparent",
      level1: "#ffffff",
      level2: "#ffffff",
      level3: "#ffffff",
      level4: "#ffffff",
      level5: "#ffffff",
    },
  },
};
SplashScreen.preventAutoHideAsync();
LogBox.ignoreAllLogs();

export default function RootLayout() {
  const claims = useAuthStore((state) => state.claims);
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const segments = useSegments() as string[];
  const isPublicFlow =
    segments[0] === "billing" ||
    (!claims && segments[0] === "(auth)" && segments[1] === "Register");

  useEffect(() => {
    if (!isReady) return;

    if (isPublicFlow) {
      SplashScreen.hideAsync();
      return;
    }

    if (claims) {
      router.replace("/(drawer)/dashboard");
    } else {
      router.replace("/(auth)/Login");
    }
    SplashScreen.hideAsync();
  }, [isReady, claims, router]);

  useEffect(() => {
    if (claims) {
      connectSockets();
    } else {
      disconnectSockets();
    }
  }, [claims]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <KeyboardProvider>
            <QueryClientProvider client={queryClient}>
              <ToastProvider>
                <GluestackUIProvider mode="light">
                  <PaperProvider theme={paperTheme}>
                    <View style={{ flex: 1 }} onLayout={() => setIsReady(true)}>
                      <Stack>
                        <Stack.Screen
                          name="index"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="(drawer)"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="(auth)/Login"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="(auth)/Register"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="select-workspace"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="complete-profile"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="billing/checkout"
                          options={{ headerShown: false, presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="billing/success"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="billing/cancel"
                          options={{ headerShown: false }}
                        />
                      </Stack>
                      <StatusBar style="dark" />
                    </View>
                  </PaperProvider>
                </GluestackUIProvider>
              </ToastProvider>
            </QueryClientProvider>
          </KeyboardProvider>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

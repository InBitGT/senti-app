import { Text } from "@/components/ui/text";
import {
  CheckoutOutcome,
  outcomeFromUrl,
  resolveBillingCheckout,
} from "@/src/utils/billingCheckout/billingCheckout";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView, WebViewNavigation } from "react-native-webview";
import { ShouldStartLoadRequest } from "react-native-webview/lib/WebViewTypes";

export const CheckoutWebViewScreen = () => {
  const { url } = useLocalSearchParams<{ url: string }>();
  const [loading, setLoading] = useState(true);
  const done = useRef(false);

  const finish = (outcome: CheckoutOutcome) => {
    if (done.current) return;
    done.current = true;
    resolveBillingCheckout(outcome);
    if (router.canGoBack()) router.back();
  };

  useEffect(
    () => () => {
      if (!done.current) resolveBillingCheckout("dismissed");
    },
    [],
  );

  const intercept = (req: ShouldStartLoadRequest | WebViewNavigation) => {
    const outcome = outcomeFromUrl(req.url);
    if (!outcome) return true;
    finish(outcome);
    return false;
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Pago seguro</Text>
        <Pressable onPress={() => finish("dismissed")} hitSlop={10} accessibilityLabel="Cerrar">
          <X size={22} color="#374151" />
        </Pressable>
      </View>
      {url ? (
        <WebView
          source={{ uri: url }}
          originWhitelist={["*"]}
          onShouldStartLoadWithRequest={intercept}
          onNavigationStateChange={intercept}
          onLoadEnd={() => setLoading(false)}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          setSupportMultipleWindows={false}
          style={{ flex: 1 }}
        />
      ) : null}
      {loading && (
        <View style={styles.loading} pointerEvents="none">
          <ActivityIndicator size="large" />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
  loading: { ...StyleSheet.absoluteFill, top: 56, alignItems: "center", justifyContent: "center" },
});

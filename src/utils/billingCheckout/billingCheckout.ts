import * as Linking from "expo-linking";
import { Href, router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

export type CheckoutOutcome = "success" | "cancel" | "dismissed";

export const BILLING_SUCCESS_PATH = "billing/success";
export const BILLING_CANCEL_PATH = "billing/cancel";

export function billingReturnUrls() {
  return {
    success_url: Linking.createURL(BILLING_SUCCESS_PATH),
    cancel_url: Linking.createURL(BILLING_CANCEL_PATH),
  };
}

export function billingReturnPrefix() {
  return billingReturnUrls().success_url.replace(BILLING_SUCCESS_PATH, "");
}

export function outcomeFromUrl(url: string): CheckoutOutcome | null {
  if (!url.startsWith(billingReturnPrefix())) return null;
  if (url.includes(BILLING_SUCCESS_PATH)) return "success";
  if (url.includes(BILLING_CANCEL_PATH)) return "cancel";
  return "dismissed";
}

let pending: ((outcome: CheckoutOutcome) => void) | null = null;

export function resolveBillingCheckout(outcome: CheckoutOutcome) {
  const resolve = pending;
  pending = null;
  resolve?.(outcome);
}

export async function openBillingCheckout(checkoutUrl: string): Promise<CheckoutOutcome> {
  if (Platform.OS === "web") {
    const result = await WebBrowser.openAuthSessionAsync(checkoutUrl, billingReturnPrefix());
    return result.type === "success" ? outcomeFromUrl(result.url) ?? "dismissed" : "dismissed";
  }

  resolveBillingCheckout("dismissed");
  return new Promise<CheckoutOutcome>((resolve) => {
    pending = resolve;
    router.push({ pathname: "/billing/checkout", params: { url: checkoutUrl } } as unknown as Href);
  });
}

import { get, post, put } from "@/apis";
import { ENDPOINT } from "@/lib";
import { useAuthStore } from "@/src/store";
import {
  BillingProfile,
  BillingProfileRequest,
  CardCheckoutRequest,
  ChangePlanPreview,
  CheckoutRequest,
  CheckoutResponse,
  CurrentSubscription,
  PublicPlan,
  UsageItem,
} from "@/src/types/billing/billing.types";

function requireClaims() {
  const { claims } = useAuthStore.getState();
  if (!claims) {
    throw new Error("Sesión no iniciada");
  }
  return claims;
}

export async function publicPlansFn(businessTypeId?: number) {
  const url = ENDPOINT.billing.publicPlans(businessTypeId);
  console.info("[onboarding] planes ->", url);
  const response = await get<PublicPlan[]>(url);
  if (response.code !== "200") {
    console.error("[onboarding] planes falló", { code: response.code, message: response.message });
    throw new Error(response.message);
  }
  const plans = response.data ?? [];
  console.info("[onboarding] planes OK:", plans.length, plans.length ? "" : "(revisa que el precio esté en synced y el plan sea público)");
  return plans;
}

export async function checkoutFn(data: Omit<CheckoutRequest, "tenant_id">) {
  const claims = requireClaims();
  const response = await post<CheckoutResponse, CheckoutRequest>(
    ENDPOINT.billing.checkout,
    { ...data, tenant_id: claims.tenant_id },
  );
  if (response.code !== "201" && response.code !== "200") {
    throw new Error(response.message);
  }
  if (!response.data) {
    throw new Error("No se recibió el link de pago");
  }
  return response.data;
}

export async function currentSubscriptionFn() {
  const claims = requireClaims();
  const response = await get<CurrentSubscription>(
    ENDPOINT.billing.current(claims.tenant_id),
  );
  if (String(response.code) === "404") {
    return null;
  }
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? null;
}

export async function updateCardFn({
  subscriptionId,
  data,
}: {
  subscriptionId: number;
  data: CardCheckoutRequest;
}) {
  const response = await post<CheckoutResponse, CardCheckoutRequest>(
    ENDPOINT.billing.updateCard(subscriptionId),
    data,
  );
  if (response.code !== "201") {
    throw new Error(response.message);
  }
  if (!response.data) {
    throw new Error("No se recibió el link para registrar la tarjeta");
  }
  return response.data;
}

export async function changePlanPreviewFn({
  subscriptionId,
  planPriceId,
}: {
  subscriptionId: number;
  planPriceId: number;
}) {
  const response = await post<ChangePlanPreview, { plan_price_id: number }>(
    ENDPOINT.billing.changePlanPreview(subscriptionId),
    { plan_price_id: planPriceId },
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function changePlanFn({
  subscriptionId,
  planPriceId,
}: {
  subscriptionId: number;
  planPriceId: number;
}) {
  const response = await post<CurrentSubscription, { plan_price_id: number }>(
    ENDPOINT.billing.changePlan(subscriptionId),
    { plan_price_id: planPriceId },
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function pauseSubscriptionFn({
  subscriptionId,
  resumesOn,
}: {
  subscriptionId: number;
  resumesOn?: string;
}) {
  const response = await post<CurrentSubscription, { resumes_on?: string }>(
    ENDPOINT.billing.pause(subscriptionId),
    resumesOn ? { resumes_on: resumesOn } : {},
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function resumeSubscriptionFn(subscriptionId: number) {
  const response = await post<CurrentSubscription, Record<string, never>>(
    ENDPOINT.billing.resume(subscriptionId),
    {},
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function cancelSubscriptionFn({
  subscriptionId,
  reason,
}: {
  subscriptionId: number;
  reason?: string;
}) {
  const response = await post<CurrentSubscription, { reason?: string }>(
    ENDPOINT.billing.cancel(subscriptionId),
    { reason },
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function subscriptionUsageFn(subscriptionId: number) {
  const response = await get<UsageItem[]>(ENDPOINT.billing.usage(subscriptionId));
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}

export async function billingProfileFn() {
  const claims = requireClaims();
  const response = await get<BillingProfile>(ENDPOINT.billing.billingProfile(claims.tenant_id));
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  if (!response.data) {
    throw new Error("No se pudieron cargar los datos de facturación");
  }
  return response.data;
}

export async function updateBillingProfileFn(data: BillingProfileRequest) {
  const claims = requireClaims();
  const response = await put<BillingProfile, BillingProfileRequest & { tenant_id: number }>(
    ENDPOINT.billing.updateBillingProfile,
    { ...data, tenant_id: Number(claims.tenant_id) },
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  if (!response.data) {
    throw new Error("No se recibieron los datos de facturación");
  }
  return response.data;
}

export async function registerCardFn(data: CardCheckoutRequest) {
  const claims = requireClaims();
  const response = await post<CheckoutResponse, CardCheckoutRequest & { tenant_id: number }>(
    ENDPOINT.billing.registerCard,
    { ...data, tenant_id: Number(claims.tenant_id) },
  );
  if (response.code !== "201") {
    throw new Error(response.message);
  }
  if (!response.data) {
    throw new Error("No se recibió el link para registrar la tarjeta");
  }
  return response.data;
}

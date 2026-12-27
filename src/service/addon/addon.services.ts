import { get, post } from "@/apis";
import { ENDPOINT } from "@/lib";
import { useAuthStore } from "@/src/store";
import {
  AddonPreview,
  AvailableAddon,
  SubscriptionAddon,
} from "@/src/types/billing/billing.types";

export async function availableAddonsFn() {
  const { claims } = useAuthStore.getState();
  if (!claims) {
    throw new Error("Sesión no iniciada");
  }
  const response = await get<AvailableAddon[]>(
    ENDPOINT.addon.available(claims.tenant_id),
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}

export async function subscriptionAddonsFn(subscriptionId: number) {
  const response = await get<SubscriptionAddon[]>(
    ENDPOINT.addon.list(subscriptionId),
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}

export async function addonPreviewFn({
  subscriptionId,
  addonPriceId,
  quantity = 1,
}: {
  subscriptionId: number;
  addonPriceId: number;
  quantity?: number;
}) {
  const response = await post<
    AddonPreview,
    { addon_price_id: number; quantity: number }
  >(ENDPOINT.addon.preview(subscriptionId), {
    addon_price_id: addonPriceId,
    quantity,
  });
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function addAddonFn({
  subscriptionId,
  addonPriceId,
  quantity = 1,
}: {
  subscriptionId: number;
  addonPriceId: number;
  quantity?: number;
}) {
  const response = await post<
    SubscriptionAddon,
    { addon_price_id: number; quantity: number }
  >(ENDPOINT.addon.add(subscriptionId), {
    addon_price_id: addonPriceId,
    quantity,
  });
  if (response.code !== "201") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function addonQuantityFn({
  subscriptionId,
  addonId,
  quantity,
}: {
  subscriptionId: number;
  addonId: number;
  quantity: number;
}) {
  const response = await post<SubscriptionAddon, { quantity: number }>(
    ENDPOINT.addon.quantity(subscriptionId, addonId),
    { quantity },
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function removeAddonFn({
  subscriptionId,
  addonId,
}: {
  subscriptionId: number;
  addonId: number;
}) {
  const response = await post<SubscriptionAddon, Record<string, never>>(
    ENDPOINT.addon.remove(subscriptionId, addonId),
    {},
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

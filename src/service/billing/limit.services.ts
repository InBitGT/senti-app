import { get } from "@/apis";
import { ENDPOINT } from "@/lib";
import { useAuthStore } from "@/src/store";

export type LimitKey = "users" | "branches" | "warehouses";

export class LimitError extends Error {}

export async function ensureLimit(key: LimitKey) {
  const { claims } = useAuthStore.getState();
  if (!claims?.tenant_id) return;
  const response = await get<unknown>(ENDPOINT.billing.limit(key, claims.tenant_id));
  if (String(response.code) !== "200") {
    throw new LimitError(response.message);
  }
}

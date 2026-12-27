import { get, post } from "@/apis";
import { ENDPOINT } from "@/lib";
import { useAuthStore } from "@/src/store";
import { AppAnnouncement } from "@/src/types";

export async function activeAnnouncementsFn() {
  const { claims } = useAuthStore.getState();
  if (!claims) return [];
  const response = await get<AppAnnouncement[]>(ENDPOINT.announcement.active(claims.tenant_id, claims.sub, claims.role_id));
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}

export async function trackAnnouncementFn({ id, clicked }: { id: number; clicked: boolean }) {
  const { claims } = useAuthStore.getState();
  if (!claims) return;
  const url = clicked
    ? ENDPOINT.announcement.click(id, claims.tenant_id, claims.sub)
    : ENDPOINT.announcement.seen(id, claims.tenant_id, claims.sub);
  await post<null, Record<string, never>>(url, {});
}

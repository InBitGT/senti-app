import { get } from "@/apis";
import { ENDPOINT } from "@/lib";
import { useAuthStore } from "@/src/store";
import { Module } from "@/src/types";
import { MenuModule, TenantMenu } from "@/src/types/workspace/workspace.types";

const toModule = (m: MenuModule): Module => ({
  id: m.id,
  name: m.label || m.name,
  icon: m.icon,
  path: m.path,
  parent_id: m.parent_id,
  permissions: m.permissions ?? [],
  is_new: m.is_new,
  new_until: m.new_until ?? null,
  children: m.children?.length ? m.children.map(toModule) : undefined,
});

export async function drawerFn(idRol: string | number) {
  const { claims } = useAuthStore.getState();
  if (!claims?.tenant_id) {
    throw new Error("Sesión no iniciada");
  }
  const response = await get<TenantMenu>(ENDPOINT.moduleMenu.detail(claims.tenant_id, idRol));
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return (response.data?.modules ?? []).map(toModule);
}

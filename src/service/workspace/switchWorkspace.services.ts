import { disconnectSockets } from "@/apis/socket";
import { API_BASE_URL, ENDPOINT } from "@/lib";
import { storage } from "@/lib/storage/storage";
import { useAuthStore } from "@/src/store";
import { ApiResponse } from "@/src/types";
import axios from "axios";

interface SwitchTenantResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export async function switchWorkspaceFn(tenantId: number) {
  const { claims } = useAuthStore.getState();
  if (!claims) throw new Error("Sesión no iniciada");
  const refreshToken = await storage.getItem("refresh_token");
  if (!refreshToken) throw new Error("Tu sesión expiró, inicia sesión nuevamente.");

  const { data } = await axios
    .post<ApiResponse<SwitchTenantResponse>>(`${API_BASE_URL}${ENDPOINT.auth.switchTenant}`, {
      user_id: claims.sub,
      refresh_token: refreshToken,
      tenant_id: tenantId,
    })
    .catch((e) => {
      const message = e?.response?.data?.message;
      throw new Error(typeof message === "string" && message ? message : "No se pudo cambiar de empresa.");
    });

  const tokens = data?.data;
  if (!tokens?.access_token) throw new Error(data?.message || "No se pudo cambiar de empresa.");

  await storage.setItem("access_token", tokens.access_token);
  await storage.setItem("refresh_token", tokens.refresh_token);
  await storage.setItem("expires_in", String(tokens.expires_in));
  disconnectSockets();
  useAuthStore.getState().setClaims(tokens.access_token);
  return tokens;
}

import { switchWorkspaceFn } from "@/src/service/workspace/switchWorkspace.services";
import { useAuthStore, useWorkspaceSessionStore } from "@/src/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useSwitchWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tenantId: number) => {
      const claims = useAuthStore.getState().claims;
      if (!claims) throw new Error("Sesión no iniciada");
      const { markPicked } = useWorkspaceSessionStore.getState();
      if (claims.tenant_id === tenantId) {
        markPicked(claims.sub);
        return;
      }
      markPicked(claims.sub);
      try {
        await switchWorkspaceFn(tenantId);
      } catch (e) {
        useWorkspaceSessionStore.getState().resetSession();
        throw e;
      }
      queryClient.clear();
    },
  });
};

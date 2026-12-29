import { myWorkspacesFn } from "@/src/service/workspace/workspace.services";
import { useAuthStore, useWorkspaceSessionHydrated, useWorkspaceSessionStore } from "@/src/store";
import { useQuery } from "@tanstack/react-query";
import { Href, router } from "expo-router";
import { useEffect, useRef } from "react";
import { useSwitchWorkspace } from "./useSwitchWorkspace";

export const useWorkspaceGate = () => {
  const claims = useAuthStore((s) => s.claims);
  const hydrated = useWorkspaceSessionHydrated();
  const pickedFor = useWorkspaceSessionStore((s) => s.pickedFor);
  const defaults = useWorkspaceSessionStore((s) => s.defaults);
  const markPicked = useWorkspaceSessionStore((s) => s.markPicked);
  const switchWorkspace = useSwitchWorkspace();
  const switching = useRef(false);

  const userId = claims?.sub;
  const pending = !hydrated || (!!userId && pickedFor !== userId);

  const workspaces = useQuery({
    queryKey: ["workspaces"],
    queryFn: myWorkspacesFn,
    enabled: hydrated && !!userId && pickedFor !== userId,
  });

  useEffect(() => {
    if (!pending || !userId || !claims) return;
    if (workspaces.isError) {
      markPicked(userId);
      return;
    }
    if (!workspaces.isSuccess) return;
    const list = workspaces.data;
    if (list.length <= 1) {
      markPicked(userId);
      return;
    }
    const def = defaults[String(userId)];
    if (!def || !list.some((w) => w.tenant_id === def)) {
      router.replace("/select-workspace" as Href);
      return;
    }
    if (switching.current) return;
    switching.current = true;
    switchWorkspace
      .mutateAsync(def)
      .catch(() => router.replace("/select-workspace" as Href))
      .finally(() => {
        switching.current = false;
      });
  }, [pending, userId, claims, workspaces.isError, workspaces.isSuccess, workspaces.data, defaults, markPicked, switchWorkspace]);

  return { pending };
};

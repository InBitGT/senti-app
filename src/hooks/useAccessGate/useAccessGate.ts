import { useCustomToast } from "@/src/hooks/useCustomToast";
import { currentSubscriptionFn } from "@/src/service/billing/billing.services";
import { useAuthStore } from "@/src/store";
import { useQuery } from "@tanstack/react-query";
import { Href, router, useSegments } from "expo-router";
import { useEffect, useRef } from "react";

const ALLOWED = ["subscription", "plans", "workspaces", "workspace_form"];

export const useAccessGate = (paused = false) => {
  const claims = useAuthStore((s) => s.claims);
  const segments = useSegments() as string[];
  const { showToast } = useCustomToast();
  const notified = useRef(false);

  const current = useQuery({
    queryKey: ["current-subscription"],
    queryFn: currentSubscriptionFn,
    enabled: !paused && !!claims?.tenant_id,
  });

  const loaded = current.isSuccess;
  const sub = current.data;
  const blocked = !paused && loaded && (!sub || !sub.has_access);
  const onAllowed = segments.some((s) => ALLOWED.includes(s));
  const target = sub ? "/(drawer)/(config)/subscription" : "/(drawer)/(config)/plans";

  useEffect(() => {
    if (!blocked) {
      notified.current = false;
      return;
    }
    if (onAllowed) return;
    router.replace(target as Href);
    if (!notified.current) {
      notified.current = true;
      showToast({
        message: sub
          ? "Tu suscripción no tiene un pago vigente. Agrega o actualiza tu método de pago para seguir usando la app."
          : "Elige un plan para empezar a usar la app.",
        type: "error",
      });
    }
  }, [blocked, onAllowed, target, sub, showToast]);

  return { blocked };
};

import { profileUserInfoFn } from "@/src/service/profile/profile.services";
import { useAuthStore } from "@/src/store";
import { useQuery } from "@tanstack/react-query";
import { Href, router } from "expo-router";
import { useEffect } from "react";

export const profileGateKey = (userId?: number) => ["profile-gate", userId ?? 0];

export const useProfileGate = () => {
  const claims = useAuthStore((s) => s.claims);

  const info = useQuery({
    queryKey: profileGateKey(claims?.sub),
    queryFn: () => profileUserInfoFn(claims!.sub),
    enabled: !!claims?.sub,
  });

  const mustComplete = !!info.data?.must_complete_profile;

  useEffect(() => {
    if (mustComplete) router.replace("/complete-profile" as Href);
  }, [mustComplete]);

  return { mustComplete };
};

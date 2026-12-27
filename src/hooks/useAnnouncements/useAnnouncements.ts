import { activeAnnouncementsFn, trackAnnouncementFn } from "@/src/service/announcement/announcement.services";
import { useAuthStore } from "@/src/store";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useAnnouncements = () => {
  const claims = useAuthStore((s) => s.claims);
  const active = useQuery({
    queryKey: ["announcements", "active", claims?.tenant_id ?? 0, claims?.sub ?? 0],
    queryFn: activeAnnouncementsFn,
    enabled: !!claims?.tenant_id && !!claims?.sub,
    staleTime: Infinity,
    retry: 1,
  });
  const track = useMutation({ mutationFn: trackAnnouncementFn });
  return { active, track };
};

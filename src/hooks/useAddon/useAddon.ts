import {
  addAddonFn,
  addonPreviewFn,
  addonQuantityFn,
  availableAddonsFn,
  removeAddonFn,
  subscriptionAddonsFn,
} from "@/src/service/addon/addon.services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useAddon = (subscriptionId?: number) => {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["available-addons"] });
    queryClient.invalidateQueries({ queryKey: ["subscription-addons"] });
    queryClient.invalidateQueries({ queryKey: ["subscription-usage"] });
    queryClient.invalidateQueries({ queryKey: ["tenant-menu"] });
  };

  const available = useQuery({
    queryKey: ["available-addons"],
    queryFn: availableAddonsFn,
  });

  const owned = useQuery({
    queryKey: ["subscription-addons", subscriptionId],
    queryFn: () => subscriptionAddonsFn(subscriptionId as number),
    enabled: !!subscriptionId,
    refetchInterval: (query) =>
      query.state.data?.some((a) => a.addon_status === "pending") ? 3000 : false,
  });

  const preview = useMutation({ mutationFn: addonPreviewFn });
  const add = useMutation({ mutationFn: addAddonFn, onSuccess: refresh });
  const changeQuantity = useMutation({ mutationFn: addonQuantityFn, onSuccess: refresh });
  const remove = useMutation({ mutationFn: removeAddonFn, onSuccess: refresh });

  return { available, owned, preview, add, changeQuantity, remove };
};

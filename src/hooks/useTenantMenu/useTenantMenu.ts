import {
  saveTenantModuleSettingsFn,
  tenantMenuFn,
  tenantModuleSettingsFn,
} from "@/src/service/workspace/workspace.services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useTenantMenu = () => {
  const queryClient = useQueryClient();

  const menu = useQuery({
    queryKey: ["tenant-menu"],
    queryFn: tenantMenuFn,
  });

  const settings = useQuery({
    queryKey: ["tenant-module-settings"],
    queryFn: tenantModuleSettingsFn,
  });

  const saveSettings = useMutation({
    mutationFn: saveTenantModuleSettingsFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant-menu"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-module-settings"] });
    },
  });

  return { menu, settings, saveSettings };
};

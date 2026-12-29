import { useAuthStore } from "@/src/store/useAuthStore/useAuthStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface States {
  defaults: Record<string, number>;
  pickedFor: number | null;
  hydrated: boolean;
  setDefault: (userId: number, tenantId: number | null) => void;
  markPicked: (userId: number) => void;
  resetSession: () => void;
}

export const useWorkspaceSessionStore = create<States>()(
  persist(
    (set) => ({
      defaults: {},
      pickedFor: null,
      hydrated: false,
      setDefault: (userId, tenantId) =>
        set((s) => {
          const defaults = { ...s.defaults };
          if (tenantId) defaults[String(userId)] = tenantId;
          else delete defaults[String(userId)];
          return { defaults };
        }),
      markPicked: (userId) => set({ pickedFor: userId }),
      resetSession: () => set({ pickedFor: null }),
    }),
    {
      name: "workspace-session",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ defaults: s.defaults, pickedFor: s.pickedFor }),
      onRehydrateStorage: () => () => useWorkspaceSessionStore.setState({ hydrated: true }),
    },
  ),
);

useAuthStore.subscribe((state, prev) => {
  if (prev.claims && !state.claims) {
    useWorkspaceSessionStore.getState().resetSession();
  }
});

import { Module } from "@/src/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const badgeKey = (mod: Module) => `${mod.id}:${mod.new_until ?? ""}`;

interface States {
  seen: Record<string, true>;
  markSeen: (mod: Module) => void;
}

export const useNewBadgeStore = create<States>()(
  persist(
    (set) => ({
      seen: {},
      markSeen: (mod) => {
        if (!mod.is_new) return;
        set((s) => (s.seen[badgeKey(mod)] ? s : { seen: { ...s.seen, [badgeKey(mod)]: true } }));
      },
    }),
    { name: "new-badges", storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const isUnseenNew = (mod: Module, seen: Record<string, true>) => !!mod.is_new && !seen[badgeKey(mod)];

export const hasUnseenNew = (mod: Module, seen: Record<string, true>): boolean =>
  isUnseenNew(mod, seen) || (mod.children ?? []).some((c) => hasUnseenNew(c, seen));

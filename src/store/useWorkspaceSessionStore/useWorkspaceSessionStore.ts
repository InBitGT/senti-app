import { useAuthStore } from "@/src/store/useAuthStore/useAuthStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

const STORAGE_KEY = "workspace-session";
const canUseStorage = () => typeof window !== "undefined";

type Saved = { defaults: Record<string, number>; pickedFor: number | null };

interface States extends Saved {
  hydrated: boolean;
  setDefault: (userId: number, tenantId: number | null) => void;
  markPicked: (userId: number) => void;
  resetSession: () => void;
}

const save = (state: Saved) => {
  if (!canUseStorage()) return;
  AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ defaults: state.defaults, pickedFor: state.pickedFor }),
  ).catch(() => undefined);
};

export const useWorkspaceSessionStore = create<States>()((set, get) => ({
  defaults: {},
  pickedFor: null,
  hydrated: false,
  setDefault: (userId, tenantId) => {
    const defaults = { ...get().defaults };
    if (tenantId) defaults[String(userId)] = tenantId;
    else delete defaults[String(userId)];
    set({ defaults });
    save(get());
  },
  markPicked: (userId) => {
    set({ pickedFor: userId });
    save(get());
  },
  resetSession: () => {
    set({ pickedFor: null });
    save(get());
  },
}));

export const useWorkspaceSessionHydrated = () => useWorkspaceSessionStore((s) => s.hydrated);

const loadWorkspaceSession = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Saved> & { state?: Partial<Saved> }) : {};
    const saved = parsed.state ?? parsed;
    useWorkspaceSessionStore.setState({
      defaults: saved.defaults ?? {},
      pickedFor: saved.pickedFor ?? null,
      hydrated: true,
    });
  } catch {
    useWorkspaceSessionStore.setState({ hydrated: true });
  }
};

if (canUseStorage()) {
  void loadWorkspaceSession();
}

useAuthStore.subscribe((state, prev) => {
  if (prev.claims && !state.claims) {
    useWorkspaceSessionStore.getState().resetSession();
  }
});

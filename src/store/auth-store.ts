import { User } from "@/types/user";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { useProfileStore } from "./profile-store";

interface AuthState {
    user: User | null;
    remember: boolean;
    login: (email: string, remember: boolean) => User;
    logout: () => void;
}

function nameFromEmail(email: string): string {
    const raw = email.split("@")[0] ?? "Usuario";
    return raw.charAt(0).toUpperCase() + raw.slice(1);
}

const isBrowser = () => typeof window !== "undefined";

// Con «Recordarme» la sesión va a localStorage; si no, a sessionStorage 
const authStorage: StateStorage = {
  getItem: (name) => (isBrowser() ? (localStorage.getItem(name) ?? sessionStorage.getItem(name)) : null),

  setItem: (name, value) => {
    if (!isBrowser()) return;
    const { state } = JSON.parse(value) as { state: Pick<AuthState, "remember"> };
    const [target, other] = state.remember ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    target.setItem(name, value);
    other.removeItem(name);
  },

  removeItem: (name) => {
    if (!isBrowser()) return;
    localStorage.removeItem(name);
    sessionStorage.removeItem(name);
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      remember: true,

      login: (email, remember) => {
        const user: User = { email, name: nameFromEmail(email) };
        set({ user, remember });
        useProfileStore.getState().ensureDefaultProfile(user.name);
        return user;
      },

      logout: () => {
        useProfileStore.getState().clearActiveProfile();
        set({ user: null });
      },
    }),
    { name: "netflix-auth", storage: createJSONStorage(() => authStorage) },
  ),
);
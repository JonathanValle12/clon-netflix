import { User } from "@/types/user";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useProfileStore } from "./profile-store";

interface AuthState {
    user: User | null;
    login: (email: string) => User;
    logout: () => void;
}

function nameFromEmail(email: string): string {
    const raw = email.split("@")[0] ?? "Usuario";
    return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export const useAuthStore = create<AuthState>() (
    persist(
        (set) => ({
            user: null,

            login: (email) => {
                const user: User = { email, name: nameFromEmail(email) };
                set({ user });
                useProfileStore.getState().ensureDefaultProfile(user.name);
                return user;
            },

            logout: () => {
                useProfileStore.getState().clearActiveProfile();
                set({ user: null});
            }
        }),
        { name: "netflix-auth"}
    )
)
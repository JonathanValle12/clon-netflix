import { DEFAULT_AVATAR_ID } from "@/lib/avatars";
import { MAX_PROFILES } from "@/lib/config";
import { mediaKey, toMediaSummary } from "@/lib/utils";
import { Media } from "@/types/media";
import { Profile, ProfileInput } from "@/types/user";
import { create } from "zustand";
import { persist } from "zustand/middleware"

interface ProfileState {
    profiles: Profile[];
    activeProfileId: string | null;
    addProfile: (input: ProfileInput) => Profile | null;
    updateProfile: (id: string, input: ProfileInput) => void;
    removeProfile: (id: string) => void;
    selectProfile: (id: string) => void;
    clearActiveProfile: () => void;
    ensureDefaultProfile: (name: string) => void;
    toggleMyList: (media: Media) => void;
}

function updateActive(state: ProfileState, update: (profile: Profile) => Profile): Partial<ProfileState> {
    return {
        profiles: state.profiles.map((p) => (p.id === state.activeProfileId ? update(p) : p))
    };
}

export const useProfileStore = create<ProfileState>()(
    persist(
        (set, get) => ({
            profiles: [],
            activeProfileId: null,

            addProfile: (input) => {
                if (get().profiles.length >= MAX_PROFILES) return null;
                const profile: Profile = { id: crypto.randomUUID(), ...input, myList: [] };
                set((state) => ({ profiles: [...state.profiles, profile] }));
                return profile;
            },

            updateProfile: (id, input) =>
                set((state) => ({
                    profiles: state.profiles.map((p) => (p.id === id ? { ...p, ...input } : p))
                })),

            removeProfile: (id) =>
                set((state) => ({
                    profiles: state.profiles.filter((p) => p.id !== id),
                    activeProfileId: state.activeProfileId === id ? null : state.activeProfileId
                })),
            selectProfile: (id) => set({ activeProfileId: id }),

            clearActiveProfile: () => set({ activeProfileId: null }),

            ensureDefaultProfile: (name) => {
                if (get().profiles.length === 0) {
                    get().addProfile({ name, avatarId: DEFAULT_AVATAR_ID });
                }
            },

            toggleMyList: (media) =>
                set((state) =>
                    updateActive(state, (profile) => {
                        const key = mediaKey(media);
                        const exists = profile.myList.some((m) => mediaKey(m) === key);
                        return {
                            ...profile,
                            myList: exists ? profile.myList.filter((m) => mediaKey(m) !== key) : [toMediaSummary(media), ...profile.myList]
                        };
                    })
                )
        }),
        { name: "netflix-profiles" }
    )
)

export const useActiveProfile = () => useProfileStore((state) => state.profiles.find((p) => p.id === state.activeProfileId) ?? null);

export const useIsInMyList = (media: Media) => useProfileStore((state) => {
    const profile = state.profiles.find((p) => p.id === state.activeProfileId);
    return profile?.myList.some((m) => mediaKey(m) === mediaKey(media)) ?? false;
})
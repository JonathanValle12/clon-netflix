import { DEFAULT_AVATAR_ID, KIDS_AVATAR_ID } from "@/lib/avatars";
import { MAX_PROFILES } from "@/lib/config";
import { mediaKey, toMediaSummary } from "@/lib/utils";
import { Media } from "@/types/media";
import { Profile, ProfileInput, ProfileSettings } from "@/types/user";
import { create } from "zustand";
import { persist } from "zustand/middleware"

const MAX_HISTORY = 20;

export const DEFAULT_SETTINGS: ProfileSettings = {
    pin: null,
    autoplay: true,
    cardSize: "medium",
    reduceMotion: false,
    saveHistory: true,
    kids: false
};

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
    addToHistory: (media: Media) => void;
    clearHistory: (id: string) => void;
}

// Aplica un cambio solo al perfil activo
function updateActive(state: ProfileState, update: (profile: Profile) => Profile): Partial<ProfileState> {
    return {
        profiles: state.profiles.map((p) => (p.id === state.activeProfileId ? update(p) : p))
    };
}

function withoutMedia(list: Media[], media: Media): Media[] {
    const key = mediaKey(media);
    return list.filter((m) => mediaKey(m) !== key);
}

export const useProfileStore = create<ProfileState>()(
    persist(
        (set, get) => ({
            profiles: [],
            activeProfileId: null,

            addProfile: (input) => {
                if (get().profiles.length >= MAX_PROFILES) return null;
                const profile: Profile = { id: crypto.randomUUID(), ...input, myList: [], history: [] };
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
                // En una cuenta nueva se crean el perfil principal y uno infantil
                if (get().profiles.length === 0) {
                    get().addProfile({ name, avatarId: DEFAULT_AVATAR_ID, ...DEFAULT_SETTINGS });
                    get().addProfile({ name: "Infantil", avatarId: KIDS_AVATAR_ID, ...DEFAULT_SETTINGS, kids: true });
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
                ),

            addToHistory: (media) =>
                set((state) =>
                    updateActive(state, (profile) =>
                        profile.saveHistory
                            ? { ...profile, history: [toMediaSummary(media), ...withoutMedia(profile.history, media)].slice(0, MAX_HISTORY) }
                            : profile
                    )
                ),

            clearHistory: (id) =>
                set((state) => ({
                    profiles: state.profiles.map((p) => (p.id === id ? { ...p, history: [] } : p))
                }))
        }),
        { 
            name: "netflix-profiles", 
            version: 3,
            // Rellena con valores por defecto los campos nuevos de perfiles antiguos
            migrate: (persisted) => {
                const state = persisted as { profiles?: Partial<Profile>[] };
                return {
                    ...state,
                    profiles: (state.profiles ?? []).map((p) => ({ ...DEFAULT_SETTINGS, history: [], ...p}))
                } as ProfileState;
            }
        }
    )
)

export const useActiveProfile = () => useProfileStore((state) => state.profiles.find((p) => p.id === state.activeProfileId) ?? null);

export const useIsInMyList = (media: Media) => useProfileStore((state) => {
    const profile = state.profiles.find((p) => p.id === state.activeProfileId);
    return profile?.myList.some((m) => mediaKey(m) === mediaKey(media)) ?? false;
})

// El primer perfil es el principal
export const useIsMainProfile = (id: string | undefined) => useProfileStore((state) => state.profiles[0]?.id === id);

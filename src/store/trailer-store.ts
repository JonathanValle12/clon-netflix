import { Media } from "@/types/media";
import { create } from "zustand";
import { useProfileStore } from "./profile-store";

type TrailerStatus = "idle" | "loading" | "ready" | "not-found" | "error";

interface TrailerState {
    media: Media | null;
    videoKey: string | null;
    status: TrailerStatus;
    open: (media: Media, knownKey?: string | null) => Promise<void>;
    close: () => void;
}

export const useTrailerStore = create<TrailerState>()((set, get) => ({
    media: null,
    videoKey: null,
    status: "idle",

    open: async (media, knownKey) => {
        useProfileStore.getState().addToHistory(media);
        
        if (knownKey) {
            set({ media, videoKey: knownKey, status: "ready" });
            return;
        }

        set({ media, videoKey: null, status: "loading" });

        try {
            const response = await fetch(`/api/trailer/${media.type}/${media.id}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const { key } = (await response.json()) as { key: string | null };

            // Ignora la respuesta si mientras tanto se abrió otro tráiler
            if (get().media?.id !== media.id) return;
            set({ videoKey: key, status: key ? "ready" : "not-found" });
        } catch {
            if (get().media?.id === media.id) set({ status: "error" });
        }
    },

    close: () => set({ media: null, videoKey: null, status: "idle" })
}))
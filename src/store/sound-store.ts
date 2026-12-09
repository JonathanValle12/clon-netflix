import { create } from "zustand";

interface SoundState {
    muted: boolean;
    setMuted: (muted: boolean) => void;
}

export const useSoundStore = create<SoundState>()((set) => ({
    muted: true,
    setMuted: (muted) => set({ muted })
}));

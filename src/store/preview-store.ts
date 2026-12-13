import { mediaKey } from "@/lib/utils";
import { Media, MediaInfo } from "@/types/media";
import { create } from "zustand";

interface Anchor {
    top: number;
    left: number;
    width: number;
    height: number;
}

interface PreviewState {
    media: Media | null;
    anchor: Anchor | null;
    info: MediaInfo | null;
    ready: boolean;
    show: (media: Media, rect: DOMRect) => void;
    reveal: () => void;
    hide: () => void;
}

// Info ya cargada y peticiones en curso, para no pedir lo mismo dos veces
const infoCache = new Map<string, MediaInfo>();
const infoRequests = new Map<string, Promise<MediaInfo | null>>();

async function fetchInfo(media: Media): Promise<MediaInfo | null> {
  try {
    const response = await fetch(`/api/info/${media.type}/${media.id}`);
    return response.ok ? ((await response.json()) as MediaInfo) : null;
  } catch {
    return null;
  }
}

function loadInfo(media: Media): Promise<MediaInfo | null> {
  const key = mediaKey(media);
  let request = infoRequests.get(key);

  if (!request) {
    request = fetchInfo(media).then((info) => {
      if (info) infoCache.set(key, info);
      else infoRequests.delete(key);
      return info;
    });
    infoRequests.set(key, request);
  }
  return request;
}

export const usePreviewStore = create<PreviewState>()((set, get) => ({
    media: null,
    anchor: null,
    info: null,
    ready: false,

    show: (media, rect) => {
        const key = mediaKey(media);
        const cached = infoCache.get(key) ?? null;

        set({
            media,
            info: cached,
            ready: false,
            // Posición de la tarjeta en la página, no en la pantalla
            anchor: {
                top: rect.top + window.scrollY,
                left: rect.left + window.scrollX,
                width: rect.width,
                height: rect.height,
            },
        });

        if (cached) return;

        loadInfo(media).then((info) => {
            if (!info) return;
            const current = get().media;
            // Solo se aplica si la vista previa sigue siendo del mismo título
            if (current && mediaKey(current) === key) set({ info });
        })
    },

    reveal: () => set({ ready: true }),

    hide: () => set({ media: null, anchor: null, info: null, ready: false })
}));

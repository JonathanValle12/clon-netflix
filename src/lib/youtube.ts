export const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";

export const PLAYER_STATE = {
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
} as const;

export interface PlayerUpdate {
  state?: number;
  currentTime?: number;
  duration?: number;
  muted?: boolean;
  volume?: number;
}

// Vídeo embebido sin la interfaz de YouTube y con su API de mensajes activa
export function embedUrl(videoKey: string, params: Record<string, string>): string {
  const search = new URLSearchParams({
    controls: "0",
    disablekb: "1",
    fs: "0",
    rel: "0",
    playsinline: "1",
    iv_load_policy: "3",
    enablejsapi: "1",
    origin: window.location.origin,
    ...params,
  });
  return `${PLAYER_ORIGIN}/embed/${videoKey}?${search}`;
}

function sendToPlayer(iframe: HTMLIFrameElement | null, message: object) {
  iframe?.contentWindow?.postMessage(JSON.stringify(message), "*");
}

export function sendCommand(iframe: HTMLIFrameElement | null, func: string, args: unknown[] = []) {
  sendToPlayer(iframe, { event: "command", func, args });
}

// Pide al reproductor que empiece a enviar su estado por postMessage
export function startListening(iframe: HTMLIFrameElement | null, id: string) {
  sendToPlayer(iframe, { event: "listening", id, channel: "widget" });
}

// Traduce los mensajes del reproductor a un objeto con su estado
export function readPlayerMessage(data: unknown): PlayerUpdate | null {
  if (typeof data !== "string") return null;

  try {
    const message = JSON.parse(data);
    if (message.event === "onStateChange") return { state: message.info };
    if (message.event !== "infoDelivery" && message.event !== "initialDelivery") return null;

    const info = message.info ?? {};
    return {
      state: info.playerState,
      currentTime: info.currentTime,
      duration: info.duration,
      muted: info.muted,
      volume: info.volume,
    };
  } catch {
    return null;
  }
}

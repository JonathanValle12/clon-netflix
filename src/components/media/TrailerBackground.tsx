"use client"

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import { IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { useActiveProfile } from "@/store/profile-store";
import { useTrailerStore } from "@/store/trailer-store";
import { cn } from "@/lib/utils";
import styles from "@/styles/media/TrailerBackground.module.css";
import { useMounted } from "@/hooks/use-mounted";

const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";
const REVEAL_AFTER_PLAY = 1500;
const FADE_DURATION = 600;
const ENDED = 0;
const PLAYING = 1;

interface TrailerBackgroundProps {
    videoKey: string | null;
    buttonClassName?: string;
}

function sendToPlayer(iframe: HTMLIFrameElement | null, message: object) {
  iframe?.contentWindow?.postMessage(JSON.stringify(message), "*");
}

function sendCommand(iframe: HTMLIFrameElement | null, func: string) {
  sendToPlayer(iframe, { event: "command", func, args: [] });
}

function readPlayerState(data: unknown): number | undefined {
  if (typeof data !== "string") return undefined;
  try {
    const message = JSON.parse(data);
    return message.event === "onStateChange" ? message.info : message.info?.playerState;
  } catch {
    return undefined;
  }
}

export function TrailerBackground({ videoKey, buttonClassName }: TrailerBackgroundProps) {
  preconnect(PLAYER_ORIGIN);
  const mounted = useMounted();
  const profile = useActiveProfile();
  const modalOpen = useTrailerStore((state) => state.media !== null);
  const enabled = mounted && Boolean(videoKey && profile?.autoplay && !profile.reduceMotion);

  const [visible, setVisible] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!enabled) return;
    let revealTimer: ReturnType<typeof setTimeout> | undefined;
    let endTimer: ReturnType<typeof setTimeout> | undefined;

    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const state = readPlayerState(event.data);

      if (state === PLAYING && !revealTimer) {
        revealTimer = setTimeout(() => setVisible(true), REVEAL_AFTER_PLAY);
      }
      if (state === ENDED) {
        clearTimeout(revealTimer);
        setVisible(false);
        endTimer = setTimeout(() => setEnded(true), FADE_DURATION);
      }
    };

    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
    };
  }, [enabled]);

  useEffect(() => {
    sendCommand(iframeRef.current, modalOpen ? "pauseVideo" : "playVideo");
  }, [modalOpen]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const observer = new IntersectionObserver(
      ([entry]) => sendCommand(iframeRef.current, entry.isIntersecting ? "playVideo" : "pauseVideo"),
      { threshold: 0.3 },
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled || ended) return null;

  const handleLoad = () => {
    sendToPlayer(iframeRef.current, { event: "listening", id: videoKey, channel: "widget" });
  };

  const toggleMute = () => {
    sendCommand(iframeRef.current, muted ? "unMute" : "mute");
    setMuted(!muted);
  };

  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    disablekb: "1",
    fs: "0",
    rel: "0",
    playsinline: "1",
    iv_load_policy: "3",
    enablejsapi: "1",
    origin: window.location.origin,
  });

  return (
    <>
      <div ref={wrapperRef} className={cn(styles.video, visible && styles.visible)} aria-hidden>
        <iframe
          ref={iframeRef}
          src={`${PLAYER_ORIGIN}/embed/${videoKey}?${params}`}
          title="Tráiler"
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          onLoad={handleLoad}
        />
      </div>
      {visible && (
        <button
          type="button"
          className={cn("icon-btn", styles.mute, buttonClassName)}
          onClick={toggleMute}
          aria-label={muted ? "Activar sonido" : "Silenciar"}
        >
          {muted ? <IoVolumeMuteOutline /> : <IoVolumeHighOutline />}
        </button>
      )}
    </>
  );
}

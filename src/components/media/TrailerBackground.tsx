"use client"

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import { usePathname } from "next/navigation";
import { IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { useMounted } from "@/hooks/use-mounted";
import { useActiveProfile } from "@/store/profile-store";
import { useTrailerStore } from "@/store/trailer-store";
import { usePreviewStore } from "@/store/preview-store";
import { useSoundStore } from "@/store/sound-store";
import { cn } from "@/lib/utils";
import { embedUrl, PLAYER_ORIGIN, PLAYER_STATE, readPlayerMessage, sendCommand, startListening } from "@/lib/youtube";
import styles from "@/styles/media/TrailerBackground.module.css";

// Espera tras empezar para no enseñar la pantalla de carga de YouTube
const REVEAL_AFTER_PLAY = 1500;
const FADE_DURATION = 600;
const VISIBLE_THRESHOLD = 0.5;

interface TrailerBackgroundProps {
  videoKey: string | null;
  buttonClassName?: string;
  hideOnTitlePage?: boolean;
  pauseOnPreview?: boolean;
}

export function TrailerBackground({ videoKey, buttonClassName, hideOnTitlePage = false, pauseOnPreview = false }: TrailerBackgroundProps) {
  preconnect(PLAYER_ORIGIN);
  const mounted = useMounted();
  const profile = useActiveProfile();
  const pathname = usePathname();
  const [initialPath] = useState(pathname);
  const playerOpen = useTrailerStore((state) => state.media !== null);
  const previewOpen = usePreviewStore((state) => state.media !== null && state.ready);
  const muted = useSoundStore((state) => state.muted);
  const setMuted = useSoundStore((state) => state.setMuted);

  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ended, setEnded] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const shouldPlayRef = useRef(false);

  const behindTitle = hideOnTitlePage && initialPath.startsWith("/title/");
  const enabled = mounted && !behindTitle && Boolean(videoKey && profile?.autoplay && !profile.reduceMotion);
  const paused = playerOpen || pathname !== initialPath || (pauseOnPreview && previewOpen);
  const shouldPlay = inView && !paused;

  useEffect(() => {
    if (!enabled) return;
    let revealTimer: ReturnType<typeof setTimeout> | undefined;
    let endTimer: ReturnType<typeof setTimeout> | undefined;

    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const state = readPlayerMessage(event.data)?.state;

      if (state === PLAYER_STATE.PLAYING && !revealTimer) {
        sendCommand(iframeRef.current, "mute");
        if (!shouldPlayRef.current) sendCommand(iframeRef.current, "pauseVideo");
        revealTimer = setTimeout(() => setVisible(true), REVEAL_AFTER_PLAY);
      }
      if (state === PLAYER_STATE.ENDED) {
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
    shouldPlayRef.current = shouldPlay;
    sendCommand(iframeRef.current, shouldPlay ? "playVideo" : "pauseVideo");
  }, [shouldPlay]);

  useEffect(() => {
    sendCommand(iframeRef.current, visible && !muted ? "unMute" : "mute");
  }, [visible, muted]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: VISIBLE_THRESHOLD },
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled || ended || !videoKey) return null;

  return (
    <>
      <div ref={wrapperRef} className={cn(styles.video, visible && styles.visible)} aria-hidden>
        <iframe
          ref={iframeRef}
          src={embedUrl(videoKey, { autoplay: "1", mute: "1" })}
          title="Tráiler"
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          onLoad={() => startListening(iframeRef.current, videoKey)}
        />
      </div>
      {visible && (
        <button
          type="button"
          className={cn("icon-btn", styles.mute, buttonClassName)}
          onClick={() => setMuted(!muted)}
          aria-label={muted ? "Activar sonido" : "Silenciar"}
        >
          {muted ? <IoVolumeMuteOutline /> : <IoVolumeHighOutline />}
        </button>
      )}
    </>
  );
}

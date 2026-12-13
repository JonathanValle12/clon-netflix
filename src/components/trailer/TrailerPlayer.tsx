"use client";

import { CSSProperties, KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  MdArrowBack,
  MdForward10,
  MdFullscreen,
  MdFullscreenExit,
  MdPause,
  MdPlayArrow,
  MdReplay10,
  MdVolumeDown,
  MdVolumeOff,
  MdVolumeUp,
} from "react-icons/md";
import { useTrailerStore } from "@/store/trailer-store";
import { useModalBehavior } from "@/hooks/use-modal-behavior";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import { embedUrl, PLAYER_STATE, readPlayerMessage, sendCommand, startListening } from "@/lib/youtube";
import styles from "@/styles/trailer/TrailerPlayer.module.css";

const HIDE_CONTROLS_AFTER = 3000;
const REVEAL_AFTER_PLAY = 800;
const SEEK_STEP = 10;
const VOLUME_STEP = 10;

const MESSAGES = {
  "not-found": "Este título no tiene tráiler disponible.",
  error: "No se pudo cargar el tráiler. Inténtalo de nuevo.",
} as const;

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function TrailerPlayer() {
  const { media, videoKey, status, close } = useTrailerStore();
  const isOpen = media !== null;

  useModalBehavior(isOpen, close);

  if (!isOpen) return null;

  return (
    <div className={styles.player} role="dialog" aria-modal="true" aria-label={`Tráiler de ${media.title}`}>
      {status === "ready" && videoKey ? (
        <PlayerScreen key={videoKey} title={media.title} videoKey={videoKey} onClose={close} />
      ) : (
        <>
          <button type="button" className={cn(styles.button, styles.back)} onClick={close} aria-label="Volver">
            <MdArrowBack />
          </button>
          {status === "loading" ? <Spinner /> : <p className={styles.message}>{MESSAGES[status as keyof typeof MESSAGES]}</p>}
        </>
      )}
    </div>
  );
}

interface PlayerScreenProps {
  title: string;
  videoKey: string;
  onClose: () => void;
}

function PlayerScreen({ title, videoKey, onClose }: PlayerScreenProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [state, setState] = useState<number>(-1);
  const [ready, setReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const playing = state === PLAYER_STATE.PLAYING || state === PLAYER_STATE.BUFFERING;
  const showControls = controlsVisible || !playing;
  const progress = duration ? (currentTime / duration) * 100 : 0;
  const silent = muted || volume === 0;
  const VolumeIcon = silent ? MdVolumeOff : volume < 50 ? MdVolumeDown : MdVolumeUp;

  useEffect(() => {
    let revealTimer: ReturnType<typeof setTimeout> | undefined;
    let revealed = false;

    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const update = readPlayerMessage(event.data);
      if (!update) return;

      if (update.state !== undefined) {
        setState(update.state);
        if (update.state === PLAYER_STATE.PLAYING && !revealTimer) {
          revealTimer = setTimeout(() => {
            // Se muestra y suena poco después de empezar, para ocultar la carga de YouTube
            sendCommand(iframeRef.current, "unMute");
            revealed = true;
            setReady(true);
          }, REVEAL_AFTER_PLAY);
        }
      }
      if (update.currentTime !== undefined) setCurrentTime(update.currentTime);
      if (update.duration) setDuration(update.duration);
      if (update.volume !== undefined) setVolume(update.volume);
      // Antes de mostrarse YouTube informa de silencio; se ignora
      if (update.muted !== undefined && revealed) setMuted(update.muted);
    };

    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(revealTimer);
    };
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === screenRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    screenRef.current?.focus();
    hideTimerRef.current = setTimeout(() => setControlsVisible(false), HIDE_CONTROLS_AFTER);
    return () => clearTimeout(hideTimerRef.current);
  }, []);

  const wakeControls = () => {
    setControlsVisible(true);
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setControlsVisible(false), HIDE_CONTROLS_AFTER);
  };

  const command = (func: string, args?: unknown[]) => sendCommand(iframeRef.current, func, args);

  const togglePlay = () => command(playing ? "pauseVideo" : "playVideo");

  const seekTo = (seconds: number) => {
    const time = Math.min(Math.max(seconds, 0), duration);
    command("seekTo", [time, true]);
    setCurrentTime(time);
  };

  const toggleMute = () => {
    if (silent && volume === 0) changeVolume(50);
    else {
      command(muted ? "unMute" : "mute");
      setMuted(!muted);
    }
  };

  const changeVolume = (value: number) => {
    const next = Math.min(Math.max(value, 0), 100);
    command("setVolume", [next]);
    if (next > 0 && muted) command("unMute");
    setVolume(next);
    setMuted(next === 0);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else screenRef.current?.requestFullscreen();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement) return;
    const onButton = event.target instanceof HTMLButtonElement;
    // Atajos de teclado como los de Netflix
    const actions: Record<string, () => void> = {
      " ": togglePlay,
      k: togglePlay,
      ArrowLeft: () => seekTo(currentTime - SEEK_STEP),
      ArrowRight: () => seekTo(currentTime + SEEK_STEP),
      ArrowUp: () => changeVolume(volume + VOLUME_STEP),
      ArrowDown: () => changeVolume(volume - VOLUME_STEP),
      m: toggleMute,
      f: toggleFullscreen,
    };
    const action = actions[event.key];
    if (!action || (onButton && event.key === " ")) return;

    event.preventDefault();
    action();
    wakeControls();
  };

  return (
    <div
      ref={screenRef}
      className={cn(styles.screen, !showControls && styles.idle)}
      onMouseMove={wakeControls}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <div className={cn(styles.video, ready && styles.visible)}>
        <iframe
          ref={iframeRef}
          src={embedUrl(videoKey, { autoplay: "1", mute: "1" })}
          title={title}
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          onLoad={() => startListening(iframeRef.current, videoKey)}
        />
      </div>

      {!ready && <Spinner />}

      <div className={styles.hitArea} onClick={togglePlay} />

      <button type="button" className={cn(styles.button, styles.back, styles.fade)} onClick={onClose} aria-label="Volver">
        <MdArrowBack />
      </button>

      <div className={cn(styles.bottom, styles.fade)}>
        <div className={styles.timeline}>
          <input
            type="range"
            className={styles.progress}
            min={0}
            max={duration}
            step={0.1}
            value={Math.min(currentTime, duration)}
            onChange={(event) => seekTo(Number(event.target.value))}
            style={{ "--progress": `${progress}%` } as CSSProperties}
            aria-label="Progreso del tráiler"
          />
          <span className={styles.time}>{formatTime(duration - currentTime)}</span>
        </div>

        <div className={styles.controls}>
          <div className={styles.group}>
            <button type="button" className={styles.button} onClick={togglePlay} aria-label={playing ? "Pausar" : "Reproducir"}>
              {playing ? <MdPause /> : <MdPlayArrow />}
            </button>
            <button type="button" className={styles.button} onClick={() => seekTo(currentTime - SEEK_STEP)} aria-label="Retroceder 10 segundos">
              <MdReplay10 />
            </button>
            <button type="button" className={styles.button} onClick={() => seekTo(currentTime + SEEK_STEP)} aria-label="Avanzar 10 segundos">
              <MdForward10 />
            </button>
            <div className={styles.volume}>
              <button type="button" className={styles.button} onClick={toggleMute} aria-label={silent ? "Activar sonido" : "Silenciar"}>
                <VolumeIcon />
              </button>
              <input
                type="range"
                className={styles.volumeSlider}
                min={0}
                max={100}
                value={silent ? 0 : volume}
                onChange={(event) => changeVolume(Number(event.target.value))}
                style={{ "--progress": `${silent ? 0 : volume}%` } as CSSProperties}
                aria-label="Volumen"
              />
            </div>
          </div>

          <p className={styles.title}>
            <strong>{title}</strong> Tráiler
          </p>

          <button
            type="button"
            className={cn(styles.button, styles.end)}
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          >
            {fullscreen ? <MdFullscreenExit /> : <MdFullscreen />}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { MdClose } from "react-icons/md";
import { useTrailerStore } from "@/store/trailer-store";
import { useActiveProfile } from "@/store/profile-store";
import { useModalBehavior } from "@/hooks/use-modal-behavior";
import { Spinner } from "@/components/ui/Spinner";
import styles from "@/styles/trailer/TrailerModal.module.css";

const MESSAGES = {
  "not-found": "Este título no tiene tráiler disponible.",
  error: "No se pudo cargar el tráiler. Inténtalo de nuevo.",
} as const;

export function TrailerModal() {
  const { media, videoKey, status, close } = useTrailerStore();
  const autoplay = useActiveProfile()?.autoplay ?? true;
  const isOpen = media !== null;

  useModalBehavior(isOpen, close);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={close} role="dialog" aria-modal="true" aria-label={`Tráiler de ${media.title}`}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={`icon-btn ${styles.close}`} onClick={close} aria-label="Cerrar">
          <MdClose />
        </button>

        <div className={styles.player}>
          {status === "loading" && <Spinner />}
          {status === "ready" && videoKey && (
            <iframe
              src={`https://www.youtube.com/embed/${videoKey}?autoplay=${autoplay ? 1 : 0}&rel=0`}
              title={media.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
          {(status === "not-found" || status === "error") && <p className={styles.message}>{MESSAGES[status]}</p>}
        </div>

        <div className={styles.details}>
          <h2>{media.title}</h2>
          {media.overview && <p>{media.overview}</p>}
        </div>
      </div>
    </div>
  );
}

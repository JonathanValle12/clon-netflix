"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdKeyboardArrowDown } from "react-icons/md";
import { usePreviewStore } from "@/store/preview-store";
import { useTrailerStore } from "@/store/trailer-store";
import { getImageUrl } from "@/lib/tmdb/images";
import { getGenreNames } from "@/lib/tmdb/genres";
import { ROUTES } from "@/lib/config";
import { PlayButton } from "./PlayButton";
import { MyListButton } from "./MyListButton";
import styles from "@/styles/media/MediaPreview.module.css";
import { CertificationBadge } from "./CertificationBadge";
import { cn, mediaKey } from "@/lib/utils";
import { TrailerBackground } from "./TrailerBackground";

const SCALE = 1.5;
const EDGE = 16;

// Comprueba si el puntero está fuera de la vista previa
function isOutside(element: HTMLElement, x: number, y: number): boolean {
  const left = element.offsetLeft;
  const top = element.offsetTop;
  return x < left || x > left + element.offsetWidth || y < top || y > top + element.offsetHeight;
}

export function MediaPreview() {
  const media = usePreviewStore((state) => state.media);
  const anchor = usePreviewStore((state) => state.anchor);
  const info = usePreviewStore((state) => state.info);
  const ready = usePreviewStore((state) => state.ready);
  const hide = usePreviewStore((state) => state.hide);
  const trailerOpen = useTrailerStore((state) => state.media !== null);
  const pathname = usePathname();
  const previewRef = useRef<HTMLDivElement>(null);

  // Cierra la vista previa al cambiar de página
  useEffect(() => {
    hide();
  }, [pathname, hide]);

  useEffect(() => {
    if (!media) return;

    const handlePointerMove = (event: PointerEvent) => {
      const preview = previewRef.current;
      if (preview && isOutside(preview, event.pageX, event.pageY)) hide();
    };

    document.addEventListener("pointermove", handlePointerMove);
    document.documentElement.addEventListener("mouseleave", hide);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("resize", hide);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("mouseleave", hide);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("resize", hide);
    };
  }, [media, hide]);

  // Si la vista previa se sale por abajo de la pantalla, la sube
  useLayoutEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;
    const bottomLimit = window.scrollY + document.documentElement.clientHeight - EDGE;
    const overflow = preview.offsetTop + preview.offsetHeight - bottomLimit;
    if (overflow > 0) {
      preview.style.top = `${Math.max(preview.offsetTop - overflow, window.scrollY + EDGE)}px`;
    }
  });

  if (!media || !anchor || trailerOpen) return null;

  const width = anchor.width * SCALE;
  const imageHeight = (width * 9) / 16;
  const maxLeft = window.scrollX + document.documentElement.clientWidth - width - EDGE;
  // Centrada sobre la tarjeta, sin salirse por los lados
  const left = Math.min(Math.max(anchor.left + anchor.width / 2 - width / 2, window.scrollX + EDGE), maxLeft);
  const top = anchor.top - (imageHeight - anchor.height) / 2;

  const href = ROUTES.title(media.type, media.id);
  const image = getImageUrl(media.backdropPath, "w780") ?? getImageUrl(media.posterPath, "w500");
  const logo = getImageUrl(media.logoPath ?? null, "w300");
  const genres = getGenreNames(media.genreIds);
  const length = info?.seasons ?? info?.duration;

  return createPortal(
    <div ref={previewRef} className={cn(styles.preview, ready ? styles.shown : styles.warming)} style={{ top, left, width }}>
      <div className={styles.image}>
        {image && <Image src={image} alt="" fill sizes="450px" />}
        <TrailerBackground
          key={mediaKey(media)}
          videoKey={info?.trailerKey ?? null}
          buttonClassName={styles.mute}
        />
        <Link href={href} className={styles.imageLink} aria-label={media.title}>
          {logo ? (
            <span className={styles.logo}>
              <Image src={logo} alt="" fill sizes="240px" />
            </span>
          ) : (
            <span className={styles.imageTitle}>{media.title}</span>
          )}
        </Link>
      </div>

      <div className={styles.body}>
        <div className={styles.actions}>
          <PlayButton media={media} trailerKey={info?.trailerKey} variant="icon" />
          <MyListButton media={media} />
          <Link href={href} className={`icon-btn ${styles.more}`} aria-label="Más información">
            <MdKeyboardArrowDown />
          </Link>
        </div>

        <p className={styles.meta}>
          <span>{media.type === "tv" ? "Serie" : "Película"}</span>
          {info?.certification && <CertificationBadge certification={info.certification} />}
          {length && <span>{length}</span>}
          <span className={styles.badge}>HD</span>
        </p>

        {genres.length > 0 && (
          <ul className={styles.genres}>
            {genres.map((genre) => (
              <li key={genre}>{genre}</li>
            ))}
          </ul>
        )}
      </div>
    </div>,
    document.body,
  );
}

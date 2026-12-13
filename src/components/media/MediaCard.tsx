"use client";

import { ROUTES } from "@/lib/config";
import { getImageUrl } from "@/lib/tmdb/images";
import { Media } from "@/types/media";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { usePreviewStore } from "@/store/preview-store";
import styles from "@/styles/media/MediaCard.module.css";
import { cn } from "@/lib/utils";
import { useActiveProfile } from "@/store/profile-store";
import { isKidsSafe } from "@/lib/kids";

const HOVER_DELAY = 1000;

interface MediaCardProps {
    media: Media;
    rank?: number;
}

export function MediaCard({ media, rank }: MediaCardProps) {
    const cardRef = useRef<HTMLAnchorElement>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const showPreview = usePreviewStore((state) => state.show);
    const revealPreview = usePreviewStore((state) => state.reveal);
    const hidePreview = usePreviewStore((state) => state.hide);
    const kids = useActiveProfile()?.kids ?? false;

    const image = getImageUrl(media.backdropPath, "w780") ?? getImageUrl(media.posterPath, "w342");
    const logo = getImageUrl(media.logoPath ?? null, "w300");
    const poster = getImageUrl(media.posterPath, "w342");

    useEffect(() => () => clearTimeout(timerRef.current), []);

    const handleMouseEnter = () => {
        const rect = cardRef.current?.getBoundingClientRect();
        if (!rect) return;
        showPreview(media, rect);
        // La vista previa se prepara al entrar y se muestra tras el retraso
        timerRef.current = setTimeout(revealPreview, HOVER_DELAY);
    };

    const handleMouseLeave = () => {
        clearTimeout(timerRef.current);
        if (!usePreviewStore.getState().ready) hidePreview();
    };

    // Seguridad extra: en perfiles infantiles no se pinta nada que no sea apto
    if (kids && media.genreIds && !isKidsSafe(media.genreIds)) return null;

    return (
        <Link
            ref={cardRef}
            href={ROUTES.title(media.type, media.id)}
            className={cn(styles.card, rank !== undefined && styles.ranked)}
            aria-label={media.title}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {rank !== undefined ? (
                <>
                    <span className={cn(styles.rank, rank > 9 && styles.wide)} aria-hidden>{rank}</span>
                    <span className={styles.poster}>
                        {poster && <Image src={poster} alt="" fill sizes="180px" />}
                    </span>
                </>
            ) : image ? (
                <>
                    <Image src={image} alt="" fill sizes="300px" className={styles.image} />
                    {logo && (
                        <span className={styles.logo}>
                            <Image src={logo} alt="" fill sizes="160px" />
                        </span>
                    )}
                </>
            ) : (
                <span className={styles.fallback}>{media.title}</span>
            )}
        </Link>
    )
}

"use client"

import { ReactNode, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { Media } from "@/types/media";
import { mediaKey, scrollBehavior } from "@/lib/utils";
import { MediaCard } from "./MediaCard";
import styles from "@/styles/media/MediaRow.module.css";

const MAX_PAGES = 5;

export interface RowSource {
    section: string;
    id: string;
}

interface RowSliderProps {
    children: ReactNode;
    source?: RowSource;
    loadedKeys?: string[];
}

export function RowSlider({ children, source, loadedKeys = [] }: RowSliderProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const pageRef = useRef(1);
    // Títulos ya mostrados, para no repetirlos al cargar más
    const keysRef = useRef(new Set(loadedKeys));
    const [extra, setExtra] = useState<Media[]>([]);
    const [finished, setFinished] = useState(!source);

    const loadMore = async () => {
        if (!source) return;
        const page = pageRef.current + 1;
        pageRef.current = page;

        const params = new URLSearchParams({ section: source.section, id: source.id, page: String(page) });
        const response = await fetch(`/api/rows?${params}`);
        const items: Media[] = response.ok ? await response.json() : [];
        const fresh = items.filter((media) => !keysRef.current.has(mediaKey(media)));

        fresh.forEach((media) => keysRef.current.add(mediaKey(media)));
        setExtra((current) => [...current, ...fresh]);
        if (items.length === 0 || page >= MAX_PAGES) setFinished(true);
    };

    // Carga la siguiente página cuando el final de la fila entra en pantalla
    const { ref: endRef } = useInView({
        skip: finished,
        onChange: (inView) => inView && loadMore(),
    });

    const scroll = (direction: 1 | -1) => {
        const track = trackRef.current;
        if (track) track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: scrollBehavior() });
    };

    return (
        <div className={styles.slider}>
            <button type="button" className={`${styles.arrow} ${styles.left}`} onClick={() => scroll(-1)} aria-label="Anterior">
                <MdChevronLeft />
            </button>
            <div ref={trackRef} className={styles.track}>
                {children}
                {extra.map((media) => (
                    <div key={mediaKey(media)} className={styles.item}>
                        <MediaCard media={media} />
                    </div>
                ))}
                {!finished && <div ref={endRef} className={styles.end} />}
            </div>
            <button type="button" className={`${styles.arrow} ${styles.right}`} onClick={() => scroll(1)} aria-label="Siguiente">
                <MdChevronRight />
            </button>
        </div>
    )
}

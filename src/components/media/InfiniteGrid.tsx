"use client"

import { useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { Media } from "@/types/media";
import { mediaKey } from "@/lib/utils";
import { Spinner } from "../ui/Spinner";
import { MediaGrid } from "./MediaGrid";
import styles from "@/styles/media/MediaGrid.module.css";

const MAX_PAGES = 25;

interface InfiniteGridProps {
    initialItems: Media[];
    endpoint: string;
}

export function InfiniteGrid({ initialItems, endpoint }: InfiniteGridProps) {
    const [items, setItems] = useState(initialItems);
    const [page, setPage] = useState(1);
    const [finished, setFinished] = useState(initialItems.length === 0);
    // Evita lanzar dos peticiones a la vez
    const loadingRef = useRef(false);
    const { ref, inView } = useInView({ rootMargin: "600px", skip: finished });

    useEffect(() => {
        const root = document.documentElement;
        // Mientras quedan páginas se oculta el footer (lo lee su CSS)
        root.toggleAttribute("data-loading-more", !finished);
        return () => root.removeAttribute("data-loading-more");
    }, [finished]);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [columns, setColumns] = useState(0);

    useEffect(() => {
        const grid = wrapperRef.current?.firstElementChild;
        if (!grid) return;
        // Cuenta las columnas del grid, que cambian con el ancho de la ventana
        const observer = new ResizeObserver(() => {
            setColumns(getComputedStyle(grid).gridTemplateColumns.split(" ").length);
        });
        observer.observe(grid);
        return () => observer.disconnect();
    }, []);

    // Sigue pidiendo páginas mientras el spinner esté visible
    useEffect(() => {
        if (!inView || finished || loadingRef.current) return;
        loadingRef.current = true;
        const nextPage = page + 1;
        const separator = endpoint.includes("?") ? "&" : "?";

        fetch(`${endpoint}${separator}page=${nextPage}`)
            .then((response) => (response.ok ? response.json() : []))
            .catch(() => [])
            .then((next: Media[]) => {
                setItems((current) => {
                    const keys = new Set(current.map(mediaKey));
                    return [...current, ...next.filter((media) => !keys.has(mediaKey(media)))];
                });
                if (next.length === 0 || nextPage >= MAX_PAGES) setFinished(true);
                loadingRef.current = false;
                setPage(nextPage);
            });
    }, [inView, finished, page, endpoint]);

    // Mientras quedan páginas, solo se muestran filas completas
    const fullRows = columns > 0 ? items.length - (items.length % columns) : items.length;
    const visible = finished || fullRows === 0 ? items : items.slice(0, fullRows);

    return (
        <>
            <div ref={wrapperRef}>
                <MediaGrid items={visible} />
            </div>
            {finished ? (
                <div className={styles.end} />
            ) : (
                <div ref={ref} className={styles.more}>
                    <Spinner />
                </div>
            )}
        </>
    )
}

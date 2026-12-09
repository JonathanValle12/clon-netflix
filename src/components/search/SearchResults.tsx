"use client"

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Media } from "@/types/media"
import { Spinner } from "../ui/Spinner";
import { MediaGrid } from "../media/MediaGrid";
import { cn } from "@/lib/utils";
import styles from "@/styles/search/SearchResults.module.css";

const cache = new Map<string, Media[]>();

export function SearchResults() {
    const query = (useSearchParams().get("q") ?? "").trim();
    const [latest, setLatest] = useState<Media[]>([]);

    useEffect(() => {
        if (!query || cache.has(query)) return;
        let cancelled = false;

        fetch(`/api/search?q=${encodeURIComponent(query)}`)
            .then((response) => (response.ok ? response.json() : []))
            .catch(() => [])
            .then((items: Media[]) => {
                cache.set(query, items);
                if (!cancelled) setLatest(items);
            });

        return () => {
            cancelled = true;
        }
    }, [query]);

    const results = cache.get(query);
    const loading = Boolean(query) && !results;
    const items = results ?? latest;

    if (!query) {
        return <p className={styles.message}>Busca películas y series por su título o por el nombre de un actor.</p>
    }

    if (loading && items.length === 0) {
        return (
            <div className={styles.loading}>
                <Spinner />
            </div>
        );
    }

    if (!loading && items.length === 0) {
        return (
            <div className={styles.empty}>
                <p>Tu búsqueda de «{query}» no ha dado ningún resultado.</p>
                <p>Sugerencias:</p>
                <ul>
                    <li>Prueba con otras palabras.</li>
                    <li>Busca el título de una película o una serie.</li>
                    <li>Prueba con el nombre de un actor o una actriz.</li>
                </ul>
            </div>
        );
    }

    return (
        <div className={cn(loading && styles.stale)}>
            <MediaGrid items={items} />
        </div>
    );
}

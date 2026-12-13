"use client"

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Media } from "@/types/media"
import { Spinner } from "../ui/Spinner";
import { cn } from "@/lib/utils";
import styles from "@/styles/search/SearchResults.module.css";
import { InfiniteGrid } from "../media/InfiniteGrid";
import { ROUTES } from "@/lib/config";
import { useActiveProfile } from "@/store/profile-store";

// Resultados ya buscados, para no repetir la petición
const cache = new Map<string, Media[]>();

interface Shows {
    query: string;
    items: Media[];
}

export function SearchResults() {
    const onSearchPage = usePathname() === ROUTES.search;
    const urlQuery = (useSearchParams().get("q") ?? "").trim();
    const [query, setQuery] = useState(urlQuery);
    // Con una ficha abierta encima, se mantiene la última búsqueda
    if (onSearchPage && urlQuery !== query) setQuery(urlQuery);
    const [latest, setLatest] = useState<Shows>({ query: "", items: [] });
    const kids = useActiveProfile()?.kids ?? false;
    // La caché distingue entre perfil infantil y normal
    const cacheKey = `${kids ? "kids:" : ""}${query}`;

    useEffect(() => {
        if (!query || cache.has(cacheKey)) return;
        let cancelled = false;

        fetch(`/api/search?q=${encodeURIComponent(query)}`)
            .then((response) => (response.ok ? response.json() : []))
            .catch(() => [])
            .then((items: Media[]) => {
                cache.set(cacheKey, items);
                if (!cancelled) setLatest({ query, items });
            });

        return () => {
            cancelled = true;
        }
    }, [query, cacheKey]);

    const results = cache.get(cacheKey);
    const loading = Boolean(query) && !results;
    const shown = results ? { query, items: results } : latest;
    const items = shown.items;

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
            <InfiniteGrid key={shown.query} initialItems={items} endpoint={`/api/search?q=${encodeURIComponent(shown.query)}`}/>
        </div>
    );
}

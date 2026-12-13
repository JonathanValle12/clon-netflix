import Link from "next/link";
import { ROUTES } from "@/lib/config";
import { getGenreName } from "@/lib/tmdb/genres";
import { genreFilters, genreOptions, genreRows, genreSection, heroSource, sectionName, sectionRows } from "@/lib/tmdb/rows";
import { discover } from "@/lib/tmdb/services";
import { MediaType } from "@/types/media";
import { BrowseView } from "../media/BrowseView";
import { GenreMenu } from "./GenreMenu";
import { Suspense } from "react";
import { Spinner } from "../ui/Spinner";
import styles from "@/styles/catalog/CatalogHeader.module.css";

interface CatalogPageProps {
    type: MediaType;
    genreParam?: string;
    kids?: boolean;
}

export function CatalogPage({ type, genreParam, kids = false }: CatalogPageProps) {
    const basePath = type === "tv" ? ROUTES.series : ROUTES.movies;
    const title = type === "tv" ? "Series" : "Películas";
    const genres = genreOptions(type, kids).map((id) => ({ id, name: getGenreName(id) ?? "" }));
    const genre = genres.find((option) => option.id === Number(genreParam)) ?? null;

    const baseSection = sectionName(type === "tv" ? "series" : "movies", kids);
    const section = genre ? genreSection(type, genre.id, kids) : baseSection;
    const rows = genre ? genreRows(type, genre.id, kids) : sectionRows(baseSection);
    const loadHero = genre ? () => discover(type, genreFilters(type, genre.id, kids)) : heroSource(type, kids);

    const heading = (
        <div className={styles.header}>
            <h1 className={styles.title}>
                {genre ? (
                    <>
                        <Link href={basePath} className={styles.parent}>{title}</Link>
                        <span className={styles.separator}>›</span>
                        {genre.name}
                    </>
                ) : (
                    title
                )}
            </h1>
            <GenreMenu basePath={basePath} genres={genres} currentId={genre?.id ?? null} />
        </div>
    );

    return (
         <>
            {heading}
            <Suspense key={genre?.id ?? "all"} fallback={<div className={styles.loading}><Spinner /></div>}>
                <BrowseView section={section} rows={rows} loadHero={loadHero} compact />
            </Suspense>
        </>
    )
}

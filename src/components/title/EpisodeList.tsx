"use client"

import { Episode, Season } from "@/types/media";
import { useRef, useState } from "react";
import styles from "@/styles/title/EpisodeList.module.css";
import { CertificationBadge } from "../media/CertificationBadge";
import { Spinner } from "../ui/Spinner";
import { getImageUrl } from "@/lib/tmdb/images";
import { cn, formatRuntime } from "@/lib/utils";
import Image from "next/image";
import { ExpandButton } from "./ExpandButton";
import { SeasonSelect } from "./SeasonSelect";

const COLLAPSED_COUNT = 10;

interface EpisodeListProps {
    seriesId: number;
    seasons: Season[];
    initialEpisodes: Episode[];
    certification: string | null;
    fallbackStill: string | null;
}

export function EpisodeList({ seriesId, seasons, initialEpisodes, certification, fallbackStill }: EpisodeListProps) {
    const [seasonNumber, setSeasonNumber] = useState(seasons[0].number);
    const [episodes, setEpisodes] = useState(initialEpisodes);
    const [loading, setLoading] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const cacheRef = useRef(new Map<number, Episode[]>([[seasons[0].number, initialEpisodes]]));
    const requestedRef = useRef(seasonNumber);

    const season = seasons.find((s) => s.number === seasonNumber) ?? seasons[0];
    const canExpand = episodes.length > COLLAPSED_COUNT;
    const visible = expanded ? episodes : episodes.slice(0, COLLAPSED_COUNT);

    const changeSeason = async (number: number) => {
        setSeasonNumber(number);
        setExpanded(false);
        requestedRef.current = number;

        const cached = cacheRef.current.get(number);
        if (cached) {
            setEpisodes(cached);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/api/season/${seriesId}/${number}`);
            const data: Episode[] = response.ok ? await response.json() : [];
            cacheRef.current.set(number, data);
            if (requestedRef.current === number) setEpisodes(data);
        } finally {
            if (requestedRef.current === number) setLoading(false);
        }
    };

    return (
        <section className={styles.section}>
            <div className={styles.header}>
                <h3>Episodios</h3>
                {seasons.length > 1 ? (
                    <SeasonSelect seasons={seasons} value={seasonNumber} onChange={changeSeason} />
                ) : (
                    <span className={styles.single}>{season.name}</span>
                )}
            </div>

            <p className={styles.current}>
                {season.name}:{certification && <CertificationBadge certification={certification} />}
            </p>

            {loading ? (
                <div className={styles.loading}>
                    <Spinner />
                </div>
            ) : episodes.length === 0 ? (
                <p className={styles.empty}>Todavía no hay información de los episodios de esta temporada.</p>
            ) : (
                <ol className={cn(styles.list, canExpand && !expanded && styles.collapsed)}>
                    {visible.map((episode) => {
                        const still = getImageUrl(episode.stillPath ?? fallbackStill, "w300");
                        return (
                            <li key={episode.id} className={styles.episode}>
                                <span className={styles.number}>{episode.number}</span>
                                <div className={styles.still}>
                                    {still && <Image src={still} alt="" fill sizes="160px" />}
                                </div>
                                <div className={styles.info}>
                                    <div className={styles.row}>
                                        <h4>{episode.title}</h4>
                                        {episode.runtime && <span>{formatRuntime(episode.runtime)}</span>}
                                    </div>
                                    {episode.overview && <p>{episode.overview}</p>}
                                </div>
                            </li>
                        )
                    })}
                </ol>
            )}

            {canExpand && !loading && <ExpandButton expanded={expanded} onClick={() => setExpanded(!expanded)} />}
        </section>
    )
}
"use client"

import { MediaInfo, MediaWithInfo } from "@/types/media";
import { useState } from "react";
import styles from "@/styles/title/SimilarGrid.module.css";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/tmdb/images";
import Link from "next/link";
import { ROUTES } from "@/lib/config";
import Image from "next/image";
import { CertificationBadge } from "../media/CertificationBadge";
import { MyListButton } from "../media/MyListButton";
import { ExpandButton } from "./ExpandButton";

const COLLAPSED_COUNT = 6;

function cardLength(info: MediaInfo): string | null {
    return info.seasons && info.seasons !== "1 temporada" ? info.seasons : info.duration;
}

export function SimilarGrid({ items }: { items: MediaWithInfo[] }) {
    const [expanded, setExpanded] = useState(false);
    const canExpand = items.length > COLLAPSED_COUNT;
    const visible = expanded ? items : items.slice(0, COLLAPSED_COUNT);

    return (
        <section className={styles.section}>
            <h3>Similares</h3>

            <div className={cn(styles.grid, canExpand && !expanded && styles.collapsed)}>
                {visible.map((item) => {
                    const image = getImageUrl(item.backdropPath, "w780") ?? getImageUrl(item.posterPath, "w500");
                    const logo = getImageUrl(item.logoPath ?? null, "w300");
                    const length = cardLength(item.info);

                    return (
                        <article key={`${item.type}-${item.id}`} className={styles.card}>
                            <Link href={ROUTES.title(item.type, item.id)} replace scroll={false} className={styles.image} aria-label={item.title}>
                                {image && <Image src={image} alt="" fill sizes="300px" />}
                                {logo ? (
                                    <span className={styles.logo}>
                                        <Image src={logo} alt="" fill sizes="160px" />
                                    </span>
                                ) : (
                                    <span className={styles.imageTitle}>{item.title}</span>
                                )}
                                {length && <span className={styles.length}>{length}</span>}
                            </Link>

                            <div className={styles.body}>
                                <div className={styles.meta}>
                                    {item.info.certification && <CertificationBadge certification={item.info.certification} />}
                                    <span className={styles.hd}>HD</span>
                                    {item.year && <span>{item.year}</span>}
                                    <span className={styles.add}><MyListButton media={item}/></span>
                                </div>
                                {item.overview && <p className={styles.overview}>{item.overview}</p>}
                            </div>
                        </article>
                    )
                })}
            </div>

            {canExpand && <ExpandButton expanded={expanded} onClick={() => setExpanded(!expanded)}/>}
        </section>
    )
}

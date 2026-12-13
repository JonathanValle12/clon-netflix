import { getImageUrl } from "@/lib/tmdb/images";
import type { MediaInfo, Media } from "@/types/media";
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/lib/config";
import { MdInfoOutline } from "react-icons/md";
import { PlayButton } from "./PlayButton";
import { getGenreNames } from "@/lib/tmdb/genres";
import { CertificationBadge } from "./CertificationBadge";
import { TrailerBackground } from "./TrailerBackground";
import { cn } from "@/lib/utils";
import styles from "@/styles/media/Hero.module.css";

interface HeroProps {
    media: Media;
    info: MediaInfo;
    compact?: boolean;
}

export function Hero({ media, info, compact = false }: HeroProps) {
    const backdrop = getImageUrl(media.backdropPath, "original");
    const logo = getImageUrl(media.logoPath ?? null, "w500");
    const [genre] = getGenreNames(media.genreIds, 1);

    const meta = [media.type === "tv" ? "Serie" : "Película", genre, media.year, info.duration].filter(
        (item): item is string => Boolean(item),
    );

    return (
        <section className={cn(styles.hero, compact && styles.compact)}>
            {backdrop && <Image src={backdrop} alt="" fill priority className={styles.backdrop} />}
            <TrailerBackground videoKey={info.trailerKey} buttonClassName={styles.mute} hideOnTitlePage pauseOnPreview />
            <div className={styles.shade} />

            <div className={styles.content}>
                <h1 className={styles.title}>
                    {logo ? (
                        <span className={styles.logo}>
                            <Image src={logo} alt={media.title} fill sizes="500px" priority />
                        </span>
                    ) : (
                        media.title
                    )}
                </h1>

                <p className={styles.meta}>
                    {meta.map((item) => (
                        <span key={item}>{item}</span>
                    ))}
                    {info.certification && (
                        <span>
                            <CertificationBadge certification={info.certification} />
                        </span>
                    )}
                </p>

                <p className={styles.overview}>{media.overview}</p>

                <div className={styles.actions}>
                    <PlayButton media={media} trailerKey={info.trailerKey} />
                    <Link href={ROUTES.title(media.type, media.id)} className="btn btn-muted">
                        <MdInfoOutline /> Más información
                    </Link>
                </div>
            </div>
        </section>
    )
}

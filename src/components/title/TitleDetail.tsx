import { getImageUrl } from "@/lib/tmdb/images";
import { getMediaDetail, getSeasonEpisodes, withInfo } from "@/lib/tmdb/services";
import { MediaType } from "@/types/media";
import { notFound } from "next/navigation";
import styles from "@/styles/title/TitleDetail.module.css";
import Image from "next/image";
import { TrailerBackground } from "../media/TrailerBackground";
import { PlayButton } from "../media/PlayButton";
import { CertificationBadge } from "../media/CertificationBadge";
import { ScrollLink } from "./ScrollLink";
import { EpisodeList } from "./EpisodeList";
import { SimilarGrid } from "./SimilarGrid";
import { MyListButton } from "../media/MyListButton";
import { KidsBlocked } from "./KidsBlocked";
import { isKidsSafe } from "@/lib/kids";
import { isKidsRequest } from "@/lib/kids-server";

const ABOUT_ID = "title-about";

interface TitleDetailProps {
    type: MediaType;
    id: number;
}

function describeCertification(certification: string): string | null {
    if (certification === "TP") return "Apta para todos los públicos";
    const age = parseInt(certification, 10);
    return Number.isNaN(age) ? null : `No recomendada para menores de ${age} años`;
}

export async function TitleDetail({ type, id }: TitleDetailProps) {
    const detail = await getMediaDetail(type, id).catch(() => null);
    if (!detail) notFound();

    const kids = await isKidsRequest();
    // En perfiles infantiles, un título no apto muestra un aviso
    if (kids && !isKidsSafe(detail.genres.map((genre) => genre.id))) return <KidsBlocked />;

    const firstSeason = detail.seasons[0];
    const [similar, episodes] = await Promise.all([
        withInfo(kids ? detail.similar.filter((media) => isKidsSafe(media.genreIds)) : detail.similar),
        firstSeason ? getSeasonEpisodes(id, firstSeason.number).catch(() => []) : Promise.resolve([])
    ]);

    const backdrop = getImageUrl(detail.backdropPath, "w1280");
    const logo = getImageUrl(detail.logoPath ?? null, "w500");
    const castNames = detail.cast.map((member) => member.name);
    const genreNames = detail.genres.map((genre) => genre.name).join(", ");
    const creatorLabel = type === "tv" ? "Creada por" : "Dirigida por";

    return (
        <article className={styles.detail}>
            <header className={styles.header}>
                {backdrop && <Image src={backdrop} alt="" fill priority sizes="900px" className={styles.backdrop} />}
                <TrailerBackground videoKey={detail.trailerKey} buttonClassName={styles.mute} />
                <div className={styles.shade} />
                <div className={styles.headerContent} >
                    {logo ? (
                        <h2 className={styles.logo} >
                            <Image src={logo} alt={detail.title} fill sizes="400px" />
                        </h2>
                    ) : (
                        <h2 className={styles.title}>{detail.title}</h2>
                    )}
                    <div className={styles.actions}>
                        <PlayButton media={detail} trailerKey={detail.trailerKey} />
                        <MyListButton media={detail}/>
                    </div>
                </div>
            </header>

            <div className={styles.body}>
                <section className={styles.summary}>
                    <div className={styles.main}>
                        <p className={styles.meta}>
                            {detail.year && <span>{detail.year}</span>}
                            {detail.length && <span>{detail.length}</span>}
                            <span className={styles.hd}>HD</span>
                        </p>
                        {detail.certification && <CertificationBadge certification={detail.certification} />}
                        {detail.overview && <p className={styles.overview}>{detail.overview}</p>}
                    </div>

                    <div className={styles.side}>
                        {castNames.length > 0 && (
                            <p>
                                <span className={styles.label}>Reparto: </span>
                                {castNames.slice(0, 3).join(", ")}
                                {castNames.length > 3 && (
                                    <>
                                        , <ScrollLink targetId={ABOUT_ID} className={styles.more}>más</ScrollLink>
                                    </>
                                )}
                            </p>
                        )}
                        {genreNames && (
                            <p>
                                <span className={styles.label}>Géneros: </span>
                                {genreNames}
                            </p>
                        )}
                    </div>
                </section>

                {type === "tv" && firstSeason && (
                    <EpisodeList 
                        seriesId={id}
                        seasons={detail.seasons}
                        initialEpisodes={episodes}
                        certification={detail.certification}
                        fallbackStill={detail.backdropPath} />
                )}

                {similar.length > 0 && <SimilarGrid items={similar} /> }

                <section id={ABOUT_ID} className={styles.about}>
                    <h3>Acerca de <strong>{detail.title}</strong></h3>
                    {detail.creators.length > 0 && (
                        <p>
                            <span className={styles.label}>{creatorLabel}: </span>
                            {detail.creators.join(", ")}
                        </p>
                    )}
                    {castNames.length > 0 && (
                        <p>
                            <span className={styles.label}>Reparto: </span>
                            {castNames.join(", ")}
                        </p>
                    )}
                    {detail.writers.length > 0 && (
                        <p>
                            <span className={styles.label}>Guion: </span>
                            {detail.writers.join(", ")}
                        </p>
                    )}
                    {genreNames && (
                        <p>
                            <span className={styles.label}>Géneros: </span>
                            {genreNames}
                        </p>
                    )}
                    {detail.certification && (
                        <p className={styles.rating}>
                            <span className={styles.label}>Calificación por edades: </span>
                            <CertificationBadge certification={detail.certification} />
                            {describeCertification(detail.certification)}
                        </p>
                    )}
                </section>
            </div>
        </article>
    )
}

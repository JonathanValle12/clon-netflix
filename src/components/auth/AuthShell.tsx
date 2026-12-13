import { ReactNode } from "react";
import styles from "@/styles/auth/AuthShell.module.css";
import { Logo } from "../ui/Logo";
import { getTrending } from "@/lib/tmdb/services";
import { getImageUrl } from "@/lib/tmdb/images";
import Image from "next/image";

interface AuthShellProps {
    action?: ReactNode;
    below?: ReactNode;
    children: ReactNode;
}

const TILE_COUNT = 60;

const FOOTER_LINKS = [
    "Preguntas frecuentes",
    "Centro de ayuda",
    "Términos de uso",
    "Privacidad",
    "Preferencias de cookies",
    "Información corporativa"
];

async function getPosters(): Promise<string[]> {
    try {
        const [movies, series] = await Promise.all([getTrending("movie"), getTrending("tv")]);
        return [...movies, ...series].map((media) => getImageUrl(media.posterPath, "w342")).filter((url): url is string => url !== null);
    } catch {
        return [];
    }
}

export async function AuthShell({ action, below, children }: AuthShellProps) {
    const posters = await getPosters();
    const tiles = posters.length > 0 ? Array.from({ length: TILE_COUNT}, (_, i) => posters[i % posters.length]) : [];

    return (
        <div className={styles.shell}>
      <section className={`${styles.top} ${below ? styles.topFull : ""}`}>
        <div className={styles.wall} aria-hidden="true">
          <div className={styles.grid}>
            {tiles.map((src, index) => (
              <div key={index} className={styles.tile}>
                <Image src={src} alt="" fill sizes="180px" loading="eager" />
              </div>
            ))}
          </div>
          <div className={styles.overlay} />
        </div>

        <header className={styles.header}>
          <div className={`container ${styles.headerInner}`}>
            <Logo size="lg" />
            {action}
          </div>
        </header>

        <main className={styles.content}>{children}</main>

        {below && <div className={styles.curve} aria-hidden="true" />}
      </section>

      {below && <div className="container">{below}</div>}

      <footer className={styles.footer}>
        <div className="container">
          <ul className={styles.footerLinks}>
            {FOOTER_LINKS.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
          <p className={styles.credits}>
            Datos e imágenes de{" "}
            <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
              TMDB
            </a>
            . Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.
          </p>
        </div>
      </footer>
    </div>
    )
}
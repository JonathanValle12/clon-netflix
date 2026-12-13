"use client"

import { useState } from "react";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import styles from "@/styles/layout/Footer.module.css";

const NETFLIX_HELP = "https://help.netflix.com";

const SOCIAL_LINKS = [
    { label: "Facebook", href: "https://www.facebook.com/netflixes", icon: FaFacebookF },
    { label: "Instagram", href: "https://www.instagram.com/netflixes", icon: FaInstagram },
    { label: "X", href: "https://x.com/NetflixES", icon: FaXTwitter },
    { label: "YouTube", href: "https://www.youtube.com/@NetflixES", icon: FaYoutube }
];

const FOOTER_LINKS = [
    { label: "Audiodescripción", href: "https://www.netflix.com/browse/audio-description" },
    { label: "Centro de ayuda", href: NETFLIX_HELP },
    { label: "Tarjetas regalo", href: "https://www.netflix.com/gift-cards" },
    { label: "Centro de prensa", href: "https://media.netflix.com" },
    { label: "Inversores", href: "https://ir.netflix.com" },
    { label: "Empleo", href: "https://jobs.netflix.com/jobs" },
    { label: "Términos de uso", href: `${NETFLIX_HELP}/legal/termsofuse` },
    { label: "Privacidad", href: `${NETFLIX_HELP}/legal/privacy` },
    { label: "Avisos legales", href: `${NETFLIX_HELP}/legal/notices` },
    { label: "Preferencias de cookies", href: `${NETFLIX_HELP}/legal/privacy#cookies` },
    { label: "Información corporativa", href: `${NETFLIX_HELP}/legal/corpinfo` },
    { label: "Contáctanos", href: `${NETFLIX_HELP}/contactus` }
];

// Los enlaces externos se abren en otra pestaña sin acceso a esta
const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

// Código aleatorio, como el de Netflix
function createServiceCode(): string {
    const digits = String(Math.floor(100000 + Math.random() * 900000));
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
}

export function Footer() {
    const [serviceCode, setServiceCode] = useState<string | null>(null);

    return (
        <footer className={styles.footer}>
            <div className={styles.social}>
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                    <a key={label} href={href} aria-label={`Netflix en ${label}`} {...EXTERNAL}>
                        <Icon />
                    </a>
                ))}
            </div>

            <ul className={styles.links}>
                {FOOTER_LINKS.map(({ label, href }) => (
                    <li key={label}>
                        <a href={href} {...EXTERNAL}>{label}</a>
                    </li>
                ))}
            </ul>

            <button type="button" className={styles.serviceCode} onClick={() => setServiceCode(createServiceCode())}>
                {serviceCode ?? "Código de servicio"}
            </button>

            <p className={styles.credits}>
                Datos e imágenes de{" "}
                <a href="https://www.themoviedb.org" {...EXTERNAL}>TMDB</a>.
                Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.
            </p>
            <p className={styles.credits}>
                © {new Date().getFullYear()} Clon de Netflix · Proyecto personal sin relación con Netflix, Inc.
            </p>
        </footer>
    );
}

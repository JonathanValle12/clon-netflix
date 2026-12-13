import type { Media, MediaType } from "@/types/media";

export function isMediaType(value: string): value is MediaType {
    return value === "movie" || value === "tv";
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

export function getYear(date?: string | null): string | null {
    return date ? date.slice(0, 4) : null;
}

export function formatRuntime(minutes: number | null): string | null {
    if (!minutes) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export function plural(count: number | undefined, word: string): string | null {
    if (!count) return null;
    return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// Desplazamiento instantáneo si el perfil reduce las animaciones
export function scrollBehavior(): ScrollBehavior {
    return document.documentElement.hasAttribute("data-reduce-motion") ? "auto" : "smooth";
}

export function mediaKey(media: Pick<Media, "type" | "id">): string {
    return `${media.type}-${media.id}`;
}

// Versión reducida de un título para guardarla en localStorage
export function toMediaSummary(media: Media): Media {
    const { id, type, title, overview, posterPath, backdropPath, year, rating, genreIds, logoPath } = media;
    return { id, type, title, overview, posterPath, backdropPath, year, rating, genreIds, logoPath };
}

export function cn(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(" ");
}

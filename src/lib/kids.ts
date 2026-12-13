import type { Media, MediaType } from "@/types/media";

type Filters = Record<string, string | number>;

export const KIDS_COOKIE = "netflix-kids";

export const KIDS_GENRES = {
    family: 10751,
    animation: 16,
    tvKids: 10762,
};

// Infantil si tiene Familia o Kids y ningún género de adultos
const SAFE_GENRES = [KIDS_GENRES.family, KIDS_GENRES.tvKids];
const BLOCKED_GENRES = [27, 53, 80, 10752, 10768];

const KIDS_FILTERS: Record<MediaType, Filters> = {
    movie: { with_genres: KIDS_GENRES.family, without_genres: "27,53,80,10752" },
    tv: { with_genres: KIDS_GENRES.tvKids, without_genres: "80,10768" },
};

export function isKidsSafe(genreIds: number[] = []): boolean {
    return genreIds.some((id) => SAFE_GENRES.includes(id)) && !genreIds.some((id) => BLOCKED_GENRES.includes(id));
}

// En perfiles infantiles oculta, sin borrarlo, lo que no es apto
export function visibleForProfile(items: Media[], kids: boolean): Media[] {
    return kids ? items.filter((media) => isKidsSafe(media.genreIds)) : items;
}

// Añade los filtros infantiles a una petición de discover
export function withKidsFilters(type: MediaType, filters: Filters = {}): Filters {
    const base = KIDS_FILTERS[type];
    const genres = [filters.with_genres, base.with_genres].filter(Boolean).join(",");
    return { ...filters, ...base, with_genres: genres };
}

// Guarda en una cookie si el perfil es infantil; devuelve true si ha cambiado
export function syncKidsCookie(kids: boolean): boolean {
    const value = kids ? "1" : "0";
    const current = document.cookie.match(new RegExp(`(?:^|; )${KIDS_COOKIE}=([^;]*)`))?.[1] ?? "0";
    document.cookie = `${KIDS_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    return current !== value;
}

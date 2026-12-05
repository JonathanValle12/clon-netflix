export interface TmdbPaginated<T> {
    page: number;
    results: T[];
    total_pages: number;
    total_results: number;
}

export interface TmdbMediaResult {
    id: number;
    media_type?: "movie" | "tv" | "person";
    title?: string;
    name?: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date?: string;
    first_air_date?: string;
    vote_average: number;
}

export interface TmdbGenre {
    id: number;
    name: string;
}

export interface TmdbVideo {
    key: string;
    site: string;
    type: string;
    official: boolean;
    iso_639_1: string;
}

export interface TmdbCast {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
}

export interface TmdbSeason {
    id: number;
    name: string;
    season_number: number;
    episode_count: number;
    air_date: string | null;
    poster_path: string | null;
}

export interface TmdbMediaDetail extends TmdbMediaResult {
    genres: TmdbGenre[];
    tagline?: string;
    runtime?: number | null;
    episode_run_time?: number[];
    seasons?: TmdbSeason[];
    videos?: { results: TmdbVideo[] };
    credits?: { cast: TmdbCast[] };
    similar?: TmdbPaginated<TmdbMediaResult>;
}
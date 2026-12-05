export type MediaType = "movie" | "tv";

export interface Media {
    id: number;
    type: MediaType;
    title: string;
    overview: string;
    posterPath: string | null;
    backdropPath: string | null;
    year: string | null;
    rating: number;
}

export interface Genre {
    id: number;
    name: string;
}

export interface CastMember {
    id: number;
    name: string;
    character: string;
    profilePath: string | null;
}

export interface Season {
    id: number;
    name: string;
    number: number;
    episodeCount: number;
    year: string | null;
}

export interface MediaDetail extends Media {
    genres: Genre[];
    tagline: string | null;
    runtime: number | null;
    seasons: Season[];
    trailerKey: string | null;
    cast: CastMember[];
    similar: Media[];
}
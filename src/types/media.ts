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
    genreIds?: number[];
    logoPath?: string | null;
}

export interface MediaInfo {
    duration: string | null;
    seasons: string | null;
    certification: string | null;
    trailerKey: string | null;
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

export interface Episode {
    id: number;
    number: number;
    title: string;
    overview: string;
    runtime: number | null;
    stillPath: string | null
}

export interface MediaWithInfo extends Media {
    info: MediaInfo;
}

export interface MediaDetail extends Media {
    genres: Genre[];
    length: string | null;
    certification: string | null;
    seasons: Season[];
    trailerKey: string | null;
    cast: CastMember[];
    creators: string[];
    writers: string[];
    similar: Media[];
}

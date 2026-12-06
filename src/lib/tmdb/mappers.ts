import { CastMember, Media, MediaDetail, MediaType, Season } from "@/types/media";
import { TmdbCast, TmdbLogo, TmdbMediaDetail, TmdbMediaResult, TmdbSeason, TmdbVideo } from "@/types/tmdb";
import { getYear } from "../utils";

export function toMedia(item: TmdbMediaResult, fallbackType: MediaType): Media {
    const type: MediaType = item.media_type === "tv" || item.media_type === "movie" ? item.media_type : fallbackType;

    return {
        id: item.id,
        type,
        title: item.title ?? item.name ?? "Sin título",
        overview: item.overview,
        posterPath: item.poster_path,
        backdropPath: item.backdrop_path,
        year: getYear(item.release_date ?? item.first_air_date),
        rating: item.vote_average,
        genreIds: item.genre_ids ?? []
    };
}

export function toMediaList(items: TmdbMediaResult[], fallbackType: MediaType): Media[] {
    return items.filter((item) => item.media_type !== "person").filter((item) => item.backdrop_path || item.poster_path).map((item) => toMedia(item, fallbackType));
}

export function pickTrailer(videos: TmdbVideo[] = []): string | null {
    const youtube = videos.filter((v) => v.site === "YouTube");
    const score = (v: TmdbVideo) => (v.type === "Trailer" ? 4 : v.type === "Teaser" ? 2 : 0) + (v.official ? 1 : 0) + (v.iso_639_1 === "es" ? 2 : 0);

    const best = [...youtube].sort((a, b) => score(b) - score(a))[0];
    return best?.key ?? null;
}

export function pickLogo(logos: TmdbLogo[] = []): string | null {
    const byLanguage = (lang: string | null) => logos.find((logo) => logo.iso_639_1 === lang);
    return (byLanguage("es") ?? byLanguage("en") ?? byLanguage(null))?.file_path ?? null;
}

export function pickCertification(item: TmdbMediaDetail, region: string): string | null {
    const raw = 
        item.content_ratings?.results.find((r) => r.iso_3166_1 === region)?.rating ??
        item.release_dates?.results.find((r) => r.iso_3166_1 === region)?.release_dates.find((d) => d.certification)?.certification;
    
    if (!raw) return null;
    if (/^\d+$/.test(raw)) return `${raw}+`;
    return ["A", "APTA", "TP"].includes(raw.toUpperCase()) ? "TP" : raw;
}

function toCastMember(cast: TmdbCast): CastMember {
    return {
        id: cast.id,
        name: cast.name,
        character: cast.character,
        profilePath: cast.profile_path
    };
}

function toSeason(season: TmdbSeason): Season {
    return {
        id: season.id,
        name: season.name,
        number: season.season_number,
        episodeCount: season.episode_count,
        year: getYear(season.air_date)
    };
}

export function toMediaDetail(item: TmdbMediaDetail, type: MediaType): MediaDetail {
    return {
        ...toMedia(item, type),
        type,
        genreIds: item.genres.map((g) => g.id),
        genres: item.genres,
        tagline: item.tagline || null,
        runtime: item.runtime ?? item.episode_run_time?.[0] ?? null,
        seasons: (item.seasons ?? []).filter((s) => s.season_number > 0).map(toSeason),
        trailerKey: pickTrailer(item.videos?.results),
        cast: (item.credits?.cast ?? []).slice(0, 10).map(toCastMember),
        similar: toMediaList(item.similar?.results ?? [], type)
    };
}
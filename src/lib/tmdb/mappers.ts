import { CastMember, Media, MediaDetail, MediaType, Season } from "@/types/media";
import { TmdbCast, TmdbMediaDetail, TmdbMediaResult, TmdbSeason, TmdbVideo } from "@/types/tmdb";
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
        rating: item.vote_average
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
        genres: item.genres,
        tagline: item.tagline || null,
        runtime: item.runtime ?? item.episode_run_time?.[0] ?? null,
        seasons: (item.seasons ?? []).filter((s) => s.season_number > 0).map(toSeason),
        trailerKey: pickTrailer(item.videos?.results),
        cast: (item.credits?.cast ?? []).slice(0, 10).map(toCastMember),
        similar: toMediaList(item.similar?.results ?? [], type)
    };
}
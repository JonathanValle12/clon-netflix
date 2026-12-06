import { Media, MediaDetail, MediaInfo, MediaType } from "@/types/media";
import { TmdbLogo, TmdbMediaDetail, TmdbMediaResult, TmdbPaginated, TmdbVideo } from "@/types/tmdb";
import { tmdbFetch } from "./client";
import { pickCertification, pickLogo, pickTrailer, toMediaDetail, toMediaList } from "./mappers";
import { TMDB } from "../config";
import { formatRuntime } from "../utils";

type MediaPage = TmdbPaginated<TmdbMediaResult>;

export async function getTrending(type: MediaType | "all" = "all", time: "day" | "week" = "week"): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/trending/${type}/${time}`);
    return toMediaList(data.results, type === "all" ? "movie" : type);
}

export async function getPopular(type: MediaType): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/${type}/popular`, { region: TMDB.region });
    return toMediaList(data.results, type);
}

export async function getTopRated(type: MediaType): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/${type}/top_rated`, { region: TMDB.region });
    return toMediaList(data.results, type);
}

export async function discover(type: MediaType, filters: Record<string, string | number>): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/discover/${type}`, {
        sort_by: "popularity.desc",
        "vote_count.gte": 20,
        ...filters
    });
    return toMediaList(data.results, type);
}

export async function getByGenre(type: MediaType, genreId: number): Promise<Media[]> {
    return discover(type, { with_genres: genreId});
}

export async function getNowPlaying(): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>("/movie/now_playing", { region: TMDB.region });
    return toMediaList(data.results, "movie");
}

export async function getMediaDetail(type: MediaType, id: number): Promise<MediaDetail> {
    const data = await tmdbFetch<TmdbMediaDetail>(`/${type}/${id}`, {
        append_to_response: "videos,credits,similar",
        include_video_language: "es,en,null"
    });
    return toMediaDetail(data, type);
}

export async function getTrailerKey(type: MediaType, id: number): Promise<string | null> {
    const data = await tmdbFetch<{ results: TmdbVideo[] }>(`/${type}/${id}/videos`, {
        include_video_language: "es,en,null"
    });
    return pickTrailer(data.results);
}

export async function getLogoPath(type: MediaType, id: number): Promise<string | null> {
    try {
        const data = await tmdbFetch<{ logos?: TmdbLogo[] }>(`/${type}/${id}/images`, { include_image_language: "es,en,null" });
        return pickLogo(data.logos);
    } catch {
        return null;
    }
}

export async function withLogos(items: Media[]): Promise<Media[]> {
    return Promise.all(items.map(async (media) => ({ ...media, logoPath: await getLogoPath(media.type, media.id) })));
}

function plural(count: number | undefined, word: string): string | null {
    if (!count) return null;
    return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export async function getMediaInfo(type: MediaType, id: number): Promise<MediaInfo> {
    try {
        const data = await tmdbFetch<TmdbMediaDetail>(`/${type}/${id}`, {
            append_to_response: type === "movie" ? "release_dates,videos" : "content_ratings,videos",
            include_video_language: "es,en,null"
        });
        return {
            duration: type === "tv" ? plural(data.number_of_episodes, "episodio") : formatRuntime(data.runtime ?? null),
            seasons: type === "tv" ? plural(data.number_of_seasons, "temporada") : null,
            certification: pickCertification(data, TMDB.region),
            trailerKey: pickTrailer(data.videos?.results)
        };
    } catch {
        return { duration: null, seasons: null, certification: null, trailerKey: null };
    }
}

export async function searchMedia(query: string): Promise<Media[]> {
    if (!query.trim()) return [];
    const data = await tmdbFetch<MediaPage>("/search/multi", { query, include_adult: "false" });
    return toMediaList(data.results, "movie");
}

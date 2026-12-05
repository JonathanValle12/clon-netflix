import { Media, MediaDetail, MediaType } from "@/types/media";
import { TmdbMediaDetail, TmdbMediaResult, TmdbPaginated, TmdbVideo } from "@/types/tmdb";
import { tmdbFetch } from "./client";
import { pickTrailer, toMediaDetail, toMediaList } from "./mappers";
import { TMDB } from "../config";

type MediaPage = TmdbPaginated<TmdbMediaResult>;

export async function getTrending(type: MediaType | "all" = "all"): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/trending/${type}/week`);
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

export async function getByGenre(type: MediaType, genreId: number): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/discover/${type}`, {
        with_genres: genreId,
        sort_by: "popularity.desc"
    });
    return toMediaList(data.results, type);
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

export async function searchMedia(query: string): Promise<Media[]> {
    if (!query.trim()) return [];
    const data = await tmdbFetch<MediaPage>("/search/multi", { query, include_Adult: "false" });
    return toMediaList(data.results, "movie");
}
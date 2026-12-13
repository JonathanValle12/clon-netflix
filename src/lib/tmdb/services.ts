import { Episode, Media, MediaDetail, MediaInfo, MediaType, MediaWithInfo } from "@/types/media";
import { withKidsFilters } from "../kids";
import { TmdbLogo, TmdbMediaDetail, TmdbMediaResult, TmdbPaginated, TmdbSeasonDetail, TmdbVideo } from "@/types/tmdb";
import { tmdbFetch } from "./client";
import { pickCertification, pickLogo, pickTrailer, toEpisode, toMediaDetail, toMediaList } from "./mappers";
import { TMDB } from "../config";
import { formatRuntime, mediaKey, plural } from "../utils";

type MediaPage = TmdbPaginated<TmdbMediaResult>;

export async function getTrending(type: MediaType | "all" = "all", time: "day" | "week" = "week", page = 1): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/trending/${type}/${time}`, { page });
    return toMediaList(data.results, type === "all" ? "movie" : type);
}

export async function getPopular(type: MediaType, page = 1): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/${type}/popular`, { region: TMDB.region, page });
    return toMediaList(data.results, type);
}

export async function getTopRated(type: MediaType, page = 1): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/${type}/top_rated`, { region: TMDB.region, page });
    return toMediaList(data.results, type);
}

export async function discover(type: MediaType, filters: Record<string, string | number>, page = 1): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>(`/discover/${type}`, {
        sort_by: "popularity.desc",
        "vote_count.gte": 20, // Descarta títulos casi desconocidos
        ...filters,
        page
    });
    return toMediaList(data.results, type);
}

export async function getByGenre(type: MediaType, genreId: number, page = 1): Promise<Media[]> {
    return discover(type, { with_genres: genreId }, page);
}

export async function getUpcoming(page = 1): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>("/movie/upcoming", { region: TMDB.region, page });
    return toMediaList(data.results, "movie");
}

export async function getOnTheAir(page = 1): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>("/tv/on_the_air", { page });
    return toMediaList(data.results, "tv");
}

export async function getByLanguage(language: string, page = 1, kids = false): Promise<Media[]> {
    const filters = (type: MediaType) => {
        const base = { with_original_language: language };
        return kids ? withKidsFilters(type, base) : base;
    };
    const [movies, series] = await Promise.all([
        discover("movie", filters("movie"), page),
        discover("tv", filters("tv"), page)
    ]);
    // Intercala películas y series
    return movies.flatMap((movie, index) => (series[index] ? [series[index], movie] : [movie]))
        .concat(series.slice(movies.length));
}

export async function getNowPlaying(page = 1): Promise<Media[]> {
    const data = await tmdbFetch<MediaPage>("/movie/now_playing", { region: TMDB.region, page });
    return toMediaList(data.results, "movie");
}

export async function getMediaDetail(type: MediaType, id: number): Promise<MediaDetail> {
    const data = await tmdbFetch<TmdbMediaDetail>(`/${type}/${id}`, {
        append_to_response: type === "movie"
            ? "videos,credits,images,recommendations,similar,release_dates"
            : "videos,aggregate_credits,images,recommendations,similar,content_ratings",
        include_video_language: "es,en,null",
        include_image_language: "es,en,null"
    });
    return toMediaDetail(data, type);
}

// Nombre que pone TMDB a los episodios sin traducir
const GENERIC_EPISODE_NAME = /^(Episodio|Episode) \d+$/;

export async function getSeasonEpisodes(id: number, season: number): Promise<Episode[]> {
    const path = `/tv/${id}/season/${season}`;
    const data = await tmdbFetch<TmdbSeasonDetail>(path);
    const incomplete = data.episodes.some((episode) => !episode.overview || GENERIC_EPISODE_NAME.test(episode.name));
    if (!incomplete) return data.episodes.map(toEpisode);

    // Si faltan traducciones, se completan con la versión en inglés
    const english = await tmdbFetch<TmdbSeasonDetail>(path, { language: "en-US" }).catch(() => null);
    const englishById = new Map(english?.episodes.map((episode) => [episode.id, episode]));
    
    return data.episodes.map((episode) => {
        const fallback = englishById.get(episode.id);
        const betterName = fallback && !GENERIC_EPISODE_NAME.test(fallback.name) ? fallback.name : null;

        return toEpisode({
            ...episode,
            name: GENERIC_EPISODE_NAME.test(episode.name) && betterName ? betterName : episode.name,
            overview: episode.overview || fallback?.overview || ""
        });
    });
}

export async function withInfo(items: Media[]): Promise<MediaWithInfo[]> {
    const withLogo = await withLogos(items);
    return Promise.all(withLogo.map(async (media) => ({ ...media, info: await getMediaInfo(media.type, media.id) })));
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

const MIN_SEARCH_VOTES = 20;
// Cada página de resultados junta 2 páginas de TMDB
const SEARCH_PAGES_PER_REQUEST = 2;

export async function searchMedia(query: string, page = 1): Promise<Media[]> {
    const term = query.trim();
    if (!term) return [];

    const first = (page - 1) * SEARCH_PAGES_PER_REQUEST + 1;
    const pages = await Promise.all(
        Array.from({ length: SEARCH_PAGES_PER_REQUEST }, (_, index) =>
            tmdbFetch<MediaPage>("/search/multi", { query: term, include_adult: "false", page: first + index })
        )
    );
    const found = pages.flatMap((data) => data.results);
    // Si se busca un actor, se añaden los títulos por los que es conocido
    const fromPeople = found.flatMap((item) => (item.media_type === "person" ? item.known_for ?? [] : []));
    const candidates = [...found, ...fromPeople].filter((item) => (item.vote_count ?? 0) >= MIN_SEARCH_VOTES);
    const results = toMediaList(candidates, "movie");

    // Quita duplicados: un título puede llegar por búsqueda y por un actor
    const seen = new Set<string>();  
    return results.filter((media) => {
        const key = mediaKey(media);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

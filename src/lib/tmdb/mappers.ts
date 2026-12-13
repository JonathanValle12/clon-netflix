import { CastMember, Episode, Media, MediaDetail, MediaType, Season } from "@/types/media";
import { TmdbAggregateCast, TmdbCast, TmdbCrew, TmdbEpisode, TmdbLogo, TmdbMediaDetail, TmdbMediaResult, TmdbSeason, TmdbVideo } from "@/types/tmdb";
import { formatRuntime, getYear, plural } from "../utils";
import { TMDB } from "../config";

export function toMedia(item: TmdbMediaResult, fallbackType: MediaType): Media {
     // Las listas de un solo tipo no traen media_type, así que se usa el de la lista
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

// Quita las personas y los títulos sin ninguna imagen
export function toMediaList(items: TmdbMediaResult[], fallbackType: MediaType): Media[] {
    return items.filter((item) => item.media_type !== "person").filter((item) => item.backdrop_path || item.poster_path).map((item) => toMedia(item, fallbackType));
}

// Puntúa los vídeos: tráiler, oficial y en español de España ganan
export function pickTrailer(videos: TmdbVideo[] = []): string | null {
    const youtube = videos.filter((v) => v.site === "YouTube");
    const language = (v: TmdbVideo) => (v.iso_639_1 !== "es" ? 0 : v.iso_3166_1 === TMDB.region ? 6 : 5);
    const score = (v: TmdbVideo) => (v.type === "Trailer" ? 4 : v.type === "Teaser" ? 2 : 0) + (v.official ? 1 : 0) + language(v);

    const best = [...youtube].sort((a, b) => score(b) - score(a))[0];
    return best?.key ?? null;
}

// Logo en español, si no hay, en inglés o sin texto
export function pickLogo(logos: TmdbLogo[] = []): string | null {
    const byLanguage = (lang: string | null) => logos.find((logo) => logo.iso_639_1 === lang);
    return (byLanguage("es") ?? byLanguage("en") ?? byLanguage(null))?.file_path ?? null;
}

// Clasificación de España: las series la traen en content_ratings y las películas en release_dates
export function pickCertification(item: TmdbMediaDetail, region: string): string | null {
    const raw = 
        item.content_ratings?.results.find((r) => r.iso_3166_1 === region)?.rating ??
        item.release_dates?.results.find((r) => r.iso_3166_1 === region)?.release_dates.find((d) => d.certification)?.certification;
    
    if (!raw) return null;
    // «12» pasa a «12+» y las variantes de «todos los públicos» a «TP»
    if (/^\d+$/.test(raw)) return `${raw}+`;
    return ["A", "APTA", "TP"].includes(raw.toUpperCase()) ? "TP" : raw;
}

const MAX_CAST = { movie: 10, tv: 40 };

// En series, TMDB junta los papeles de cada actor de todas las temporadas
function toSeriesCastMember(cast: TmdbAggregateCast): CastMember {
    return {
        id: cast.id,
        name: cast.name,
        character: cast.roles[0]?.character ?? "",
        profilePath: cast.profile_path
    };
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

export function toEpisode(episode: TmdbEpisode): Episode {
    return {
        id: episode.id,
        number: episode.episode_number,
        title: episode.name,
        overview: episode.overview,
        runtime: episode.runtime,
        stillPath: episode.still_path
    };
}

// Nombres del equipo con esos puestos, sin repetir
function crewNames(crew: TmdbCrew[], jobs: string[]): string[] {
    const names = crew.filter((member) => jobs.includes(member.job)).map((member) => member.name);
    return [...new Set(names)];
}

export function toMediaDetail(item: TmdbMediaDetail, type: MediaType): MediaDetail {
    const crew = item.credits?.crew ?? [];
    const recommendations = item.recommendations?.results ?? [];
    // Las recomendaciones de TMDB se parecen más; si no hay, se usan los similares
    const related = recommendations.length > 0 ? recommendations : item.similar?.results ?? [];
    
    return {
        ...toMedia(item, type),
        type,
        genreIds: item.genres.map((g) => g.id),
        logoPath: pickLogo(item.images?.logos),
        genres: item.genres,
        length: type === "tv" ? plural(item.number_of_seasons, "temporada"): formatRuntime(item.runtime ?? null),
        certification: pickCertification(item, TMDB.region),
        // La temporada 0 son los especiales y no se muestra
        seasons: (item.seasons ?? []).filter((s) => s.season_number > 0).map(toSeason),
        trailerKey: pickTrailer(item.videos?.results),
        cast: type === "tv"
            ? (item.aggregate_credits?.cast ?? []).slice(0, MAX_CAST.tv).map(toSeriesCastMember)
            : (item.credits?.cast ?? []).slice(0, MAX_CAST.movie).map(toCastMember),
        creators: type === "tv" ? (item.created_by ?? []).map((person) => person.name) : crewNames(crew, ["Director"]),
        writers: type === "movie" ? crewNames(crew, ["Screenplay", "Writer"]) : [],
        similar: toMediaList(related, type).slice(0, 12)
    };
}

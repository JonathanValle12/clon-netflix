import { Media, MediaType } from "@/types/media";
import { discover, getByGenre, getNowPlaying, getPopular, getTopRated, getTrending } from "./services";

export interface RowConfig {
  id: string;
  title: string;
  load: () => Promise<Media[]>;
  ranked?: boolean;
}

const MOVIE_GENRES = { action: 28, comedy: 35, horror: 27, scifi: 878, animation: 16, documentary: 99 };
const TV_GENRES = { action: 10759, comedy: 35, crime: 80, drama: 18, scifi: 10765, animation: 16 };
const NETFLIX_NETWORK = 213;

export const HOME_ROWS: RowConfig[] = [
  { id: "trending", title: "Tendencias ahora", load: () => getTrending("all") },
  { id: "top-tv", title: "Top 10 series hoy", load: () => getTrending("tv", "day"), ranked: true },
  { id: "originals", title: "Solo en Netflix", load: () => discover("tv", { with_networks: NETFLIX_NETWORK }) },
  { id: "korean-drama", title: "Series dramáticas coreanas", load: () => discover("tv", { with_original_language: "ko", with_genres: TV_GENRES.drama }) },
  { id: "new-movies", title: "Novedades", load: () => getNowPlaying() },
  { id: "anime", title: "Series de anime japonesas", load: () => discover("tv", { with_original_language: "ja", with_genres: TV_GENRES.animation }) },
  { id: "top-movies", title: "Top 10 películas hoy", load: () => getTrending("movie", "day"), ranked: true },
  { id: "spanish-tv", title: "Series españolas", load: () => discover("tv", { with_original_language: "es", with_origin_country: "ES" }) },
  { id: "korean-comedy", title: "Comedias de TV coreanas", load: () => discover("tv", { with_original_language: "ko", with_genres: TV_GENRES.comedy }) },
  { id: "rewatch-tv", title: "Las series que más se vuelven a ver", load: () => getTopRated("tv") },
  { id: "action", title: "Películas de acción", load: () => getByGenre("movie", MOVIE_GENRES.action) },
  { id: "scifi-tv", title: "Series de ciencia ficción y fantásticas", load: () => getByGenre("tv", TV_GENRES.scifi) },
  { id: "crime-tv", title: "Series de crímenes", load: () => getByGenre("tv", TV_GENRES.crime) },
  { id: "rewatch-movies", title: "Las películas que más se vuelven a ver", load: () => getTopRated("movie") },
  { id: "comedy", title: "Comedias", load: () => getByGenre("movie", MOVIE_GENRES.comedy) },
  { id: "horror", title: "Películas de terror", load: () => getByGenre("movie", MOVIE_GENRES.horror) },
  { id: "documentary", title: "Documentales", load: () => getByGenre("movie", MOVIE_GENRES.documentary) },
];

export const MOVIE_ROWS: RowConfig[] = [
  { id: "trending", title: "Tendencias", load: () => getTrending("movie") },
  { id: "popular", title: "Populares", load: () => getPopular("movie") },
  { id: "top", title: "Mejor valoradas", load: () => getTopRated("movie") },
  { id: "action", title: "Acción", load: () => getByGenre("movie", MOVIE_GENRES.action) },
  { id: "comedy", title: "Comedias", load: () => getByGenre("movie", MOVIE_GENRES.comedy) },
  { id: "horror", title: "Terror", load: () => getByGenre("movie", MOVIE_GENRES.horror) },
  { id: "scifi", title: "Ciencia ficción", load: () => getByGenre("movie", MOVIE_GENRES.scifi) },
  { id: "animation", title: "Animación", load: () => getByGenre("movie", MOVIE_GENRES.animation) },
  { id: "documentary", title: "Documentales", load: () => getByGenre("movie", MOVIE_GENRES.documentary) },
];

export const SERIES_ROWS: RowConfig[] = [
  { id: "trending", title: "Tendencias", load: () => getTrending("tv") },
  { id: "popular", title: "Populares", load: () => getPopular("tv") },
  { id: "top", title: "Mejor valoradas", load: () => getTopRated("tv") },
  { id: "drama", title: "Dramas", load: () => getByGenre("tv", TV_GENRES.drama) },
  { id: "crime", title: "Crímenes", load: () => getByGenre("tv", TV_GENRES.crime) },
  { id: "comedy", title: "Comedias", load: () => getByGenre("tv", TV_GENRES.comedy) },
  { id: "action", title: "Acción y aventura", load: () => getByGenre("tv", TV_GENRES.action) },
  { id: "scifi", title: "Ciencia ficción y fantasía", load: () => getByGenre("tv", TV_GENRES.scifi) },
  { id: "animation", title: "Animación", load: () => getByGenre("tv", TV_GENRES.animation) },
];

export const HERO_SOURCE: Record<"all" | MediaType, () => Promise<Media[]>> = {
  all: () => getTrending("all"),
  movie: () => getTrending("movie"),
  tv: () => getTrending("tv")
};
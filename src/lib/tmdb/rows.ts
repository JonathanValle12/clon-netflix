import { Media, MediaType } from "@/types/media";
import { getByGenre, getPopular, getTopRated, getTrending } from "./services";

export interface RowConfig {
    id: string;
    title: string;
    load: () => Promise<Media[]>;
}

const MOVIE_GENRES = { action: 28, comedy: 35, horror: 27, scifi: 878, animation: 16, documentary: 90};
const TV_GENRES = { action: 10759, comedy: 35, crime: 80, drama: 18, scifi: 10765, animation: 16 };

export const HOME_ROWS: RowConfig[] = [
    { id: "trending", title: "Tendencias esta semana", load: () => getTrending("all")},
    { id: "popular-movies", title: "Películas populares", load: () => getPopular("movie")},
    { id: "popular-tv", title: "Series populares", load: () => getPopular("tv")},
    { id: "top-movies", title: "Películas mejor valoradas", load: () => getTopRated("movie")},
    { id: "action", title: "Acción", load: () => getByGenre("movie", MOVIE_GENRES.action)},
    { id: "comedy", title: "Comedias", load: () => getByGenre("movie", MOVIE_GENRES.comedy)},
    { id: "crime-tv", title: "Series de crímenes", load: () => getByGenre("tv", TV_GENRES.crime)}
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
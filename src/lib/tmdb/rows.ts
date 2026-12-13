import { Media, MediaType } from "@/types/media";
import { KIDS_GENRES, withKidsFilters } from "../kids";
import { discover, getByGenre, getNowPlaying, getOnTheAir, getPopular, getTopRated, getTrending, getUpcoming } from "./services";

type Filters = Record<string, string | number>;

export interface RowConfig {
  id: string;
  title: string;
  load: (page: number) => Promise<Media[]>;
  ranked?: boolean;
}

const MOVIE_GENRES = {
  action: 28, adventure: 12, animation: 16, comedy: 35, crime: 80, documentary: 99, drama: 18, family: 10751,
  fantasy: 14, horror: 27, music: 10402, romance: 10749, scifi: 878, thriller: 53, war: 10752, western: 37,
};
const TV_GENRES = {
  action: 10759, animation: 16, comedy: 35, crime: 80, documentary: 99, drama: 18, kids: 10762, mystery: 9648,
  reality: 10764, scifi: 10765, soap: 10766,
};
const NETFLIX_NETWORK = 213;

// Atajos para crear filas a partir de discover
const movies = (filters: Filters) => (page: number) => discover("movie", filters, page);
const series = (filters: Filters) => (page: number) => discover("tv", filters, page);
const between = (field: string, from: string, to: string): Filters => ({ [`${field}.gte`]: from, [`${field}.lte`]: to });

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

const HOME_ROWS: RowConfig[] = [
  { id: "trending", title: "Tendencias ahora", load: (page) => getTrending("all", "week", page) },
  { id: "top-tv", title: "Top 10 series hoy", load: () => getTrending("tv", "day"), ranked: true },
  { id: "originals", title: "Solo en Netflix", load: series({ with_networks: NETFLIX_NETWORK }) },
  { id: "korean-drama", title: "Series dramáticas coreanas", load: series({ with_original_language: "ko", with_genres: TV_GENRES.drama }) },
  { id: "new-movies", title: "Novedades", load: (page) => getNowPlaying(page) },
  { id: "anime", title: "Series de anime japonesas", load: series({ with_original_language: "ja", with_genres: TV_GENRES.animation }) },
  { id: "top-movies", title: "Top 10 películas hoy", load: () => getTrending("movie", "day"), ranked: true },
  { id: "spanish-tv", title: "Series españolas", load: series({ with_original_language: "es", with_origin_country: "ES" }) },
  { id: "british-tv", title: "Series británicas", load: series({ with_origin_country: "GB" }) },
  { id: "rom-com", title: "Comedias románticas", load: movies({ with_genres: `${MOVIE_GENRES.comedy},${MOVIE_GENRES.romance}` }) },
  { id: "rewatch-tv", title: "Las series que más se vuelven a ver", load: (page) => getTopRated("tv", page) },
  { id: "action", title: "Películas de acción", load: (page) => getByGenre("movie", MOVIE_GENRES.action, page) },
  { id: "true-crime", title: "Documentales de crímenes reales", load: series({ with_genres: `${TV_GENRES.documentary},${TV_GENRES.crime}`, "vote_count.gte": 5 }) },
  { id: "korean-comedy", title: "Comedias de TV coreanas", load: series({ with_original_language: "ko", with_genres: TV_GENRES.comedy }) },
  { id: "scifi-tv", title: "Series de ciencia ficción y fantásticas", load: (page) => getByGenre("tv", TV_GENRES.scifi, page) },
  { id: "family", title: "Para ver en familia", load: (page) => getByGenre("movie", MOVIE_GENRES.family, page) },
  { id: "crime-tv", title: "Series de crímenes", load: (page) => getByGenre("tv", TV_GENRES.crime, page) },
  { id: "turkish-tv", title: "Series turcas", load: series({ with_original_language: "tr" }) },
  { id: "rewatch-movies", title: "Las películas que más se vuelven a ver", load: (page) => getTopRated("movie", page) },
  { id: "spanish-movies", title: "Cine español", load: movies({ with_original_language: "es", with_origin_country: "ES" }) },
  { id: "comedy", title: "Comedias", load: (page) => getByGenre("movie", MOVIE_GENRES.comedy, page) },
  { id: "nineties", title: "Joyas de los 90", load: movies({ ...between("primary_release_date", "1990-01-01", "1999-12-31"), "vote_count.gte": 1000 }) },
  { id: "horror", title: "Películas de terror", load: (page) => getByGenre("movie", MOVIE_GENRES.horror, page) },
  { id: "reality", title: "Realities para engancharse", load: (page) => getByGenre("tv", TV_GENRES.reality, page) },
  { id: "documentary", title: "Documentales", load: (page) => getByGenre("movie", MOVIE_GENRES.documentary, page) },
];

const SERIES_ROWS: RowConfig[] = [
  { id: "trending", title: "Series en tendencia", load: (page) => getTrending("tv", "week", page) },
  { id: "top", title: "Top 10 series hoy", load: () => getTrending("tv", "day"), ranked: true },
  { id: "originals", title: "Solo en Netflix", load: series({ with_networks: NETFLIX_NETWORK }) },
  { id: "drama", title: "El mejor drama, episodio tras episodio", load: (page) => getByGenre("tv", TV_GENRES.drama, page) },
  { id: "popular", title: "No podrás ver solo un episodio", load: (page) => getPopular("tv", page) },
  { id: "crime", title: "Series de crímenes", load: (page) => getByGenre("tv", TV_GENRES.crime, page) },
  { id: "spanish", title: "Series españolas", load: series({ with_original_language: "es", with_origin_country: "ES" }) },
  { id: "comedy", title: "Comedias para desconectar", load: (page) => getByGenre("tv", TV_GENRES.comedy, page) },
  { id: "mystery", title: "Series de misterio", load: (page) => getByGenre("tv", TV_GENRES.mystery, page) },
  { id: "action", title: "Acción y aventura", load: (page) => getByGenre("tv", TV_GENRES.action, page) },
  { id: "korean", title: "Series coreanas", load: series({ with_original_language: "ko" }) },
  { id: "scifi", title: "Ciencia ficción y fantasía", load: (page) => getByGenre("tv", TV_GENRES.scifi, page) },
  { id: "british", title: "Series británicas", load: series({ with_origin_country: "GB" }) },
  { id: "anime", title: "Anime", load: series({ with_original_language: "ja", with_genres: TV_GENRES.animation }) },
  { id: "american", title: "Series estadounidenses", load: series({ with_origin_country: "US" }) },
  { id: "docuseries", title: "Docuseries", load: (page) => getByGenre("tv", TV_GENRES.documentary, page) },
  { id: "turkish", title: "Series turcas", load: series({ with_original_language: "tr" }) },
  { id: "reality", title: "Realities", load: (page) => getByGenre("tv", TV_GENRES.reality, page) },
  { id: "latin", title: "Telenovelas", load: series({ with_genres: TV_GENRES.soap, "vote_count.gte": 5 }) },
  { id: "kids", title: "Series infantiles", load: (page) => getByGenre("tv", TV_GENRES.kids, page) },
  { id: "rewatch", title: "Las series que más se vuelven a ver", load: (page) => getTopRated("tv", page) },
];

const MOVIE_ROWS: RowConfig[] = [
  { id: "trending", title: "Películas en tendencia", load: (page) => getTrending("movie", "week", page) },
  { id: "top", title: "Top 10 películas hoy", load: () => getTrending("movie", "day"), ranked: true },
  { id: "action", title: "Maratón antiaburrimiento", load: (page) => getByGenre("movie", MOVIE_GENRES.action, page) },
  { id: "horror", title: "Para incondicionales del terror", load: (page) => getByGenre("movie", MOVIE_GENRES.horror, page) },
  { id: "comedy", title: "Comedias", load: (page) => getByGenre("movie", MOVIE_GENRES.comedy, page) },
  { id: "spanish", title: "Cine español", load: movies({ with_original_language: "es", with_origin_country: "ES" }) },
  { id: "drama", title: "Películas dramáticas", load: (page) => getByGenre("movie", MOVIE_GENRES.drama, page) },
  { id: "thriller", title: "Películas de suspense", load: (page) => getByGenre("movie", MOVIE_GENRES.thriller, page) },
  { id: "rom-com", title: "Comedias románticas", load: movies({ with_genres: `${MOVIE_GENRES.comedy},${MOVIE_GENRES.romance}` }) },
  { id: "scifi", title: "Ciencia ficción", load: (page) => getByGenre("movie", MOVIE_GENRES.scifi, page) },
  { id: "adventure", title: "Grandes aventuras", load: (page) => getByGenre("movie", MOVIE_GENRES.adventure, page) },
  { id: "animation", title: "Animación para toda la familia", load: (page) => getByGenre("movie", MOVIE_GENRES.animation, page) },
  { id: "crime", title: "Cine de crímenes", load: (page) => getByGenre("movie", MOVIE_GENRES.crime, page) },
  { id: "fantasy", title: "Mundos de fantasía", load: (page) => getByGenre("movie", MOVIE_GENRES.fantasy, page) },
  { id: "korean", title: "Cine coreano", load: movies({ with_original_language: "ko" }) },
  { id: "bollywood", title: "Bollywood", load: movies({ with_original_language: "hi" }) },
  { id: "nineties", title: "Joyas de los 90", load: movies({ ...between("primary_release_date", "1990-01-01", "1999-12-31"), "vote_count.gte": 1000 }) },
  { id: "eighties", title: "Clásicos de los 80", load: movies({ ...between("primary_release_date", "1980-01-01", "1989-12-31"), "vote_count.gte": 1000 }) },
  { id: "war", title: "Cine bélico", load: (page) => getByGenre("movie", MOVIE_GENRES.war, page) },
  { id: "music", title: "Películas musicales", load: (page) => getByGenre("movie", MOVIE_GENRES.music, page) },
  { id: "western", title: "Western", load: (page) => getByGenre("movie", MOVIE_GENRES.western, page) },
  { id: "documentary", title: "Documentales", load: (page) => getByGenre("movie", MOVIE_GENRES.documentary, page) },
  { id: "rewatch", title: "Las películas que más se vuelven a ver", load: (page) => getTopRated("movie", page) },
];

const LATEST_ROWS: RowConfig[] = [
  { id: "new-originals", title: "Novedades en Netflix", load: series({ with_networks: NETFLIX_NETWORK, sort_by: "first_air_date.desc", "first_air_date.lte": today(), "vote_count.gte": 5 }) },
  { id: "on-air", title: "Series con episodios nuevos", load: (page) => getOnTheAir(page) },
  { id: "top-tv", title: "Top 10 series hoy", load: () => getTrending("tv", "day"), ranked: true },
  { id: "now-playing", title: "Estrenos en cines", load: (page) => getNowPlaying(page) },
  { id: "new-series", title: "Series recién estrenadas", load: series({ sort_by: "first_air_date.desc", "first_air_date.lte": today(), "vote_count.gte": 10 }) },
  { id: "top-movies", title: "Top 10 películas hoy", load: () => getTrending("movie", "day"), ranked: true },
  { id: "new-movies", title: "Películas recién llegadas", load: movies({ sort_by: "primary_release_date.desc", "primary_release_date.lte": today(), "vote_count.gte": 30 }) },
  { id: "upcoming", title: "Vale la pena esperarlas", load: (page) => getUpcoming(page) },
];

const { animation } = KIDS_GENRES;
// Igual, pero con los filtros infantiles aplicados
const kidsMovies = (filters: Filters = {}) => (page: number) => discover("movie", withKidsFilters("movie", filters), page);
const kidsSeries = (filters: Filters = {}) => (page: number) => discover("tv", withKidsFilters("tv", filters), page);

const KIDS_HOME_ROWS: RowConfig[] = [
  { id: "popular-tv", title: "Las series favoritas de los peques", load: kidsSeries() },
  { id: "family-movies", title: "Películas para toda la familia", load: kidsMovies() },
  { id: "cartoons", title: "Dibujos animados", load: kidsSeries({ with_genres: animation }) },
  { id: "animated-movies", title: "Películas de animación", load: kidsMovies({ with_genres: animation }) },
  { id: "adventure", title: "Grandes aventuras", load: kidsMovies({ with_genres: MOVIE_GENRES.adventure }) },
  { id: "comedy", title: "Para reírse en familia", load: kidsMovies({ with_genres: MOVIE_GENRES.comedy }) },
  { id: "fantasy", title: "Magia y fantasía", load: kidsMovies({ with_genres: MOVIE_GENRES.fantasy }) },
  { id: "music", title: "Música y canciones", load: kidsMovies({ with_genres: MOVIE_GENRES.music }) },
  { id: "top", title: "Las mejor valoradas", load: kidsMovies({ sort_by: "vote_average.desc", "vote_count.gte": 500 }) },
];

const KIDS_SERIES_ROWS: RowConfig[] = [
  { id: "popular", title: "Series infantiles populares", load: kidsSeries() },
  { id: "cartoons", title: "Dibujos animados", load: kidsSeries({ with_genres: animation }) },
  { id: "comedy", title: "Series para reír", load: kidsSeries({ with_genres: TV_GENRES.comedy }) },
  { id: "action", title: "Acción y aventura", load: kidsSeries({ with_genres: TV_GENRES.action }) },
  { id: "fantasy", title: "Fantasía y ciencia ficción", load: kidsSeries({ with_genres: TV_GENRES.scifi }) },
  { id: "anime", title: "Anime para peques", load: kidsSeries({ with_original_language: "ja" }) },
  { id: "spanish", title: "Series infantiles españolas", load: kidsSeries({ with_origin_country: "ES" }) },
  { id: "top", title: "Las mejor valoradas", load: kidsSeries({ sort_by: "vote_average.desc", "vote_count.gte": 50 }) },
];

const KIDS_MOVIE_ROWS: RowConfig[] = [
  { id: "popular", title: "Películas familiares populares", load: kidsMovies() },
  { id: "animation", title: "Películas de animación", load: kidsMovies({ with_genres: animation }) },
  { id: "adventure", title: "Grandes aventuras", load: kidsMovies({ with_genres: MOVIE_GENRES.adventure }) },
  { id: "comedy", title: "Comedias para toda la familia", load: kidsMovies({ with_genres: MOVIE_GENRES.comedy }) },
  { id: "fantasy", title: "Magia y fantasía", load: kidsMovies({ with_genres: MOVIE_GENRES.fantasy }) },
  { id: "music", title: "Musicales", load: kidsMovies({ with_genres: MOVIE_GENRES.music }) },
  { id: "spanish", title: "Cine familiar español", load: kidsMovies({ with_origin_country: "ES" }) },
  { id: "classics", title: "Clásicos de siempre", load: kidsMovies({ "primary_release_date.lte": "2005-12-31", "vote_count.gte": 500 }) },
  { id: "top", title: "Las mejor valoradas", load: kidsMovies({ sort_by: "vote_average.desc", "vote_count.gte": 500 }) },
];

const KIDS_LATEST_ROWS: RowConfig[] = [
  { id: "new-series", title: "Series infantiles recién estrenadas", load: kidsSeries({ sort_by: "first_air_date.desc", "first_air_date.lte": today(), "vote_count.gte": 5 }) },
  { id: "new-movies", title: "Películas familiares recién llegadas", load: kidsMovies({ sort_by: "primary_release_date.desc", "primary_release_date.lte": today(), "vote_count.gte": 30 }) },
  { id: "upcoming", title: "Próximamente", load: kidsMovies({ sort_by: "popularity.desc", "primary_release_date.gte": today() }) },
];

const GENRE_OPTIONS: Record<MediaType, number[]> = {
  movie: [28, 12, 16, 35, 80, 99, 18, 10751, 14, 36, 27, 10402, 9648, 10749, 878, 53, 10752, 37],
  tv: [10759, 16, 35, 80, 99, 18, 10751, 10762, 9648, 10764, 10765, 10766, 10768, 37],
};

const KIDS_GENRE_OPTIONS: Record<MediaType, number[]> = {
  movie: [12, 16, 35, 99, 14, 10402, 878],
  tv: [10759, 16, 35, 99, 10765],
};

export function genreOptions(type: MediaType, kids: boolean): number[] {
  return (kids ? KIDS_GENRE_OPTIONS : GENRE_OPTIONS)[type];
}

export function genreFilters(type: MediaType, genreId: number, kids: boolean, filters: Filters = {}): Filters {
  const genreFilter = { ...filters, with_genres: genreId };
  return kids ? withKidsFilters(type, genreFilter) : genreFilter;
}

export function genreRows(type: MediaType, genreId: number, kids = false): RowConfig[] {
  const dateField = type === "movie" ? "primary_release_date" : "first_air_date";
  const byGenre = (filters: Filters = {}) => (page: number) => discover(type, genreFilters(type, genreId, kids, filters), page);

  return [
    { id: "popular", title: "Populares", load: byGenre() },
    { id: "top", title: "Las mejor valoradas", load: byGenre({ sort_by: "vote_average.desc", "vote_count.gte": 300 }) },
    { id: "new", title: "Novedades", load: byGenre({ sort_by: `${dateField}.desc`, [`${dateField}.lte`]: today() }) },
    { id: "spanish", title: "Producciones españolas", load: byGenre({ with_origin_country: "ES" }) },
    { id: "american", title: "Producciones estadounidenses", load: byGenre({ with_origin_country: "US" }) },
    { id: "asian", title: "Desde Asia", load: byGenre({ with_original_language: "ko|ja|zh" }) },
    { id: "recent", title: "De los últimos años", load: byGenre(between(dateField, "2020-01-01", today())) },
    { id: "classics", title: "Clásicos", load: byGenre({ [`${dateField}.lte`]: "2005-12-31", "vote_count.gte": 500 }) },
  ];
}

const HERO_SOURCE: Record<"all" | MediaType, () => Promise<Media[]>> = {
  all: () => getTrending("all"),
  movie: () => getTrending("movie"),
  tv: () => getTrending("tv"),
};

const KIDS_HERO_SOURCE: Record<"all" | MediaType, () => Promise<Media[]>> = {
  all: () => kidsMovies()(1),
  movie: () => kidsMovies()(1),
  tv: () => kidsSeries()(1),
};

// De dónde sale el título destacado de cada página
export function heroSource(type: "all" | MediaType, kids: boolean): () => Promise<Media[]> {
  return (kids ? KIDS_HERO_SOURCE : HERO_SOURCE)[type];
}

type BaseSection = "home" | "series" | "movies" | "latest";

const SECTIONS: Record<string, RowConfig[]> = {
  home: HOME_ROWS,
  series: SERIES_ROWS,
  movies: MOVIE_ROWS,
  latest: LATEST_ROWS,
  "kids-home": KIDS_HOME_ROWS,
  "kids-series": KIDS_SERIES_ROWS,
  "kids-movies": KIDS_MOVIE_ROWS,
  "kids-latest": KIDS_LATEST_ROWS,
};

// Nombre de la sección según si el perfil es infantil
export function sectionName(base: BaseSection, kids: boolean): string {
  return kids ? `kids-${base}` : base;
}

export function sectionRows(section: string): RowConfig[] {
  return SECTIONS[section] ?? [];
}

export function genreSection(type: MediaType, genreId: number, kids: boolean): string {
  return `genre-${kids ? "kids-" : ""}${type}-${genreId}`;
}

// Busca una fila por sección e id; lo usa /api/rows para cargar más páginas
export function findRow(section: string, id: string): RowConfig | undefined {
  const genre = section.match(/^genre-(kids-)?(movie|tv)-(\d+)$/);
  const rows = genre ? genreSectionRows(genre[2] as MediaType, Number(genre[3]), Boolean(genre[1])) : sectionRows(section);

  return rows?.find((row) => row.id === id && !row.ranked);
}

function genreSectionRows(type: MediaType, genreId: number, kids: boolean): RowConfig[] {
  return genreOptions(type, kids).includes(genreId) ? genreRows(type, genreId, kids) : [];
}

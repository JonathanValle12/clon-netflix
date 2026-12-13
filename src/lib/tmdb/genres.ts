const GENRE_NAMES: Record<number, string> = {
    28: "Acción",
    12: "Aventura",
    16: "Animación",
    35: "Comedia",
    80: "Crimen",
    99: "Documental",
    18: "Drama",
    10751: "Familiar",
    14: "Fantasía",
    36: "Historia",
    27: "Terror",
    10402: "Música",
    9648: "Misterio",
    10749: "Romance",
    878: "Ciencia ficción",
    10770: "Película de TV",
    53: "Suspense",
    10752: "Bélica",
    37: "Western",
    10759: "Acción y aventura",
    10762: "Infantil",
    10763: "Noticias",
    10764: "Reality",
    10765: "Ciencia ficción y fantasía",
    10766: "Telenovela",
    10767: "Entrevistas",
    10768: "Guerra y política",
};

export function getGenreName(id: number): string | null {
    return GENRE_NAMES[id] ?? null;
}

export function getGenreNames(ids: number[] = [], max = 3): string[] {
    return ids.map((id) => GENRE_NAMES[id]).filter((name): name is string => Boolean(name)).slice(0, max);
}

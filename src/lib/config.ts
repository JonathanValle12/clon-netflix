export const APP_NAME = "NETFLIX";

export const TMDB = {
    apiUrl: "https://api.themoviedb.org/3",
    imageUrl: "https://image.tmdb.org/t/p",
    language: "es-ES",
    region: "ES",
    revalidateSeconds: 60 * 60
} as const;

export const MAX_PROFILES = 5;

export const ROUTES = {
    home: "/",
    login: "/login",
    profiles: "/profiles",
    newProfile: "/profiles/new",
    editProfile: (id: string) => `/profiles/${id}/edit`,
    browse: "/browse",
    movies: "/movies",
    series: "/series",
    myList: "/my-list",
    latest: "/latest",
    languages: "/languages",
    search: "/search",
    title: (type: string, id: number) => `/title/${type}/${id}`
} as const;

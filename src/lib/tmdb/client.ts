import { TMDB } from "../config";

type QueryParams = Record<string, string | number | undefined>;

export class TmdbError extends Error {
    constructor(message: string, public status?: number) {
        super(message);
        this.name = "TmdbError";
    }
}

function buildUrl(endpoint: string, params: QueryParams): string {
    const url = new URL(`${TMDB.apiUrl}${endpoint}`);
    url.searchParams.set("panguage", TMDB.language);

    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) url.searchParams.set(key, String(value));
    }

    return url.toString();
}

export async function tmdbFetch<T>(endpoint: string, params: QueryParams = {}): Promise<T> {
    const token = process.env.TMDB_ACCESS_TOKEN;

    if (!token) {
        throw new TmdbError("Falta TMDB_ACCESS_TOKEN en el archivo .env.local");
    }

    const response = await fetch(buildUrl(endpoint, params), {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        },
        next: { revalidate: TMDB.revalidateSeconds}
    });

    if (!response.ok) {
        throw new TmdbError(`TMDB respondió ${response.status} en ${endpoint}`, response.status);
    }

    return response.json() as Promise<T>;
}
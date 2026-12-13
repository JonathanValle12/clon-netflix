import pLimit from "p-limit";
import { TMDB } from "../config";

type QueryParams = Record<string, string | number | undefined>;

const RETRY_DELAY = 1000;
// Máximo 20 peticiones a TMDB a la vez para no superar su límite
const limit = pLimit(20);

export class TmdbError extends Error {
    constructor(message: string, public status?: number) {
        super(message);
        this.name = "TmdbError";
    }
}

function buildUrl(endpoint: string, params: QueryParams): string {
    const url = new URL(`${TMDB.apiUrl}${endpoint}`);
    url.searchParams.set("language", TMDB.language);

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

    const request = () => limit(() => fetch(buildUrl(endpoint, params), {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        },
        // Next guarda la respuesta en caché durante una hora
        next: { revalidate: TMDB.revalidateSeconds}
    }));

    let response = await request();

    // Si TMDB pide esperar por exceso de peticiones, se reintenta una vez
    if (response.status === 429) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
        response = await request();
    }
    
    if (!response.ok) {
        throw new TmdbError(`TMDB respondió ${response.status} en ${endpoint}`, response.status);
    }

    return response.json() as Promise<T>;
}

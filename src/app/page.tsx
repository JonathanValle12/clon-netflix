import { getPopular } from "@/lib/tmdb/services";

export default async function TestPage() {
    const movies = await getPopular("movie");
    return(
        <ul>
            {movies.map((m) => (
                <li key={m.id}>{m.title} {m.year}</li>
            ))}
        </ul>
    )
}
import { NextResponse } from "next/server";
import { searchMedia, withLogos } from "@/lib/tmdb/services";
import { isKidsSafe } from "@/lib/kids";
import { isKidsRequest } from "@/lib/kids-server";

const MAX_PAGE = 25;

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const query = params.get("q") ?? "";
    const page = Number(params.get("page") ?? 1);
    const kids = await isKidsRequest();

    if (!Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
        return NextResponse.json([]);
    }

    try {
        const results = await searchMedia(query, page);
        const allowed = kids ? results.filter((media) => isKidsSafe(media.genreIds)) : results;
        return NextResponse.json(await withLogos(allowed));
    } catch {
        return NextResponse.json({ error: "No se pudo completar la búsqueda"}, { status: 500 });
    }
}

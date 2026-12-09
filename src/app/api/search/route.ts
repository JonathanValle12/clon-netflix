import { NextResponse } from "next/server";
import { searchMedia, withLogos } from "@/lib/tmdb/services";

export async function GET(request: Request) {
    const query = new URL(request.url).searchParams.get("q") ?? "";

    try {
        return NextResponse.json(await withLogos(await searchMedia(query)));
    } catch {
        return NextResponse.json({ error: "No se pudo completar la búsqueda"}, { status: 500 });
    }
}
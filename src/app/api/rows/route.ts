import { NextResponse } from "next/server";
import { findRow } from "@/lib/tmdb/rows";
import { withLogos } from "@/lib/tmdb/services";

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const row = findRow(params.get("section") ?? "", params.get("id") ?? "");
    const page = Number(params.get("page"));

    // Solo filas conocidas y páginas razonables, para no pedir cualquier cosa a TMDB
    if (!row || !Number.isInteger(page) || page < 1 || page > 20) {
        return NextResponse.json({ error: "Parámetros no válidos" }, { status: 400 });
    }

    try {
        return NextResponse.json(await withLogos(await row.load(page)));
    } catch {
        return NextResponse.json([], { status: 500 });
    }
}

import { NextResponse } from "next/server";
import { getByLanguage, withLogos } from "@/lib/tmdb/services";
import { isLanguage } from "@/lib/tmdb/languages";
import { isKidsRequest } from "@/lib/kids-server";

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const language = params.get("lang") ?? undefined;
    const page = Number(params.get("page"));

    if (!isLanguage(language) || !Number.isInteger(page) || page < 1 || page > 50) {
        return NextResponse.json({ error: "Parámetros no válidos" }, { status: 400 });
    }

    try {
        return NextResponse.json(await withLogos(await getByLanguage(language, page, await isKidsRequest())));
    } catch {
        return NextResponse.json([], { status: 500 });
    }
}

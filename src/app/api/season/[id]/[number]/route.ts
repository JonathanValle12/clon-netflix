import { NextResponse } from "next/server";
import { getSeasonEpisodes } from "@/lib/tmdb/services";

interface RouteContext {
  params: Promise<{ id: string; number: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id, number } = await params;
  const seriesId = Number(id);
  const season = Number(number);

  if (!Number.isInteger(seriesId) || !Number.isInteger(season)) {
    return NextResponse.json({ error: "Parámetros no válidos" }, { status: 400 });
  }

  try {
    return NextResponse.json(await getSeasonEpisodes(seriesId, season));
  } catch {
    return NextResponse.json({ error: "Temporada no encontrada" }, { status: 404 });
  }
}

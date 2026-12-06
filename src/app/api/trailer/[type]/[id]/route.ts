import { NextResponse } from "next/server";
import { getTrailerKey } from "@/lib/tmdb/services";
import { isMediaType } from "@/lib/utils";

interface RouteContext {
  params: Promise<{ type: string; id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { type, id } = await params;
  const numericId = Number(id);

  if (!isMediaType(type) || !Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Parámetros no válidos" }, { status: 400 });
  }

  try {
    const key = await getTrailerKey(type, numericId);
    return NextResponse.json({ key });
  } catch {
    return NextResponse.json({ error: "No se pudo obtener el tráiler" }, { status: 502 });
  }
}

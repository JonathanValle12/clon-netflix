import { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/CatalogPage";
import { isKidsRequest } from "@/lib/kids-server";

export const metadata: Metadata = { title: "Series" };

interface SeriesPageProps {
    searchParams: Promise<{ genre?: string}>;
}

export default async function SeriesPage({ searchParams }: SeriesPageProps) {
    const { genre } = await searchParams;
    return <CatalogPage type="tv" genreParam={genre} kids={await isKidsRequest()} />
}

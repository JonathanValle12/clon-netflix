import { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/CatalogPage";
import { isKidsRequest } from "@/lib/kids-server";

export const metadata: Metadata = { title: "Películas" };

interface MoviesPageProps {
    searchParams: Promise<{ genre?: string}>;
}

export default async function MoviesPage({ searchParams }: MoviesPageProps) {
    const { genre } = await searchParams;
    return <CatalogPage type="movie" genreParam={genre} kids={await isKidsRequest()} />
}

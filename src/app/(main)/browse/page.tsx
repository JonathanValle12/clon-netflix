import { Metadata } from "next";
import { BrowseView } from "@/components/media/BrowseView";
import { HERO_SOURCE, HOME_ROWS } from "@/lib/tmdb/rows";

export const metadata: Metadata = { title: "Inicio" };
export const revalidate = 3600;

export default async function BrowsePage() {
    return <BrowseView  rows={HOME_ROWS} loadHero={HERO_SOURCE.all} />
}
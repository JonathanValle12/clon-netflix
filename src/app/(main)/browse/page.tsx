import { Metadata } from "next";
import { BrowseView } from "@/components/media/BrowseView";
import { heroSource, sectionName, sectionRows } from "@/lib/tmdb/rows";
import { isKidsRequest } from "@/lib/kids-server";

export const metadata: Metadata = { title: "Inicio" };

export default async function BrowsePage() {
    const kids = await isKidsRequest();
    const section = sectionName("home", kids);
    return <BrowseView  section={section} rows={sectionRows(section)} loadHero={heroSource("all", kids)} />
}

import { Metadata } from "next";
import { BrowseView } from "@/components/media/BrowseView";
import { isKidsRequest } from "@/lib/kids-server";
import { sectionName, sectionRows } from "@/lib/tmdb/rows";

export const metadata: Metadata = { title: "Novedades más vistas" };

export default async function LatestPage() {
    const section = sectionName("latest", await isKidsRequest());
    return <BrowseView section={section} rows={sectionRows(section)}/>
}

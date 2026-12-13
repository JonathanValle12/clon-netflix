import { getMediaDetail } from "@/lib/tmdb/services";
import { isMediaType } from "@/lib/utils";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { TitleDetail } from "@/components/title/TitleDetail";
import { BrowseView } from "@/components/media/BrowseView";
import { TitleModal } from "@/components/title/TitleModal";
import { heroSource, sectionName, sectionRows } from "@/lib/tmdb/rows";
import { isKidsRequest } from "@/lib/kids-server";

interface TitlePageProps {
    params: Promise<{ type: string; id: string }>;
}

export async function generateMetadata({ params }: TitlePageProps): Promise<Metadata> {
    const { type, id } = await params;
    if (!isMediaType(type)) return {};
    const detail = await getMediaDetail(type, Number(id)).catch(() => null);
    return { title: detail?.title };
}

export default async function TitlePage({ params }: TitlePageProps) {
    const { type, id } = await params;
    const numericId = Number(id);
    if (!isMediaType(type) || !Number.isInteger(numericId)) notFound();
    const kids = await isKidsRequest();
    const section = sectionName("home", kids);

    // Por URL directa, la ficha se muestra encima del inicio
    return (
        <>
            <BrowseView section={section} rows={sectionRows(section)} loadHero={heroSource("all", kids)} />
            <TitleModal direct>
                <TitleDetail type={type} id={numericId} />
            </TitleModal>
        </>
    )
}

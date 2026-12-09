import { getMediaDetail } from "@/lib/tmdb/services";
import { isMediaType } from "@/lib/utils";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { TitleDetail } from "@/components/title/TitleDetail";
import { BrowseView } from "@/components/media/BrowseView";
import { TitleModal } from "@/components/title/TitleModal";
import { HERO_SOURCE, HOME_ROWS } from "@/lib/tmdb/rows";

export const revalidate = 3600;

interface TitlePageProps {
    params: Promise<{ type: string; id: string }>;
}

export async function generateMetadata({ params }: TitlePageProps): Promise<Metadata> {
    const { type, id } = await params;
    if (!isMediaType(type)) return {};
    const detail = await getMediaDetail(type, Number(id)).catch(() => null);
    return { title: detail?.title };
}

export async function generateStaticParams() {
    return [];
}

export default async function TitlePage({ params }: TitlePageProps) {
    const { type, id } = await params;
    const numericId = Number(id);
    if (!isMediaType(type) || !Number.isInteger(numericId)) notFound();

    return (
        <>
            <BrowseView rows={HOME_ROWS} loadHero={HERO_SOURCE.all} />
            <TitleModal direct>
                <TitleDetail type={type} id={numericId} />
            </TitleModal>
        </>
    )
}

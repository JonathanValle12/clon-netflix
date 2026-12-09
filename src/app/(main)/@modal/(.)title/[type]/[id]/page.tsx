import { TitleDetail } from "@/components/title/TitleDetail";
import { isMediaType } from "@/lib/utils";
import { notFound } from "next/navigation";

interface TitleModalPageProps {
    params: Promise<{ type: string; id: string }>
}

export async function generateStaticParams() {
    return [];
}

export default async function TitleModalPage({ params }: TitleModalPageProps) {
    const { type, id } = await params;
    const numericId = Number(id);
    if (!isMediaType(type) || !Number.isInteger(numericId)) notFound();

    return <TitleDetail type={type} id={numericId} />
}

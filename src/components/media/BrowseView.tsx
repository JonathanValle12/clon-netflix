import { RowConfig } from "@/lib/tmdb/rows";
import { Media } from "@/types/media";
import { Hero } from "./Hero";
import { MediaRow } from "./MediaRow";
import { getMediaInfo, withLogos } from "@/lib/tmdb/services";

interface BrowserViewProps {
    rows: RowConfig[];
    loadHero: () => Promise<Media[]>;
}

function pickRandom<T>(items: T[]): T | undefined {
    return items[Math.floor(Math.random() * items.length)];
}

export async function BrowseView({ rows, loadHero }: BrowserViewProps) {
    const [heroItems, ...rowItems] = await Promise.all([
        loadHero(),
        ...rows.map(async (row) => {
            const items = await row.load();
            return withLogos(row.ranked ? items.slice(0, 10) : items);
        })
    ]);
    const heroBase = pickRandom(heroItems.filter((m) => m.backdropPath && m.overview));
    const [heroWithLogo, heroInfo] = heroBase
        ? await Promise.all([withLogos([heroBase]), getMediaInfo(heroBase.type, heroBase.id)])
        : [[], null];
    const hero = heroWithLogo[0];

    return (
        <>
            {hero && heroInfo ? <Hero media={hero} info={heroInfo} /> : <div style={{ height: "var(--nav-height)" }} />}
            <div style={{ position: "relative", zIndex: 1 }}>
                {rows.map((row, index) => (
                    <MediaRow key={row.id} title={row.title} items={rowItems[index]} ranked={row.ranked} />
                ))}
            </div>
        </>
    )
}
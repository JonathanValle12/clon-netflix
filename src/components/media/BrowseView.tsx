import { RowConfig } from "@/lib/tmdb/rows";
import { Media } from "@/types/media";
import { Hero } from "./Hero";
import { MediaRow } from "./MediaRow";
import { getMediaInfo, withLogos } from "@/lib/tmdb/services";

interface BrowserViewProps {
    section: string;
    rows: RowConfig[];
    loadHero?: () => Promise<Media[]>;
    compact?: boolean;
}

function pickRandom<T>(items: T[]): T | undefined {
    return items[Math.floor(Math.random() * items.length)];
}

export async function BrowseView({ section, rows, loadHero, compact = false }: BrowserViewProps) {
    const [heroItems, ...rowItems] = await Promise.all([
        loadHero ? loadHero() : Promise.resolve([]),
        ...rows.map(async (row) => {
            const items = await row.load(1);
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
            {hero && heroInfo ? (
                <Hero media={hero} info={heroInfo} compact={compact} />
            ) : (
                <div style={{ height: compact ? "24px" : "calc(var(--nav-height) + 32px)" }} />
            )}
            <div style={{ position: "relative", zIndex: 1 }}>
                {rows.map((row, index) => (
                    <MediaRow
                        key={row.id}
                        title={row.title}
                        items={rowItems[index]}
                        ranked={row.ranked}
                        source={row.ranked ? undefined : { section, id: row.id }}
                    />
                ))}
            </div>
        </>
    )
}

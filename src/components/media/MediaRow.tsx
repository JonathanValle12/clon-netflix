
import { Media } from "@/types/media";
import { RowSlider, RowSource } from "./RowSlider";
import { mediaKey } from "@/lib/utils";
import { MediaCard } from "./MediaCard";
import styles from "@/styles/media/MediaRow.module.css";

interface MediaRowProps {
    title: string;
    items: Media[];
    ranked?: boolean;
    source?: RowSource;
}

export function MediaRow({ title, items, ranked = false, source }: MediaRowProps) {
    if (items.length === 0) return null;

    return (
        <section className={styles.row}>
            <h2 className={styles.title}>{title}</h2>
            <RowSlider source={source} loadedKeys={items.map(mediaKey)}>
                {items.map((media, index) => (
                    <div key={mediaKey(media)} className={styles.item}>
                        <MediaCard media={media} rank={ranked ? index + 1 : undefined} />
                    </div>
                ))}
            </RowSlider>
        </section>
    )
}